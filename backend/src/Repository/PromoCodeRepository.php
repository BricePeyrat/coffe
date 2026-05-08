<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\PromoCode;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PromoCode>
 */
class PromoCodeRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PromoCode::class);
    }

    public function findActiveByCode(string $code): ?PromoCode
    {
        return $this->findOneBy(['code' => strtoupper(trim($code)), 'isActive' => true]);
    }

    public function findActiveByCodeForUpdate(string $code, EntityManagerInterface $em): ?PromoCode
    {
        $promo = $this->findOneBy(['code' => strtoupper(trim($code)), 'isActive' => true]);
        if ($promo) {
            $em->lock($promo, \Doctrine\DBAL\LockMode::PESSIMISTIC_WRITE);
            $em->refresh($promo);
        }
        return $promo;
    }
}
