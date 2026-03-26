<?php

namespace App\Entity;

use App\Repository\StockReservationRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: StockReservationRepository::class)]
#[ORM\Index(columns: ['expires_at'], name: 'idx_reservation_expires')]
#[ORM\Index(columns: ['session_id'], name: 'idx_reservation_session')]
class StockReservation
{
    public const RESERVATION_DURATION_MINUTES = 15;

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: ProductStock::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'CASCADE')]
    private ?ProductStock $productStock = null;

    #[ORM\ManyToOne(targetEntity: ProductVariant::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'CASCADE')]
    private ?ProductVariant $productVariant = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: true, onDelete: 'CASCADE')]
    private ?User $user = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $sessionId = null;

    #[ORM\Column]
    private int $quantity = 0;

    #[ORM\Column(nullable: true)]
    private ?int $quantityInGrams = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $expiresAt = null;

    #[ORM\Column]
    private bool $converted = false;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->expiresAt = new \DateTimeImmutable('+' . self::RESERVATION_DURATION_MINUTES . ' minutes');
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getProductStock(): ?ProductStock
    {
        return $this->productStock;
    }

    public function setProductStock(?ProductStock $productStock): static
    {
        $this->productStock = $productStock;
        return $this;
    }

    public function getUser(): ?User
    {
        return $this->user;
    }

    public function setUser(?User $user): static
    {
        $this->user = $user;
        return $this;
    }

    public function getSessionId(): ?string
    {
        return $this->sessionId;
    }

    public function setSessionId(?string $sessionId): static
    {
        $this->sessionId = $sessionId;
        return $this;
    }

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function setQuantity(int $quantity): static
    {
        $this->quantity = $quantity;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getExpiresAt(): ?\DateTimeImmutable
    {
        return $this->expiresAt;
    }

    public function setExpiresAt(\DateTimeImmutable $expiresAt): static
    {
        $this->expiresAt = $expiresAt;
        return $this;
    }

    public function isConverted(): bool
    {
        return $this->converted;
    }

    public function setConverted(bool $converted): static
    {
        $this->converted = $converted;
        return $this;
    }

    public function isExpired(): bool
    {
        return $this->expiresAt < new \DateTimeImmutable();
    }

    public function extendReservation(): void
    {
        $this->expiresAt = new \DateTimeImmutable('+' . self::RESERVATION_DURATION_MINUTES . ' minutes');
    }

    public function getProductVariant(): ?ProductVariant
    {
        return $this->productVariant;
    }

    public function setProductVariant(?ProductVariant $productVariant): static
    {
        $this->productVariant = $productVariant;
        return $this;
    }

    public function getQuantityInGrams(): ?int
    {
        return $this->quantityInGrams;
    }

    public function setQuantityInGrams(?int $quantityInGrams): static
    {
        $this->quantityInGrams = $quantityInGrams;
        return $this;
    }

    public function calculateQuantityInGrams(): int
    {
        if ($this->productVariant && $this->productVariant->getWeightInGrams()) {
            return $this->quantity * $this->productVariant->getWeightInGrams();
        }
        return 0;
    }
}
