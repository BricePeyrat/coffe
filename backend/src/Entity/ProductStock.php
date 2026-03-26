<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Put;
use App\Repository\ProductStockRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ProductStockRepository::class)]
#[ORM\UniqueConstraint(name: 'product_weight_unique', columns: ['product_id', 'weight'])]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['product_stock:read']]),
        new GetCollection(normalizationContext: ['groups' => ['product_stock:read']]),
        new Put(denormalizationContext: ['groups' => ['product_stock:write']]),
        new Patch(denormalizationContext: ['groups' => ['product_stock:write']]),
    ]
)]
class ProductStock
{
    public const WEIGHT_250G = '250g';
    public const WEIGHT_500G = '500g';
    public const WEIGHT_1KG = '1kg';

    public const WEIGHTS = [
        self::WEIGHT_250G,
        self::WEIGHT_500G,
        self::WEIGHT_1KG,
    ];

    public const PRICE_MULTIPLIERS = [
        self::WEIGHT_250G => 1.0,
        self::WEIGHT_500G => 1.9,
        self::WEIGHT_1KG => 3.6,
    ];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['product_stock:read', 'product:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Product::class, inversedBy: 'stocks')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['product_stock:read'])]
    private ?Product $product = null;

    #[ORM\Column(length: 10)]
    #[Assert\NotBlank]
    #[Assert\Choice(choices: self::WEIGHTS)]
    #[Groups(['product_stock:read', 'product_stock:write', 'product:read'])]
    private ?string $weight = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank]
    #[Assert\Positive]
    #[Groups(['product_stock:read', 'product_stock:write', 'product:read'])]
    private ?string $price = null;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['product_stock:read', 'product_stock:write', 'product:read'])]
    private int $quantity = 0;

    #[ORM\Column]
    #[Groups(['product_stock:read', 'product_stock:write', 'product:read'])]
    private bool $enabled = true;

    public function getId(): ?int
    {
        return $this->id;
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

    public function getWeight(): ?string
    {
        return $this->weight;
    }

    public function setWeight(string $weight): static
    {
        $this->weight = $weight;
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

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function setQuantity(int $quantity): static
    {
        $this->quantity = max(0, $quantity);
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

    #[Groups(['product_stock:read', 'product:read'])]
    public function isInStock(): bool
    {
        return $this->enabled && $this->quantity > 0;
    }

    #[Groups(['product_stock:read', 'product:read'])]
    public function getAvailableQuantity(): int
    {
        return $this->enabled ? $this->quantity : 0;
    }

    /**
     * Calculate price from base price using multiplier
     */
    public static function calculatePrice(string $basePrice, string $weight): string
    {
        $multiplier = self::PRICE_MULTIPLIERS[$weight] ?? 1.0;
        return bcmul($basePrice, (string)$multiplier, 2);
    }
}
