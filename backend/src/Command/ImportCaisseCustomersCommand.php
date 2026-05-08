<?php

namespace App\Command;

use App\Entity\User;
use App\Service\EmailService;
use App\Service\PasswordResetService;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:import-caisse-customers',
    description: 'Import customers from POS/caisse CSV export',
)]
class ImportCaisseCustomersCommand extends Command
{
    private const COLUMN_SYNONYMS = [
        'external_id' => ['id', 'external_id', 'externalid', 'id_client', 'customer_id', 'code_client'],
        'last_name' => ['nom_client', 'nom', 'last_name', 'lastname', 'family_name'],
        'first_name' => ['prenom_client', 'prenom', 'first_name', 'firstname', 'given_name'],
        'email' => ['email_client', 'email', 'mail', 'e_mail', 'courriel'],
        'phone' => ['telephone_fixe', 'telephone', 'phone', 'tel', 'tel_fixe'],
        'mobile' => ['telephone_mobile', 'mobile', 'portable', 'gsm', 'tel_mobile'],
        'address_line1' => ['ligne_1', 'adresse', 'address', 'address_line1', 'rue'],
        'address_line2' => ['ligne_2', 'complement', 'address_line2'],
        'postal_code' => ['code_postal', 'cp', 'postal_code', 'zipcode', 'zip'],
        'city' => ['ville', 'city', 'commune'],
        'country' => ['pays', 'country'],
        'comment' => ['commentaire', 'comment', 'notes', 'note'],
        'birthday' => ['anniversaire', 'birthday', 'date_naissance', 'birth_date'],
    ];

