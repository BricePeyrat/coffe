<?php

namespace App\Command;

use App\Entity\Category;
use App\Entity\Product;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\String\Slugger\SluggerInterface;

#[AsCommand(
    name: 'app:import-products-simple',
    description: 'Import products from hardcoded data',
)]
class ImportProductsSimpleCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private SluggerInterface $slugger
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // Get or create category
        $category = $this->entityManager->getRepository(Category::class)->findOneBy(['name' => 'Café']);
        if (!$category) {
            $category = new Category();
            $category->setName('Café');
            $category->setSlug('cafe');
            $category->setDescription('Café en grains et moulus');
            $category->setIsActive(true);
            $this->entityManager->persist($category);
            $this->entityManager->flush();
            $io->success('Created category: Café');
        }

        // Products data
        $products = [
            [
                'name' => 'Rwanda Graango Gakenke',
                'sku' => 'SQ2538692',
                'price' => 31.6,
                'stock_status' => 'outofstock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/Capture+rwanda+.jpg',
                'description' => 'Le café Greengo provient du terroir de Gakenke. Il est produit par la coopérative Dukundekawa. Région: Province du Nord, Variété: Bourbon Rouge, Process: lavé',
            ],
            [
                'name' => 'Ouganda Mount Elgon',
                'sku' => 'SQ9483786',
                'price' => 31.6,
                'stock_status' => 'outofstock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/tempImageK9OZGT-scaled.gif',
                'description' => 'Arabica lavé provenant de petits exploitants entre 1900m et 2050m. Arôme: pâte d\'amande, citron, noisette, chocolat',
                'notes' => 'Pâte d\'amande, citron, noisette, chocolat',
            ],
            [
                'name' => 'Ethiopie Sidama Nyala',
                'sku' => 'SQ6179333',
                'price' => 38,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/profil_aromatique-1.png',
                'description' => 'Produit en région Sidama, gradé Q2. Score SCA: 83,5. Variété: Heirloom, Process: lavé',
                'notes' => 'Miel, Lait, Malt, Agrumes, Abricot',
            ],
            [
                'name' => 'Kenya Chania Estate French Mission Peaberry',
                'sku' => 'SQ1095996',
                'price' => 38,
                'stock_status' => 'outofstock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/tempImage45aict.gif',
                'description' => 'Première variété plantée au Kenya. Sols volcaniques. Variété: Caracoli, Process: lavé kenyan',
                'notes' => 'Caramel, floral, épicé, chocolaté',
            ],
            [
                'name' => 'Ethiopie Yirgacheffe Gedeb BIO',
                'sku' => 'SQ4654961',
                'price' => 38,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/profil_aromatique-GEDEB.jpeg',
                'description' => 'Appellation Yirgacheffe à 2150m. Fermentation 60h puis lavé. Score SCA: 85,25',
                'notes' => 'Miel, Fruits à noyau, Agrumes',
            ],
            [
                'name' => 'Guatemala Maya Par Voile',
                'sku' => 'SQ0007430',
                'price' => 38,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/profil_aromatique.png',
                'description' => 'Projet Qawale, 400 fermes. Région Huehuetenango. Transporté par voile. Score SCA: 83,25',
                'notes' => 'Végétal, Sucre brun, Malt, Chocolat au lait, Fruits secs',
            ],
            [
                'name' => 'Colombie Choco Popayan',
                'sku' => 'SQ3132202',
                'price' => 31.6,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/COLOMBIE-CHOCO-POPAYAN.png',
                'description' => 'Cultivé entre 1400 et 2000m. Transport voile décarbonné. Région: Cauca, Score SCA: 84',
            ],
            [
                'name' => 'Café Vanille BIO',
                'sku' => 'SQ6878468',
                'price' => 36.8,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/04/Vanille1-removebg-preview-150x150-1.png',
                'description' => 'Café aromatisé Crème Vanille. 100% Arabica. Saveur élégante et douce',
                'notes' => 'Vanille',
            ],
            [
                'name' => 'Café Fève Tonka BIO',
                'sku' => 'SQ9728724',
                'price' => 36.8,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/TONKA-removebg-preview28129.png',
                'description' => 'Notes de vanille, amande, massepain, caramel et réglisse. Combinaison douce-amère',
                'notes' => 'Vanille, Amande, Massepain, Caramel, Réglisse',
            ],
            [
                'name' => 'Café Noisette',
                'sku' => 'SQ4875713',
                'price' => 36.8,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/AromatiseCC8128229.png',
                'description' => 'Happy Hazelnut - Arôme fin de noisette. Café torréfié aromatisé',
                'notes' => 'Noisette',
            ],
            [
                'name' => 'Café Nougat',
                'sku' => 'SQ3506210',
                'price' => 36.8,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/Designsanstitre28129-1.png',
                'description' => 'Goût aromatique fort de noisettes fraîchement torréfiées avec douceur du nougat',
                'notes' => 'Noisette, Nougat',
            ],
            [
                'name' => 'Café Marron',
                'sku' => 'SQ5370472',
                'price' => 36.8,
                'stock_status' => 'onbackorder',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/03/Designsanstitre28129.png',
                'description' => 'Marrons caramélisés, arôme noisetée, épices (cannelle, cardamome). Spécialité d\'hiver',
                'notes' => 'Marron, Caramel, Cannelle, Cardamome',
            ],
            [
                'name' => 'Brésil Mirim Blend Nature',
                'sku' => 'SQ0001234',
                'price' => 38,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/07/BRESIL-MIRIM.png',
                'description' => 'Région Caparao, valorise petits grains. 1000-1100m. Score SCA: 83',
                'notes' => 'Caramel, Chocolat noir, Noisette, Noix, Pruneau',
            ],
            [
                'name' => 'Café Caramel Anglais',
                'sku' => 'SQ3506211',
                'price' => 36.8,
                'stock_status' => 'instock',
                'image' => 'https://brulerie-phoenix.fr/wp-content/uploads/2025/10/CARAMEL-ANGLAIS.png',
                'description' => 'Arôme frais et délicat de caramel. Goût doux et crémeux',
                'notes' => 'Caramel',
            ],
        ];

        $imported = 0;
        $skipped = 0;

        foreach ($products as $data) {
            // Check if exists
            $existing = $this->entityManager->getRepository(Product::class)->findOneBy(['sku' => $data['sku']]);
            if ($existing) {
                $io->warning("Skipped (exists): {$data['name']}");
                $skipped++;
                continue;
            }

            try {
                $product = new Product();
                $product->setName($data['name']);
                $product->setSku($data['sku']);

                // Generate unique slug
                $slug = strtolower($this->slugger->slug($data['name']));
                $originalSlug = $slug;
                $counter = 1;
                while ($this->entityManager->getRepository(Product::class)->findOneBy(['slug' => $slug])) {
                    $slug = $originalSlug . '-' . $counter;
                    $counter++;
                }
                $product->setSlug($slug);

                $product->setType('coffee');
                $product->setCategory($category);
                $product->setDescription($data['description']);
                $product->setLongDescription($data['description']);
                $product->setBasePrice((string)$data['price']);

                // Stock
                $stockQty = match($data['stock_status']) {
                    'instock' => 100,
                    'onbackorder' => 5,
                    default => 0,
                };
                $product->setStockQuantity($stockQty);

                // Flavor notes
                if (isset($data['notes'])) {
                    $notes = array_map('trim', explode(',', $data['notes']));
                    $product->setFlavorNotes($notes);
                }

                // Images
                if (isset($data['image'])) {
                    $product->setImages([$data['image']]);
                }

                $product->setIsActive($data['stock_status'] !== 'outofstock');
                $product->setIsFeatured(false);
                $product->setIsBestseller($imported < 6); // First 6 are bestsellers
                $product->setFreeShipping($data['price'] >= 50);

                $this->entityManager->persist($product);
                $this->entityManager->flush();

                $io->text("✓ Imported: {$data['name']} ({$data['sku']}) - {$data['price']}€");
                $imported++;

            } catch (\Exception $e) {
                $io->error("Failed: {$data['name']} - {$e->getMessage()}");
                $skipped++;
            }
        }

        $io->success("Import complete! Imported: {$imported}, Skipped: {$skipped}");

        return Command::SUCCESS;
    }
}
