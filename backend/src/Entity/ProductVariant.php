<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Delete;
use App\Repository\ProductVariantRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ProductVariantRepository::class)]
#[ORM\Table(name: 'product_variant')]
#[ORM\UniqueConstraint(name: 'product_weight_unique_variant', columns: ['product_id', 'weight_option_id'])]
#[ORM\UniqueConstraint(name: 'variant_sku_unique', columns: ['sku'])]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['product_variant:read']]),
        new GetCollection(normalizationContext: ['groups' => ['product_variant:read']]),
        new Post(denormalizationContext: ['groups' => ['product_variant:write']]),
        new Put(denormalizationContext: ['groups' => ['product_variant:write']]),
        new Patch(denormalizationContext: ['groups' => ['product_variant:write']]),
        new Delete(),
    ]
)]
class ProductVariant
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['product_variant:read', 'product:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 100, unique: true)]
    #[Assert\NotBlank]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private ?string $sku = null;

    #[ORM\ManyToOne(targetEntity: Product::class, inversedBy: 'variants')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['product_variant:read', 'product_variant:write'])]
    private ?Product $product = null;

    #[ORM\ManyToOne(targetEntity: WeightOption::class, inversedBy: 'variants')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private ?WeightOption $weightOption = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank]
    #[Assert\Positive]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private ?string $price = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2, nullable: true)]
    #[Assert\Positive]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private ?string $originalPrice = null;

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 0, max: 100)]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private ?int $discount = null;

    #[ORM\Column]
    #[Groups(['product_variant:read', 'product_variant:write', 'product:read'])]
    private bool $enabled = true;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['product_variant:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['product_variant:read'])]
    private ?\DateTimeImmutable $updatedAt = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSku(): ?string
    {
        return $this->sku;
    }

    public function setSku(string $sku): static
    {
        $this->sku = $sku;
        return $this;
    }

    public function getProduct(): ?Product
    {
        return $this->product;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;
        return $this;
    }

    public function getWeightOption(): ?WeightOption
    {
        return $this->weightOption;
    }

    public function setWeightOption(?WeightOption $weightOption): static
    {
        $this->weightOption = $weightOption;
        return $this;
    }

    public function getPrice(): ?string
    {
        return $this->price;
    }

    public function setPrice(string $price): static
    {
        $this->price = $price;
        return $this;
    }

    public function getOriginalPrice(): ?string
    {
        return $this->originalPrice;
    }

    public function setOriginalPrice(?string $originalPrice): static
    {
        $this->originalPrice = $originalPrice;
        return $this;
    }

    public function getDiscount(): ?int
    {
        return $this->discount;
    }

    public function setDiscount(?int $discount): static
    {
        $this->discount = $discount;
        return $this;
    }

    public function isEnabled(): bool
    {
        return $this->enabled;
    }

    public function setEnabled(bool $enabled): static
    {
        $this->enabled = $enabled;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): ?\DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(\DateTimeImmutable $updatedAt): static
    {
        $this->updatedAt = $updatedAt;
        return $this;
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function getWeight(): ?string
    {
        return $this->weightOption?->getLabel();
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function getWeightInGrams(): ?int
    {
        return $this->weightOption?->getWeightInGrams();
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function getFinalPrice(): string
    {
        if ($this->discount !== null && $this->discount > 0) {
            $discountAmount = bcmul($this->price, (string)($this->discount / 100), 2);
            return bcsub($this->price, $discountAmount, 2);
        }
        return $this->price ?? '0.00';
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function hasDiscount(): bool
    {
        return $this->discount !== null && $this->discount > 0;
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function isInStock(): bool
    {
        if (!$this->enabled || !$this->product) {
            return false;
        }
        return $this->getAvailableQuantity() > 0;
    }

    #[Groups(['product_variant:read', 'product:read'])]
    public function getAvailableQuantity(): int
    {
        if (!$this->enabled || !$this->product || !$this->weightOption) {
            return 0;
        }

        $stockGrams = $this->product->getStockGrams();
        $weightInGrams = $this->weightOption->getWeightInGrams();

        if ($stockGrams <= 0 || $weightInGrams <= 0) {
            return 0;
        }

        return (int) floor($stockGrams / $weightInGrams);
    }

    public static function generateSku(Product $product, WeightOption $weightOption): string
    {
        $productSku = $product->getSku() ?? 'PROD';
        $weightLabel = str_replace(['g', 'k'], ['G', 'K'], $weightOption->getLabel());
        return $productSku . '-' . strtoupper($weightLabel);
    }
}
