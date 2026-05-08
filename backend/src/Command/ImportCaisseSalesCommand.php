<?php

namespace App\Command;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Entity\Product;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:import-caisse-sales',
    description: 'Import sales/tickets from POS/caisse CSV export',
)]
class ImportCaisseSalesCommand extends Command
{
    private const COLUMN_SYNONYMS = [
        'date' => ['date', 'date_vente', 'sale_date', 'sold_at'],
        'ticket_number' => ['numero_ticket', 'ticket_number', 'ticket', 'num_ticket', 'no_ticket'],
        'line_number' => ['ligne_ticket', 'line_number', 'ligne', 'num_ligne'],
        'product_name' => ['nom', 'product_name', 'designation', 'libelle', 'nom_produit'],
        'product_ext_id' => ['id_produit', 'product_id', 'product_ext_id', 'ref_produit'],
        'unit_price' => ['prix_a_l_unite', 'unit_price', 'prix_unitaire', 'pu', 'prix_unit'],
        'quantity' => ['quantite', 'quantity', 'qty', 'qte'],
        'price_ht' => ['prix_ht', 'price_ht', 'montant_ht', 'total_ht'],
        'vat_amount' => ['tva', 'vat', 'vat_amount', 'montant_tva'],
        'price_ttc' => ['prix_ttc', 'price_ttc', 'montant_ttc', 'total_ttc'],
        'discount' => ['__reduction', 'discount', 'remise', 'reduction'],
        'vat_label' => ['nom_tva', 'vat_label', 'libelle_tva'],
        'type' => ['type', 'type_ligne'],
        'payment_method' => ['methode_de_paiement', 'payment_method', 'paiement', 'mode_paiement'],
        'customer_ext_id' => ['id_client', 'customer_id', 'customer_ext_id', 'code_client'],
        'customer_last_name' => ['nom_client', 'customer_last_name', 'client_nom'],
        'customer_first_name' => ['prenom_client', 'customer_first_name', 'client_prenom'],
        'customer_email' => ['email_client', 'customer_email', 'client_email'],
        'sale_mode' => ['sale_mode', 'mode_vente', 'canal'],
    ];

    private const DISCOUNT_TYPES = ['REMISE', 'DISCOUNT'];

    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('file', InputArgument::REQUIRED, 'Path to the caisse sales CSV file')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Run without saving to database')
            ->addOption('batch-size', null, InputOption::VALUE_REQUIRED, 'Batch size for flushing', 500)
            ->addOption('force', 'f', InputOption::VALUE_NONE, 'Force re-import of already imported tickets');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filePath = $input->getArgument('file');
        $dryRun = $input->getOption('dry-run');
        $batchSize = (int) $input->getOption('batch-size');
        $force = $input->getOption('force');

        if (!file_exists($filePath)) {
            $io->error("Fichier introuvable: {$filePath}");
            return Command::FAILURE;
        }

        $io->title('Import ventes caisse');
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

        $requiredCols = ['ticket_number', 'product_name', 'price_ttc'];
        foreach ($requiredCols as $col) {
            if (!isset($columnMap[$col])) {
                $io->error("Colonne requise manquante: {$col}. Colonnes trouvees: " . implode(', ', $rawHeaders));
                return Command::FAILURE;
            }
        }

        $io->text("Colonnes mappees: " . implode(', ', array_keys($columnMap)));

        // 1. Parse all rows and group by ticket number
        $io->section('Parsing des lignes...');
        $ticketGroups = $this->parseAndGroupByTicket($lines, $delimiter, $rawHeaders, $columnMap, $io);
        $io->text(count($ticketGroups) . ' tickets trouves dans le CSV');

        // 2. Load existing ticket externalIds to skip
        $existingTicketIds = $this->loadExistingTicketIds();
        if (!$force) {
            $before = count($ticketGroups);
            $ticketGroups = array_filter($ticketGroups, fn($_, $num) => !isset($existingTicketIds[$num]), ARRAY_FILTER_USE_BOTH);
            $skippedTickets = $before - count($ticketGroups);
            if ($skippedTickets > 0) {
                $io->text("{$skippedTickets} tickets deja importes, ignores");
            }
        }

