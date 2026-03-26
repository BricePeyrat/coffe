<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\CertificationRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: CertificationRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    operations: [
        new Get(normalizationContext: ['groups' => ['certification:read', 'certification:item']]),
        new GetCollection(normalizationContext: ['groups' => ['certification:read', 'certification:list']]),
        new Post(
            denormalizationContext: ['groups' => ['certification:write']],
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent creer des certifications."
        ),
        new Put(
            denormalizationContext: ['groups' => ['certification:write']],
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent modifier des certifications."
        ),
        new Delete(
            security: "is_granted('ROLE_ADMIN')",
            securityMessage: "Seuls les administrateurs peuvent supprimer des certifications."
        ),
    ]
)]
class Certification
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['certification:read', 'product:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank(message: "Le libelle est obligatoire")]
    #[Assert\Length(max: 255)]
    #[Groups(['certification:read', 'certification:write', 'product:read'])]
    private ?string $label = null;

    #[ORM\Column(length: 50)]
    #[Assert\NotBlank(message: "L'icone est obligatoire")]
    #[Assert\Length(max: 50)]
    #[Groups(['certification:read', 'certification:write', 'product:read'])]
    private ?string $icon = null;

    #[ORM\Column]
    #[Groups(['certification:read', 'certification:write'])]
    private bool $isActive = true;

    #[ORM\Column(length: 20)]
    #[Assert\NotBlank(message: "Le type d'application est obligatoire")]
    #[Assert\Choice(choices: ['coffee', 'tea', 'both'], message: "Le type doit etre 'coffee', 'tea' ou 'both'")]
    #[Groups(['certification:read', 'certification:write', 'product:read'])]
    private ?string $appliesTo = 'both';

    #[ORM\Column(nullable: true)]
    #[Groups(['certification:read', 'certification:write'])]
    private ?int $position = 0;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['certification:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['certification:read'])]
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

    public function getLabel(): ?string
    {
        return $this->label;
    }

    public function setLabel(string $label): static
    {
        $this->label = $label;
        return $this;
    }

    public function getIcon(): ?string
    {
        return $this->icon;
    }

    public function setIcon(string $icon): static
    {
        $this->icon = $icon;
        return $this;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): static
    {
        $this->isActive = $isActive;
        return $this;
    }

    public function getAppliesTo(): ?string
    {
        return $this->appliesTo;
    }

    public function setAppliesTo(string $appliesTo): static
    {
        $this->appliesTo = $appliesTo;
        return $this;
    }

    public function getPosition(): ?int
    {
        return $this->position;
    }

    public function setPosition(?int $position): static
    {
        $this->position = $position;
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
}
