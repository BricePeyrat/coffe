<?php
require_once __DIR__ . '/vendor/autoload.php';

use App\Kernel;
use Symfony\Component\Dotenv\Dotenv;

// Load environment variables
$dotenv = new Dotenv();
$dotenv->loadEnv(__DIR__ . '/.env');

// Boot the Symfony kernel
$kernel = new Kernel($_ENV['APP_ENV'] ?? 'dev', (bool) ($_ENV['APP_DEBUG'] ?? true));
$kernel->boot();

$container = $kernel->getContainer();
$entityManager = $container->get('doctrine')->getManager();

// Get repository
$categoryRepo = $entityManager->getRepository(\App\Entity\Category::class);

// Create Tea category if it doesn't exist
$teaCategory = $categoryRepo->findOneBy(['slug' => 'the']);
if (!$teaCategory) {
    $teaCategory = new \App\Entity\Category();
    $teaCategory->setName('Thé');
    $teaCategory->setSlug('the');
    $teaCategory->setDescription('Thés et infusions d\'exception');
    $teaCategory->setPosition(1);
    $entityManager->persist($teaCategory);
    $entityManager->flush();
    echo "Created Tea category\n";
} else {
    echo "Tea category already exists\n";
}

// Tea products data
$teas = [
    [
        'name' => 'Thé Vert Sencha Japon',
        'sku' => 'TEA-SENCHA-001',
        'description' => 'Un thé vert japonais d\'exception aux notes végétales et umami. Cultivé dans les plantations de Shizuoka, ce Sencha révèle une fraîcheur incomparable.',
        'basePrice' => '14.90',
        'type' => 'tea',
        'flavorNotes' => ['Végétal', 'Umami', 'Iodé'],
        'stockQuantity' => 50,
        'weights' => ['50g', '100g', '250g']
    ],
    [
        'name' => 'Earl Grey Bergamote Bio',
        'sku' => 'TEA-EARL-002',
        'description' => 'Le classique Earl Grey sublimé par une bergamote de Calabre bio. Un thé noir élégant aux arômes d\'agrumes raffinés.',
        'basePrice' => '12.50',
        'type' => 'tea',
        'flavorNotes' => ['Bergamote', 'Agrumes', 'Floral'],
        'stockQuantity' => 75,
        'weights' => ['50g', '100g', '250g']
    ],
    [
        'name' => 'Thé Blanc Pai Mu Tan',
        'sku' => 'TEA-BLANC-003',
        'description' => 'Thé blanc rare de la province du Fujian. Délicat et subtil, il dévoile des notes de miel et de fleurs blanches.',
        'basePrice' => '18.90',
        'type' => 'tea',
        'flavorNotes' => ['Miel', 'Fleurs blanches', 'Fruité'],
        'stockQuantity' => 30,
        'weights' => ['30g', '50g', '100g']
    ],
    [
        'name' => 'Oolong Tie Guan Yin',
        'sku' => 'TEA-OOLONG-004',
        'description' => 'Oolong légendaire de Chine, le "Déesse de Fer de la Miséricorde". Notes florales et crémeuses avec une finale légèrement boisée.',
        'basePrice' => '22.00',
        'type' => 'tea',
        'flavorNotes' => ['Floral', 'Crémeux', 'Boisé'],
        'stockQuantity' => 25,
        'weights' => ['50g', '100g']
    ],
    [
        'name' => 'Rooibos Vanille Bio',
        'sku' => 'TEA-ROOI-005',
        'description' => 'Infusion sud-africaine sans théine, naturellement douce et gourmande. Parfaite à tout moment de la journée.',
        'basePrice' => '9.90',
        'type' => 'tea',
        'flavorNotes' => ['Vanille', 'Miel', 'Caramel'],
        'stockQuantity' => 80,
        'weights' => ['50g', '100g', '250g']
    ],
    [
        'name' => 'Thé Matcha Cérémonial',
        'sku' => 'TEA-MATCHA-006',
        'description' => 'Matcha de qualité cérémoniale d\'Uji, Japon. Mouture fine traditionnelle sur pierre, idéal pour la cérémonie du thé ou en cuisine.',
        'basePrice' => '32.00',
        'type' => 'tea',
        'flavorNotes' => ['Umami', 'Végétal', 'Doux'],
        'stockQuantity' => 20,
        'weights' => ['30g', '50g', '100g']
    ],
    [
        'name' => 'Darjeeling First Flush',
        'sku' => 'TEA-DARJ-007',
        'description' => 'Le "Champagne des thés" - première récolte de printemps des jardins himalayens. Notes muscatées et florales exceptionnelles.',
        'basePrice' => '24.90',
        'type' => 'tea',
        'flavorNotes' => ['Muscat', 'Floral', 'Fruité'],
        'stockQuantity' => 35,
        'weights' => ['50g', '100g']
    ],
    [
        'name' => 'Chaï Masala Traditionnel',
        'sku' => 'TEA-CHAI-008',
        'description' => 'Mélange épicé traditionnel indien avec cannelle, cardamome, gingembre et clou de girofle sur base de thé noir Assam.',
        'basePrice' => '11.50',
        'type' => 'tea',
        'flavorNotes' => ['Épices', 'Cannelle', 'Gingembre'],
        'stockQuantity' => 60,
        'weights' => ['50g', '100g', '250g']
    ],
];