        if (empty($ticketGroups)) {
            $io->success('Aucun nouveau ticket a importer');
            return Command::SUCCESS;
        }

        // 3. Resolve customers (3-level fallback)
        $io->section('Resolution des clients...');
        $customerMap = $this->resolveCustomers($ticketGroups, $io, $dryRun);

        // 4. Resolve products
        $productMap = $this->resolveProducts($ticketGroups);

        // 5. Create orders and order items
        $io->section('Creation des commandes...');
        $ordersCreated = 0;
        $linesCreated = 0;
        $errors = 0;

        foreach ($ticketGroups as $ticketNumber => $ticketLines) {
            try {
                $firstLine = $ticketLines[0];

                $order = new Order();
                $order->setOrderNumber('LB-CAISSE-' . $ticketNumber);
                $order->setSource('shopcaisse');
                $order->setExternalId((string) $ticketNumber);
                $order->setStatus('delivered');

                // Date from first line
                if (!empty($firstLine['date'])) {
                    $date = $this->parseDate($firstLine['date']);
                    if ($date) {
                        $order->setPaidAt($date);
                        $order->setDeliveredAt($date);
                    }
                }

                // Customer
                $customerKey = $this->getCustomerKey($firstLine);
                if ($customerKey && isset($customerMap[$customerKey])) {
                    $order->setUser($customerMap[$customerKey]);
                }

                // Payment method
                if (!empty($firstLine['payment_method'])) {
                    $order->setPaymentMethod($firstLine['payment_method']);
                }

                // Create order items
                $subtotal = '0.00';
                $totalTax = '0.00';

                foreach ($ticketLines as $lineData) {
                    // Skip discount/remise lines (they reduce the total)
                    $type = strtoupper(trim($lineData['type'] ?? ''));
                    if (in_array($type, self::DISCOUNT_TYPES, true)) {
                        $discountAmount = abs((float) $this->normalizeDecimal($lineData['price_ttc'] ?? '0'));
                        $order->setDiscountAmount(bcadd($order->getDiscountAmount(), (string) $discountAmount, 2));
                        continue;
                    }

                    $orderItem = new OrderItem();

                    // Product matching
                    $productExtId = trim($lineData['product_ext_id'] ?? '');
                    $productExtId = $this->sanitizeUuid($productExtId);
                    if ($productExtId && isset($productMap[$productExtId])) {
                        $orderItem->setProduct($productMap[$productExtId]);
                    }

                    $orderItem->setProductName(trim($lineData['product_name'] ?? 'Produit caisse'));
                    $orderItem->setProductSku('CAISSE-' . $ticketNumber . '-' . ($lineData['line_number'] ?? '0'));

                    // Quantity
                    $qty = max(1, (int) abs((float) $this->normalizeDecimal($lineData['quantity'] ?? '1')));
                    $orderItem->setQuantity($qty);

                    // Price
                    $priceTtc = $this->normalizeDecimal($lineData['price_ttc'] ?? '0');
                    $unitPrice = $this->normalizeDecimal($lineData['unit_price'] ?? $priceTtc);
                    if ($qty > 0 && is_numeric($unitPrice)) {
                        $orderItem->setPrice(bcdiv($unitPrice, '1', 2));
                    }

                    // VAT rate
                    $vatAmount = $this->normalizeDecimal($lineData['vat_amount'] ?? '0');
                    $priceHt = $this->normalizeDecimal($lineData['price_ht'] ?? '0');
                    if (is_numeric($priceHt) && (float) $priceHt > 0 && is_numeric($vatAmount)) {
                        $vatRate = bcmul(bcdiv($vatAmount, $priceHt, 4), '100', 2);
                        $orderItem->setVatRate($vatRate);
                    }

                    // Weight placeholder
                    $orderItem->setWeight('N/A');

                    $order->addItem($orderItem);

                    if (is_numeric($priceTtc)) {
                        $subtotal = bcadd($subtotal, $priceTtc, 2);
                    }
                    if (is_numeric($vatAmount)) {
                        $totalTax = bcadd($totalTax, $vatAmount, 2);
                    }

                    $linesCreated++;
                }

                $order->setSubtotal($subtotal);
                $order->setTaxAmount($totalTax);
                $order->setShippingCost('0.00');
                $order->setTotalAmount(bcsub(bcadd($subtotal, '0.00', 2), $order->getDiscountAmount(), 2));

                if (!$dryRun) {
                    $this->entityManager->persist($order);

                    if ($ordersCreated % $batchSize === 0 && $ordersCreated > 0) {
                        $this->entityManager->flush();
                        $io->text("  Batch flush: {$ordersCreated} commandes...");
                    }
                }

                $ordersCreated++;
            } catch (\Exception $e) {
                $io->warning("Ticket {$ticketNumber}: " . $e->getMessage());
                $errors++;
            }
        }

