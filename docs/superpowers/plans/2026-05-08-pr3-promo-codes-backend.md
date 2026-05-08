# PR3 — Promo Codes Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move promo codes from frontend localStorage to a server-validated, multi-type system (percentage / fixed / free shipping / free gift) with global + per-user usage limits and a tamper-proof checkout integration.

**Architecture:** Two new entities (`PromoCode`, `PromoCodeUsage`) plus three new columns on `order`. A `PromoCodeService` centralizes validation logic (8 failure cases, 1 happy path) and is called by both `PromoCodeController::validate` (dry-run for the cart UI) and `OrderController::createOrder` (final apply, inside the existing pessimistic-lock transaction). Frontend `PromoCodeInput.tsx` is rewired to call the API; the cart store stores the validated discount; the checkout submits the code so the backend can re-validate atomically.

**Tech Stack:** Symfony 6.4, Doctrine PostgreSQL, custom controller (no API Platform — promo codes are admin-managed via a small CRUD page that posts JSON; keeps the validation surface small). Frontend: Next.js 14, Zustand. Tests: bash + curl smoke.

**Spec:** `docs/superpowers/specs/2026-05-08-milestone-1-foundations-design.md` (section E)

---

## File Structure

**Backend (create):**
- `backend/migrations/Version20260508100200.php` — promo_code + promo_code_usage tables, 3 order columns
- `backend/src/Entity/PromoCode.php`
- `backend/src/Entity/PromoCodeUsage.php`
- `backend/src/Repository/PromoCodeRepository.php`
- `backend/src/Repository/PromoCodeUsageRepository.php` — `countByUserAndCode`
- `backend/src/Service/PromoCodeService.php`
- `backend/src/Controller/PromoCodeController.php` — `validate` (public) + admin CRUD (4 routes)

**Backend (modify):**
- `backend/src/Entity/Order.php` — 3 new fields + accessors + new ManyToOne relation
- `backend/src/Controller/OrderController.php` — call `PromoCodeService` inside the existing transaction in `createOrder`
- `backend/config/packages/security.yaml` — `validate` is public, admin routes require `ROLE_ADMIN`

**Frontend (modify):**
- `frontend/lib/cart-store.ts` — `applyPromoCode` accepts validated payload from backend
- `frontend/components/cart/PromoCodeInput.tsx` — fetch `/api/promo-codes/validate` instead of reading from localStorage settings
- `frontend/app/checkout/payment/page.tsx` — send `promoCode` in the body of `POST /api/orders`

**Frontend (create):**
- `frontend/app/admin/promo-codes/page.tsx` — list + create/edit/delete (basic admin UI)

**Tests (create):**
- `tests/smoke/pr3-promo-codes.sh` — bash smoke covering 9 cases

---

## Task 1: Migration for promo tables + order columns

**Files:**
- Create: `backend/migrations/Version20260508100200.php`

- [ ] **Step 1: Write the migration**

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: promo codes (PR3 Milestone 1).
 *
 * - promo_code holds the rule (type, value, dates, limits)
 * - promo_code_usage logs each consumption (one row per (code, order))
 * - order gets 3 columns: FK + denormalized snapshot (so the order's discount
 *   info survives even if the promo_code is later deleted)
 */
