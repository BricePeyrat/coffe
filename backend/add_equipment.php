<?php

require_once __DIR__ . '/vendor/autoload.php';

use App\Entity\Category;
use App\Entity\Product;
use App\Kernel;
use Symfony\Component\Dotenv\Dotenv;

// Load environment variables
$dotenv = new Dotenv();
$dotenv->loadEnv(__DIR__ . '/.env');

// Boot the kernel
$kernel = new Kernel($_ENV['APP_ENV'] ?? 'dev', (bool)($_ENV['APP_DEBUG'] ?? true));
$kernel->boot();

$container = $kernel->getContainer();
$entityManager = $container->get('doctrine')->getManager();

$categoryRepo = $entityManager->getRepository(Category::class);
$productRepo = $entityManager->getRepository(Product::class);

// ===================
// CREATE CATEGORIES
// ===================
$categories = [
    ['name' => 'Machines', 'slug' => 'machines', 'description' => 'Machines à café et équipements de préparation'],
    ['name' => 'Accessoires', 'slug' => 'accessoires', 'description' => 'Accessoires pour café et thé'],
    ['name' => 'Coffrets', 'slug' => 'coffrets', 'description' => 'Coffrets cadeaux et assortiments'],
];

$categoryEntities = [];
foreach ($categories as $catData) {
    $existing = $categoryRepo->findOneBy(['slug' => $catData['slug']]);
    if ($existing) {
        echo "Catégorie '{$catData['name']}' existe déjà\n";
        $categoryEntities[$catData['slug']] = $existing;
    } else {
        $category = new Category();
        $category->setName($catData['name']);
        $category->setSlug($catData['slug']);
        $category->setDescription($catData['description']);
        $category->setIsActive(true);
        $entityManager->persist($category);
        $categoryEntities[$catData['slug']] = $category;
        echo "Catégorie '{$catData['name']}' créée\n";
    }
}

$entityManager->flush();

// ===================
// CREATE EQUIPMENT PRODUCTS
// ===================
$equipmentProducts = [
    [
        'sku' => 'MACH-ESPRESSO-001',
        'name' => 'Machine Espresso Pro',
        'slug' => 'machine-espresso-pro',
        'type' => 'equipment',
        'category' => 'machines',
        'description' => 'Machine expresso professionnelle avec pompe 15 bars. Corps en acier inoxydable, buse vapeur pour cappuccinos onctueux.',
        'shortDescription' => 'Machine expresso professionnelle 15 bars',
        'basePrice' => '349.00',
        'stockQuantity' => 15,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['15 bars', 'Inox', 'Buse vapeur']
    ],
    [
        'sku' => 'MACH-FILTRE-002',
        'name' => 'Cafetière Filtre Artisanale',
        'slug' => 'cafetiere-filtre-artisanale',
        'type' => 'equipment',
        'category' => 'machines',
        'description' => 'Cafetière filtre en verre borosilicate avec porte-filtre en bois d\'acacia. Design minimaliste pour un café d\'exception.',
        'shortDescription' => 'Cafetière filtre design en verre et bois',
        'basePrice' => '89.00',
        'stockQuantity' => 25,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Verre borosilicate', 'Bois acacia', '6 tasses']
    ],
    [
        'sku' => 'MACH-MOULIN-003',
        'name' => 'Moulin à Café Manuel',
        'slug' => 'moulin-cafe-manuel',
        'type' => 'equipment',
        'category' => 'machines',
        'description' => 'Moulin manuel avec meules coniques en céramique. 18 réglages de mouture pour s\'adapter à tous types d\'extraction.',
        'shortDescription' => 'Moulin manuel meules céramique',
        'basePrice' => '65.00',
        'stockQuantity' => 30,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Meules céramique', '18 réglages', 'Compact']
    ],
    [
        'sku' => 'MACH-BOUILLOIRE-004',
        'name' => 'Bouilloire Col de Cygne',
        'slug' => 'bouilloire-col-de-cygne',
        'type' => 'equipment',
        'category' => 'machines',
        'description' => 'Bouilloire électrique à température variable avec bec col de cygne. Idéale pour le pour-over et le thé.',
        'shortDescription' => 'Bouilloire température variable bec précision',
        'basePrice' => '79.00',
        'stockQuantity' => 20,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['40-100°C', 'Col de cygne', '1L']
    ],
    [
        'sku' => 'MACH-AEROPRESS-005',
        'name' => 'AeroPress Original',
        'slug' => 'aeropress-original',
        'type' => 'equipment',
        'category' => 'machines',
        'description' => 'L\'AeroPress original pour un café riche et sans amertume. Léger, portable et facile à nettoyer.',
        'shortDescription' => 'Cafetière pression portable',
        'basePrice' => '39.00',
        'stockQuantity' => 40,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Portable', 'Sans amertume', '350 filtres inclus']
    ],
];

