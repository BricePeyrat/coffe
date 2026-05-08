<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Favorite;
use App\Entity\Product;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Favorite>
 */
class FavoriteRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Favorite::class);
    }

    /**
     * Eager-load product to avoid N+1 in serializer.
     *
     * @return Favorite[]
     */
    public function findByUserWithProduct(User $user): array
    {
        return $this->createQueryBuilder('f')
            ->leftJoin('f.product', 'p')->addSelect('p')
            ->where('f.user = :user')
            ->setParameter('user', $user)
            ->orderBy('f.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function findByUserAndProduct(User $user, Product $product): ?Favorite
    {
        return $this->findOneBy(['user' => $user, 'product' => $product]);
    }

    /**
     * @param int[] $productIds
     * @return int[] productIds for which the user already has a Favorite row
     */
    public function findExistingProductIdsForUser(User $user, array $productIds): array
    {
        if (empty($productIds)) {
            return [];
        }
        $rows = $this->createQueryBuilder('f')
            ->select('IDENTITY(f.product) AS pid')
            ->where('f.user = :user')
            ->andWhere('f.product IN (:ids)')
            ->setParameter('user', $user)
            ->setParameter('ids', $productIds)
            ->getQuery()
            ->getArrayResult();
        return array_map(fn ($r) => (int) $r['pid'], $rows);
    }
}
