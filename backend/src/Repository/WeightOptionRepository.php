<?php

namespace App\Repository;

use App\Entity\WeightOption;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<WeightOption>
 */
class WeightOptionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, WeightOption::class);
    }

    /**
     * @return WeightOption[]
     */
    public function findAllActive(): array
    {
        return $this->createQueryBuilder('w')
            ->andWhere('w.isActive = :active')
            ->setParameter('active', true)
            ->orderBy('w.sortOrder', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function findByLabel(string $label): ?WeightOption
    {
        return $this->findOneBy(['label' => $label]);
    }
}
