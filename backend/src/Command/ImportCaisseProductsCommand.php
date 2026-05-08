<?php

namespace App\Command;

use App\Entity\Category;
use App\Entity\Product;
use App\Service\CaisseStockClient;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\String\Slugger\SluggerInterface;

#[AsCommand(
    name: 'app:import-caisse-products',
    description: 'Import products from POS/caisse CSV export',
)]
class ImportCaisseProductsCommand extends Command
{
    private const COLUMN_SYNONYMS = [
        'external_id' => ['external_id', 'externalid', 'id_produit', 'product_id', 'ref', 'reference', 'code'],
        'name' => ['name', 'nom', 'designation', 'libelle', 'product_name', 'nom_produit'],
        'price' => ['price', 'prix', 'prix_ttc', 'price_ttc', 'pv_ttc', 'tarif'],
        'vat' => ['vat', 'tva', 'tax', 'taux_tva', 'vat_rate'],
        'family' => ['family', 'famille', 'category', 'categorie', 'type', 'rayon'],
        'barcode' => ['barcode', 'code_barre', 'ean', 'ean13', 'gtin'],
        'supplier' => ['supplier', 'fournisseur', 'marque', 'brand'],
        'stock' => ['stock', 'quantite', 'qty', 'quantity', 'stock_quantity'],
    ];

    public function __construct(
        private EntityManagerInterface $entityManager,
        private SluggerInterface $slugger,
        private CaisseStockClient $caisseStockClient,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('file', InputArgument::REQUIRED, 'Path to the caisse CSV file')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Run without saving to database')
            ->addOption('update', 'u', InputOption::VALUE_NONE, 'Update existing products instead of skipping')
            ->addOption('default-vat', null, InputOption::VALUE_REQUIRED, 'Default VAT rate if not in CSV', '20.00');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filePath = $input->getArgument('file');
        $dryRun = $input->getOption('dry-run');
        $updateExisting = $input->getOption('update');
        $defaultVat = $input->getOption('default-vat');

        if (!file_exists($filePath)) {
            $io->error("Fichier introuvable: {$filePath}");
            return Command::FAILURE;
        }

        $io->title('Import produits caisse');
        if ($dryRun) {
            $io->warning('Mode dry-run - aucune modification');
        }

        $content = file_get_contents($filePath);
        $content = $this->normalizeEncoding($content);
        $delimiter = $this->detectDelimiter($content);

        $lines = str_getcsv($content, "\n");
        $headerLine = array_shift($lines);
        $rawHeaders = str_getcsv($headerLine, $delimiter);
        $rawHeaders = array_map('trim', $rawHeaders);

        $columnMap = $this->resolveColumns($rawHeaders);
        if (!isset($columnMap['external_id']) && !isset($columnMap['name'])) {
            $io->error('CSV invalide: colonnes external_id ou name introuvables. Colonnes trouvees: ' . implode(', ', $rawHeaders));
            return Command::FAILURE;
        }

        $io->text("Delimiteur: " . ($delimiter === ';' ? 'point-virgule' : 'virgule'));
        $io->text("Colonnes mappees: " . implode(', ', array_keys($columnMap)));

        $imported = 0;
        $updated = 0;
        $skipped = 0;
        $errors = 0;

        foreach ($lines as $lineIndex => $line) {
            $lineNumber = $lineIndex + 2;
            $row = str_getcsv($line, $delimiter);

            if (empty($row) || (count($row) === 1 && empty($row[0]))) {
                continue;
            }

            $data = $this->extractData($rawHeaders, $row, $columnMap);
            $externalId = $data['external_id'] ?? null;
            $name = $data['name'] ?? null;

            if (empty($externalId) && empty($name)) {
                $skipped++;
                continue;
            }

            try {
                $existing = null;
                if ($externalId) {
                    $existing = $this->entityManager->getRepository(Product::class)
                        ->findOneBy(['externalId' => $externalId]);
                }

                if ($existing && !$updateExisting) {
                    $skipped++;
                    continue;
                }

                $product = $existing ?? new Product();
                $isNew = $existing === null;

                if ($externalId) {
                    $product->setExternalId($externalId);
                }
                if ($name) {
                    $product->setName($name);
                }

                // SKU from externalId or generate
                if ($isNew && !$product->getSku()) {
                    $product->setSku('CAISSE-' . ($externalId ?: uniqid()));
                }

                // Slug
                if ($isNew || !$product->getSlug()) {
                    $slug = strtolower($this->slugger->slug($name ?: 'product'));
                    $originalSlug = $slug;
                    $counter = 1;
                    while ($this->entityManager->getRepository(Product::class)->findOneBy(['slug' => $slug])) {
                        $slug = $originalSlug . '-' . $counter++;
                    }
                    $product->setSlug($slug);
                }

                // Type - default to coffee
                if ($isNew) {
                    $product->setType($this->guessType($data['family'] ?? '', $name ?? ''));
                }

                // Price
                if (!empty($data['price'])) {
                    $price = $this->normalizeDecimal($data['price']);
                    if (is_numeric($price) && (float)$price > 0) {
                        $product->setBasePrice($price);
                    }
                }
                if ($isNew && !$product->getBasePrice()) {
                    $product->setBasePrice('0.00');
                }

                // VAT
                $vat = !empty($data['vat']) ? $this->normalizeDecimal($data['vat']) : $defaultVat;
                $product->setVat($vat);

                // Category from family
                if (!empty($data['family'])) {
                    $category = $this->findOrCreateCategory($data['family']);
                    $product->setCategory($category);
                } elseif ($isNew) {
                    $category = $this->findOrCreateCategory($product->getType() === 'coffee' ? 'Cafe' : 'The');
                    $product->setCategory($category);
                }

                // Stock: caisse remains source of truth, but we (a) seed the cache
                // to avoid cold-start hammering, and (b) keep a non-authoritative
                // snapshot on Product::stockGrams for backoffice debug visibility.
                $stockKg = !empty($data['stock']) ? (float) $this->normalizeDecimal($data['stock']) : null;
                if ($stockKg !== null && $stockKg >= 0 && $externalId) {
                    if (!$dryRun) {
                        $this->caisseStockClient->seedCache($externalId, $stockKg);
                        $product->setStockGrams((int) round($stockKg * 1000));
                    }
                }

                if (!$dryRun) {
                    $this->entityManager->persist($product);

                    if (($imported + $updated) % 50 === 0) {
                        $this->entityManager->flush();
                    }
                }

                if ($isNew) {
                    $imported++;
                } else {
                    $updated++;
                }
            } catch (\Exception $e) {
                $io->warning("Ligne {$lineNumber}: " . $e->getMessage());
                $errors++;
            }
        }

        if (!$dryRun) {
            $this->entityManager->flush();
        }

        $io->success([
            "Import produits caisse termine!",
            "Importes: {$imported}",
            "Mis a jour: {$updated}",
            "Ignores: {$skipped}",
            "Erreurs: {$errors}",
        ]);

        return $errors > 0 ? Command::FAILURE : Command::SUCCESS;
    }