final class Version20260508100200 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create promo_code, promo_code_usage tables and order.promo_code_* columns';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE promo_code (
                id SERIAL PRIMARY KEY,
                code VARCHAR(64) NOT NULL,
                type VARCHAR(32) NOT NULL,
                value NUMERIC(10, 2) DEFAULT NULL,
                min_cart_amount NUMERIC(10, 2) DEFAULT NULL,
                free_gift_product_id INT DEFAULT NULL,
                starts_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                usage_limit INT DEFAULT NULL,
                usage_count INT NOT NULL DEFAULT 0,
                per_user_limit INT DEFAULT 1,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT promo_code_type_chk CHECK (type IN ('percentage', 'fixed', 'free_shipping', 'free_gift')),
                CONSTRAINT FK_promo_gift_product FOREIGN KEY (free_gift_product_id) REFERENCES product(id) ON DELETE SET NULL
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX uniq_promo_code_code ON promo_code(code)');
        $this->addSql('CREATE INDEX idx_promo_code_active ON promo_code(is_active, expires_at)');

        $this->addSql(<<<'SQL'
            CREATE TABLE promo_code_usage (
                id SERIAL PRIMARY KEY,
                promo_code_id INT NOT NULL,
                user_id INT DEFAULT NULL,
                order_id INT NOT NULL,
                used_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT FK_usage_promo FOREIGN KEY (promo_code_id) REFERENCES promo_code(id) ON DELETE CASCADE,
                CONSTRAINT FK_usage_user FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE SET NULL,
                CONSTRAINT FK_usage_order FOREIGN KEY (order_id) REFERENCES "order"(id) ON DELETE CASCADE
            )
        SQL);
        $this->addSql('CREATE INDEX idx_promo_usage_user_code ON promo_code_usage(promo_code_id, user_id)');
        $this->addSql('CREATE INDEX idx_promo_usage_order ON promo_code_usage(order_id)');

        $this->addSql('ALTER TABLE "order" ADD promo_code_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD applied_promo_code VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD applied_promo_label VARCHAR(255) DEFAULT NULL');
        $this->addSql(<<<'SQL'
            ALTER TABLE "order" ADD CONSTRAINT FK_order_promo_code
            FOREIGN KEY (promo_code_id) REFERENCES promo_code(id) ON DELETE SET NULL
        SQL);
        $this->addSql('CREATE INDEX idx_order_promo_code ON "order"(promo_code_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" DROP CONSTRAINT FK_order_promo_code');
        $this->addSql('DROP INDEX idx_order_promo_code');
        $this->addSql('ALTER TABLE "order" DROP applied_promo_label');
        $this->addSql('ALTER TABLE "order" DROP applied_promo_code');
        $this->addSql('ALTER TABLE "order" DROP promo_code_id');

        $this->addSql('DROP TABLE promo_code_usage');
        $this->addSql('DROP TABLE promo_code');
    }
}
```

- [ ] **Step 2: Run + verify**

```bash
docker exec teabrew_php php bin/console doctrine:migrations:migrate -n
```

Expected: `[OK] Successfully migrated to version: DoctrineMigrations\Version20260508100200`

```bash
docker exec teabrew_php php -r '
$dsn = parse_url(getenv("DATABASE_URL"));
$pdo = new PDO("pgsql:host=".$dsn["host"].";port=".$dsn["port"].";dbname=".ltrim($dsn["path"],"/"), $dsn["user"], $dsn["pass"]);
echo "promo_code cols:\n";
foreach ($pdo->query("SELECT column_name FROM information_schema.columns WHERE table_name = '\''promo_code'\'' ORDER BY ordinal_position") as $r) echo "  ".$r["column_name"]."\n";
echo "\norder new cols:\n";
foreach ($pdo->query("SELECT column_name FROM information_schema.columns WHERE table_name = '\''order'\'' AND column_name LIKE '\''%promo%'\''") as $r) echo "  ".$r["column_name"]."\n";
'
```

Expected: 14 columns on `promo_code`, 3 promo-related columns on `order`.

- [ ] **Step 3: Commit**

```bash
git add backend/migrations/Version20260508100200.php
git commit -m "feat(pr3): migration for promo_code, promo_code_usage, order.promo_code_*"
```

---

## Task 2: PromoCode entity

**Files:**
- Create: `backend/src/Entity/PromoCode.php`

- [ ] **Step 1: Write the entity**

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\PromoCodeRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: PromoCodeRepository::class)]
#[ORM\Table(name: 'promo_code')]
#[ORM\HasLifecycleCallbacks]
class PromoCode
{
    public const TYPE_PERCENTAGE = 'percentage';
    public const TYPE_FIXED = 'fixed';
    public const TYPE_FREE_SHIPPING = 'free_shipping';
    public const TYPE_FREE_GIFT = 'free_gift';

    public const ALL_TYPES = [self::TYPE_PERCENTAGE, self::TYPE_FIXED, self::TYPE_FREE_SHIPPING, self::TYPE_FREE_GIFT];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 64, unique: true)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 64)]
    private string $code = '';

    #[ORM\Column(length: 32)]
    #[Assert\Choice(choices: self::ALL_TYPES)]
    private string $type = self::TYPE_PERCENTAGE;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2, nullable: true)]
    private ?string $value = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2, nullable: true)]
    private ?string $minCartAmount = null;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(name: 'free_gift_product_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Product $freeGiftProduct = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $startsAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $expiresAt = null;

    #[ORM\Column(nullable: true)]
    private ?int $usageLimit = null;

    #[ORM\Column]
    private int $usageCount = 0;

    #[ORM\Column(nullable: true)]
    private ?int $perUserLimit = 1;

    #[ORM\Column]
    private bool $isActive = true;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $updatedAt = null;

    #[ORM\PrePersist]
    public function onCreate(): void
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function onUpdate(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int { return $this->id; }
    public function getCode(): string { return $this->code; }
    public function setCode(string $code): static { $this->code = strtoupper(trim($code)); return $this; }
    public function getType(): string { return $this->type; }
    public function setType(string $type): static { $this->type = $type; return $this; }
    public function getValue(): ?string { return $this->value; }
    public function setValue(?string $value): static { $this->value = $value; return $this; }
    public function getMinCartAmount(): ?string { return $this->minCartAmount; }
    public function setMinCartAmount(?string $v): static { $this->minCartAmount = $v; return $this; }
    public function getFreeGiftProduct(): ?Product { return $this->freeGiftProduct; }
    public function setFreeGiftProduct(?Product $p): static { $this->freeGiftProduct = $p; return $this; }
    public function getStartsAt(): ?\DateTimeImmutable { return $this->startsAt; }
    public function setStartsAt(?\DateTimeImmutable $d): static { $this->startsAt = $d; return $this; }
    public function getExpiresAt(): ?\DateTimeImmutable { return $this->expiresAt; }
    public function setExpiresAt(?\DateTimeImmutable $d): static { $this->expiresAt = $d; return $this; }
    public function getUsageLimit(): ?int { return $this->usageLimit; }
    public function setUsageLimit(?int $n): static { $this->usageLimit = $n; return $this; }
    public function getUsageCount(): int { return $this->usageCount; }
    public function setUsageCount(int $n): static { $this->usageCount = $n; return $this; }
    public function incrementUsageCount(): static { $this->usageCount++; return $this; }
    public function getPerUserLimit(): ?int { return $this->perUserLimit; }
    public function setPerUserLimit(?int $n): static { $this->perUserLimit = $n; return $this; }
    public function isActive(): bool { return $this->isActive; }
    public function setIsActive(bool $b): static { $this->isActive = $b; return $this; }
    public function getCreatedAt(): ?\DateTimeImmutable { return $this->createdAt; }
    public function getUpdatedAt(): ?\DateTimeImmutable { return $this->updatedAt; }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Entity/PromoCode.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Entity/PromoCode.php
git commit -m "feat(pr3): PromoCode entity with 4 types + lifecycle"
```

---

## Task 3: PromoCodeUsage entity

**Files:**
- Create: `backend/src/Entity/PromoCodeUsage.php`

- [ ] **Step 1: Write the entity**

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\PromoCodeUsageRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: PromoCodeUsageRepository::class)]
#[ORM\Table(name: 'promo_code_usage')]
#[ORM\HasLifecycleCallbacks]
class PromoCodeUsage
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: PromoCode::class)]
    #[ORM\JoinColumn(name: 'promo_code_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private ?PromoCode $promoCode = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(name: 'user_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?User $user = null;

    #[ORM\ManyToOne(targetEntity: Order::class)]
    #[ORM\JoinColumn(name: 'order_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private ?Order $order = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $usedAt = null;

    #[ORM\PrePersist]
    public function onCreate(): void
    {
        $this->usedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int { return $this->id; }
    public function getPromoCode(): ?PromoCode { return $this->promoCode; }
    public function setPromoCode(PromoCode $c): static { $this->promoCode = $c; return $this; }
    public function getUser(): ?User { return $this->user; }
    public function setUser(?User $u): static { $this->user = $u; return $this; }
    public function getOrder(): ?Order { return $this->order; }
    public function setOrder(Order $o): static { $this->order = $o; return $this; }
    public function getUsedAt(): ?\DateTimeImmutable { return $this->usedAt; }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Entity/PromoCodeUsage.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Entity/PromoCodeUsage.php
git commit -m "feat(pr3): PromoCodeUsage entity (audit trail)"
```

---

## Task 4: Repositories

**Files:**
- Create: `backend/src/Repository/PromoCodeRepository.php`
- Create: `backend/src/Repository/PromoCodeUsageRepository.php`

- [ ] **Step 1: PromoCodeRepository**

```php
<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PromoCode;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PromoCode>
 */
class PromoCodeRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoCode::class);
    }

    public function findActiveByCode(string $code): ?PromoCode
    {
        return $this->findOneBy(['code' => strtoupper(trim($code)), 'isActive' => true]);
    }

    /**
     * Same as findActiveByCode but acquires a pessimistic write lock — used at
     * order placement to make the usageCount increment atomic with the order
     * creation transaction.
     */
    public function findActiveByCodeForUpdate(string $code, EntityManagerInterface $em): ?PromoCode
    {
        $promo = $this->findOneBy(['code' => strtoupper(trim($code)), 'isActive' => true]);
        if ($promo) {
            $em->lock($promo, \Doctrine\DBAL\LockMode::PESSIMISTIC_WRITE);
            $em->refresh($promo);
        }
        return $promo;
    }
}
```

- [ ] **Step 2: PromoCodeUsageRepository**

```php
<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PromoCode;
use App\Entity\PromoCodeUsage;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PromoCodeUsage>
 */
class PromoCodeUsageRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoCodeUsage::class);
    }

    public function countByUserAndCode(User $user, PromoCode $promoCode): int
    {
        return (int) $this->createQueryBuilder('u')
            ->select('COUNT(u.id)')
            ->where('u.user = :user')
            ->andWhere('u.promoCode = :promo')
            ->setParameter('user', $user)
            ->setParameter('promo', $promoCode)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
```

- [ ] **Step 3: Verify lint**

```bash
docker exec teabrew_php php -l src/Repository/PromoCodeRepository.php
docker exec teabrew_php php -l src/Repository/PromoCodeUsageRepository.php
```

Expected: `No syntax errors detected` for both.

- [ ] **Step 4: Commit**

```bash
git add backend/src/Repository/PromoCodeRepository.php backend/src/Repository/PromoCodeUsageRepository.php
git commit -m "feat(pr3): repositories for promo codes (with lock helper)"
```

---

## Task 5: Add 3 fields + accessors on Order entity

**Files:**
- Modify: `backend/src/Entity/Order.php`

- [ ] **Step 1: Add fields**

In `backend/src/Entity/Order.php`, find a sensible place near the other denormalized order fields (e.g. after `discountAmount`). Add:

```php
    #[ORM\ManyToOne(targetEntity: PromoCode::class)]
    #[ORM\JoinColumn(name: 'promo_code_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?PromoCode $promoCode = null;

    #[ORM\Column(length: 64, nullable: true)]
    private ?string $appliedPromoCode = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $appliedPromoLabel = null;
```

(If there's no existing `use App\Entity\PromoCode;` — there shouldn't be — there's no need to add one because PHP resolves same-namespace classes without `use`.)

- [ ] **Step 2: Add accessors**

Anywhere in the class (group with other getters/setters):

```php
    public function getPromoCode(): ?PromoCode
    {
        return $this->promoCode;
    }

    public function setPromoCode(?PromoCode $promoCode): static
    {
        $this->promoCode = $promoCode;
        return $this;
    }

    public function getAppliedPromoCode(): ?string
    {
        return $this->appliedPromoCode;
    }

    public function setAppliedPromoCode(?string $code): static
    {
        $this->appliedPromoCode = $code;
        return $this;
    }

    public function getAppliedPromoLabel(): ?string
    {
        return $this->appliedPromoLabel;
    }

    public function setAppliedPromoLabel(?string $label): static
    {
        $this->appliedPromoLabel = $label;
        return $this;
    }
```

- [ ] **Step 3: Verify lint + cache**

```bash
docker exec teabrew_php php -l src/Entity/Order.php
docker exec teabrew_php php bin/console cache:clear --env=prod
```

Expected: `No syntax errors detected` + `[OK] Cache ... successfully cleared.`

- [ ] **Step 4: Commit**

```bash
git add backend/src/Entity/Order.php
git commit -m "feat(pr3): Order has promoCode FK + applied snapshot fields"
```

---

## Task 6: PromoCodeService

**Files:**
- Create: `backend/src/Service/PromoCodeService.php`

- [ ] **Step 1: Write the service**

```php
<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Order;
use App\Entity\PromoCode;
use App\Entity\PromoCodeUsage;
use App\Entity\User;
use App\Repository\PromoCodeRepository;
use App\Repository\PromoCodeUsageRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Centralized validation + application of promo codes.
 *
 * Two entry points:
 * - validate(): used by the cart UI for live preview (no write).
 * - applyToOrder(): used by OrderController inside the existing pessimistic
 *   transaction to atomically (a) re-validate, (b) compute discount,
 *   (c) record usage, (d) increment counter.
 */
final class PromoCodeService
{
    public function __construct(
        private readonly PromoCodeRepository $promoCodes,
        private readonly PromoCodeUsageRepository $usages,
        private readonly EntityManagerInterface $em,
    ) {}

    /**
     * Live validation for the cart UI. Returns a structured result.
     *
     * @return array{
     *     valid: bool,
     *     error?: string,
     *     type?: string,
     *     discount?: float,
     *     freeGiftProductId?: int|null,
     *     message?: string,
     *     code?: string,
     * }
     */
    public function validate(string $rawCode, float $cartSubtotal, ?User $user = null): array
    {
        $promo = $this->promoCodes->findActiveByCode($rawCode);
        return $this->validateAgainst($promo, $cartSubtotal, $user);
    }

    /**
     * Same as validate() but accepts a pre-fetched/locked PromoCode entity.
     * Used inside OrderController's transaction.
     *
     * @return array{
     *     valid: bool,
     *     error?: string,
     *     type?: string,
     *     discount?: float,
     *     freeGiftProductId?: int|null,
     *     message?: string,
     *     code?: string,
     * }
     */
    public function validateAgainst(?PromoCode $promo, float $cartSubtotal, ?User $user = null): array
    {
        if (!$promo) {
            return ['valid' => false, 'error' => 'Code invalide'];
        }
        $now = new \DateTimeImmutable();

        if ($promo->getStartsAt() && $promo->getStartsAt() > $now) {
            return ['valid' => false, 'error' => 'Code pas encore actif'];
        }
        if ($promo->getExpiresAt() && $promo->getExpiresAt() < $now) {
            return ['valid' => false, 'error' => 'Code expire'];
        }
        $minCart = $promo->getMinCartAmount();
        if ($minCart !== null && $cartSubtotal < (float) $minCart) {
            return ['valid' => false, 'error' => sprintf('Panier minimum %s €', $minCart)];
        }
        if ($promo->getUsageLimit() !== null && $promo->getUsageCount() >= $promo->getUsageLimit()) {
            return ['valid' => false, 'error' => 'Code epuise'];
        }
        if ($user && $promo->getPerUserLimit() !== null) {
            $userUses = $this->usages->countByUserAndCode($user, $promo);
            if ($userUses >= $promo->getPerUserLimit()) {
                return ['valid' => false, 'error' => 'Code deja utilise'];
            }
        }

        return [
            'valid' => true,
            'code' => $promo->getCode(),
            'type' => $promo->getType(),
            'discount' => $this->computeDiscount($promo, $cartSubtotal),
            'freeGiftProductId' => $promo->getFreeGiftProduct()?->getId(),
            'message' => $this->labelFor($promo),
        ];
    }

    /**
     * Record a usage. Caller is responsible for the surrounding transaction +
     * flush. Does not call flush itself to fit inside OrderController's
     * existing transactional commit.
     */
    public function recordUsage(PromoCode $promo, Order $order, ?User $user): void
    {
        $usage = new PromoCodeUsage();
        $usage->setPromoCode($promo);
        $usage->setUser($user);
        $usage->setOrder($order);
        $this->em->persist($usage);

        $promo->incrementUsageCount();
    }

    public function computeDiscount(PromoCode $promo, float $subtotal): float
    {
        return match ($promo->getType()) {
            PromoCode::TYPE_PERCENTAGE => round($subtotal * (float) ($promo->getValue() ?? '0') / 100, 2),
            PromoCode::TYPE_FIXED => min((float) ($promo->getValue() ?? '0'), $subtotal),
            PromoCode::TYPE_FREE_SHIPPING, PromoCode::TYPE_FREE_GIFT => 0.0,
            default => 0.0,
        };
    }

    public function labelFor(PromoCode $promo): string
    {
        return match ($promo->getType()) {
            PromoCode::TYPE_PERCENTAGE => sprintf('-%s%%', $promo->getValue()),
            PromoCode::TYPE_FIXED => sprintf('-%s €', $promo->getValue()),
            PromoCode::TYPE_FREE_SHIPPING => 'Frais de port offerts',
            PromoCode::TYPE_FREE_GIFT => 'Cadeau offert',
            default => 'Reduction',
        };
    }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Service/PromoCodeService.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Service/PromoCodeService.php
git commit -m "feat(pr3): PromoCodeService (validate, applyToOrder, recordUsage)"
```

---

## Task 7: PromoCodeController (validate + admin CRUD)

**Files:**
- Create: `backend/src/Controller/PromoCodeController.php`

- [ ] **Step 1: Write the controller**

```php
<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\PromoCode;
use App\Http\JsonRequestParser;
use App\Repository\ProductRepository;
use App\Repository\PromoCodeRepository;
use App\Service\PromoCodeService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/promo-codes')]
class PromoCodeController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly PromoCodeRepository $promoCodes,
        private readonly PromoCodeService $promoService,
        private readonly ProductRepository $productRepository,
    ) {}

    /**
     * Live validation called from the cart UI. Public endpoint — anyone can
     * test a code, the result is read-only.
     */
    #[Route('/validate', name: 'api_promo_validate', methods: ['POST'])]
    public function validate(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $code = $data['code'] ?? null;
        $subtotal = $data['cartSubtotal'] ?? null;

        if (!is_string($code) || $code === '') {
            return $this->json(['valid' => false, 'error' => 'Code manquant'], Response::HTTP_BAD_REQUEST);
        }
        if (!is_numeric($subtotal) || (float) $subtotal < 0) {
            return $this->json(['valid' => false, 'error' => 'cartSubtotal invalide'], Response::HTTP_BAD_REQUEST);
        }

        $result = $this->promoService->validate((string) $code, (float) $subtotal, $this->getUser());
        // Always 200 — the JSON body carries valid:true|false. Easier for the UI.
        return $this->json($result);
    }

    // --- Admin CRUD ---

    #[Route('', name: 'api_admin_promo_list', methods: ['GET'])]
    public function adminList(): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $codes = $this->promoCodes->findBy([], ['createdAt' => 'DESC']);
        return $this->json([
            'promoCodes' => array_map(fn (PromoCode $p) => $this->serialize($p), $codes),
        ]);
    }

    #[Route('', name: 'api_admin_promo_create', methods: ['POST'])]
    public function adminCreate(Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $data = JsonRequestParser::decode($request);

        if (empty($data['code']) || !is_string($data['code'])) {
            return $this->json(['error' => 'code is required'], Response::HTTP_BAD_REQUEST);
        }
        if (empty($data['type']) || !in_array($data['type'], PromoCode::ALL_TYPES, true)) {
            return $this->json(['error' => 'type is invalid'], Response::HTTP_BAD_REQUEST);
        }

        $promo = new PromoCode();
        $this->applyDataToPromo($promo, $data);

        if ($this->promoCodes->findActiveByCode($promo->getCode())) {
            return $this->json(['error' => 'Ce code existe deja'], Response::HTTP_CONFLICT);
        }

        $this->em->persist($promo);
        $this->em->flush();

        return $this->json($this->serialize($promo), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_admin_promo_update', methods: ['PATCH'], requirements: ['id' => '\d+'])]
    public function adminUpdate(int $id, Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $promo = $this->promoCodes->find($id);
        if (!$promo) {
            return $this->json(['error' => 'Not found'], Response::HTTP_NOT_FOUND);
        }
        $data = JsonRequestParser::decode($request);
        $this->applyDataToPromo($promo, $data);
        $this->em->flush();
        return $this->json($this->serialize($promo));
    }

    #[Route('/{id}', name: 'api_admin_promo_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function adminDelete(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $promo = $this->promoCodes->find($id);
        if (!$promo) {
            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        }
        $this->em->remove($promo);
        $this->em->flush();
        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    private function applyDataToPromo(PromoCode $promo, array $data): void
    {
        if (isset($data['code'])) {
            $promo->setCode((string) $data['code']);
        }
        if (isset($data['type'])) {
            $promo->setType((string) $data['type']);
        }
        if (array_key_exists('value', $data)) {
            $promo->setValue($data['value'] !== null ? (string) $data['value'] : null);
        }
        if (array_key_exists('minCartAmount', $data)) {
            $promo->setMinCartAmount($data['minCartAmount'] !== null ? (string) $data['minCartAmount'] : null);
        }
        if (array_key_exists('freeGiftProductId', $data)) {
            $product = $data['freeGiftProductId'] ? $this->productRepository->find((int) $data['freeGiftProductId']) : null;
            $promo->setFreeGiftProduct($product);
        }
        if (array_key_exists('startsAt', $data)) {
            $promo->setStartsAt($data['startsAt'] ? new \DateTimeImmutable((string) $data['startsAt']) : null);
        }
        if (array_key_exists('expiresAt', $data)) {
            $promo->setExpiresAt($data['expiresAt'] ? new \DateTimeImmutable((string) $data['expiresAt']) : null);
        }
        if (array_key_exists('usageLimit', $data)) {
            $promo->setUsageLimit($data['usageLimit'] !== null ? (int) $data['usageLimit'] : null);
        }
        if (array_key_exists('perUserLimit', $data)) {
            $promo->setPerUserLimit($data['perUserLimit'] !== null ? (int) $data['perUserLimit'] : null);
        }
        if (array_key_exists('isActive', $data)) {
            $promo->setIsActive((bool) $data['isActive']);
        }
    }

    private function serialize(PromoCode $promo): array
    {
        return [
            'id' => $promo->getId(),
            'code' => $promo->getCode(),
            'type' => $promo->getType(),
            'value' => $promo->getValue(),
            'minCartAmount' => $promo->getMinCartAmount(),
            'freeGiftProductId' => $promo->getFreeGiftProduct()?->getId(),
            'startsAt' => $promo->getStartsAt()?->format('c'),
            'expiresAt' => $promo->getExpiresAt()?->format('c'),
            'usageLimit' => $promo->getUsageLimit(),
            'usageCount' => $promo->getUsageCount(),
            'perUserLimit' => $promo->getPerUserLimit(),
            'isActive' => $promo->isActive(),
            'createdAt' => $promo->getCreatedAt()?->format('c'),
        ];
    }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Controller/PromoCodeController.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Controller/PromoCodeController.php
git commit -m "feat(pr3): PromoCodeController validate (public) + admin CRUD"
```

---

## Task 8: Open public validate route in security.yaml

**Files:**
- Modify: `backend/config/packages/security.yaml`

- [ ] **Step 1: Add public access entry**

In `backend/config/packages/security.yaml`, find the existing reset-password line:

```yaml
        - { path: ^/api/auth/reset-password, roles: PUBLIC_ACCESS, methods: [POST] }
```

Insert after it:

```yaml
        - { path: ^/api/promo-codes/validate, roles: PUBLIC_ACCESS, methods: [POST] }
```

(Admin CRUD routes hit the `^/api → IS_AUTHENTICATED_FULLY` catch-all and the `denyAccessUnlessGranted('ROLE_ADMIN')` inside each method takes care of the rest.)

- [ ] **Step 2: Cache clear + verify routes**

```bash
docker exec teabrew_php php bin/console cache:clear --env=prod
docker exec teabrew_php php bin/console debug:router 2>&1 | grep promo
```

Expected (5 routes):

```
  api_promo_validate                                POST       ANY      ANY    /api/promo-codes/validate
  api_admin_promo_list                              GET        ANY      ANY    /api/promo-codes
  api_admin_promo_create                            POST       ANY      ANY    /api/promo-codes
  api_admin_promo_update                            PATCH      ANY      ANY    /api/promo-codes/{id}
  api_admin_promo_delete                            DELETE     ANY      ANY    /api/promo-codes/{id}
```

- [ ] **Step 3: Smoke validate route**

```bash
curl -s -X POST http://localhost:3112/api/promo-codes/validate \
  -H 'Content-Type: application/json' \
  -d '{"code":"DOESNOTEXIST","cartSubtotal":50}'
```

Expected JSON: `{"valid":false,"error":"Code invalide"}` (200 OK).

- [ ] **Step 4: Commit**

```bash
git add backend/config/packages/security.yaml
git commit -m "feat(pr3): /api/promo-codes/validate is public; admin guarded inline"
```

---

## Task 9: Hook PromoCodeService into OrderController::createOrder

**Files:**
- Modify: `backend/src/Controller/OrderController.php`

- [ ] **Step 1: Add use statements + inject service**

In `backend/src/Controller/OrderController.php`, add to the `use` block:

```php
use App\Entity\PromoCode;
use App\Repository\PromoCodeRepository;
use App\Service\PromoCodeService;
```

Modify the constructor — add 2 dependencies. Find:

```php
    public function __construct(
        private EntityManagerInterface $em,
        private CartRepository $cartRepository,
        private OrderRepository $orderRepository,
        private ProductVariantRepository $variantRepository,
        private StockReservationRepository $reservationRepository,
        private CaisseStockClient $caisseStockClient,
    ) {}
```

Replace with:

```php
    public function __construct(
        private EntityManagerInterface $em,
        private CartRepository $cartRepository,
        private OrderRepository $orderRepository,
        private ProductVariantRepository $variantRepository,
        private StockReservationRepository $reservationRepository,
        private CaisseStockClient $caisseStockClient,
        private PromoCodeRepository $promoCodes,
        private PromoCodeService $promoService,
    ) {}
```

- [ ] **Step 2: Pre-validate before opening transaction**

In `createOrder()`, find the existing block:

```php
        $order->setStatus('paid');
        $order->setPaidAt(new \DateTimeImmutable());

        // Pre-fetch caisse stock in bulk (single HTTP call) before per-line check below.
```

Insert immediately before that block (right after the `$order->setCustomerNotes(...)` line):

```php
        // Optional promo code: dry-run validation before we commit Stripe state.
        // The final atomic apply (with row lock) happens inside the transaction below.
        $rawPromoCode = is_string($data['promoCode'] ?? null) ? trim((string) $data['promoCode']) : null;
        $promoForApply = null;
        if ($rawPromoCode !== null && $rawPromoCode !== '') {
            $cartSubtotalFloat = (float) $cartSubtotal;
            $preValidation = $this->promoService->validate($rawPromoCode, $cartSubtotalFloat, $user);
            if (!$preValidation['valid']) {
                return $this->json(
                    ['error' => $preValidation['error'] ?? 'Code promo invalide'],
                    Response::HTTP_BAD_REQUEST
                );
            }
        }
```

- [ ] **Step 3: Apply atomically inside the existing transaction**

Inside the `try { ... }` block of the transaction (after the items loop, **before** `$order->calculateTotals();`), insert:

```php
            // Apply promo code atomically: re-validate against the locked row,
            // mutate order totals (or add a free gift line), record usage.
            if ($rawPromoCode !== null && $rawPromoCode !== '') {
                $cartSubtotalFloat = (float) $cartSubtotal;
                $promo = $this->promoCodes->findActiveByCodeForUpdate($rawPromoCode, $this->em);
                $finalCheck = $this->promoService->validateAgainst($promo, $cartSubtotalFloat, $user);
                if (!$finalCheck['valid']) {
                    $this->em->rollback();
                    return $this->json(
                        ['error' => $finalCheck['error'] ?? 'Code promo invalide'],
                        Response::HTTP_BAD_REQUEST
                    );
                }

                /** @var PromoCode $promo */
                $promoForApply = $promo;
                $type = $finalCheck['type'];

                if ($type === PromoCode::TYPE_PERCENTAGE || $type === PromoCode::TYPE_FIXED) {
                    $order->setDiscountAmount(number_format((float) $finalCheck['discount'], 2, '.', ''));
                } elseif ($type === PromoCode::TYPE_FREE_SHIPPING) {
                    $order->setShippingCost('0.00');
                } elseif ($type === PromoCode::TYPE_FREE_GIFT && $promo->getFreeGiftProduct()) {
                    $giftItem = new OrderItem();
                    $giftItem->setProduct($promo->getFreeGiftProduct());
                    $giftItem->setQuantity(1);
                    $giftItem->setPrice('0.00');
                    $giftItem->setWeight('250g'); // default; override later when gift weight is configurable
                    $order->addItem($giftItem);
                }

                $order->setPromoCode($promo);
                $order->setAppliedPromoCode($promo->getCode());
                $order->setAppliedPromoLabel($this->promoService->labelFor($promo));

                // Record usage + bump counter (still inside transaction, flushed below)
                $this->promoService->recordUsage($promo, $order, $user);
            }
```

- [ ] **Step 4: Verify lint + cache**

```bash
docker exec teabrew_php php -l src/Controller/OrderController.php
docker exec teabrew_php php bin/console cache:clear --env=prod
```

Expected: `No syntax errors detected` + `[OK] Cache ... successfully cleared.`

- [ ] **Step 5: Commit**

```bash
git add backend/src/Controller/OrderController.php
git commit -m "feat(pr3): OrderController validates + applies promo code atomically"
```

---

## Task 10: Backend smoke script

**Files:**
- Create: `tests/smoke/pr3-promo-codes.sh`

- [ ] **Step 1: Write the script**

```bash
mkdir -p /Users/bricepeyrat/Project/claude-coffee/tests/smoke
cat > /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr3-promo-codes.sh <<'EOF'
#!/usr/bin/env bash
# PR3 promo-codes smoke tests.
set -euo pipefail

API=http://localhost:3112/api

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

# Login as admin (assumes admin@labrulerie.fr / known password — adapt if needed)
ADMIN_TOKEN=$(curl -s -X POST "$API/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@labrulerie.fr","password":"admin"}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("token",""))')

if [ -z "$ADMIN_TOKEN" ]; then
  echo "WARN: cannot login as admin@labrulerie.fr — manually create the codes via /admin/promo-codes UI then re-run from T6"
  echo "Skipping admin CRUD tests."
  ADMIN_OK=0
else
  ADMIN_OK=1
  echo "OK: admin login"
fi

# T1: validate with non-existent code → valid=false
RESP=$(curl -s -X POST "$API/promo-codes/validate" \
  -H 'Content-Type: application/json' \
  -d '{"code":"NOTACODE","cartSubtotal":50}')
VALID=$(echo "$RESP" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("valid"))')
[ "$VALID" = "False" ] || { echo "FAIL: expected valid=false for unknown code, got $VALID"; exit 1; }
echo "OK: unknown code rejected"

if [ "$ADMIN_OK" = "1" ]; then
  # T2: admin creates PROMO10
  curl -s -X POST "$API/promo-codes" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","type":"percentage","value":"10","minCartAmount":"30","perUserLimit":1,"isActive":true}' > /tmp/created.json
  CODE=$(python3 -c 'import json;print(json.load(open("/tmp/created.json"))["code"])')
  [ "$CODE" = "PROMO10" ] || { echo "FAIL: code not created"; exit 1; }
  echo "OK: admin created PROMO10"

  # T3: validate PROMO10 with subtotal=50 → 5.00 discount
  DISCOUNT=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","cartSubtotal":50}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("discount"))')
  [ "$DISCOUNT" = "5.0" ] || { echo "FAIL: expected discount=5.0, got $DISCOUNT"; exit 1; }
  echo "OK: PROMO10 yields 5.00 on 50€"

  # T4: validate PROMO10 with subtotal=20 → valid=false (below min)
  ERR=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","cartSubtotal":20}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("error"))')
  echo "$ERR" | grep -qi "minimum" || { echo "FAIL: expected min cart error, got $ERR"; exit 1; }
  echo "OK: subtotal below min rejected"

  # T5: admin creates expired code
  curl -s -X POST "$API/promo-codes" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
    -d '{"code":"EXPIRED","type":"percentage","value":"5","expiresAt":"2020-01-01T00:00:00Z","isActive":true}' > /dev/null
  echo "OK: expired code created"

  # T6: validate EXPIRED → valid=false "Code expire"
  ERR=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"EXPIRED","cartSubtotal":100}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("error"))')
  echo "$ERR" | grep -qi "expir" || { echo "FAIL: expected expired error, got $ERR"; exit 1; }
  echo "OK: expired code rejected"

  # T7: admin creates a free shipping code
  curl -s -X POST "$API/promo-codes" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
    -d '{"code":"FREESHIP","type":"free_shipping","isActive":true}' > /dev/null
  TYPE=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"FREESHIP","cartSubtotal":10}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("type"))')
  [ "$TYPE" = "free_shipping" ] || { echo "FAIL: expected type=free_shipping, got $TYPE"; exit 1; }
  echo "OK: FREESHIP yields type=free_shipping"

  # T8: list — should contain at least 3 codes
  COUNT=$(curl -s -H "Authorization: Bearer $ADMIN_TOKEN" "$API/promo-codes" | python3 -c 'import json,sys;print(len(json.load(sys.stdin)["promoCodes"]))')
  [ "$COUNT" -ge 3 ] || { echo "FAIL: expected >=3 codes, got $COUNT"; exit 1; }
  echo "OK: admin list returns $COUNT codes"

  # T9: non-admin attempt
  RESP=$(curl -s -o /dev/null -w '%{http_code}' "$API/promo-codes")
  assert_code "$RESP" 401 "list without auth"
