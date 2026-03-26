<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use KnpU\OAuth2ClientBundle\Client\ClientRegistry;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class GoogleAuthController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private JWTTokenManagerInterface $jwtManager
    ) {
    }

    #[Route('/api/connect/google', name: 'connect_google_start', methods: ['GET'])]
    public function connectAction(ClientRegistry $clientRegistry): Response
    {
        return $clientRegistry
            ->getClient('google')
            ->redirect([
                'openid', 'profile', 'email'
            ], []);
    }

    #[Route('/api/connect/google/check', name: 'connect_google_check', methods: ['GET'])]
    public function connectCheckAction(Request $request, ClientRegistry $clientRegistry): JsonResponse
    {
        try {
            $client = $clientRegistry->getClient('google');

            // Get the access token
            $accessToken = $client->getAccessToken();

            // Get user info from Google
            /** @var \League\OAuth2\Client\Provider\GoogleUser $googleUser */
            $googleUser = $client->fetchUserFromToken($accessToken);

            $email = $googleUser->getEmail();
            $firstName = $googleUser->getFirstName();
            $lastName = $googleUser->getLastName();

            // Check if user exists
            $user = $this->entityManager->getRepository(User::class)->findOneBy(['email' => $email]);

            // Create user if doesn't exist
            if (!$user) {
                $user = new User();
                $user->setEmail($email);
                $user->setFirstName($firstName ?? 'User');
                $user->setLastName($lastName ?? '');

                // Generate a random password for Google users
                $randomPassword = bin2hex(random_bytes(32));
                $user->setPassword($randomPassword);

                $user->setIsVerified(true); // Google users are pre-verified

                $this->entityManager->persist($user);
                $this->entityManager->flush();
            }

            // Update last login
            $user->setLastLoginAt(new \DateTimeImmutable());
            $this->entityManager->flush();

            // Generate JWT token
            $token = $this->jwtManager->create($user);

            // Redirect to frontend with token
            $frontendUrl = 'http://localhost:3005/auth/callback';
            return new JsonResponse([
                'redirect' => $frontendUrl . '?token=' . urlencode($token) .
                    '&user=' . urlencode(json_encode([
                        'id' => $user->getId(),
                        'email' => $user->getEmail(),
                        'firstname' => $user->getFirstName(),
                        'lastname' => $user->getLastName(),
                    ]))
            ]);

        } catch (\Exception $e) {
            return new JsonResponse([
                'error' => 'Authentication failed',
                'message' => $e->getMessage()
            ], Response::HTTP_BAD_REQUEST);
        }
    }
}