$accessoryProducts = [
    [
        'sku' => 'ACC-TASSE-001',
        'name' => 'Tasse Céramique Artisanale',
        'slug' => 'tasse-ceramique-artisanale',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Tasse en céramique faite main par des artisans locaux. Émaillage unique, passe au lave-vaisselle.',
        'shortDescription' => 'Tasse céramique faite main 300ml',
        'basePrice' => '24.00',
        'stockQuantity' => 50,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Fait main', '300ml', 'Lave-vaisselle']
    ],
    [
        'sku' => 'ACC-FILTRE-002',
        'name' => 'Filtres Papier V60 (100 pcs)',
        'slug' => 'filtres-papier-v60',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Filtres en papier non blanchi pour dripper V60. Extraction optimale sans goût de papier.',
        'shortDescription' => 'Pack 100 filtres V60 naturels',
        'basePrice' => '8.50',
        'stockQuantity' => 100,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['100 filtres', 'Non blanchi', 'Taille 02']
    ],
    [
        'sku' => 'ACC-BOITE-003',
        'name' => 'Boîte Conservation Hermétique',
        'slug' => 'boite-conservation-hermetique',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Boîte de conservation avec valve CO2 pour préserver la fraîcheur de votre café. Capacité 500g.',
        'shortDescription' => 'Boîte hermétique valve CO2 500g',
        'basePrice' => '29.00',
        'stockQuantity' => 35,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Valve CO2', '500g', 'Acier inox']
    ],
    [
        'sku' => 'ACC-BALANCE-004',
        'name' => 'Balance Precision Café',
        'slug' => 'balance-precision-cafe',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Balance de précision avec timer intégré. Précision 0.1g, idéale pour le pour-over et l\'espresso.',
        'shortDescription' => 'Balance 0.1g avec timer',
        'basePrice' => '45.00',
        'stockQuantity' => 25,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['0.1g précision', 'Timer', 'USB-C']
    ],
    [
        'sku' => 'ACC-THEIERE-005',
        'name' => 'Théière Fonte Japonaise',
        'slug' => 'theiere-fonte-japonaise',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Théière traditionnelle en fonte du Japon avec filtre inox amovible. Conserve la chaleur longtemps.',
        'shortDescription' => 'Théière fonte 600ml style Nambu',
        'basePrice' => '75.00',
        'stockQuantity' => 15,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Fonte', '600ml', 'Filtre inox']
    ],
    [
        'sku' => 'ACC-INFUSEUR-006',
        'name' => 'Infuseur à Thé Bambou',
        'slug' => 'infuseur-the-bambou',
        'type' => 'accessory',
        'category' => 'accessoires',
        'description' => 'Infuseur en bambou naturel avec micro-perforations. Écologique et élégant.',
        'shortDescription' => 'Infuseur bambou naturel',
        'basePrice' => '12.00',
        'stockQuantity' => 60,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Bambou naturel', 'Écologique', 'Universel']
    ],
];

$giftSetProducts = [
    [
        'sku' => 'GIFT-DECOUVERTE-001',
        'name' => 'Coffret Découverte Café',
        'slug' => 'coffret-decouverte-cafe',
        'type' => 'gift-set',
        'category' => 'coffrets',
        'description' => 'Coffret découverte avec 4 cafés de single origin (4x100g) et une tasse artisanale. Le cadeau parfait pour les amateurs.',
        'shortDescription' => '4 cafés single origin + tasse',
        'basePrice' => '55.00',
        'stockQuantity' => 20,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => ['Fruité', 'Chocolat', 'Épicé', 'Floral'],
        'features' => ['4x100g', 'Tasse incluse', 'Emballage cadeau']
    ],
    [
        'sku' => 'GIFT-THE-002',
        'name' => 'Coffret Thés du Monde',
        'slug' => 'coffret-thes-du-monde',
        'type' => 'gift-set',
        'category' => 'coffrets',
        'description' => 'Voyage gustatif avec 5 thés d\'exception : Japon, Chine, Inde, Afrique du Sud, Sri Lanka.',
        'shortDescription' => '5 thés d\'exception + infuseur',
        'basePrice' => '49.00',
        'stockQuantity' => 25,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => ['Végétal', 'Floral', 'Épicé', 'Fruité'],
        'features' => ['5x50g', 'Infuseur inclus', 'Emballage cadeau']
    ],
    [
        'sku' => 'GIFT-BARISTA-003',
        'name' => 'Kit Barista Débutant',
        'slug' => 'kit-barista-debutant',
        'type' => 'gift-set',
        'category' => 'coffrets',
        'description' => 'Tout pour débuter : moulin manuel, balance, dripper V60, filtres et 250g de café de spécialité.',
        'shortDescription' => 'Kit complet pour débuter le pour-over',
        'basePrice' => '129.00',
        'stockQuantity' => 10,
        'hasWeightVariants' => false,
        'stockUnit' => 'units',
        'flavorNotes' => [],
        'features' => ['Moulin', 'Balance', 'V60', '250g café']
    ],
];

$allProducts = array_merge($equipmentProducts, $accessoryProducts, $giftSetProducts);

foreach ($allProducts as $productData) {
    $existing = $productRepo->findOneBy(['sku' => $productData['sku']]);
    if ($existing) {
        echo "Produit '{$productData['name']}' existe déjà, ignoré\n";
        continue;
    }

    $product = new Product();
    $product->setSku($productData['sku']);
    $product->setName($productData['name']);
    $product->setSlug($productData['slug']);
    $product->setType($productData['type']);
    $product->setDescription($productData['description']);
    $product->setShortDescription($productData['shortDescription']);
    $product->setBasePrice($productData['basePrice']);
    $product->setStockQuantity($productData['stockQuantity']);
    $product->setHasWeightVariants($productData['hasWeightVariants']);
    $product->setStockUnit($productData['stockUnit']);
    $product->setFlavorNotes($productData['flavorNotes']);
    $product->setIsActive(true);
    $product->setCategory($categoryEntities[$productData['category']]);

    $entityManager->persist($product);
    echo "Produit '{$productData['name']}' créé\n";
}

$entityManager->flush();

echo "\n=== Résumé ===\n";
echo "Catégories créées : " . count($categories) . "\n";
echo "Produits créés : " . count($allProducts) . "\n";
echo "Types disponibles : coffee, tea, equipment, accessory, gift-set\n";