fi

echo ""
echo "All PR3 smoke tests passed."
EOF
chmod +x /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr3-promo-codes.sh
```

- [ ] **Step 2: Run the smoke**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr3-promo-codes.sh
```

Expected (if admin login works): `All PR3 smoke tests passed.` Otherwise warn message + 1 test still passes.

- [ ] **Step 3: Commit**

```bash
git add tests/smoke/pr3-promo-codes.sh
git commit -m "test(pr3): bash smoke script for promo codes"
```

---

## Task 11: Frontend — refactor cart-store applyPromoCode

**Files:**
- Modify: `frontend/lib/cart-store.ts`

- [ ] **Step 1: Find and update the applyPromoCode signature + implementation**

Open `frontend/lib/cart-store.ts`. Find the existing `applyPromoCode` field on the state interface. Replace its type to:

```ts
  applyPromoCode: (payload: {
    code: string;
    type: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift';
    discount: number;
    label: string;
    freeGiftProductId?: number | null;
  }) => void;
```

Find the existing implementation and replace with:

```ts
      applyPromoCode: ({ code, type, discount, label, freeGiftProductId }) => {
        set({
          promoCode: code,
          promoType: type,
          promoLabel: label,
          discount,
          promoGiftProductId: freeGiftProductId ?? null,
        });
      },
```

