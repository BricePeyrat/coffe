<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Repository\OrderItemRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: OrderItemRepository::class)]
#[ApiResource]
class OrderItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['order:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Order::class, inversedBy: 'items')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Order $order = null;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['order:read'])]
    private ?Product $product = null;

    #[ORM\ManyToOne(targetEntity: ProductVariant::class)]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['order:read'])]
    private ?ProductVariant $variant = null;

    #[ORM\Column]
    #[Assert\Positive]
    #[Groups(['order:read'])]
    private ?int $quantity = 1;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups(['order:read'])]
    private ?string $price = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Groups(['order:read'])]
    private ?string $subtotal = null;

    #[ORM\Column(length: 255)]
    #[Groups(['order:read'])]
    private ?string $productName = null;

    #[ORM\Column(length: 100)]
    #[Groups(['order:read'])]
    private ?string $productSku = null;

    #[ORM\Column(length: 10)]
    #[Groups(['order:read'])]
    private ?string $weight = '250g';

    #[ORM\Column(nullable: true)]
    #[Groups(['order:read'])]
    private ?int $weightInGrams = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['order:read'])]
    private ?string $variantSku = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    #[Groups(['order:read'])]
    private ?string $vatRate = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getOrder(): ?Order
    {
        return $this->order;
    }

    public function setOrder(?Order $order): static
    {
        $this->order = $order;
        return $this;
    }

    public function getProduct(): ?Product
    {
        return $this->product;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;

        if ($product) {
            $this->productName = $product->getName();
            $this->productSku = $product->getSku();
            $this->price = $product->getBasePrice();
        }

        return $this;
    }

    public function getQuantity(): ?int
    {
        return $this->quantity;
    }

    public function setQuantity(int $quantity): static
    {
        $this->quantity = $quantity;
        $this->calculateSubtotal();
        return $this;
    }

    public function getPrice(): ?string
    {
        return $this->price;
    }

    public function setPrice(string $price): static
    {
        $this->price = $price;
        $this->calculateSubtotal();
        return $this;
    }

    public function getSubtotal(): ?string
    {
        return $this->subtotal;
    }

    private function calculateSubtotal(): void
    {
        if ($this->price !== null && $this->quantity !== null) {
            $this->subtotal = bcmul($this->price, (string)$this->quantity, 2);
        }
    }

    public function getProductName(): ?string
    {
        return $this->productName;
    }

    public function setProductName(string $productName): static
    {
        $this->productName = $productName;
        return $this;
    }

    public function getProductSku(): ?string
    {
        return $this->productSku;
    }

    public function setProductSku(string $productSku): static
    {
        $this->productSku = $productSku;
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

    public function getVariant(): ?ProductVariant
    {
        return $this->variant;
    }

    public function setVariant(?ProductVariant $variant): static
    {
        $this->variant = $variant;

        if ($variant) {
            $this->variantSku = $variant->getSku();
            $this->weight = $variant->getWeight() ?? $this->weight;
            $this->weightInGrams = $variant->getWeightInGrams();
            $this->price = $variant->getFinalPrice();
        }

        return $this;
    }

    public function getWeightInGrams(): ?int
    {
        return $this->weightInGrams;
    }

    public function setWeightInGrams(?int $weightInGrams): static
    {
        $this->weightInGrams = $weightInGrams;
        return $this;
    }

    public function getVariantSku(): ?string
    {
        return $this->variantSku;
    }

    public function setVariantSku(?string $variantSku): static
    {
        $this->variantSku = $variantSku;
        return $this;
    }

    public function getVatRate(): ?string
    {
        return $this->vatRate;
    }

    public function setVatRate(?string $vatRate): static
    {
        $this->vatRate = $vatRate;
        return $this;
    }

    public function getTotalWeightInGrams(): int
    {
        return ($this->weightInGrams ?? 0) * ($this->quantity ?? 1);
    }
}
