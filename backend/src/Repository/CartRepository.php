<?php

namespace App\Repository;

use App\Entity\Cart;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Cart>
 */
class CartRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Cart::class);
    }

    /**
     * Find cart by user
     */
    public function findByUser(User $user): ?Cart
    {
        return $this->createQueryBuilder('c')
            ->where('c.user = :user')
            ->setParameter('user', $user)
            ->orderBy('c.updatedAt', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Find cart by session ID
     */
    public function findBySessionId(string $sessionId): ?Cart
    {
        return $this->createQueryBuilder('c')
            ->where('c.sessionId = :sessionId')
            ->setParameter('sessionId', $sessionId)
            ->orderBy('c.updatedAt', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Delete old carts (cleanup)
     */
    public function deleteOldCarts(int $days = 30): int
    {
        $date = new \DateTimeImmutable("-{$days} days");

        return $this->createQueryBuilder('c')
            ->delete()
            ->where('c.updatedAt < :date')
            ->andWhere('c.user IS NULL')
            ->setParameter('date', $date)
            ->getQuery()
            ->execute();
    }
}
