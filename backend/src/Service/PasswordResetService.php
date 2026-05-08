<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class PasswordResetService
{
    public const DEFAULT_TTL = 604800; // 7 days

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserRepository $users,
        private readonly UserPasswordHasherInterface $hasher,
    ) {}

    /**
     * Issue a single-use reset token for the given user. Persists user (caller flushes if needed).
     */
    public function issueToken(User $user, int $ttlSeconds = self::DEFAULT_TTL): string
    {
        // Explicitly revoke any prior unconsumed token before issuing a new one.
        // Without this, an attacker who had grabbed an old token (e.g. from email)
        // could still use it during its TTL window.
        if ($user->getResetToken() !== null) {
            $user->setResetToken(null);
            $user->setResetTokenExpiresAt(null);
            $this->em->flush();
        }

        $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        $user->setResetToken($token);
        $user->setResetTokenExpiresAt(new \DateTimeImmutable('+' . $ttlSeconds . ' seconds'));
        $this->em->persist($user);

        return $token;
    }

    /**
     * Consume a reset token and set the new password. Throws if token unknown or expired.
     */
    public function consumeToken(string $token, string $newPassword): User
    {
        $user = $this->users->findOneBy(['resetToken' => $token]);
        if (!$user) {
            throw new \DomainException('Invalid reset token');
        }

        $expiresAt = $user->getResetTokenExpiresAt();
        if (!$expiresAt || $expiresAt < new \DateTimeImmutable()) {
            throw new \DomainException('Reset token expired');
        }

        $user->setPassword($this->hasher->hashPassword($user, $newPassword));
        $user->setResetToken(null);
        $user->setResetTokenExpiresAt(null);
        $user->setIsActive(true);

        $this->em->flush();

        return $user;
    }
}
