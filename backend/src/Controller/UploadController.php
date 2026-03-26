<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\String\Slugger\SluggerInterface;

#[Route('/api/upload')]
class UploadController extends AbstractController
{
    private string $uploadsDirectory;

    public function __construct(
        private SluggerInterface $slugger
    ) {
        $this->uploadsDirectory = __DIR__ . '/../../public/uploads/products';
    }

    #[Route('/image', name: 'api_upload_image', methods: ['POST'])]
    public function uploadImage(Request $request): JsonResponse
    {
        $file = $request->files->get('image');

        if (!$file) {
            return $this->json(['error' => 'No file uploaded'], Response::HTTP_BAD_REQUEST);
        }

        // Validate file type
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!in_array($file->getMimeType(), $allowedMimeTypes)) {
            return $this->json([
                'error' => 'Invalid file type. Allowed: JPG, PNG, GIF, WEBP'
            ], Response::HTTP_BAD_REQUEST);
        }

        // Validate file size (max 5MB)
        $maxSize = 5 * 1024 * 1024;
        if ($file->getSize() > $maxSize) {
            return $this->json([
                'error' => 'File too large. Maximum size: 5MB'
            ], Response::HTTP_BAD_REQUEST);
        }

        // Create unique filename
        $originalFilename = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $safeFilename = $this->slugger->slug($originalFilename);
        $extension = $file->guessExtension() ?? 'jpg';
        $newFilename = $safeFilename . '-' . uniqid() . '.' . $extension;

        // Ensure directory exists
        if (!is_dir($this->uploadsDirectory)) {
            mkdir($this->uploadsDirectory, 0755, true);
        }

        try {
            $file->move($this->uploadsDirectory, $newFilename);
        } catch (\Exception $e) {
            return $this->json([
                'error' => 'Failed to upload file: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        // Return the URL path to the uploaded image
        $imageUrl = '/uploads/products/' . $newFilename;

        return $this->json([
            'success' => true,
            'url' => $imageUrl,
            'filename' => $newFilename
        ]);
    }

    #[Route('/image/{filename}', name: 'api_delete_image', methods: ['DELETE'])]
    public function deleteImage(string $filename): JsonResponse
    {
        // Sanitize filename to prevent directory traversal
        $filename = basename($filename);
        $filepath = $this->uploadsDirectory . '/' . $filename;

        if (!file_exists($filepath)) {
            return $this->json(['error' => 'File not found'], Response::HTTP_NOT_FOUND);
        }

        try {
            unlink($filepath);
        } catch (\Exception $e) {
            return $this->json([
                'error' => 'Failed to delete file'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json([
            'success' => true,
            'message' => 'File deleted successfully'
        ]);
    }
}
