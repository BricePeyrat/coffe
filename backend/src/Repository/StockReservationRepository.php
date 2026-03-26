<?php

namespace App\Repository;

use App\Entity\Product;
use App\Entity\ProductStock;
use App\Entity\ProductVariant;
use App\Entity\StockReservation;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<StockReservation>
 */
class StockReservationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, StockReservation::class);
    }

    /**
     * Get total reserved quantity for a product stock (excluding expired)
     */
    public function getReservedQuantity(ProductStock $productStock): int
    {
        $result = $this->createQueryBuilder('r')
            ->select('SUM(r.quantity)')
            ->andWhere('r.productStock = :productStock')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('productStock', $productStock)
            ->setParameter('now', new \DateTimeImmutable())
            ->getQuery()
            ->getSingleScalarResult();

        return (int) $result;
    }

    /**
     * Get available stock (total - reserved)
     */
    public function getAvailableStock(ProductStock $productStock): int
    {
        $reserved = $this->getReservedQuantity($productStock);
        return max(0, $productStock->getQuantity() - $reserved);
    }

    /**
     * Find reservation by user or session for a product stock
     */
    public function findByUserOrSession(ProductStock $productStock, ?User $user, ?string $sessionId): ?StockReservation
    {
        $qb = $this->createQueryBuilder('r')
            ->andWhere('r.productStock = :productStock')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('productStock', $productStock)
            ->setParameter('now', new \DateTimeImmutable());

        if ($user) {
            $qb->andWhere('r.user = :user')
               ->setParameter('user', $user);
        } elseif ($sessionId) {
            $qb->andWhere('r.sessionId = :sessionId')
               ->setParameter('sessionId', $sessionId);
        } else {
            return null;
        }

        return $qb->setMaxResults(1)->getQuery()->getOneOrNullResult();
    }

    /**
     * Find all reservations for a user or session
     */
    public function findAllByUserOrSession(?User $user, ?string $sessionId): array
    {
        $qb = $this->createQueryBuilder('r')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('now', new \DateTimeImmutable());

        if ($user) {
            $qb->andWhere('r.user = :user')
               ->setParameter('user', $user);
        } elseif ($sessionId) {
            $qb->andWhere('r.sessionId = :sessionId')
               ->setParameter('sessionId', $sessionId);
        } else {
            return [];
        }

        return $qb->getQuery()->getResult();
    }

    /**
     * Delete expired reservations
     */
    public function deleteExpired(): int
    {
        return $this->createQueryBuilder('r')
            ->delete()
            ->andWhere('r.expiresAt < :now')
            ->andWhere('r.converted = false')
            ->setParameter('now', new \DateTimeImmutable())
            ->getQuery()
            ->execute();
    }

    /**
     * Delete all reservations for a user or session
     */
    public function deleteByUserOrSession(?User $user, ?string $sessionId): int
    {
        $qb = $this->createQueryBuilder('r')
            ->delete()
            ->andWhere('r.converted = false');

        if ($user) {
            $qb->andWhere('r.user = :user')
               ->setParameter('user', $user);
        } elseif ($sessionId) {
            $qb->andWhere('r.sessionId = :sessionId')
               ->setParameter('sessionId', $sessionId);
        } else {
            return 0;
        }

        return $qb->getQuery()->execute();
    }

    /**
     * Mark reservations as converted (used when order is placed)
     */
    public function convertReservations(?User $user, ?string $sessionId): int
    {
        $qb = $this->createQueryBuilder('r')
            ->update()
            ->set('r.converted', 'true')
            ->andWhere('r.converted = false')
            ->andWhere('r.expiresAt > :now')
            ->setParameter('now', new \DateTimeImmutable());

        if ($user) {
            $qb->andWhere('r.user = :user')
               ->setParameter('user', $user);
        } elseif ($sessionId) {
            $qb->andWhere('r.sessionId = :sessionId')
               ->setParameter('sessionId', $sessionId);
        } else {
            return 0;
        }

        return $qb->getQuery()->execute();
    }

    /**
     * Find reservation by variant and user or session (for new variant-based system)
     */
    public function findByVariantAndUserOrSession(ProductVariant $variant, ?User $user, ?string $sessionId): ?StockReservation
    {
        $qb = $this->createQueryBuilder('r')
            ->andWhere('r.productVariant = :variant')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('variant', $variant)
            ->setParameter('now', new \DateTimeImmutable());

        if ($user) {
            $qb->andWhere('r.user = :user')
               ->setParameter('user', $user);
        } elseif ($sessionId) {
            $qb->andWhere('r.sessionId = :sessionId')
               ->setParameter('sessionId', $sessionId);
        } else {
            return null;
        }

        return $qb->setMaxResults(1)->getQuery()->getOneOrNullResult();
    }

    /**
     * Get total reserved grams for a product (across all variants)
     * Used for global stock calculation
     */
    public function getTotalReservedGramsForProduct(Product $product): int
    {
        $result = $this->createQueryBuilder('r')
            ->select('SUM(r.quantityInGrams)')
            ->join('r.productVariant', 'v')
            ->andWhere('v.product = :product')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('product', $product)
            ->setParameter('now', new \DateTimeImmutable())
            ->getQuery()
            ->getSingleScalarResult();

        return (int) $result;
    }

    /**
     * Get reserved quantity for a specific variant (in units)
     */
    public function getReservedQuantityForVariant(ProductVariant $variant): int
    {
        $result = $this->createQueryBuilder('r')
            ->select('SUM(r.quantity)')
            ->andWhere('r.productVariant = :variant')
            ->andWhere('r.expiresAt > :now')
            ->andWhere('r.converted = false')
            ->setParameter('variant', $variant)
            ->setParameter('now', new \DateTimeImmutable())
            ->getQuery()
            ->getSingleScalarResult();

        return (int) $result;
    }
}