    public function __construct(
        private EntityManagerInterface $entityManager,
        private PasswordResetService $passwordReset,
        private EmailService $emailService,
        private LoggerInterface $logger,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('file', InputArgument::REQUIRED, 'Path to the caisse customers CSV file')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Run without saving to database')
            ->addOption('update', 'u', InputOption::VALUE_NONE, 'Update existing customers instead of skipping')
            ->addOption('batch-size', null, InputOption::VALUE_REQUIRED, 'Batch size for flushing', 500)
            ->addOption('no-activation-email', null, InputOption::VALUE_NONE, 'Skip activation email for newly created customers');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filePath = $input->getArgument('file');
        $dryRun = $input->getOption('dry-run');
        $updateExisting = $input->getOption('update');
        $batchSize = (int) $input->getOption('batch-size');

        if (!file_exists($filePath)) {
            $io->error("Fichier introuvable: {$filePath}");
            return Command::FAILURE;
        }

        $io->title('Import clients caisse');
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

        if (!isset($columnMap['last_name']) && !isset($columnMap['first_name'])) {
            $io->error('CSV invalide: colonnes nom/prenom introuvables. Colonnes: ' . implode(', ', $rawHeaders));
            return Command::FAILURE;
        }

        $io->text("Colonnes mappees: " . implode(', ', array_keys($columnMap)));

        // Pre-load existing customers by externalId
        $existingByExtId = [];
        $existingUsers = $this->entityManager->getRepository(User::class)->findBy(['channel' => 'shopcaisse']);
        foreach ($existingUsers as $user) {
            if ($user->getExternalId()) {
                $existingByExtId[$user->getExternalId()] = $user;
            }
        }

        // Pre-load existing by email
        $existingByEmail = [];
        foreach ($existingUsers as $user) {
            if ($user->getEmail()) {
                $existingByEmail[strtolower($user->getEmail())] = $user;
            }
        }

        $imported = 0;
        $updated = 0;
        $skipped = 0;
        $errors = 0;
        $seenExtIds = [];
        $skipActivationEmail = $input->getOption('no-activation-email');
        /** @var User[] $candidatesForActivation */
        $candidatesForActivation = [];

        foreach ($lines as $lineIndex => $line) {
            $lineNumber = $lineIndex + 2;
            $row = str_getcsv($line, $delimiter);

            if (empty($row) || (count($row) === 1 && empty($row[0]))) {
                continue;
            }

            $data = $this->extractData($rawHeaders, $row, $columnMap);
            $lastName = trim($data['last_name'] ?? '');
            $firstName = trim($data['first_name'] ?? '');
            $externalId = trim($data['external_id'] ?? '');
            $email = trim($data['email'] ?? '');

            if (empty($lastName) && empty($firstName)) {
                $skipped++;
                continue;
            }

            // Dedup within CSV
            if ($externalId && isset($seenExtIds[$externalId])) {
                $skipped++;
                continue;
            }
            if ($externalId) {
                $seenExtIds[$externalId] = true;
            }

            try {
                // Try to find existing customer
                $existing = null;
                if ($externalId && isset($existingByExtId[$externalId])) {
                    $existing = $existingByExtId[$externalId];
                } elseif ($email && isset($existingByEmail[strtolower($email)])) {
                    $existing = $existingByEmail[strtolower($email)];
                }

                if ($existing && !$updateExisting) {
                    $skipped++;
                    continue;
                }

                $user = $existing ?? new User();
                $isNew = $existing === null;

                if ($isNew) {
                    // Generate a placeholder email if none provided
                    $userEmail = $email ?: 'caisse-' . ($externalId ?: uniqid()) . '@placeholder.local';
                    $user->setEmail($userEmail);
                    // No password for caisse customers - they can't login
                    $user->setPassword('!CAISSE_NO_LOGIN');
                    $user->setIsActive(true);
                    $user->setIsVerified(false);
                }

                $user->setFirstName($firstName ?: 'N/A');
                $user->setLastName($lastName ?: 'N/A');
                $user->setChannel('shopcaisse');

                if ($externalId) {
                    $user->setExternalId($externalId);
                }
                if ($email && $isNew) {
                    $user->setEmail($email);
                }

                // Phone - prefer mobile
                $phone = trim($data['mobile'] ?? '') ?: trim($data['phone'] ?? '');
                if ($phone) {
                    $user->setPhone($phone);
                }

                if (!$dryRun) {
                    $this->entityManager->persist($user);

                    if (($imported + $updated) % $batchSize === 0 && ($imported + $updated) > 0) {
                        $this->entityManager->flush();
                        $io->text("  Batch flush: " . ($imported + $updated) . " traites...");
                    }
                }

                if ($isNew) {
                    // Track for dedup within same import
                    if ($externalId) {
                        $existingByExtId[$externalId] = $user;
                    }
                    if ($email) {
                        $existingByEmail[strtolower($email)] = $user;
                    }
                    $imported++;

                    // Queue activation email for users with a real email and no prior send
                    if ($this->isRealEmail($user->getEmail()) && $user->getCaisseActivationSentAt() === null) {
                        $candidatesForActivation[] = $user;
                    }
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

        $activationsSent = 0;
        $activationErrors = 0;

        if (!$dryRun && !$skipActivationEmail && !empty($candidatesForActivation)) {
            foreach ($candidatesForActivation as $user) {
                try {
                    $token = $this->passwordReset->issueToken($user);
                    $this->emailService->sendCaisseActivationEmail($user, $token);
                    $user->setCaisseActivationSentAt(new \DateTimeImmutable());
                    $activationsSent++;
                } catch (\Throwable $e) {
                    $activationErrors++;
                    $this->logger->error('Failed to send caisse activation email', [
                        'email' => $user->getEmail(),
                        'error' => $e->getMessage(),
                    ]);
                }
            }
            $this->entityManager->flush();
        }

        $summary = [
            "Import clients caisse termine!",
            "Importes: {$imported}",
            "Mis a jour: {$updated}",
            "Ignores: {$skipped}",
            "Erreurs: {$errors}",
        ];
        if (!$dryRun && !$skipActivationEmail) {
            $summary[] = "Mails activation envoyes: {$activationsSent}";
            if ($activationErrors > 0) {
                $summary[] = "Mails activation en erreur: {$activationErrors}";
            }
        }

        $io->success($summary);

        return $errors > 0 ? Command::FAILURE : Command::SUCCESS;
    }

    private function isRealEmail(?string $email): bool
    {
        if (!$email) {
            return false;
        }
        if (preg_match('/^caisse-.*@placeholder\.local$/i', $email)) {
            return false;
        }
        return (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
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
}
