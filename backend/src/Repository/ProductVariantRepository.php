<?php

namespace App\Repository;

use App\Entity\Product;
use App\Entity\ProductVariant;
use App\Entity\WeightOption;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<ProductVariant>
 */
class ProductVariantRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ProductVariant::class);
    }

    /**
     * @return ProductVariant[]
     */
    public function findByProduct(Product $product): array
    {
        return $this->createQueryBuilder('v')
            ->andWhere('v.product = :product')
            ->setParameter('product', $product)
            ->leftJoin('v.weightOption', 'w')
            ->orderBy('w.sortOrder', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function findByProductAndWeight(Product $product, WeightOption $weightOption): ?ProductVariant
    {
        return $this->findOneBy([
            'product' => $product,
            'weightOption' => $weightOption,
        ]);
    }

    public function findByProductAndWeightLabel(Product $product, string $weightLabel): ?ProductVariant
    {
        return $this->createQueryBuilder('v')
            ->andWhere('v.product = :product')
            ->leftJoin('v.weightOption', 'w')
            ->andWhere('w.label = :label')
            ->setParameter('product', $product)
            ->setParameter('label', $weightLabel)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function findBySku(string $sku): ?ProductVariant
    {
        return $this->findOneBy(['sku' => $sku]);
    }

    /**
     * Check if a variant has any associated orders
     */
    public function hasOrders(ProductVariant $variant): bool
    {
        $result = $this->getEntityManager()
            ->createQuery('SELECT COUNT(oi.id) FROM App\Entity\OrderItem oi WHERE oi.variant = :variant')
            ->setParameter('variant', $variant)
            ->getSingleScalarResult();

        return $result > 0;
    }
}
