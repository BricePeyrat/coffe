<?php

namespace App\Controller;

use App\Entity\User;
use App\Http\JsonRequestParser;
use App\Service\EmailService;
use App\Service\EmailVerificationService;
use App\Service\PasswordResetService;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;

class AuthenticationController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserPasswordHasherInterface $passwordHasher,
        private ValidatorInterface $validator,
        private JWTTokenManagerInterface $jwtManager,
        private PasswordResetService $passwordReset,
        private EmailService $emailService,
        private LoggerInterface $logger,
        private RateLimiterFactory $forgotPasswordIpLimiter,
        private RateLimiterFactory $forgotPasswordEmailLimiter,
        private EmailVerificationService $emailVerification,
    ) {
    }

    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function login(): JsonResponse
    {
        // This method will never be called because the request is intercepted by the security firewall
        // But we need this route to exist so Symfony routing can find it
        return $this->json(['message' => 'Login handled by security'], Response::HTTP_OK);
    }

    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function register(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);

        // Check if user already exists
        $existingUser = $this->entityManager->getRepository(User::class)->findOneBy([
            'email' => $data['email'] ?? null
        ]);

        if ($existingUser) {
            return $this->json(['message' => 'Un compte existe déjà avec cet email'], Response::HTTP_CONFLICT);
        }

        // Create new user
        $user = new User();
        $user->setEmail($data['email'] ?? '');
        $user->setFirstName($data['firstname'] ?? '');
        $user->setLastName($data['lastname'] ?? '');

        if (isset($data['phone'])) {
            $user->setPhone($data['phone']);
        }

        // Hash password
        if (isset($data['password'])) {
            $hashedPassword = $this->passwordHasher->hashPassword($user, $data['password']);
            $user->setPassword($hashedPassword);
        }

        // Validate user
        $errors = $this->validator->validate($user);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[$error->getPropertyPath()] = $error->getMessage();
            }
            return $this->json(['message' => 'Validation failed', 'errors' => $errorMessages], Response::HTTP_BAD_REQUEST);
        }

        // Save user
        $this->entityManager->persist($user);
        $this->entityManager->flush();

        // Issue email verification token + send mail (non-fatal if mailer down)
        try {
            $verifyToken = $this->emailVerification->issueToken($user);
            $this->entityManager->flush();
            $this->emailService->sendEmailVerification($user, $verifyToken);
        } catch (\Throwable $e) {
            $this->logger->error('Email verification send failed at register', [
                'email' => $user->getEmail(),
                'error' => $e->getMessage(),
            ]);
        }

        // Generate JWT token
        $token = $this->jwtManager->create($user);

        // Return user data and token
        return $this->json([
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'firstname' => $user->getFirstName(),
                'lastname' => $user->getLastName(),
            ],
            'token' => $token
        ], Response::HTTP_CREATED);
    }

    #[Route('/api/auth/forgot-password', name: 'api_auth_forgot_password', methods: ['POST'])]
    public function forgotPassword(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $email = $data['email'] ?? null;

        if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->json(['message' => 'Email invalide'], Response::HTTP_BAD_REQUEST);
        }

        // Rate limit: per-IP first (cheap), then per-email (avoids leaking existence via timing)
        $ipLimiter = $this->forgotPasswordIpLimiter->create($request->getClientIp() ?? 'unknown');
        if (!$ipLimiter->consume(1)->isAccepted()) {
            return $this->json(['message' => 'Trop de tentatives, reessayez plus tard.'], Response::HTTP_TOO_MANY_REQUESTS);
        }
        $emailLimiter = $this->forgotPasswordEmailLimiter->create(strtolower($email));
        if (!$emailLimiter->consume(1)->isAccepted()) {
            return $this->json(['message' => 'Trop de tentatives, reessayez plus tard.'], Response::HTTP_TOO_MANY_REQUESTS);
        }

        $user = $this->entityManager->getRepository(User::class)->findOneBy(['email' => $email]);

        // Idempotent silencieux : meme reponse si l'email n'existe pas (anti-enumeration)
        if ($user && $user->isActive()) {
            try {
                $token = $this->passwordReset->issueToken($user);
                $this->entityManager->flush();
                $this->emailService->sendPasswordResetEmail($user, $token);
            } catch (\Throwable $e) {
                $this->logger->error('Failed to send password reset email', [
                    'email' => $email,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return $this->json(['message' => 'Si un compte existe avec cet email, un lien de reinitialisation a ete envoye.'], Response::HTTP_OK);
    }

    #[Route('/api/auth/reset-password', name: 'api_auth_reset_password', methods: ['POST'])]
    public function resetPassword(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $token = $data['token'] ?? null;
        $password = $data['password'] ?? null;

        if (!$token || !is_string($token)) {
            return $this->json(['message' => 'Token manquant'], Response::HTTP_BAD_REQUEST);
        }

        if (!$password || !is_string($password) || strlen($password) < 8) {
            return $this->json(['message' => 'Le mot de passe doit contenir au moins 8 caracteres'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $user = $this->passwordReset->consumeToken($token, $password);
        } catch (\DomainException $e) {
            return $this->json(['message' => 'Lien invalide ou expire'], Response::HTTP_BAD_REQUEST);
        }

        $payload = [
            'message' => 'Mot de passe defini avec succes',
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'firstname' => $user->getFirstName(),
                'lastname' => $user->getLastName(),
            ],
        ];

        try {
            $payload['token'] = $this->jwtManager->create($user);
        } catch (\Throwable $e) {
            $this->logger->error('JWT generation after password reset failed', ['error' => $e->getMessage()]);
        }

        return $this->json($payload, Response::HTTP_OK);
    }

    #[Route('/api/auth/verify-email', name: 'api_auth_verify_email', methods: ['POST'])]
    public function verifyEmail(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $token = $data['token'] ?? null;

        if (!is_string($token) || $token === '') {
            return $this->json(['error' => 'Token manquant'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $user = $this->emailVerification->consumeToken($token);
        } catch (\DomainException $e) {
            return $this->json(['error' => 'Lien invalide ou expire'], Response::HTTP_BAD_REQUEST);
        }

        return $this->json([
            'message' => 'Email verifie',
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'isVerified' => true,
            ],
        ]);
    }

    #[Route('/api/auth/verify-email/send', name: 'api_auth_verify_email_send', methods: ['POST'])]
    public function resendVerificationEmail(): JsonResponse
    {
        /** @var User|null $user */
        $user = $this->getUser();
        if (!$user) {
            return $this->json(['error' => 'Non authentifie'], Response::HTTP_UNAUTHORIZED);
        }
        if ($user->isVerified()) {
            return $this->json(['message' => 'Email deja verifie']);
        }
        if (!$this->emailVerification->canResend($user)) {
            return $this->json(
                ['error' => 'Patientez 5 minutes avant de redemander un email'],
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        try {
            $token = $this->emailVerification->issueToken($user);
            $this->entityManager->flush();
            $this->emailService->sendEmailVerification($user, $token);
        } catch (\Throwable $e) {
            $this->logger->error('Email verification resend failed', ['error' => $e->getMessage()]);
            return $this->json(['error' => 'Envoi impossible'], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->json(['message' => 'Email envoye']);
    }
}
