<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use App\Repository\WeightOptionRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Serializer\Annotation\SerializedName;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: WeightOptionRepository::class)]
#[ORM\Table(name: 'weight_option')]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['weight_option:read']]),
        new GetCollection(normalizationContext: ['groups' => ['weight_option:read']]),
        new Post(denormalizationContext: ['groups' => ['weight_option:write']]),
        new Put(denormalizationContext: ['groups' => ['weight_option:write']]),
        new Patch(denormalizationContext: ['groups' => ['weight_option:write']]),
        new Delete(),
    ]
)]
class WeightOption
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['weight_option:read', 'product_variant:read', 'product:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 20, unique: true)]
    #[Assert\NotBlank]
    #[Groups(['weight_option:read', 'weight_option:write', 'product_variant:read', 'product:read'])]
    private ?string $label = null;

    #[ORM\Column]
    #[Assert\Positive]
    #[Groups(['weight_option:read', 'weight_option:write', 'product_variant:read', 'product:read'])]
    private ?int $weightInGrams = null;

    #[ORM\Column]
    #[Groups(['weight_option:read', 'weight_option:write'])]
    private int $sortOrder = 0;

    #[ORM\Column(name: 'is_active')]
    #[Groups(['weight_option:read', 'weight_option:write'])]
    private bool $active = true;

    #[ORM\OneToMany(targetEntity: ProductVariant::class, mappedBy: 'weightOption')]
    private Collection $variants;

    public function __construct()
    {
        $this->variants = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getLabel(): ?string
    {
        return $this->label;
    }

    public function setLabel(string $label): static
    {
        $this->label = $label;
        return $this;
    }

    public function getWeightInGrams(): ?int
    {
        return $this->weightInGrams;
    }

    public function setWeightInGrams(int $weightInGrams): static
    {
        $this->weightInGrams = $weightInGrams;
        return $this;
    }

    public function getSortOrder(): int
    {
        return $this->sortOrder;
    }

    public function setSortOrder(int $sortOrder): static
    {
        $this->sortOrder = $sortOrder;
        return $this;
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function setActive(bool $active): static
    {
        $this->active = $active;
        return $this;
    }

    public function getVariants(): Collection
    {
        return $this->variants;
    }
}