    private function normalizeEncoding(string $content): string
    {
        // Remove BOM
        $content = preg_replace('/^\xEF\xBB\xBF/', '', $content);

        // Detect and convert encoding
        $encoding = mb_detect_encoding($content, ['UTF-8', 'Windows-1252', 'ISO-8859-1'], true);
        if ($encoding && $encoding !== 'UTF-8') {
            $content = mb_convert_encoding($content, 'UTF-8', $encoding);
        }

        return $content;
    }

    private function detectDelimiter(string $content): string
    {
        $firstLine = strtok($content, "\n");
        $semicolons = substr_count($firstLine, ';');
        $commas = substr_count($firstLine, ',');
        return $semicolons >= $commas ? ';' : ',';
    }

    private function resolveColumns(array $headers): array
    {
        $map = [];
        foreach ($headers as $index => $header) {
            $normalized = strtolower(trim($header));
            $normalized = preg_replace('/[^a-z0-9_]/', '_', $normalized);
            foreach (self::COLUMN_SYNONYMS as $canonical => $synonyms) {
                if (in_array($normalized, $synonyms, true)) {
                    $map[$canonical] = $index;
                    break;
                }
            }
        }
        return $map;
    }

    private function extractData(array $headers, array $row, array $columnMap): array
    {
        $data = [];
        foreach ($columnMap as $canonical => $index) {
            $data[$canonical] = isset($row[$index]) ? trim($row[$index]) : null;
        }
        return $data;
    }

    private function normalizeDecimal(string $value): string
    {
        return str_replace(',', '.', trim($value));
    }

    private function guessType(string $family, string $name): string
    {
        $lower = strtolower($family . ' ' . $name);
        if (preg_match('/th[eé]|tea|infusion|rooibos|matcha/', $lower)) {
            return 'tea';
        }
        return 'coffee';
    }

    private function findOrCreateCategory(string $name): Category
    {
        $slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name));
        $slug = trim($slug, '-');

        $category = $this->entityManager->getRepository(Category::class)->findOneBy(['slug' => $slug]);
        if (!$category) {
            $category = new Category();
            $category->setName($name);
            $category->setSlug($slug);
            $category->setDescription($name);
            $category->setIsActive(true);
            $this->entityManager->persist($category);
            $this->entityManager->flush();
        }

        return $category;
    }
}
