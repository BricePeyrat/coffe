# PR1 — Email Verification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Send a verification email at register and add a UI banner that prompts unverified users to confirm, with the existing JWT-based auth flow remaining unchanged.

**Architecture:** Mirrors the existing PasswordResetService pattern (token + expires_at on User, single-use, anti-spam throttling). Three new fields on `user` table, one new service, three new controller routes, one Twig template, one frontend page, one banner component. Login is **not** blocked when `isVerified=false` — only soft-gated (no newsletter, no loyalty later in M2).

**Tech Stack:** Symfony 6.4, API Platform 4.1, LexikJWT, Doctrine PostgreSQL, Symfony Mailer + Mailpit, Twig email templates. Frontend: Next.js 14 app router, Zustand auth store. Tests: curl smoke tests (PHPUnit infra is deferred per audit Phase 4.1).

**Spec:** `docs/superpowers/specs/2026-05-08-milestone-1-foundations-design.md` (section B)

---

## File Structure

**Backend (create):**
- `backend/migrations/Version20260508100000.php` — adds 3 columns + unique index on `user`
- `backend/src/Service/EmailVerificationService.php` — issue/consume token + canResend gate
- `backend/templates/emails/email_verification.html.twig` — HTML email body

**Backend (modify):**
- `backend/src/Entity/User.php` — 3 new fields with getters/setters
- `backend/src/Service/EmailService.php` — add `sendEmailVerification()` method
- `backend/src/Controller/AuthenticationController.php` — hook in register + 2 new routes
- `backend/config/packages/security.yaml` — 1 public route + 1 authenticated

**Frontend (create):**
- `frontend/app/verify-email/page.tsx` — reads ?token=, calls API, shows result
- `frontend/components/UnverifiedEmailBanner.tsx` — top-of-page nag for unverified users

**Frontend (modify):**
- `frontend/lib/auth-store.ts` — add `isVerified` to User type, add `refreshUser()` method
- `frontend/app/layout.tsx` — mount the banner once

**Tests:**
- `tests/smoke/pr1-email-verification.sh` — bash smoke test script using curl + Mailpit API

---

## Task 1: Add migration for email_verify_* columns on user

**Files:**
- Create: `backend/migrations/Version20260508100000.php`

- [ ] **Step 1: Write the migration**

Create `backend/migrations/Version20260508100000.php` with:

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: Email verification fields on user (PR1 Milestone 1).
 *
 * Mirrors the password reset token pattern (Version20260507000000) — separate
 * fields so an email-verify token can never be repurposed as a password reset.
 */
final class Version20260508100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add email_verify_token, email_verify_token_expires_at, email_verify_sent_at on user';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "user" ADD email_verify_token VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "user" ADD email_verify_token_expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "user" ADD email_verify_sent_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_user_email_verify_token ON "user" (email_verify_token)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX UNIQ_user_email_verify_token');
        $this->addSql('ALTER TABLE "user" DROP email_verify_token');
        $this->addSql('ALTER TABLE "user" DROP email_verify_token_expires_at');
        $this->addSql('ALTER TABLE "user" DROP email_verify_sent_at');
    }
}
```

- [ ] **Step 2: Run migration**

```bash
docker exec teabrew_php php bin/console doctrine:migrations:migrate -n
```

Expected: `[OK] Successfully migrated to version: DoctrineMigrations\Version20260508100000`

- [ ] **Step 3: Verify columns exist**

```bash
docker exec teabrew_php php -r '
$dsn = parse_url(getenv("DATABASE_URL"));
$pdo = new PDO("pgsql:host=".$dsn["host"].";port=".$dsn["port"].";dbname=".ltrim($dsn["path"],"/"), $dsn["user"], $dsn["pass"]);
foreach ($pdo->query("SELECT column_name FROM information_schema.columns WHERE table_name = '\''user'\'' AND column_name LIKE '\''email_verify%'\''") as $r) echo $r["column_name"]."\n";
'
```

Expected: 3 lines printed (`email_verify_token`, `email_verify_token_expires_at`, `email_verify_sent_at`).

- [ ] **Step 4: Commit**

```bash
git add backend/migrations/Version20260508100000.php
git commit -m "feat(pr1): migration adds email_verify fields to user"
```

---

## Task 2: Add fields + accessors on User entity

**Files:**
- Modify: `backend/src/Entity/User.php` (add 3 properties, 6 accessors after `lastLoginAt`)

- [ ] **Step 1: Add properties**

In `backend/src/Entity/User.php`, after the existing `caisseActivationSentAt` field (around line 110), add:

```php
    #[ORM\Column(length: 64, nullable: true, unique: true)]
    private ?string $emailVerifyToken = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $emailVerifyTokenExpiresAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $emailVerifySentAt = null;
