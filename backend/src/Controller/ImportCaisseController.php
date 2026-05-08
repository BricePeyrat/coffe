<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Process\Process;

#[Route('/api/admin/import/caisse')]
class ImportCaisseController extends AbstractController
{
    private const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

    private string $uploadDir;

    public function __construct(string $projectDir)
    {
        $this->uploadDir = $projectDir . '/var/import';
    }

    #[Route('/upload', name: 'import_caisse_upload', methods: ['POST'])]
    public function upload(Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        /** @var UploadedFile|null $file */
        $file = $request->files->get('file');
        $type = $request->request->get('type', 'products'); // products, customers, sales
        $dryRun = $request->request->getBoolean('dryRun', false);
        $update = $request->request->getBoolean('update', false);

        if (!$file) {
            return $this->json(['error' => 'Aucun fichier fourni'], Response::HTTP_BAD_REQUEST);
        }

        if ($file->getClientOriginalExtension() !== 'csv') {
            return $this->json(['error' => 'Format invalide, CSV attendu'], Response::HTTP_BAD_REQUEST);
        }

        if ($file->getSize() > self::MAX_UPLOAD_BYTES) {
            return $this->json(
                ['error' => 'Fichier trop volumineux (max ' . (self::MAX_UPLOAD_BYTES / (1024 * 1024)) . ' MB)'],
                Response::HTTP_REQUEST_ENTITY_TOO_LARGE
            );
        }

        $validTypes = ['products', 'customers', 'sales'];
        if (!in_array($type, $validTypes, true)) {
            return $this->json(['error' => 'Type invalide: ' . $type], Response::HTTP_BAD_REQUEST);
        }

        // Create upload directory if needed
        if (!is_dir($this->uploadDir)) {
            mkdir($this->uploadDir, 0775, true);
        }

        // Save uploaded file
        $filename = $type . '_' . date('Ymd_His') . '.csv';
        $file->move($this->uploadDir, $filename);
        $filePath = $this->uploadDir . '/' . $filename;

        // Map type to command
        $commandMap = [
            'products' => 'app:import-caisse-products',
            'customers' => 'app:import-caisse-customers',
            'sales' => 'app:import-caisse-sales',
        ];

        $command = ['php', 'bin/console', $commandMap[$type], $filePath];
        if ($dryRun) {
            $command[] = '--dry-run';
        }
        if ($update && $type !== 'sales') {
            $command[] = '--update';
        }

        $process = new Process($command, dirname($this->uploadDir . '/../'));
        $process->setTimeout(300); // 5 minutes max
        $process->run();

        $output = $process->getOutput();
        $errorOutput = $process->getErrorOutput();
        $success = $process->isSuccessful();

        // Parse output for stats
        $stats = $this->parseCommandOutput($output);

        return $this->json([
            'success' => $success,
            'type' => $type,
            'file' => $filename,
            'dryRun' => $dryRun,
            'stats' => $stats,
            'output' => $output,
            'errors' => $errorOutput ?: null,
        ], $success ? Response::HTTP_OK : Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    #[Route('/types', name: 'import_caisse_types', methods: ['GET'])]
    public function types(): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        return $this->json([
            'types' => [
                [
                    'id' => 'products',
                    'label' => 'Produits',
                    'description' => 'Import du catalogue produits depuis la caisse (CSV)',
                    'columns' => 'ID, Nom, Prix TTC, TVA, Famille, Fournisseur...',
                ],
                [
                    'id' => 'customers',
                    'label' => 'Clients',
                    'description' => 'Import des clients depuis la caisse (CSV)',
                    'columns' => 'ID, Nom, Prenom, Email, Telephone, Adresse...',
                ],
                [
                    'id' => 'sales',
                    'label' => 'Ventes',
                    'description' => 'Import des ventes/tickets depuis la caisse (CSV)',
                    'columns' => 'Date, Numero Ticket, Produit, Prix, Quantite, Client...',
                ],
            ],
        ]);
    }

    private function parseCommandOutput(string $output): array
    {
        $stats = [];
        if (preg_match('/Import[eé]s?\s*:\s*(\d+)/i', $output, $m)) {
            $stats['imported'] = (int) $m[1];
        }
        if (preg_match('/Mis a jour\s*:\s*(\d+)/i', $output, $m)) {
            $stats['updated'] = (int) $m[1];
        }
        if (preg_match('/Ignor[eé]s?\s*:\s*(\d+)/i', $output, $m)) {
            $stats['skipped'] = (int) $m[1];
        }
        if (preg_match('/Erreurs?\s*:\s*(\d+)/i', $output, $m)) {
            $stats['errors'] = (int) $m[1];
        }
        if (preg_match('/Commandes?\s+cr[eé][eé]s?\s*:\s*(\d+)/i', $output, $m)) {
            $stats['orders_created'] = (int) $m[1];
        }
        if (preg_match('/Lignes?\s+cr[eé][eé]s?\s*:\s*(\d+)/i', $output, $m)) {
            $stats['lines_created'] = (int) $m[1];
        }
        if (preg_match('/clients?\s+resolus?\s*.*?(\d+)\s+nouveau/i', $output, $m)) {
            $stats['customers_created'] = (int) $m[1];
        }
        return $stats;
    }
}
