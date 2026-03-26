<?php

namespace App\Repository;

use App\Entity\Product;
use App\Entity\ProductStock;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<ProductStock>
 */
class ProductStockRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, ProductStock::class);
    }

    public function findByProductAndWeight(Product $product, string $weight): ?ProductStock
    {
        return $this->findOneBy([
            'product' => $product,
            'weight' => $weight,
        ]);
    }

    public function findByProductId(int $productId): array
    {
        return $this->createQueryBuilder('ps')
            ->andWhere('ps.product = :productId')
            ->setParameter('productId', $productId)
            ->orderBy('ps.weight', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function getAvailableQuantity(Product $product, string $weight): int
    {
        $stock = $this->findByProductAndWeight($product, $weight);
        return $stock ? $stock->getAvailableQuantity() : 0;
    }

    /**
     * Initialize stocks for a product with default values
     */
    public function initializeStocksForProduct(Product $product, int $defaultQuantity = 100): void
    {
        $em = $this->getEntityManager();

        foreach (ProductStock::WEIGHTS as $weight) {
            $existingStock = $this->findByProductAndWeight($product, $weight);
            if (!$existingStock) {
                $stock = new ProductStock();
                $stock->setProduct($product);
                $stock->setWeight($weight);
                $stock->setPrice(ProductStock::calculatePrice($product->getBasePrice(), $weight));
                $stock->setQuantity($defaultQuantity);
                $stock->setEnabled(true);
                $em->persist($stock);
            }
        }

        $em->flush();
    }
}
