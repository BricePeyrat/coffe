<?php

namespace App\Command;

use App\Entity\Category;
use App\Entity\Product;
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
    name: 'app:import-products',
    description: 'Import products from a CSV file (coffee or tea)',
)]
class ImportProductsCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private SluggerInterface $slugger
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('file', InputArgument::REQUIRED, 'Path to the CSV file')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Run without saving to database')
            ->addOption('update', 'u', InputOption::VALUE_NONE, 'Update existing products instead of skipping');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filePath = $input->getArgument('file');
        $dryRun = $input->getOption('dry-run');
        $updateExisting = $input->getOption('update');

        if (!file_exists($filePath)) {
            $io->error("File not found: {$filePath}");
            return Command::FAILURE;
        }

        $io->title('Import de produits depuis CSV');
        $io->text("Fichier: {$filePath}");

        if ($dryRun) {
            $io->warning('Mode dry-run activé - aucune modification ne sera sauvegardée');
        }

        // Read CSV with semicolon separator
        $handle = fopen($filePath, 'r');
        if (!$handle) {
            $io->error("Cannot open file: {$filePath}");
            return Command::FAILURE;
        }

        // Read header row
        $headers = fgetcsv($handle, 0, ';');
        if (!$headers) {
            $io->error("Cannot read headers from CSV file");
            fclose($handle);
            return Command::FAILURE;
        }

        // Clean headers (remove BOM if present)
        $headers[0] = preg_replace('/^\xEF\xBB\xBF/', '', $headers[0]);
        $headers = array_map('trim', $headers);

        $io->text("Colonnes détectées: " . count($headers));

        $imported = 0;
        $updated = 0;
        $skipped = 0;
        $errors = 0;
        $lineNumber = 1;

        while (($row = fgetcsv($handle, 0, ';')) !== false) {
            $lineNumber++;

            // Skip empty rows
            if (empty($row) || (count($row) === 1 && empty($row[0]))) {
                continue;
            }

            // Map row to associative array
            $data = [];
            foreach ($headers as $index => $header) {
                $data[$header] = $row[$index] ?? null;
            }

            // Validate required fields
            if (empty($data['sku']) || empty($data['name']) || empty($data['type'])) {
                $io->warning("Ligne {$lineNumber}: SKU, nom ou type manquant, ignorée");
                $skipped++;
                continue;
            }

            // Check basePrice validity
            if (empty($data['basePrice']) || !$this->isValidPrice($data['basePrice'])) {
                $io->error("Ligne {$lineNumber} ({$data['name']}): Prix invalide '{$data['basePrice']}' - doit être un nombre décimal (ex: 10.90)");
                $errors++;
                continue;
            }

            try {
                // Check if product exists
                $existingProduct = $this->entityManager->getRepository(Product::class)
                    ->findOneBy(['sku' => $data['sku']]);

                if ($existingProduct && !$updateExisting) {
                    $io->text("⏭ Ignoré (existe): {$data['name']} ({$data['sku']})");
                    $skipped++;
                    continue;
                }

                $product = $existingProduct ?? new Product();
                $isNew = $existingProduct === null;

                // Map data to product
                $this->mapDataToProduct($product, $data, $io);

                if (!$dryRun) {
                    $this->entityManager->persist($product);
                    $this->entityManager->flush();
                }

                if ($isNew) {
                    $io->text("✓ Importé: {$data['name']} ({$data['sku']}) - {$data['basePrice']}€");
                    $imported++;
                } else {
                    $io->text("✓ Mis à jour: {$data['name']} ({$data['sku']})");
                    $updated++;
                }

            } catch (\Exception $e) {
                $io->error("Ligne {$lineNumber} ({$data['name']}): " . $e->getMessage());
                $errors++;
            }
        }

        fclose($handle);

        $io->newLine();
        $io->success([
            "Import terminé!",
            "Importés: {$imported}",
            "Mis à jour: {$updated}",
            "Ignorés: {$skipped}",
            "Erreurs: {$errors}"
        ]);

        return $errors > 0 ? Command::FAILURE : Command::SUCCESS;
    }

    private function isValidPrice(string $price): bool
    {
        // Remove any whitespace
        $price = trim($price);

        // Check if it looks like a date (common Excel error)
        if (preg_match('/^\d{1,2}\/\d{1,2}\/\d{2,4}$/', $price)) {
            return false;
        }

        // Allow comma or dot as decimal separator
        $price = str_replace(',', '.', $price);

        return is_numeric($price) && (float)$price > 0;
    }

    private function mapDataToProduct(Product $product, array $data, SymfonyStyle $io): void
    {
        // Basic fields
        $product->setSku($data['sku']);
        $product->setName($data['name']);
        $product->setType($data['type']);

        // Generate slug if new or slug is empty
        if (!$product->getSlug()) {
            $slug = strtolower($this->slugger->slug($data['name']));
            $originalSlug = $slug;
            $counter = 1;
            while ($this->entityManager->getRepository(Product::class)->findOneBy(['slug' => $slug])) {
                $slug = $originalSlug . '-' . $counter;
                $counter++;
            }
            $product->setSlug($slug);
        }

        // Set category based on type
        $categoryName = $data['type'] === 'coffee' ? 'Café' : 'Thé';
        $categorySlug = $data['type'] === 'coffee' ? 'cafe' : 'the';
        $category = $this->entityManager->getRepository(Category::class)->findOneBy(['slug' => $categorySlug]);

        if (!$category) {
            $category = new Category();
            $category->setName($categoryName);
            $category->setSlug($categorySlug);
            $category->setDescription($categoryName . ' de qualité');
            $category->setIsActive(true);
            $this->entityManager->persist($category);
            $this->entityManager->flush();
            $io->text("  → Catégorie créée: {$categoryName}");
        }
        $product->setCategory($category);

        // Descriptions
        if (!empty($data['shortDescription'])) {
            $product->setShortDescription($data['shortDescription']);
        }
        if (!empty($data['description'])) {
            $product->setDescription($data['description']);
        }
        if (!empty($data['longDescription'])) {
            $product->setLongDescription($data['longDescription']);
        }

        // Origin and region
        if (!empty($data['origin'])) {
            $product->setOrigin($data['origin']);
        }
        if (!empty($data['region'])) {
            $product->setRegion($data['region']);
        }

        // Price (handle comma as decimal separator)
        $price = str_replace(',', '.', $data['basePrice']);
        $product->setBasePrice($price);

        // Stock
        if (!empty($data['stockGrams'])) {
            $product->setStockGrams((int)$data['stockGrams']);
            $product->setStockQuantity((int)$data['stockGrams']); // Also set stockQuantity for compatibility
        }
        if (!empty($data['stockUnit'])) {
            $product->setStockUnit($data['stockUnit']);
        }

        // Booleans
        $product->setHasWeightVariants($this->parseBool($data['hasWeightVariants'] ?? 'true'));
        $product->setIsActive($this->parseBool($data['isActive'] ?? 'true'));
        $product->setIsFeatured($this->parseBool($data['isFeatured'] ?? 'false'));
        $product->setIsBestseller($this->parseBool($data['isBestseller'] ?? 'false'));
        $product->setFreeShipping($this->parseBool($data['freeShipping'] ?? 'false'));

        // Badge
        if (!empty($data['badge'])) {
            $product->setBadge($data['badge']);
        }

        // Flavor notes (comma-separated)
        if (!empty($data['flavorNotes'])) {
            $notes = array_map('trim', explode(',', $data['flavorNotes']));
            $product->setFlavorNotes($notes);
        }

        // Variety and altitude
        if (!empty($data['variety'])) {
            $product->setVariety($data['variety']);
        }
        if (!empty($data['altitude'])) {
            $product->setAltitude($data['altitude']);
        }

        // Harvest info
        if (!empty($data['harvestYear'])) {
            $product->setHarvestYear((int)$data['harvestYear']);
        }
        if (!empty($data['harvestSeason'])) {
            $product->setHarvestSeason($data['harvestSeason']);
        }

        // Certifications (comma-separated)
        if (!empty($data['certifications'])) {
            $certs = array_map('trim', explode(',', $data['certifications']));
            // Filter valid certifications
            $validCerts = ['bio', 'fair_trade', 'rainforest', 'utz'];
            $certs = array_filter($certs, fn($c) => in_array($c, $validCerts));
            if (!empty($certs)) {
                $product->setCertifications($certs);
            }
        }

        // Images
        if (!empty($data['images'])) {
            $product->setImages([$data['images']]);
        }

        // ============================================
        // COFFEE-SPECIFIC FIELDS
        // ============================================
        if ($data['type'] === 'coffee') {
            if (!empty($data['processingMethod'])) {
                $product->setProcessingMethod($data['processingMethod']);
            }
            if (!empty($data['roastLevel'])) {
                $product->setRoastLevel($data['roastLevel']);
            }
            if (!empty($data['roastDate'])) {
                try {
                    $roastDate = new \DateTimeImmutable($data['roastDate']);
                    $product->setRoastDate($roastDate);
                } catch (\Exception $e) {
                    $io->warning("  → Date de torréfaction invalide: {$data['roastDate']}");
                }
            }
            if (!empty($data['producerName'])) {
                $product->setProducerName($data['producerName']);
            }
            if (!empty($data['producerStory'])) {
                $product->setProducerStory($data['producerStory']);
            }
            if (isset($data['isSingleOrigin'])) {
                $product->setIsSingleOrigin($this->parseBool($data['isSingleOrigin']));
            }
            if (!empty($data['intensity'])) {
                $product->setIntensity((int)$data['intensity']);
            }

            // Roast profile
            $roastProfile = [];
            if (!empty($data['roastProfile_acidity'])) {
                $roastProfile['acidity'] = (int)$data['roastProfile_acidity'];
            }
            if (!empty($data['roastProfile_body'])) {
                $roastProfile['body'] = (int)$data['roastProfile_body'];
            }
            if (!empty($data['roastProfile_bitterness'])) {
                $roastProfile['bitterness'] = (int)$data['roastProfile_bitterness'];
            }
            if (!empty($data['roastProfile_sweetness'])) {
                $roastProfile['sweetness'] = (int)$data['roastProfile_sweetness'];
            }
            if (!empty($roastProfile)) {
                $product->setRoastProfile($roastProfile);
            }

            // Brewing methods (comma-separated)
            if (!empty($data['brewingMethods'])) {
                $methods = array_map('trim', explode(',', $data['brewingMethods']));
                $product->setBrewingMethods($methods);
            }

            // Recommended grind
            $recommendedGrind = [];
            foreach (['espresso', 'filter', 'french_press', 'aeropress', 'moka'] as $grind) {
                $key = "recommendedGrind_{$grind}";
                if (isset($data[$key])) {
                    $recommendedGrind[$grind] = $this->parseBool($data[$key]);
                }
            }
            if (!empty($recommendedGrind)) {
                $product->setRecommendedGrind($recommendedGrind);
            }
        }

        // ============================================
        // TEA-SPECIFIC FIELDS
        // ============================================
        if ($data['type'] === 'tea') {
            if (!empty($data['teaType'])) {
                $product->setTeaType($data['teaType']);
            }
            if (!empty($data['brewingTemperature'])) {
                $product->setBrewingTemperature((int)$data['brewingTemperature']);
            }
            if (!empty($data['brewingTime'])) {
                $product->setBrewingTime($data['brewingTime']);
            }
            if (!empty($data['reinfusionCount'])) {
                $product->setReinfusionCount((int)$data['reinfusionCount']);
            }
            if (!empty($data['brewingTips'])) {
                $product->setBrewingTips($data['brewingTips']);
            }
            if (!empty($data['idealMoment'])) {
                $product->setIdealMoment($data['idealMoment']);
            }
            if (!empty($data['caffeineLevel'])) {
                $product->setCaffeineLevel($data['caffeineLevel']);
            }
            if (!empty($data['astringency'])) {
                $product->setAstringency((int)$data['astringency']);
            }
            if (!empty($data['leafType'])) {
                $product->setLeafType($data['leafType']);
            }
            if (!empty($data['body'])) {
                $product->setBody((int)$data['body']);
            }
            if (!empty($data['terroir'])) {
                $product->setTerroir($data['terroir']);
            }

            // Recommended teaware (comma-separated)
            if (!empty($data['recommendedTeaware'])) {
                $teaware = array_map('trim', explode(',', $data['recommendedTeaware']));
                $product->setRecommendedTeaware($teaware);
            }
        }
    }

    private function parseBool($value): bool
    {
        if ($value === null || $value === '') {
            return false;
        }
        $value = strtolower(trim((string)$value));
        return in_array($value, ['true', '1', 'yes', 'oui', 'vrai']);
    }
}