```

- [ ] **Step 2: Add accessors**

After the existing `getCaisseActivationSentAt` / `setCaisseActivationSentAt` methods, add:

```php
    public function getEmailVerifyToken(): ?string
    {
        return $this->emailVerifyToken;
    }

    public function setEmailVerifyToken(?string $emailVerifyToken): static
    {
        $this->emailVerifyToken = $emailVerifyToken;
        return $this;
    }

    public function getEmailVerifyTokenExpiresAt(): ?\DateTimeImmutable
    {
        return $this->emailVerifyTokenExpiresAt;
    }

    public function setEmailVerifyTokenExpiresAt(?\DateTimeImmutable $expiresAt): static
    {
        $this->emailVerifyTokenExpiresAt = $expiresAt;
        return $this;
    }

    public function getEmailVerifySentAt(): ?\DateTimeImmutable
    {
        return $this->emailVerifySentAt;
    }

    public function setEmailVerifySentAt(?\DateTimeImmutable $sentAt): static
    {
        $this->emailVerifySentAt = $sentAt;
        return $this;
    }
```

- [ ] **Step 3: Verify lint + cache rebuild**

```bash
docker exec teabrew_php php -l src/Entity/User.php
docker exec teabrew_php php bin/console cache:clear --env=prod
```

Expected: `No syntax errors detected` + `[OK] Cache for the "prod" environment ... was successfully cleared.`

- [ ] **Step 4: Commit**

```bash
git add backend/src/Entity/User.php
git commit -m "feat(pr1): add email_verify_* fields and accessors on User entity"
```

---

## Task 3: Implement EmailVerificationService

**Files:**
- Create: `backend/src/Service/EmailVerificationService.php`

- [ ] **Step 1: Write smoke test (curl will exercise this via routes later)**

Create the test placeholder file `tests/smoke/pr1-email-verification.sh`:

```bash
mkdir -p /Users/bricepeyrat/Project/claude-coffee/tests/smoke
cat > /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr1-email-verification.sh <<'EOF'
#!/usr/bin/env bash
# PR1 smoke tests — run after all Tasks complete.
# Each test asserts a single behavior; failure prints the offending HTTP code.
set -euo pipefail

API=http://localhost:3112/api
EMAIL="pr1-smoke-$(date +%s)@spireat.fr"

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

# T1: register sends verification email
RESP=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/register" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"Password123!\",\"firstname\":\"Smoke\",\"lastname\":\"Test\"}")
assert_code "$RESP" 201 "register"