        if (!$dryRun) {
            $this->entityManager->flush();
        }

        $io->success([
            "Import ventes caisse termine!",
            "Commandes creees: {$ordersCreated}",
            "Lignes creees: {$linesCreated}",
            "Erreurs: {$errors}",
        ]);

        return $errors > 0 ? Command::FAILURE : Command::SUCCESS;
    }

    private function parseAndGroupByTicket(array $lines, string $delimiter, array $rawHeaders, array $columnMap, SymfonyStyle $io): array
    {
        $ticketGroups = [];

        foreach ($lines as $lineIndex => $line) {
            $row = str_getcsv($line, $delimiter);
            if (empty($row) || (count($row) === 1 && empty($row[0]))) {
                continue;
            }

            $data = $this->extractData($rawHeaders, $row, $columnMap);
            $ticketNumber = trim($data['ticket_number'] ?? '');

            if (empty($ticketNumber) || !is_numeric($ticketNumber)) {
                continue;
            }

            $ticketGroups[$ticketNumber][] = $data;
        }

        return $ticketGroups;
    }

    private function loadExistingTicketIds(): array
    {
        $existing = [];
        $orders = $this->entityManager->getRepository(Order::class)->findBy(['source' => 'shopcaisse']);
        foreach ($orders as $order) {
            if ($order->getExternalId()) {
                $existing[$order->getExternalId()] = true;
            }
        }
        return $existing;
    }

    /**
     * 3-level customer resolution: externalId -> email -> create
     */
    private function resolveCustomers(array $ticketGroups, SymfonyStyle $io, bool $dryRun): array
    {
        // Collect unique customer references from tickets
        $customerRefs = [];
        foreach ($ticketGroups as $ticketLines) {
            $firstLine = $ticketLines[0];
            $key = $this->getCustomerKey($firstLine);
            if ($key) {
                $customerRefs[$key] = $firstLine;
            }
        }

        if (empty($customerRefs)) {
            return [];
        }

        $resolved = [];

        // Level 1: Resolve by externalId
        $extIds = [];
        foreach ($customerRefs as $key => $data) {
            $extId = trim($data['customer_ext_id'] ?? '');
            if ($extId) {
                $extIds[$extId] = $key;
            }
        }

        if (!empty($extIds)) {
            $users = $this->entityManager->getRepository(User::class)->findBy([
                'externalId' => array_keys($extIds),
            ]);
            foreach ($users as $user) {
                $key = $extIds[$user->getExternalId()] ?? null;
                if ($key) {
                    $resolved[$key] = $user;
                }
            }
        }

        // Level 2: Resolve by email (for those not resolved yet)
        $emails = [];
        foreach ($customerRefs as $key => $data) {
            if (isset($resolved[$key])) {
                continue;
            }
            $email = strtolower(trim($data['customer_email'] ?? ''));
            if ($email && filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $emails[$email] = $key;
            }
        }

        if (!empty($emails)) {
            $users = $this->entityManager->createQueryBuilder()
                ->select('u')
                ->from(User::class, 'u')
                ->where('LOWER(u.email) IN (:emails)')
                ->setParameter('emails', array_keys($emails))
                ->getQuery()
                ->getResult();

            foreach ($users as $user) {
                $emailLower = strtolower($user->getEmail());
                $key = $emails[$emailLower] ?? null;
                if ($key && !isset($resolved[$key])) {
                    $resolved[$key] = $user;
                }
            }
        }

        // Level 3: Create new customers for unresolved
        $created = 0;
        foreach ($customerRefs as $key => $data) {
            if (isset($resolved[$key])) {
                continue;
            }

            $lastName = trim($data['customer_last_name'] ?? '');
            $firstName = trim($data['customer_first_name'] ?? '');
            if (empty($lastName) && empty($firstName)) {
                continue;
            }

            $email = trim($data['customer_email'] ?? '');
            $extId = trim($data['customer_ext_id'] ?? '');

            $user = new User();
            $user->setEmail($email ?: 'caisse-' . ($extId ?: uniqid()) . '@placeholder.local');
            $user->setPassword('!CAISSE_NO_LOGIN');
            $user->setFirstName($firstName ?: 'N/A');
            $user->setLastName($lastName ?: 'N/A');
            $user->setChannel('shopcaisse');
            $user->setIsActive(true);
            $user->setIsVerified(false);

            if ($extId) {
                $user->setExternalId($extId);
            }

            if (!$dryRun) {
                try {
                    $this->entityManager->persist($user);
                    $this->entityManager->flush();
                    $resolved[$key] = $user;
                    $created++;
                } catch (\Exception $e) {
                    $io->warning("Client '{$lastName} {$firstName}': " . $e->getMessage());
                }
            }
        }

        $io->text(count($resolved) . " clients resolus (" . $created . " nouveaux)");
        return $resolved;
    }

    private function resolveProducts(array $ticketGroups): array
    {
        $extIds = [];
        foreach ($ticketGroups as $ticketLines) {
            foreach ($ticketLines as $lineData) {
                $extId = trim($lineData['product_ext_id'] ?? '');
                $extId = $this->sanitizeUuid($extId);
                if ($extId) {
                    $extIds[] = $extId;
                }
            }
        }

        if (empty($extIds)) {
            return [];
        }

        $extIds = array_unique($extIds);
        $products = $this->entityManager->getRepository(Product::class)->findBy([
            'externalId' => $extIds,
        ]);

        $map = [];
        foreach ($products as $product) {
            $map[$product->getExternalId()] = $product;
        }

        return $map;
    }

    private function getCustomerKey(array $data): ?string
    {
        $extId = trim($data['customer_ext_id'] ?? '');
        if ($extId) {
            return 'ext:' . $extId;
        }
        $email = strtolower(trim($data['customer_email'] ?? ''));
        if ($email) {
            return 'email:' . $email;
        }
        $ln = strtolower(trim($data['customer_last_name'] ?? ''));
        $fn = strtolower(trim($data['customer_first_name'] ?? ''));
        if ($ln || $fn) {
            return 'name:' . $ln . ':' . $fn;
        }
        return null;
    }

    private function parseDate(string $value): ?\DateTimeImmutable
    {
        $formats = ['d/m/Y H:i', 'd/m/Y', 'Y-m-d H:i:s', 'Y-m-d'];
        foreach ($formats as $format) {
            $date = \DateTimeImmutable::createFromFormat($format, trim($value));
            if ($date !== false) {
                return $date;
            }
        }
        return null;
    }

    private function sanitizeUuid(string $value): string
    {
        // Remove trailing 'S' artifacts from ShopCaisse exports
        $value = rtrim($value, 'Ss');
        return trim($value);
    }

    private function normalizeEncoding(string $content): string
    {
        $content = preg_replace('/^\xEF\xBB\xBF/', '', $content);
        $encoding = mb_detect_encoding($content, ['UTF-8', 'Windows-1252', 'ISO-8859-1'], true);
        if ($encoding && $encoding !== 'UTF-8') {
            $content = mb_convert_encoding($content, 'UTF-8', $encoding);
        }
        return $content;
    }

    private function detectDelimiter(string $content): string
    {
        $firstLine = strtok($content, "\n");
        return substr_count($firstLine, ';') >= substr_count($firstLine, ',') ? ';' : ',';
    }

    private function resolveColumns(array $headers): array
    {
        $map = [];
        foreach ($headers as $index => $header) {
            $normalized = strtolower(trim($header));
            $normalized = preg_replace('/[^a-z0-9_]/', '_', $normalized);
            $normalized = preg_replace('/_+/', '_', $normalized);
            $normalized = trim($normalized, '_');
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
}
