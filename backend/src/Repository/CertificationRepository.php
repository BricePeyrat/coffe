<?php

namespace App\Repository;

use App\Entity\Certification;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Certification>
 */
class CertificationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Certification::class);
    }

    /**
     * Find all active certifications
     */
    public function findActiveByType(?string $type = null): array
    {
        $qb = $this->createQueryBuilder('c')
            ->where('c.isActive = :active')
            ->setParameter('active', true)
            ->orderBy('c.position', 'ASC');

        if ($type !== null && in_array($type, ['coffee', 'tea'])) {
            $qb->andWhere('c.appliesTo = :type OR c.appliesTo = :both')
               ->setParameter('type', $type)
               ->setParameter('both', 'both');
        }

        return $qb->getQuery()->getResult();
    }

    /**
     * Find all certifications ordered by position
     */
    public function findAllOrdered(): array
    {
        return $this->createQueryBuilder('c')
            ->orderBy('c.position', 'ASC')
            ->addOrderBy('c.label', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