sleep 1
COUNT=$(curl -s "http://localhost:8027/api/v1/messages?limit=10" | python3 -c "
import json,sys
msgs = json.load(sys.stdin).get('messages', [])
print(sum(1 for m in msgs for t in m.get('To', []) if t.get('Address') == '$EMAIL'))
")
[ "$COUNT" -ge 1 ] || { echo "FAIL: expected verification email in Mailpit, got $COUNT"; exit 1; }
echo "OK: verification email delivered"

echo ""
echo "All PR1 smoke tests passed."
EOF
chmod +x /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr1-email-verification.sh
```

- [ ] **Step 2: Run smoke test (must FAIL — service not built yet)**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr1-email-verification.sh
```

Expected: FAIL — register may succeed (201) but no verification email is sent yet, so the Mailpit assertion fails.

- [ ] **Step 3: Create the service**

Create `backend/src/Service/EmailVerificationService.php`:

```php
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
```

- [ ] **Step 4: Verify lint**

```bash
docker exec teabrew_php php -l src/Service/EmailVerificationService.php
```

Expected: `No syntax errors detected in src/Service/EmailVerificationService.php`

- [ ] **Step 5: Commit**

```bash
git add backend/src/Service/EmailVerificationService.php tests/smoke/pr1-email-verification.sh
git commit -m "feat(pr1): EmailVerificationService with token + resend cooldown"
```

---

## Task 4: Add Twig template for the verification email

**Files:**
- Create: `backend/templates/emails/email_verification.html.twig`

- [ ] **Step 1: Create the template**

Mirrors the visual style of `caisse_activation.html.twig`. Create `backend/templates/emails/email_verification.html.twig`:

```twig
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifiez votre email</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F9F5F0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #2D2926;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9F5F0;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">

                    <tr>
                        <td style="background-color: #2D2926; padding: 32px 40px; text-align: center;">
                            <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #C17F3B; letter-spacing: 2px;">La Brulerie</h1>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding: 40px 40px 24px;">
                            <h2 style="margin: 0 0 12px; font-size: 22px; color: #2D2926;">Bonjour {{ firstName }},</h2>
                            <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #5A5450;">
                                Merci pour votre inscription. Pour finaliser la creation de votre compte, confirmez votre adresse email en cliquant sur le bouton ci-dessous. Le lien est valable 7 jours.
                            </p>

                            <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 24px auto;">
                                <tr>
                                    <td align="center" style="background-color: #C17F3B; border-radius: 4px;">
                                        <a href="{{ verifyUrl }}" style="display: inline-block; padding: 14px 32px; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none; letter-spacing: 0.5px;">
                                            Verifier mon email
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 32px 0 0; font-size: 13px; line-height: 1.6; color: #888;">
                                Si le bouton ne fonctionne pas, copiez ce lien :<br>
                                <a href="{{ verifyUrl }}" style="color: #C17F3B; word-break: break-all;">{{ verifyUrl }}</a>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color: #F9F5F0; padding: 24px 40px; text-align: center; border-top: 1px solid #E8DFD3;">
                            <p style="margin: 0; font-size: 12px; color: #888;">
                                Si vous n'etes pas a l'origine de cette inscription, ignorez ce message.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add backend/templates/emails/email_verification.html.twig
git commit -m "feat(pr1): twig template for email verification mail"
```

---

## Task 5: Extend EmailService with sendEmailVerification

**Files:**
- Modify: `backend/src/Service/EmailService.php` (add method between existing methods)

- [ ] **Step 1: Add the method**

In `backend/src/Service/EmailService.php`, immediately after `sendCaisseActivationEmail()` (around line 33), insert:

```php
    public function sendEmailVerification(User $user, string $verifyToken): void
    {
        $email = (new TemplatedEmail())
            ->from(new Address('contact@spireat.fr', 'La Brulerie'))
            ->to($user->getEmail())
            ->subject('Verifiez votre email - La Brulerie')
            ->htmlTemplate('emails/email_verification.html.twig')
            ->context([
                'firstName' => $user->getFirstName(),
                'verifyUrl' => rtrim($this->frontendUrl, '/') . '/verify-email?token=' . $verifyToken,
            ]);

        $this->mailer->send($email);
    }
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Service/EmailService.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Service/EmailService.php
git commit -m "feat(pr1): EmailService.sendEmailVerification method"
```

---

## Task 6: Hook into register + add 2 verify routes in AuthenticationController

**Files:**
- Modify: `backend/src/Controller/AuthenticationController.php`

- [ ] **Step 1: Add use statement**

In `backend/src/Controller/AuthenticationController.php`, add to the existing `use` block:

```php
use App\Service\EmailVerificationService;
```

- [ ] **Step 2: Inject the service in constructor**

Modify the constructor to add the new dependency. Find the existing block:

```php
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
    ) {
    }
```

Replace with:

```php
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
```

- [ ] **Step 3: Hook in register**

In the `register()` method, immediately after `$this->entityManager->flush();` (just before the JWT creation), insert:

```php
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
```

- [ ] **Step 4: Add the verify-email POST route**

At the end of the class (before the closing `}`), add:

```php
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
```

- [ ] **Step 5: Verify lint + cache clear**

```bash
docker exec teabrew_php php -l src/Controller/AuthenticationController.php
docker exec teabrew_php php bin/console cache:clear --env=prod
```

Expected: `No syntax errors detected` + `[OK] Cache ... successfully cleared.`

- [ ] **Step 6: Commit**

```bash
git add backend/src/Controller/AuthenticationController.php
git commit -m "feat(pr1): register hooks email verification + 2 verify-email routes"
```

---

## Task 7: Open the new public route in security.yaml

**Files:**
- Modify: `backend/config/packages/security.yaml`

- [ ] **Step 1: Add public access entry**

Find the existing block (around lines 41–45):

```yaml
        - { path: ^/api/login, roles: PUBLIC_ACCESS }
        - { path: ^/api/register, roles: PUBLIC_ACCESS }
        - { path: ^/api/auth/forgot-password, roles: PUBLIC_ACCESS, methods: [POST] }
        - { path: ^/api/auth/reset-password, roles: PUBLIC_ACCESS, methods: [POST] }
        - { path: ^/api/connect/google, roles: PUBLIC_ACCESS }
```

Insert one new line after `reset-password`:

```yaml
        - { path: ^/api/auth/verify-email$, roles: PUBLIC_ACCESS, methods: [POST] }
```

(The `$` anchor matters — without it the rule would also match `/api/auth/verify-email/send` which we want authenticated.)

- [ ] **Step 2: Cache clear + verify route registration**

```bash
docker exec teabrew_php php bin/console cache:clear --env=prod
docker exec teabrew_php php bin/console debug:router 2>&1 | grep verify-email
```

Expected output (2 routes):

```
  api_auth_verify_email                             POST       ANY      ANY    /api/auth/verify-email
  api_auth_verify_email_send                        POST       ANY      ANY    /api/auth/verify-email/send
```

- [ ] **Step 3: Run smoke test (mail must now arrive)**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr1-email-verification.sh
```

Expected: `OK: register (201)` and `OK: verification email delivered` and `All PR1 smoke tests passed.`

- [ ] **Step 4: Test verify-email route end-to-end manually**

```bash
docker exec teabrew_php php -r '
$dsn = parse_url(getenv("DATABASE_URL"));
$pdo = new PDO("pgsql:host=".$dsn["host"].";port=".$dsn["port"].";dbname=".ltrim($dsn["path"],"/"), $dsn["user"], $dsn["pass"]);
$stmt = $pdo->query("SELECT email_verify_token, is_verified FROM \"user\" WHERE email LIKE '\''pr1-smoke-%@spireat.fr'\'' ORDER BY id DESC LIMIT 1");
$row = $stmt->fetch(PDO::FETCH_ASSOC);
echo "token=".$row["email_verify_token"]."\nis_verified=".$row["is_verified"]."\n";
'
```

Save the token, then:

```bash
TOKEN="<paste token from above>"
curl -s -X POST http://localhost:3112/api/auth/verify-email \
  -H 'Content-Type: application/json' \
  -d "{\"token\":\"$TOKEN\"}"
```

Expected: `{"message":"Email verifie","user":{"id":...,"email":"pr1-smoke-...","isVerified":true}}`

Then re-query the DB — `is_verified=1`, `email_verify_token=NULL`.

- [ ] **Step 5: Commit**

```bash
git add backend/config/packages/security.yaml
git commit -m "feat(pr1): open POST /api/auth/verify-email to public access"
```

---

## Task 8: Frontend — add isVerified to auth-store + refreshUser method

**Files:**
- Modify: `frontend/lib/auth-store.ts`

- [ ] **Step 1: Add isVerified field to User type**

Find the existing `User` interface (around line 52):

```ts
interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  roles?: string[];
}
```

Replace with:

```ts
interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  roles?: string[];
  isVerified?: boolean;
}
```

- [ ] **Step 2: Add refreshUser method to AuthState type**

Find the existing `AuthState` interface (around line 60). Add a new line:

```ts
  refreshUser: () => Promise<void>;
