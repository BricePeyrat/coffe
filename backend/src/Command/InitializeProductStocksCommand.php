<?php

namespace App\Command;

use App\Entity\ProductStock;
use App\Repository\ProductRepository;
use App\Repository\ProductStockRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:init-product-stocks',
    description: 'Initialize stock entries for all products (250g, 500g, 1kg)',
)]
class InitializeProductStocksCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $em,
        private ProductRepository $productRepository,
        private ProductStockRepository $productStockRepository
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('quantity', null, InputOption::VALUE_OPTIONAL, 'Default stock quantity', 100)
            ->addOption('force', 'f', InputOption::VALUE_NONE, 'Force update existing stocks');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $defaultQuantity = (int) $input->getOption('quantity');
        $force = $input->getOption('force');

        $products = $this->productRepository->findAll();
        $io->info("Found " . count($products) . " products");

        $created = 0;
        $updated = 0;
        $skipped = 0;

        foreach ($products as $product) {
            $io->text("Processing: {$product->getName()}");

            foreach (ProductStock::WEIGHTS as $weight) {
                $existingStock = $this->productStockRepository->findByProductAndWeight($product, $weight);

                if ($existingStock && !$force) {
                    $skipped++;
                    continue;
                }

                if ($existingStock) {
                    // Update existing
                    $existingStock->setPrice(ProductStock::calculatePrice($product->getBasePrice(), $weight));
                    $existingStock->setQuantity($defaultQuantity);
                    $existingStock->setEnabled(true);
                    $updated++;
                } else {
                    // Create new
                    $stock = new ProductStock();
                    $stock->setProduct($product);
                    $stock->setWeight($weight);
                    $stock->setPrice(ProductStock::calculatePrice($product->getBasePrice(), $weight));
                    $stock->setQuantity($defaultQuantity);
                    $stock->setEnabled(true);
                    $this->em->persist($stock);
                    $created++;
                }
            }
        }

        $this->em->flush();

        $io->success("Done! Created: {$created}, Updated: {$updated}, Skipped: {$skipped}");

        return Command::SUCCESS;
    }
}
