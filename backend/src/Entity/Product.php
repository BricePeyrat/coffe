<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Doctrine\Orm\Filter\BooleanFilter;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Doctrine\Orm\Filter\OrderFilter;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use App\Repository\ProductRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ProductRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['product:read', 'product:item']]),
        new GetCollection(normalizationContext: ['groups' => ['product:read', 'product:list']]),
        new Post(
            denormalizationContext: ['groups' => ['product:write']],
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent créer des produits."
        ),
        new Put(
            denormalizationContext: ['groups' => ['product:write']],
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent modifier des produits."
        ),
        new Patch(
            denormalizationContext: ['groups' => ['product:write']],
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent modifier des produits."
        ),
        new Delete(
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent supprimer des produits."
        ),
    ],
    paginationEnabled: true,
    paginationItemsPerPage: 30,
    paginationClientItemsPerPage: true,
    paginationMaximumItemsPerPage: 50
)]
// Filtres généraux
#[ApiFilter(SearchFilter::class, properties: [
    'type' => 'exact',
    'name' => 'partial',
    'origin' => 'partial',
    'region' => 'partial',
    'processingMethod' => 'exact',
    'category.slug' => 'exact'
])]
#[ApiFilter(BooleanFilter::class, properties: [
    'isActive',
    'isFeatured',
    'isBestseller',
    'isSingleOrigin'
])]
#[ApiFilter(RangeFilter::class, properties: [
    'basePrice',
    'intensity',
    'harvestYear'
])]
#[ApiFilter(OrderFilter::class, properties: [
    'name',
    'basePrice',
    'createdAt',
    'ratingsAverage'
])]
// Filtres café
#[ApiFilter(SearchFilter::class, properties: [
    'roastLevel' => 'exact',
    'variety' => 'partial',
    'altitude' => 'partial'
])]
// Filtres thé
#[ApiFilter(SearchFilter::class, properties: [
    'teaType' => 'exact',
    'caffeineLevel' => 'exact',
    'idealMoment' => 'exact',
    'leafType' => 'exact'
])]
#[ApiFilter(RangeFilter::class, properties: [
    'brewingTemperature',
    'reinfusionCount',
    'astringency',
    'body'
])]
class Product
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['product:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 100, unique: true)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 100)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $sku = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 255)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $name = null;

    #[ORM\Column(length: 255, unique: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $slug = null;

    #[ORM\Column(length: 50)]
    #[Assert\NotBlank]
    #[Assert\Choice(choices: ['coffee', 'tea', 'equipment', 'accessory', 'gift-set'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $type = null;

    #[ORM\Column(length: 500, nullable: true)]
    #[Assert\Length(max: 500)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $shortDescription = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?string $description = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?string $longDescription = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $origin = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $processingMethod = null;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $flavorNotes = [];

    #[ORM\Column(type: Types::SMALLINT, nullable: true)]
    #[Assert\Range(min: 1, max: 5)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $intensity = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank]
    #[Assert\Positive]
    #[Groups(['product:read', 'product:write'])]
    private ?string $basePrice = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2, nullable: true)]
    #[Assert\Positive]
    #[Groups(['product:read', 'product:write'])]
    private ?string $originalPrice = null;

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 0, max: 100)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $discount = null;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?array $priceTiers = [];

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    #[Groups(['product:read', 'product:write'])]
    private ?int $stockQuantity = 0;

    #[ORM\Column(nullable: true)]
    #[Assert\PositiveOrZero]
    #[Groups(['product:read', 'product:write'])]
    private ?int $stockGrams = null;

    #[ORM\Column(length: 20)]
    #[Groups(['product:read', 'product:write'])]
    private string $stockUnit = 'grams';

    #[ORM\Column]
    #[Groups(['product:read', 'product:write'])]
    private bool $hasWeightVariants = true;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $images = [];

    #[ORM\Column(type: Types::DECIMAL, precision: 3, scale: 2, nullable: true)]
    #[Groups(['product:read'])]
    private ?string $ratingsAverage = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['product:read'])]
    private ?int $ratingsCount = 0;

    #[ORM\Column]
    #[Groups(['product:read', 'product:write'])]
    private ?bool $isActive = true;

    #[ORM\Column]
    #[Groups(['product:read', 'product:write'])]
    private ?bool $isFeatured = false;

    #[ORM\Column]
    #[Groups(['product:read', 'product:write'])]
    private ?bool $isBestseller = false;

    #[ORM\Column]
    #[Groups(['product:read', 'product:write'])]
    private ?bool $freeShipping = false;

    #[ORM\Column(length: 100, nullable: true)]
    #[Assert\Length(max: 100)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $badge = null;

    #[ORM\Column(length: 255, nullable: true, unique: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $externalId = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    #[Assert\Range(min: 0, max: 100)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $vat = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['product:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['product:read'])]
    private ?\DateTimeImmutable $updatedAt = null;

    // ============================================
    // CHAMPS SPÉCIFIQUES CAFÉ
    // ============================================

    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?\DateTimeImmutable $roastDate = null;

    #[ORM\Column(length: 50, nullable: true)]
    #[Assert\Choice(choices: ['light', 'medium-light', 'medium', 'medium-dark', 'dark'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $roastLevel = null;

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $roastProfile = null; // {acidity: 1-10, body: 1-10, bitterness: 1-10, sweetness: 1-10}

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $recommendedGrind = null; // {espresso: bool, filter: bool, french_press: bool, aeropress: bool, moka: bool}

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $brewingMethods = null; // ['espresso', 'chemex', 'v60', 'french_press', 'aeropress']

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $producerName = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?string $producerStory = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $altitude = null; // ex: "1800-2100m"

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $variety = null; // ex: "Bourbon, Typica"

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $region = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $harvestYear = null;

    #[ORM\Column(length: 50, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $harvestSeason = null; // ex: "Printemps 2024"

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $certifications = []; // ['bio', 'fair_trade', 'rainforest', 'utz']

    #[ORM\Column(nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?bool $isSingleOrigin = null;

    // ============================================
    // CHAMPS SPÉCIFIQUES THÉ
    // ============================================

    #[ORM\Column(length: 50, nullable: true)]
    #[Assert\Choice(choices: ['green', 'black', 'oolong', 'white', 'pu-erh', 'rooibos', 'herbal', 'matcha'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $teaType = null;

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 50, max: 100)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $brewingTemperature = null; // en Celsius

    #[ORM\Column(length: 50, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?string $brewingTime = null; // ex: "2-3 min"

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 1, max: 10)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $reinfusionCount = null; // nombre de réinfusions possibles

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?string $brewingTips = null; // conseils de préparation détaillés

    #[ORM\Column(length: 50, nullable: true)]
    #[Assert\Choice(choices: ['morning', 'afternoon', 'evening', 'anytime', 'after-meal'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $idealMoment = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Assert\Choice(choices: ['none', 'low', 'medium', 'high'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $caffeineLevel = null;

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 1, max: 5)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $astringency = null; // 1-5

    #[ORM\Column(length: 50, nullable: true)]
    #[Assert\Choice(choices: ['whole_leaf', 'broken', 'fannings', 'dust'])]
    #[Groups(['product:read', 'product:write'])]
    private ?string $leafType = null;

    #[ORM\Column(nullable: true)]
    #[Assert\Range(min: 1, max: 5)]
    #[Groups(['product:read', 'product:write'])]
    private ?int $body = null; // 1-5 (léger à corsé)

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['product:read', 'product:write'])]
    private ?array $recommendedTeaware = null; // ['teapot', 'gaiwan', 'kyusu', 'infuser']

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['product:read', 'product:write', 'product:item'])]
    private ?string $terroir = null; // description du terroir

    #[ORM\ManyToOne(targetEntity: Category::class, inversedBy: 'products')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['product:read', 'product:write'])]
    private ?Category $category = null;

    #[ORM\OneToMany(targetEntity: Review::class, mappedBy: 'product', orphanRemoval: true)]
    private Collection $reviews;

    #[ORM\OneToMany(targetEntity: ProductImage::class, mappedBy: 'product', cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[ORM\OrderBy(['position' => 'ASC'])]
    #[Groups(['product:read', 'product:item'])]
    private Collection $productImages;

    #[ORM\OneToMany(targetEntity: ProductStock::class, mappedBy: 'product', cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[Groups(['product:read', 'product:item'])]
    private Collection $stocks;

    #[ORM\OneToMany(targetEntity: ProductVariant::class, mappedBy: 'product', cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[Groups(['product:read', 'product:item'])]
    private Collection $variants;

    public function __construct()
    {
        $this->reviews = new ArrayCollection();
        $this->productImages = new ArrayCollection();
        $this->stocks = new ArrayCollection();
        $this->variants = new ArrayCollection();
    }

    #[ORM\PrePersist]
    public function setCreatedAtValue(): void
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function setUpdatedAtValue(): void
    {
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

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;
        return $this;
    }

    public function getSlug(): ?string
    {
        return $this->slug;
    }

    public function setSlug(string $slug): static
    {
        $this->slug = $slug;
        return $this;
    }

    public function getType(): ?string
    {
        return $this->type;
    }

    public function setType(string $type): static
    {
        $this->type = $type;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;
        return $this;
    }

    public function getLongDescription(): ?string
    {
        return $this->longDescription;
    }

    public function setLongDescription(?string $longDescription): static
    {
        $this->longDescription = $longDescription;
        return $this;
    }

    public function getOrigin(): ?string
    {
        return $this->origin;
    }

    public function setOrigin(?string $origin): static
    {
        $this->origin = $origin;
        return $this;
    }

    public function getProcessingMethod(): ?string
    {
        return $this->processingMethod;
    }

    public function setProcessingMethod(?string $processingMethod): static
    {
        $this->processingMethod = $processingMethod;
        return $this;
    }

    public function getFlavorNotes(): ?array
    {
        return $this->flavorNotes;
    }

    public function setFlavorNotes(?array $flavorNotes): static
    {
        $this->flavorNotes = $flavorNotes;
        return $this;
    }

    public function getIntensity(): ?int
    {
        return $this->intensity;
    }

    public function setIntensity(?int $intensity): static
    {
        $this->intensity = $intensity;
        return $this;
    }

    public function getBasePrice(): ?string
    {
        return $this->basePrice;
    }

    public function setBasePrice(string $basePrice): static
    {
        $this->basePrice = $basePrice;
        return $this;
    }

    public function getPriceTiers(): ?array
    {
        return $this->priceTiers;
    }

    public function setPriceTiers(?array $priceTiers): static
    {
        $this->priceTiers = $priceTiers;
        return $this;
    }

    public function getStockQuantity(): ?int
    {
        return $this->stockQuantity;
    }

    public function setStockQuantity(int $stockQuantity): static
    {
        $this->stockQuantity = $stockQuantity;
        return $this;
    }

    public function getImages(): ?array
    {
        return $this->images;
    }

    public function setImages(?array $images): static
    {
        $this->images = $images;
        return $this;
    }

    public function getRatingsAverage(): ?string
    {
        return $this->ratingsAverage;
    }

    public function setRatingsAverage(?string $ratingsAverage): static
    {
        $this->ratingsAverage = $ratingsAverage;
        return $this;
    }

    public function getRatingsCount(): ?int
    {
        return $this->ratingsCount;
    }

    public function setRatingsCount(?int $ratingsCount): static
    {
        $this->ratingsCount = $ratingsCount;
        return $this;
    }

    public function isActive(): ?bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): static
    {
        $this->isActive = $isActive;
        return $this;
    }

    public function isFeatured(): ?bool
    {
        return $this->isFeatured;
    }

    public function setIsFeatured(bool $isFeatured): static
    {
        $this->isFeatured = $isFeatured;
        return $this;
    }

    public function getExternalId(): ?string
    {
        return $this->externalId;
    }

    public function setExternalId(?string $externalId): static
    {
        $this->externalId = $externalId;
        return $this;
    }

    public function getVat(): ?string
    {
        return $this->vat;
    }

    public function setVat(?string $vat): static
    {
        $this->vat = $vat;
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

    public function getCategory(): ?Category
    {
        return $this->category;
    }

    public function setCategory(?Category $category): static
    {
        $this->category = $category;
        return $this;
    }

    public function getReviews(): Collection
    {
        return $this->reviews;
    }

    public function addReview(Review $review): static
    {
        if (!$this->reviews->contains($review)) {
            $this->reviews->add($review);
            $review->setProduct($this);
        }
        return $this;
    }

    public function removeReview(Review $review): static
    {
        if ($this->reviews->removeElement($review)) {
            if ($review->getProduct() === $this) {
                $review->setProduct(null);
            }
        }
        return $this;
    }

    public function getShortDescription(): ?string
    {
        return $this->shortDescription;
    }

    public function setShortDescription(?string $shortDescription): static
    {
        $this->shortDescription = $shortDescription;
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

    public function isBestseller(): ?bool
    {
        return $this->isBestseller;
    }

    public function setIsBestseller(bool $isBestseller): static
    {
        $this->isBestseller = $isBestseller;
        return $this;
    }

    public function isFreeShipping(): ?bool
    {
        return $this->freeShipping;
    }

    public function setFreeShipping(bool $freeShipping): static
    {
        $this->freeShipping = $freeShipping;
        return $this;
    }

    public function getBadge(): ?string
    {
        return $this->badge;
    }

    public function setBadge(?string $badge): static
    {
        $this->badge = $badge;
        return $this;
    }

    public function getProductImages(): Collection
    {
        return $this->productImages;
    }

    public function addProductImage(ProductImage $productImage): static
    {
        if (!$this->productImages->contains($productImage)) {
            $this->productImages->add($productImage);
            $productImage->setProduct($this);
        }
        return $this;
    }

    public function removeProductImage(ProductImage $productImage): static
    {
        if ($this->productImages->removeElement($productImage)) {
            if ($productImage->getProduct() === $this) {
                $productImage->setProduct(null);
            }
        }
        return $this;
    }

    /**
     * Get final price after discount
     */
    #[Groups(['product:read'])]
    public function getFinalPrice(): string
    {
        if ($this->discount !== null && $this->discount > 0) {
            $discountAmount = bcmul($this->basePrice, (string)($this->discount / 100), 2);
            return bcsub($this->basePrice, $discountAmount, 2);
        }
        return $this->basePrice;
    }

    /**
     * Get discount amount
     */
    #[Groups(['product:read'])]
    public function getDiscountAmount(): string
    {
        if ($this->discount !== null && $this->discount > 0) {
            return bcsub($this->basePrice, $this->getFinalPrice(), 2);
        }
        return '0.00';
    }

    /**
     * Check if product has discount
     */
    #[Groups(['product:read'])]
    public function hasDiscount(): bool
    {
        return $this->discount !== null && $this->discount > 0;
    }

    /**
     * Check if product is in stock
     */
    #[Groups(['product:read'])]
    public function isInStock(): bool
    {
        return $this->stockQuantity > 0;
    }

    public function getStocks(): Collection
    {
        return $this->stocks;
    }

    public function addStock(ProductStock $stock): static
    {
        if (!$this->stocks->contains($stock)) {
            $this->stocks->add($stock);
            $stock->setProduct($this);
        }
        return $this;
    }

    public function removeStock(ProductStock $stock): static
    {
        if ($this->stocks->removeElement($stock)) {
            if ($stock->getProduct() === $this) {
                $stock->setProduct(null);
            }
        }
        return $this;
    }

    public function getStockByWeight(string $weight): ?ProductStock
    {
        foreach ($this->stocks as $stock) {
            if ($stock->getWeight() === $weight) {
                return $stock;
            }
        }
        return null;
    }

    public function getStockGrams(): ?int
    {
        // If stockGrams is not set, use stockQuantity (for backward compatibility)
        return $this->stockGrams ?? $this->stockQuantity;
    }

    public function setStockGrams(?int $stockGrams): static
    {
        $this->stockGrams = $stockGrams;
        return $this;
    }

    public function getStockUnit(): string
    {
        return $this->stockUnit;
    }

    public function setStockUnit(string $stockUnit): static
    {
        $this->stockUnit = $stockUnit;
        return $this;
    }

    public function hasWeightVariants(): bool
    {
        return $this->hasWeightVariants;
    }

    public function setHasWeightVariants(bool $hasWeightVariants): static
    {
        $this->hasWeightVariants = $hasWeightVariants;
        return $this;
    }

    public function getVariants(): Collection
    {
        return $this->variants;
    }

    public function addVariant(ProductVariant $variant): static
    {
        if (!$this->variants->contains($variant)) {
            $this->variants->add($variant);
            $variant->setProduct($this);
        }
        return $this;
    }

    public function removeVariant(ProductVariant $variant): static
    {
        if ($this->variants->removeElement($variant)) {
            if ($variant->getProduct() === $this) {
                $variant->setProduct(null);
            }
        }
        return $this;
    }

    public function getVariantByWeight(string $weightLabel): ?ProductVariant
    {
        foreach ($this->variants as $variant) {
            if ($variant->getWeight() === $weightLabel) {
                return $variant;
            }
        }
        return null;
    }

    #[Groups(['product:read'])]
    public function getStockDisplay(): string
    {
        if ($this->hasWeightVariants && $this->stockGrams !== null) {
            if ($this->stockGrams >= 1000) {
                return number_format($this->stockGrams / 1000, 1) . ' kg';
            }
            return $this->stockGrams . ' g';
        }
        return $this->stockQuantity . ' ' . $this->stockUnit;
    }

    public function deductStockGrams(int $grams): void
    {
        if ($this->stockGrams !== null) {
            $this->stockGrams = max(0, $this->stockGrams - $grams);
        }
    }

    // ============================================
    // GETTERS/SETTERS CAFÉ
    // ============================================

    public function getRoastDate(): ?\DateTimeImmutable
    {
        return $this->roastDate;
    }

    public function setRoastDate(?\DateTimeImmutable $roastDate): static
    {
        $this->roastDate = $roastDate;
        return $this;
    }

    public function getRoastLevel(): ?string
    {
        return $this->roastLevel;
    }

    public function setRoastLevel(?string $roastLevel): static
    {
        $this->roastLevel = $roastLevel;
        return $this;
    }

    public function getRoastProfile(): ?array
    {
        return $this->roastProfile;
    }

    public function setRoastProfile(?array $roastProfile): static
    {
        $this->roastProfile = $roastProfile;
        return $this;
    }

    public function getRecommendedGrind(): ?array
    {
        return $this->recommendedGrind;
    }

    public function setRecommendedGrind(?array $recommendedGrind): static
    {
        $this->recommendedGrind = $recommendedGrind;
        return $this;
    }

    public function getBrewingMethods(): ?array
    {
        return $this->brewingMethods;
    }

    public function setBrewingMethods(?array $brewingMethods): static
    {
        $this->brewingMethods = $brewingMethods;
        return $this;
    }

    public function getProducerName(): ?string
    {
        return $this->producerName;
    }

    public function setProducerName(?string $producerName): static
    {
        $this->producerName = $producerName;
        return $this;
    }

    public function getProducerStory(): ?string
    {
        return $this->producerStory;
    }

    public function setProducerStory(?string $producerStory): static
    {
        $this->producerStory = $producerStory;
        return $this;
    }

    public function getAltitude(): ?string
    {
        return $this->altitude;
    }

    public function setAltitude(?string $altitude): static
    {
        $this->altitude = $altitude;
        return $this;
    }

    public function getVariety(): ?string
    {
        return $this->variety;
    }

    public function setVariety(?string $variety): static
    {
        $this->variety = $variety;
        return $this;
    }

    public function getRegion(): ?string
    {
        return $this->region;
    }

    public function setRegion(?string $region): static
    {
        $this->region = $region;
        return $this;
    }

    public function getHarvestYear(): ?int
    {
        return $this->harvestYear;
    }

    public function setHarvestYear(?int $harvestYear): static
    {
        $this->harvestYear = $harvestYear;
        return $this;
    }

    public function getHarvestSeason(): ?string
    {
        return $this->harvestSeason;
    }

    public function setHarvestSeason(?string $harvestSeason): static
    {
        $this->harvestSeason = $harvestSeason;
        return $this;
    }

    public function getCertifications(): ?array
    {
        return $this->certifications;
    }

    public function setCertifications(?array $certifications): static
    {
        $this->certifications = $certifications;
        return $this;
    }

    public function isSingleOrigin(): ?bool
    {
        return $this->isSingleOrigin;
    }

    public function setIsSingleOrigin(?bool $isSingleOrigin): static
    {
        $this->isSingleOrigin = $isSingleOrigin;
        return $this;
    }

    // ============================================
    // GETTERS/SETTERS THÉ
    // ============================================

    public function getTeaType(): ?string
    {
        return $this->teaType;
    }

    public function setTeaType(?string $teaType): static
    {
        $this->teaType = $teaType;
        return $this;
    }

    public function getBrewingTemperature(): ?int
    {
        return $this->brewingTemperature;
    }

    public function setBrewingTemperature(?int $brewingTemperature): static
    {
        $this->brewingTemperature = $brewingTemperature;
        return $this;
    }

    public function getBrewingTime(): ?string
    {
        return $this->brewingTime;
    }

    public function setBrewingTime(?string $brewingTime): static
    {
        $this->brewingTime = $brewingTime;
        return $this;
    }

    public function getReinfusionCount(): ?int
    {
        return $this->reinfusionCount;
    }

    public function setReinfusionCount(?int $reinfusionCount): static
    {
        $this->reinfusionCount = $reinfusionCount;
        return $this;
    }

    public function getBrewingTips(): ?string
    {
        return $this->brewingTips;
    }

    public function setBrewingTips(?string $brewingTips): static
    {
        $this->brewingTips = $brewingTips;
        return $this;
    }

    public function getIdealMoment(): ?string
    {
        return $this->idealMoment;
    }

    public function setIdealMoment(?string $idealMoment): static
    {
        $this->idealMoment = $idealMoment;
        return $this;
    }

    public function getCaffeineLevel(): ?string
    {
        return $this->caffeineLevel;
    }

    public function setCaffeineLevel(?string $caffeineLevel): static
    {
        $this->caffeineLevel = $caffeineLevel;
        return $this;
    }

    public function getAstringency(): ?int
    {
        return $this->astringency;
    }

    public function setAstringency(?int $astringency): static
    {
        $this->astringency = $astringency;
        return $this;
    }

    public function getLeafType(): ?string
    {
        return $this->leafType;
    }

    public function setLeafType(?string $leafType): static
    {
        $this->leafType = $leafType;
        return $this;
    }

    public function getBody(): ?int
    {
        return $this->body;
    }

    public function setBody(?int $body): static
    {
        $this->body = $body;
        return $this;
    }

    public function getRecommendedTeaware(): ?array
    {
        return $this->recommendedTeaware;
    }

    public function setRecommendedTeaware(?array $recommendedTeaware): static
    {
        $this->recommendedTeaware = $recommendedTeaware;
        return $this;
    }

    public function getTerroir(): ?string
    {
        return $this->terroir;
    }

    public function setTerroir(?string $terroir): static
    {
        $this->terroir = $terroir;
        return $this;
    }

    // ============================================
    // MÉTHODES UTILITAIRES
    // ============================================

    /**
     * Calcule la fraîcheur du café basée sur la date de torréfaction
     * Retourne: 'fresh' (< 2 semaines), 'good' (2-4 semaines), 'aging' (> 4 semaines)
     */
    #[Groups(['product:read'])]
    public function getRoastFreshness(): ?string
    {
        if ($this->roastDate === null) {
            return null;
        }

        $now = new \DateTimeImmutable();
        $diff = $now->diff($this->roastDate);
        $days = $diff->days;

        if ($days <= 14) {
            return 'fresh';
        } elseif ($days <= 30) {
            return 'good';
        } else {
            return 'aging';
        }
    }

    /**
     * Retourne le nombre de jours depuis la torréfaction
     */
    #[Groups(['product:read'])]
    public function getDaysSinceRoast(): ?int
    {
        if ($this->roastDate === null) {
            return null;
        }

        $now = new \DateTimeImmutable();
        return $now->diff($this->roastDate)->days;
    }
}