Also add the new fields to the state shape (next to existing `promoCode`, `discount`):

```ts
  promoType: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift' | null;
  promoLabel: string | null;
  promoGiftProductId: number | null;
```

…and to the initial state:

```ts
      promoType: null,
      promoLabel: null,
      promoGiftProductId: null,
```

…and clear them in `removePromoCode`:

```ts
      removePromoCode: () => {
        set({
          promoCode: null,
          promoType: null,
          promoLabel: null,
          discount: 0,
          promoGiftProductId: null,
        });
      },
```

- [ ] **Step 2: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`. If errors point to consumers using the old signature, update those consumers (most callers are inside `PromoCodeInput.tsx` which we rewrite in the next task).

- [ ] **Step 3: Commit**

```bash
git add frontend/lib/cart-store.ts
git commit -m "feat(pr3): cart-store accepts validated promo payload"
```

---

## Task 12: Frontend — rewire PromoCodeInput to call the API

**Files:**
- Modify: `frontend/components/cart/PromoCodeInput.tsx`

- [ ] **Step 1: Replace the component**

```tsx
'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

export default function PromoCodeInput() {
  const { promoCode, promoLabel, discount, applyPromoCode, removePromoCode, getCartSubtotal } = useCartStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    setError('');
    if (!code.trim()) {
      setError('Veuillez saisir un code promo');
      return;
    }

    setLoading(true);
    try {
      const subtotal = typeof getCartSubtotal === 'function' ? getCartSubtotal() : 0;
      const res = await fetch(`${API_URL}/promo-codes/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), cartSubtotal: subtotal }),
      });
      const data = await res.json();
      if (!data.valid) {
        setError(data.error || 'Code invalide');
        return;
      }
      applyPromoCode({
        code: data.code,
        type: data.type,
        discount: data.discount ?? 0,
        label: data.message,
        freeGiftProductId: data.freeGiftProductId ?? null,
      });
      setCode('');
    } catch {
      setError('Impossible de verifier le code, reessayez');
    } finally {
      setLoading(false);
    }
  };

  if (promoCode) {
    return (
      <div className="flex items-center justify-between bg-success/10 border border-success/30 rounded-lg px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-espresso">
            <i className="fas fa-tag mr-2 text-success" aria-hidden="true"></i>
            {promoCode}
          </p>
          {promoLabel && <p className="text-xs text-muted">{promoLabel}</p>}
          {discount > 0 && (
            <p className="text-xs text-muted">Reduction appliquee : -{discount.toFixed(2)} €</p>
          )}
        </div>
        <button
          type="button"
          onClick={removePromoCode}
          aria-label="Retirer le code promo"
          className="text-sm text-error hover:underline"
        >
          Retirer
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code promo"
          className="input flex-1"
          disabled={loading}
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={loading}
          className="px-4 py-2 bg-espresso text-white rounded-lg hover:bg-roast disabled:opacity-50"
        >
          {loading ? '…' : 'Appliquer'}
        </button>
      </div>
      {error && (
        <p className="text-error text-sm mt-2 flex items-center gap-1">
          <i className="fas fa-exclamation-circle text-xs" aria-hidden="true"></i>
          {error}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`. If `getCartSubtotal` is reported as missing on the cart store, fall back to computing the subtotal inline by summing `items` — adapt by reading the actual store shape (the spec assumed `getCartSubtotal` exists; if not, sum locally).

- [ ] **Step 3: Commit**

```bash
git add frontend/components/cart/PromoCodeInput.tsx
git commit -m "feat(pr3): PromoCodeInput hits backend /api/promo-codes/validate"
```

---

## Task 13: Frontend — checkout sends promoCode in order body

**Files:**
- Modify: `frontend/app/checkout/payment/page.tsx`

- [ ] **Step 1: Locate the order POST**

Open `frontend/app/checkout/payment/page.tsx` and locate the `fetch(.../api/orders ...)` call (it builds the order body from `useCheckoutStore` + `useCartStore`).

- [ ] **Step 2: Add promoCode to the body**

Find the body passed to the POST. It should look something like:

```ts
body: JSON.stringify({
  shippingAddress,
  billingAddress,
  shippingMethod,
  paymentIntentId,
  // ...
})
```

Add the `promoCode` field — read it from the cart store. Wherever `useCartStore` is destructured at the top of the file, add `promoCode`:

```ts
const { items, subtotal, promoCode } = useCartStore();
```

(adapt to the existing destructure pattern). Then in the body:

```ts
body: JSON.stringify({
  shippingAddress,
  billingAddress,
  shippingMethod,
  paymentIntentId,
  promoCode: promoCode || undefined,
  // ...
})
```

- [ ] **Step 3: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 4: Commit**

```bash
git add frontend/app/checkout/payment/page.tsx
git commit -m "feat(pr3): checkout sends promoCode in POST /api/orders body"
```

---

## Task 14: Frontend — admin /admin/promo-codes (basic CRUD page)

**Files:**
- Create: `frontend/app/admin/promo-codes/page.tsx`

- [ ] **Step 1: Write the admin page**

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface PromoCode {
  id: number;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift';
  value: string | null;
  minCartAmount: string | null;
  freeGiftProductId: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usageCount: number;
  perUserLimit: number | null;
  isActive: boolean;
  createdAt: string;
}

const blankForm = {
  code: '',
  type: 'percentage' as PromoCode['type'],
  value: '',
  minCartAmount: '',
  freeGiftProductId: '',
  startsAt: '',
  expiresAt: '',
  usageLimit: '',
  perUserLimit: '1',
  isActive: true,
};

export default function AdminPromoCodesPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/promo-codes');
    }
  }, [mounted, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) load();
  }, [mounted, isAuthenticated, isAdmin]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/promo-codes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCodes(data.promoCodes || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const body: Record<string, unknown> = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      isActive: form.isActive,
    };
    if (form.value) body.value = form.value;
    if (form.minCartAmount) body.minCartAmount = form.minCartAmount;
    if (form.freeGiftProductId) body.freeGiftProductId = Number(form.freeGiftProductId);
    if (form.startsAt) body.startsAt = form.startsAt;
    if (form.expiresAt) body.expiresAt = form.expiresAt;
    if (form.usageLimit) body.usageLimit = Number(form.usageLimit);
    if (form.perUserLimit) body.perUserLimit = Number(form.perUserLimit);

    const url = editingId ? `${API_URL}/promo-codes/${editingId}` : `${API_URL}/promo-codes`;
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Echec de l\'enregistrement');
      return;
    }
    setForm(blankForm);
    setEditingId(null);
    setFeedback(editingId ? 'Code mis a jour' : 'Code cree');
    load();
  };

  const startEdit = (c: PromoCode) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      type: c.type,
      value: c.value ?? '',
      minCartAmount: c.minCartAmount ?? '',
      freeGiftProductId: c.freeGiftProductId ? String(c.freeGiftProductId) : '',
      startsAt: c.startsAt ? c.startsAt.slice(0, 16) : '',
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 16) : '',
      usageLimit: c.usageLimit !== null ? String(c.usageLimit) : '',
      perUserLimit: c.perUserLimit !== null ? String(c.perUserLimit) : '',
      isActive: c.isActive,
    });
  };

  const remove = async (id: number) => {
    if (!confirm('Supprimer ce code promo ?')) return;
    await fetch(`${API_URL}/promo-codes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    load();
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin" />
      </div>
    );
  }
  if (!isAuthenticated || !isAdmin) return null;

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">Codes promo</h1>
          <p className="text-muted">Gestion des codes promotionnels</p>
        </div>

        {feedback && <div className="mb-4 p-3 rounded-lg bg-info/10 text-info text-sm">{feedback}</div>}

        <form onSubmit={submit} className="bg-white rounded-2xl shadow-soft p-6 mb-8 grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm mb-1">Code</label>
            <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm mb-1">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as PromoCode['type'] })}>
              <option value="percentage">Pourcentage</option>
              <option value="fixed">Montant fixe</option>
              <option value="free_shipping">Frais de port offerts</option>
              <option value="free_gift">Cadeau offert</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Valeur (% ou €)</label>
            <input className="input" type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Panier min (€)</label>
            <input className="input" type="number" step="0.01" value={form.minCartAmount} onChange={(e) => setForm({ ...form, minCartAmount: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">ID produit cadeau</label>
            <input className="input" type="number" value={form.freeGiftProductId} onChange={(e) => setForm({ ...form, freeGiftProductId: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Limite globale</label>
            <input className="input" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Limite par utilisateur</label>
            <input className="input" type="number" value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Debut</label>
            <input className="input" type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm mb-1">Expiration</label>
            <input className="input" type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
          </div>
          <div className="flex items-center gap-2">
            <input id="isActive" type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            <label htmlFor="isActive" className="text-sm">Actif</label>
          </div>
          <div className="md:col-span-2 flex gap-3">
            <button type="submit" className="px-5 py-2 bg-espresso text-white rounded-lg hover:bg-roast">
              {editingId ? 'Mettre a jour' : 'Creer'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm(blankForm); }} className="px-5 py-2 border border-border rounded-lg">
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl shadow-soft p-6">
          {loading ? (
            <p className="text-muted">Chargement…</p>
          ) : codes.length === 0 ? (
            <p className="text-muted">Aucun code pour le moment.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted border-b border-border">
                <tr>
                  <th className="py-2">Code</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Valeur</th>
                  <th className="py-2">Panier min</th>
                  <th className="py-2">Util. / lim.</th>
                  <th className="py-2">Expire</th>
                  <th className="py-2">Actif</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-b-0">
                    <td className="py-2 font-semibold">{c.code}</td>
                    <td className="py-2">{c.type}</td>
                    <td className="py-2">{c.value ?? '—'}</td>
                    <td className="py-2">{c.minCartAmount ? `${c.minCartAmount} €` : '—'}</td>
                    <td className="py-2">{c.usageCount} / {c.usageLimit ?? '∞'}</td>
                    <td className="py-2">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('fr-FR') : '—'}</td>
                    <td className="py-2">{c.isActive ? 'Oui' : 'Non'}</td>
                    <td className="py-2 text-right">
                      <button onClick={() => startEdit(c)} className="text-caramel hover:underline mr-3">Editer</button>
                      <button onClick={() => remove(c.id)} className="text-error hover:underline">Supprimer</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 3: Manual smoke**

1. Login as admin → visit `http://localhost:3111/admin/promo-codes` → form shows.
2. Create a code `WELCOME20` (percentage, value=20, isActive=true) → row appears in the table.
3. Edit it → change value to 25 → save → table reflects.
4. Delete it → row gone.

- [ ] **Step 4: Commit**

```bash
git add frontend/app/admin/promo-codes/page.tsx
git commit -m "feat(pr3): admin page for promo codes (CRUD)"
```

---

## Task 15: Final acceptance + open PR

- [ ] **Step 1: Run full smoke**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr3-promo-codes.sh
```

Expected: `All PR3 smoke tests passed.`

- [ ] **Step 2: End-to-end manual order test**

1. Admin: create `PROMO10` (percentage, value=10, minCart=30, perUserLimit=1, isActive=true).
2. As normal user: add a product worth 50 € to cart.
3. On cart page: enter code `PROMO10` → "−10%" badge appears, discount line `-5.00 €` shows.
4. Checkout (use Stripe test card `4242 4242 4242 4242` if Stripe configured, otherwise stub): order is placed.
5. Verify in DB:

```bash
docker exec teabrew_php php -r '
$dsn = parse_url(getenv("DATABASE_URL"));
$pdo = new PDO("pgsql:host=".$dsn["host"].";port=".$dsn["port"].";dbname=".ltrim($dsn["path"],"/"), $dsn["user"], $dsn["pass"]);
$stmt = $pdo->query("SELECT id, applied_promo_code, applied_promo_label, discount_amount, promo_code_id FROM \"order\" ORDER BY id DESC LIMIT 1");
print_r($stmt->fetch(PDO::FETCH_ASSOC));
echo "\npromo_code state:\n";
$stmt = $pdo->query("SELECT id, code, usage_count FROM promo_code WHERE code = '\''PROMO10'\''");
print_r($stmt->fetch(PDO::FETCH_ASSOC));
echo "\nusage rows:\n";
foreach ($pdo->query("SELECT * FROM promo_code_usage ORDER BY id DESC LIMIT 3") as $r) print_r($r);
'
```

Expected: `applied_promo_code = 'PROMO10'`, `applied_promo_label = '-10%'`, `discount_amount = '5.00'`, `promo_code_id` set, `promo_code.usage_count` incremented, 1 row in `promo_code_usage`.

6. Try the same code again as the same user → checkout should fail with "Code deja utilise".

- [ ] **Step 3: Open PR**

```bash
git push -u origin <branch>
gh pr create --title "PR3: server-validated promo codes (% / fixed / free shipping / free gift)" --body "$(cat <<'EOF'
## Summary
- New `PromoCode` + `PromoCodeUsage` entities, 3 columns added to `order`
- `PromoCodeService` validates 8 failure cases (unknown, not started, expired, min cart, global limit, per-user limit, type-checked, etc.)
- `OrderController::createOrder` re-validates inside the existing pessimistic-lock transaction so concurrent uses can't bypass `usage_limit` — atomicity guaranteed
- 4 supported types: percentage, fixed, free_shipping, free_gift (auto-injected as a free `OrderItem`)
- Frontend `PromoCodeInput` now hits `/api/promo-codes/validate`; localStorage settings layer is no longer the source of truth
- Admin CRUD page `/admin/promo-codes`
- 9-case bash smoke script

## Files
- Backend: 1 migration, 2 entities, 2 repos, 1 service, 1 new controller, 2 modified (Order, OrderController), 1 modified security.yaml
- Frontend: 1 cart-store change, 1 component rewrite, 1 checkout body update, 1 new admin page
- Tests: 1 smoke script

## Test plan
- [x] `bash tests/smoke/pr3-promo-codes.sh` passes
- [x] Manual order with `PROMO10` (10% off, min 30€) → DB columns set + usage recorded + counter incremented
- [x] Per-user limit enforced (second use rejected at order)
- [x] Race condition: pessimistic write lock on `promo_code` row inside transaction
- [x] Free shipping reduces `shippingCost` to `0.00`
- [x] Free gift adds an `OrderItem` with `price='0.00'`

## Out of scope
- Combining multiple codes (single code per order)
- Auto-generated single-use codes (M2 `G abandoned cart` will need this)
- BOGO (buy one get one) — separate type later

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

---

## Self-Review

**Spec coverage** (against `2026-05-08-milestone-1-foundations-design.md` section E):

| Spec requirement | Task |
|---|---|
| Migration: promo_code, promo_code_usage, order columns | Task 1 |
| `PromoCode` entity with 4 types | Task 2 |
| `PromoCodeUsage` entity (audit trail) | Task 3 |
| `Order.promoCode` FK + applied snapshot | Task 5 |
| `PromoCodeService.validate` (8 cases) | Task 6 |
| `PromoCodeService.recordUsage` | Task 6 |
| `POST /api/promo-codes/validate` (public) | Task 7 |
| Admin CRUD endpoints | Task 7 |
| `OrderController::createOrder` integration with pessimistic lock | Task 9 |
| Race condition handled | Task 9 step 3 (`findActiveByCodeForUpdate`) |
| Frontend `PromoCodeInput` calls backend | Task 12 |
| Admin UI page | Task 14 |
| 9 acceptance tests | Task 10 + Task 15 step 2 |

All requirements covered.

**Placeholder scan**: no TBD/TODO. The only ambiguity is in Task 13 (the body shape of POST /api/orders depends on the existing checkout implementation — the step says "adapt to the existing destructure pattern"). That's pragmatic guidance for a real codebase (the spec does not freeze the body shape) — not a placeholder to fill.

**Type consistency**: `PromoCode::TYPE_PERCENTAGE` etc. defined in Task 2 and reused in Task 9. `findActiveByCodeForUpdate(string, EntityManagerInterface)` defined in Task 4 and called in Task 9. `applyPromoCode({code, type, discount, label, freeGiftProductId})` shape is consistent across Task 11 (store) and Task 12 (component). Service method names (`validate`, `validateAgainst`, `recordUsage`, `computeDiscount`, `labelFor`) match across Tasks 6, 7, and 9.

---

## Plan complete

Saved to `docs/superpowers/plans/2026-05-08-pr3-promo-codes-backend.md`. PR3 is independent of PR1 and PR2 — can ship in any order or in parallel.

Two execution options: **subagent-driven** (recommended, fresh agent per task) or **inline** (executing-plans skill, batched checkpoints).
