<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Order;
use App\Entity\PromoCode;
use App\Entity\PromoCodeUsage;
use App\Entity\User;
use App\Repository\PromoCodeRepository;
use App\Repository\PromoCodeUsageRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Centralized validation + application of promo codes.
 *
 * Two entry points:
 * - validate(): used by the cart UI for live preview (no write).
 * - applyToOrder(): used by OrderController inside the existing pessimistic
 *   transaction to atomically (a) re-validate, (b) compute discount,
 *   (c) record usage, (d) increment counter.
 */
final class PromoCodeService
{
    public function __construct(
        private readonly PromoCodeRepository $promoCodes,
        private readonly PromoCodeUsageRepository $usages,
        private readonly EntityManagerInterface $em,
    ) {}

    /**
     * Live validation for the cart UI. Returns a structured result.
     *
     * @return array{
     *     valid: bool,
     *     error?: string,
     *     type?: string,
     *     discount?: float,
     *     freeGiftProductId?: int|null,
     *     message?: string,
     *     code?: string,
     * }
     */
    public function validate(string $rawCode, float $cartSubtotal, ?User $user = null): array
    {
        $promo = $this->promoCodes->findActiveByCode($rawCode);
        return $this->validateAgainst($promo, $cartSubtotal, $user);
    }

    /**
     * @return array{
     *     valid: bool,
     *     error?: string,
     *     type?: string,
     *     discount?: float,
     *     freeGiftProductId?: int|null,
     *     message?: string,
     *     code?: string,
     * }
     */
    public function validateAgainst(?PromoCode $promo, float $cartSubtotal, ?User $user = null): array
    {
        if (!$promo) {
            return ['valid' => false, 'error' => 'Code invalide'];
        }
        $now = new \DateTimeImmutable();

        if ($promo->getStartsAt() && $promo->getStartsAt() > $now) {
            return ['valid' => false, 'error' => 'Code pas encore actif'];
        }
        if ($promo->getExpiresAt() && $promo->getExpiresAt() < $now) {
            return ['valid' => false, 'error' => 'Code expire'];
        }
        $minCart = $promo->getMinCartAmount();
        if ($minCart !== null && $cartSubtotal < (float) $minCart) {
            return ['valid' => false, 'error' => sprintf('Panier minimum %s €', $minCart)];
        }
        if ($promo->getUsageLimit() !== null && $promo->getUsageCount() >= $promo->getUsageLimit()) {
            return ['valid' => false, 'error' => 'Code epuise'];
        }
        if ($user && $promo->getPerUserLimit() !== null) {
            $userUses = $this->usages->countByUserAndCode($user, $promo);
            if ($userUses >= $promo->getPerUserLimit()) {
                return ['valid' => false, 'error' => 'Code deja utilise'];
            }
        }

        return [
            'valid' => true,
            'code' => $promo->getCode(),
            'type' => $promo->getType(),
            'discount' => $this->computeDiscount($promo, $cartSubtotal),
            'freeGiftProductId' => $promo->getFreeGiftProduct()?->getId(),
            'message' => $this->labelFor($promo),
        ];
    }

    public function recordUsage(PromoCode $promo, Order $order, ?User $user): void
    {
        $usage = new PromoCodeUsage();
        $usage->setPromoCode($promo);
        $usage->setUser($user);
        $usage->setOrder($order);
        $this->em->persist($usage);

        $promo->incrementUsageCount();
    }

    public function computeDiscount(PromoCode $promo, float $subtotal): float
    {
        return match ($promo->getType()) {
            PromoCode::TYPE_PERCENTAGE => round($subtotal * (float) ($promo->getValue() ?? '0') / 100, 2),
            PromoCode::TYPE_FIXED => min((float) ($promo->getValue() ?? '0'), $subtotal),
            PromoCode::TYPE_FREE_SHIPPING, PromoCode::TYPE_FREE_GIFT => 0.0,
            default => 0.0,
        };
    }

    public function labelFor(PromoCode $promo): string
    {
        return match ($promo->getType()) {
            PromoCode::TYPE_PERCENTAGE => sprintf('-%s%%', $promo->getValue()),
            PromoCode::TYPE_FIXED => sprintf('-%s €', $promo->getValue()),
            PromoCode::TYPE_FREE_SHIPPING => 'Frais de port offerts',
            PromoCode::TYPE_FREE_GIFT => 'Cadeau offert',
            default => 'Reduction',
        };
    }
}
