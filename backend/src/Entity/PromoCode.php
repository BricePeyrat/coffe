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
