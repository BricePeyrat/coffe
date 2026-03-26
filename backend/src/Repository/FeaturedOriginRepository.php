<?php

namespace App\Repository;

use App\Entity\FeaturedOrigin;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<FeaturedOrigin>
 */
class FeaturedOriginRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, FeaturedOrigin::class);
    }

    /**
     * Find the current active featured origin for a given type
     */
    public function findCurrentActive(string $type = 'coffee'): ?FeaturedOrigin
    {
        $now = new \DateTime();

        return $this->createQueryBuilder('f')
            ->where('f.type = :type')
            ->andWhere('f.isActive = :active')
            ->andWhere('f.month = :month')
            ->andWhere('f.year = :year')
            ->setParameter('type', $type)
            ->setParameter('active', true)
            ->setParameter('month', (int) $now->format('n'))
            ->setParameter('year', (int) $now->format('Y'))
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Find the latest active featured origin (fallback if no current month)
     */
    public function findLatestActive(string $type = 'coffee'): ?FeaturedOrigin
    {
        return $this->createQueryBuilder('f')
            ->where('f.type = :type')
            ->andWhere('f.isActive = :active')
            ->setParameter('type', $type)
            ->setParameter('active', true)
            ->orderBy('f.year', 'DESC')
            ->addOrderBy('f.month', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }
}
