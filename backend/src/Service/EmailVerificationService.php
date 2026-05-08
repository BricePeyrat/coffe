<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Issue / consume single-use email verification tokens.
 *
 * Mirrors PasswordResetService. Lives on its own field so a verify-email
 * token cannot be repurposed for password reset.
 */
final class EmailVerificationService
{
    public const TOKEN_TTL_SECONDS = 7 * 86400;       // 7 days
    public const RESEND_COOLDOWN_SECONDS = 5 * 60;     // 5 min anti-spam

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserRepository $users,
    ) {}

    public function issueToken(User $user): string
    {
        if ($user->getEmailVerifyToken() !== null) {
            $user->setEmailVerifyToken(null);
            $user->setEmailVerifyTokenExpiresAt(null);
            $this->em->flush();
        }

        $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        $user->setEmailVerifyToken($token);
        $user->setEmailVerifyTokenExpiresAt(new \DateTimeImmutable('+' . self::TOKEN_TTL_SECONDS . ' seconds'));
        $user->setEmailVerifySentAt(new \DateTimeImmutable());
        $this->em->persist($user);

        return $token;
    }

    public function consumeToken(string $token): User
    {
        $user = $this->users->findOneBy(['emailVerifyToken' => $token]);
        if (!$user) {
            throw new \DomainException('Invalid verification token');
        }

        $expiresAt = $user->getEmailVerifyTokenExpiresAt();
        if (!$expiresAt || $expiresAt < new \DateTimeImmutable()) {
            throw new \DomainException('Verification token expired');
        }

        $user->setIsVerified(true);
        $user->setEmailVerifyToken(null);
        $user->setEmailVerifyTokenExpiresAt(null);
        $this->em->flush();

        return $user;
    }

    public function canResend(User $user): bool
    {
        $sentAt = $user->getEmailVerifySentAt();
        if (!$sentAt) {
            return true;
        }
        $elapsed = (new \DateTimeImmutable())->getTimestamp() - $sentAt->getTimestamp();
        return $elapsed >= self::RESEND_COOLDOWN_SECONDS;
    }
}
