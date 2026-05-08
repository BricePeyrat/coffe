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