```

immediately after `getTokenRemainingTime: () => number | null;`

- [ ] **Step 3: Implement refreshUser in the store**

In the `create<AuthState>()` block, after the existing `getTokenRemainingTime` method, add:

```ts
      refreshUser: async () => {
        const { token, user } = get();
        if (!token || !user) return;
        try {
          const res = await fetch(`${API_URL}/users/${user.id}`, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
          });
          if (!res.ok) return;
          const fresh = await res.json();
          set((state) => ({
            user: state.user ? {
              ...state.user,
              isVerified: fresh.isVerified,
            } : null,
          }));
        } catch {
          // silent — refresh is best-effort
        }
      },
```

- [ ] **Step 4: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 5: Commit**

```bash
git add frontend/lib/auth-store.ts
git commit -m "feat(pr1): auth store exposes isVerified + refreshUser()"
```

---

## Task 9: Frontend — /verify-email page

**Files:**
- Create: `frontend/app/verify-email/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';

type Status = 'pending' | 'success' | 'error';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const refreshUser = useAuthStore((s) => s.refreshUser);

  const [status, setStatus] = useState<Status>('pending');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Lien invalide. Demandez un nouveau lien depuis votre compte.');
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
    fetch(`${apiUrl}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Lien invalide ou expire');
        setStatus('success');
        // Refresh user state so banner disappears
        refreshUser().catch(() => {});
      })
      .catch((err) => {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Une erreur est survenue');
      });
  }, [token, refreshUser]);

  return (
    <main className="min-h-screen bg-crema flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-soft p-8 text-center">
        <Link href="/" className="inline-flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center">
            <i className="fas fa-mug-hot text-white text-lg" aria-hidden="true"></i>
          </div>
          <span className="font-display text-2xl text-espresso">La Brûlerie</span>
        </Link>

        {status === 'pending' && (
          <>
            <div className="w-12 h-12 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-6" />
            <p className="text-muted">Vérification en cours…</p>
          </>
        )}

        {status === 'success' && (
          <>
            <i className="fas fa-circle-check text-success text-5xl mb-4" aria-hidden="true"></i>
            <h1 className="font-display text-3xl text-espresso mb-2">Email vérifié</h1>
            <p className="text-muted mb-6">Votre compte est désormais actif. Bienvenue !</p>
            <Link href="/account" className="btn-primary inline-block px-6 py-3">
              Aller à mon compte
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <i className="fas fa-circle-exclamation text-error text-5xl mb-4" aria-hidden="true"></i>
            <h1 className="font-display text-3xl text-espresso mb-2">Vérification impossible</h1>
            <p className="text-muted mb-6">{errorMessage}</p>
            <Link href="/account" className="btn-primary inline-block px-6 py-3">
              Mon compte
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-crema" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
```

- [ ] **Step 2: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 3: Manual smoke**

Open in browser: `http://localhost:3111/verify-email?token=invalid_xxx` → expect "Vérification impossible".

Then take a fresh token from the DB (Task 7 step 4 method) and visit `http://localhost:3111/verify-email?token=<real>` → expect "Email vérifié".

- [ ] **Step 4: Commit**

```bash
git add frontend/app/verify-email/page.tsx
git commit -m "feat(pr1): /verify-email page consumes token via API"
```

---

## Task 10: Frontend — UnverifiedEmailBanner component + mount in layout

**Files:**
- Create: `frontend/components/UnverifiedEmailBanner.tsx`
- Modify: `frontend/app/layout.tsx`

- [ ] **Step 1: Create the banner**

Create `frontend/components/UnverifiedEmailBanner.tsx`:

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/auth-store';

export default function UnverifiedEmailBanner() {
  const { user, isAuthenticated, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isAuthenticated || !user || user.isVerified) {
    return null;
  }

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    setFeedback(null);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
    try {
      const res = await fetch(`${apiUrl}/auth/verify-email/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data.error || 'Envoi impossible');
      } else {
        setFeedback(data.message || 'Email envoyé');
      }
    } catch {
      setFeedback('Envoi impossible');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-caramel/10 border-b border-caramel/30 text-espresso text-sm">
      <div className="container mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <i className="fas fa-envelope text-caramel" aria-hidden="true"></i>
          <span>
            Vérifiez votre adresse email pour activer toutes les fonctionnalités de votre compte.
          </span>
        </div>
        <div className="flex items-center gap-3">
          {feedback && <span className="text-xs text-muted">{feedback}</span>}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="px-3 py-1.5 bg-caramel text-white rounded-lg hover:bg-copper transition-colors disabled:opacity-60"
          >
            {resending ? 'Envoi…' : 'Renvoyer le lien'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Mount in layout**

Read `frontend/app/layout.tsx` first to find the right insertion point. Find the `<body>` block (or the wrapper component that holds the entire app). Insert `<UnverifiedEmailBanner />` immediately inside the top-level page wrapper, BEFORE the page content but AFTER any header.

If `layout.tsx` looks like:

```tsx
import './globals.css';
// ... other imports ...

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-crema font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
```

Modify it to:

```tsx
import './globals.css';
import UnverifiedEmailBanner from '@/components/UnverifiedEmailBanner';
// ... other imports ...

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-crema font-sans antialiased">
        <UnverifiedEmailBanner />
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 4: Manual smoke**

1. Register a new account at `/register` → token email sent.
2. Reload any page → the orange banner should appear at the top.
3. Click "Renvoyer le lien" → 200 first time, 429 if clicked again within 5 min.
4. Visit `/verify-email?token=<from DB>` → success → reload → banner is gone (refreshUser flips `isVerified`).

- [ ] **Step 5: Commit**

```bash
git add frontend/components/UnverifiedEmailBanner.tsx frontend/app/layout.tsx
git commit -m "feat(pr1): UnverifiedEmailBanner mounted in root layout"
```

---

## Task 11: Final smoke + acceptance check

- [ ] **Step 1: Run the smoke script end-to-end**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr1-email-verification.sh
```

Expected: `All PR1 smoke tests passed.`

- [ ] **Step 2: Manual acceptance against the spec**

Walk through the 5 acceptance tests from the spec section B:

1. **Register → email reçu** : create user via `/register`, see Mailpit at `http://localhost:8027` show one email to that address with subject "Verifiez votre email - La Brulerie". ✅
2. **Click link → isVerified=true** : visit the link, see success page, query DB → `is_verified=1`, `email_verify_token=NULL`. ✅
3. **Login pré-vérif** : a freshly registered user can login → JWT issued normally → banner visible at top. ✅
4. **Resend < 5 min** : click "Renvoyer le lien" twice within a minute → second click shows "Patientez 5 minutes...". ✅
5. **Token expiré** : manually expire the token in DB (`UPDATE "user" SET email_verify_token_expires_at = '2020-01-01' WHERE email_verify_token = '...'`), then visit `/verify-email?token=...` → "Lien invalide ou expire". ✅

- [ ] **Step 3: Open PR**

```bash
git push -u origin <branch>
gh pr create --title "PR1: email verification flow" --body "$(cat <<'EOF'
## Summary
- New EmailVerificationService following PasswordResetService pattern
- Register hook sends verification email; login is NOT blocked when unverified
- /verify-email page consumes token, banner prompts resend in non-verified sessions
- 5-minute resend cooldown to prevent mailbox spam

## Files
- Backend: 1 migration, 1 service, 1 template, 3 modified files
- Frontend: 1 page, 1 banner, 1 modified store, 1 modified layout

## Test plan
- [x] Run `tests/smoke/pr1-email-verification.sh` → passes
- [x] Manual: register → mail in Mailpit → click link → banner disappears
- [x] Manual: resend cooldown returns 429 within 5 min
- [x] Manual: expired token returns 400

## Out of scope
- Real PHPUnit tests (audit Phase 4.1 chantier dédié)
- Loyalty / newsletter gating on isVerified (Milestone 2)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

---

## Self-Review

**Spec coverage** (against `2026-05-08-milestone-1-foundations-design.md` section B):

| Spec requirement | Task |
|---|---|
| Migration adds 3 fields + unique index | Task 1 |
| User entity has fields + accessors | Task 2 |
| EmailVerificationService.issueToken / consumeToken / canResend | Task 3 |
| Twig template for verification email | Task 4 |
| EmailService.sendEmailVerification | Task 5 |
| Register hook | Task 6 step 3 |
| POST /api/auth/verify-email (public) | Task 6 step 4 + Task 7 |
| POST /api/auth/verify-email/send (auth + cooldown) | Task 6 step 4 |
| /verify-email frontend page | Task 9 |
| UnverifiedEmailBanner component | Task 10 |
| Auth store exposes isVerified + refresh | Task 8 |
| 5 acceptance tests pass | Task 11 step 2 |

All requirements covered.

**Placeholder scan**: no TBDs, every code block is complete.

**Type consistency**: `User::isVerified` exists pre-migration (legacy column from `is_verified`); the new fields use `emailVerify*` prefix throughout backend and `isVerified` on the frontend type. Service method names (`issueToken`, `consumeToken`, `canResend`) consistent across Tasks 3, 6, and 11.

---

## Plan complete

Saved to `docs/superpowers/plans/2026-05-08-pr1-email-verification.md`. Sister plans for PR2 (wishlist) and PR3 (codes promo) follow the same structure and are independent — they can be executed in any order, in parallel by separate agents if desired.

Two execution options:

**1. Subagent-Driven (recommended)** — Dispatch a fresh subagent per task, review between tasks, fast iteration.

**2. Inline Execution** — Execute tasks in this session via executing-plans skill, batch checkpoints for review.