foreach ($teas as $teaData) {
    // Check if product already exists
    $existingProduct = $entityManager->getRepository(\App\Entity\Product::class)->findOneBy(['sku' => $teaData['sku']]);
    if ($existingProduct) {
        echo "Product {$teaData['name']} already exists, skipping\n";
        continue;
    }

    // Generate slug from name
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $teaData['name']), '-'));

    $product = new \App\Entity\Product();
    $product->setName($teaData['name']);
    $product->setSlug($slug);
    $product->setSku($teaData['sku']);
    $product->setDescription($teaData['description']);
    $product->setBasePrice($teaData['basePrice']);
    $product->setType($teaData['type']);
    $product->setFlavorNotes($teaData['flavorNotes']);
    $product->setStockQuantity($teaData['stockQuantity']);
    $product->setCategory($teaCategory);
    $product->setIsActive(true);
    $product->setIsFeatured(false);

    $entityManager->persist($product);
    $entityManager->flush();

    // Add variants (weight options)
    $weightOptionRepo = $entityManager->getRepository(\App\Entity\WeightOption::class);

    foreach ($teaData['weights'] as $weight) {
        // Find or create WeightOption
        $weightOption = $weightOptionRepo->findOneBy(['label' => $weight]);
        if (!$weightOption) {
            // Parse weight to grams
            preg_match('/(\d+)(g|kg)/i', $weight, $matches);
            $weightInGrams = isset($matches[1]) ? (int)$matches[1] : 100;
            if (isset($matches[2]) && strtolower($matches[2]) === 'kg') {
                $weightInGrams *= 1000;
            }

            $weightOption = new \App\Entity\WeightOption();
            $weightOption->setLabel($weight);
            $weightOption->setWeightInGrams($weightInGrams);
            $weightOption->setSortOrder($weightInGrams);
            $weightOption->setActive(true);
            $entityManager->persist($weightOption);
            $entityManager->flush();
        }

        $variant = new \App\Entity\ProductVariant();
        $variant->setProduct($product);
        $variant->setWeightOption($weightOption);
        $variant->setEnabled(true);

        // Generate variant SKU
        $variantSku = \App\Entity\ProductVariant::generateSku($product, $weightOption);
        $variant->setSku($variantSku);

        // Calculate price based on weight (base price is for 100g)
        $weightInGrams = $weightOption->getWeightInGrams();
        $priceMultiplier = $weightInGrams / 100;
        $variantPrice = number_format((float)$teaData['basePrice'] * $priceMultiplier, 2, '.', '');
        $variant->setPrice($variantPrice);

        $entityManager->persist($variant);
    }

    $entityManager->flush();
    echo "Created tea: {$teaData['name']} with " . count($teaData['weights']) . " variants\n";
}

echo "\nDone! Added " . count($teas) . " tea products.\n";
