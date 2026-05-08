<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PromoCode;
use App\Entity\PromoCodeUsage;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PromoCodeUsage>
 */
class PromoCodeUsageRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoCodeUsage::class);
    }

    public function countByUserAndCode(User $user, PromoCode $promoCode): int
    {
        return (int) $this->createQueryBuilder('u')
            ->select('COUNT(u.id)')
            ->where('u.user = :user')
            ->andWhere('u.promoCode = :promo')
            ->setParameter('user', $user)
            ->setParameter('promo', $promoCode)
            ->getQuery()
            ->getSingleScalarResult();
    }
}
