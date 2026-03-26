<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\ReviewRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ReviewRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['review:read']]),
        new GetCollection(normalizationContext: ['groups' => ['review:read']]),
        new Post(denormalizationContext: ['groups' => ['review:write']]),
        new Put(denormalizationContext: ['groups' => ['review:write']]),
        new Delete(),
    ]
)]
class Review
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['review:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Product::class, inversedBy: 'reviews')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['review:read', 'review:write'])]
    private ?Product $product = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['review:read'])]
    private ?User $user = null;

    #[ORM\Column(type: Types::SMALLINT)]
    #[Assert\NotBlank]
    #[Assert\Range(min: 1, max: 5)]
    #[Groups(['review:read', 'review:write'])]
    private ?int $rating = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Assert\Length(max: 255)]
    #[Groups(['review:read', 'review:write'])]
    private ?string $title = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank]
    #[Groups(['review:read', 'review:write'])]
    private ?string $comment = null;

    #[ORM\Column]
    #[Groups(['review:read', 'review:write'])]
    private ?bool $isVerifiedPurchase = false;

    #[ORM\Column]
    #[Groups(['review:read'])]
    private ?bool $isApproved = false;

    #[ORM\Column(length: 50, nullable: true)]
    #[Groups(['review:read', 'review:write'])]
    private ?string $brewingMethod = null; // méthode de préparation utilisée

    #[ORM\Column]
    #[Groups(['review:read'])]
    private ?int $helpfulCount = 0; // nombre de votes "utile"

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['review:read', 'review:write'])]
    private ?array $images = []; // photos du client

    #[ORM\Column(type: Types::JSON, nullable: true)]
    #[Groups(['review:read', 'review:write'])]
    private ?array $detailedRatings = null; // {taste: 1-5, aroma: 1-5, value: 1-5}

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['review:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['review:read'])]
    private ?\DateTimeImmutable $updatedAt = null;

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

    public function getProduct(): ?Product
    {
        return $this->product;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;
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

    public function getRating(): ?int
    {
        return $this->rating;
    }

    public function setRating(int $rating): static
    {
        $this->rating = $rating;
        return $this;
    }

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(?string $title): static
    {
        $this->title = $title;
        return $this;
    }

    public function getComment(): ?string
    {
        return $this->comment;
    }

    public function setComment(string $comment): static
    {
        $this->comment = $comment;
        return $this;
    }

    public function isVerifiedPurchase(): ?bool
    {
        return $this->isVerifiedPurchase;
    }

    public function setIsVerifiedPurchase(bool $isVerifiedPurchase): static
    {
        $this->isVerifiedPurchase = $isVerifiedPurchase;
        return $this;
    }

    public function isApproved(): ?bool
    {
        return $this->isApproved;
    }

    public function setIsApproved(bool $isApproved): static
    {
        $this->isApproved = $isApproved;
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

    public function getBrewingMethod(): ?string
    {
        return $this->brewingMethod;
    }

    public function setBrewingMethod(?string $brewingMethod): static
    {
        $this->brewingMethod = $brewingMethod;
        return $this;
    }

    public function getHelpfulCount(): ?int
    {
        return $this->helpfulCount;
    }

    public function setHelpfulCount(int $helpfulCount): static
    {
        $this->helpfulCount = $helpfulCount;
        return $this;
    }

    public function incrementHelpfulCount(): static
    {
        $this->helpfulCount++;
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

    public function getDetailedRatings(): ?array
    {
        return $this->detailedRatings;
    }

    public function setDetailedRatings(?array $detailedRatings): static
    {
        $this->detailedRatings = $detailedRatings;
        return $this;
    }
}
