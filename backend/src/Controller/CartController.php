<?php

namespace App\Controller;

use App\Entity\Cart;
use App\Entity\CartItem;
use App\Entity\Product;
use App\Entity\ProductVariant;
use App\Entity\StockReservation;
use App\Http\JsonRequestParser;
use App\Repository\CartRepository;
use App\Repository\ProductRepository;
use App\Repository\ProductVariantRepository;
use App\Repository\StockReservationRepository;
use App\Service\CaisseStockClient;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/cart')]
class CartController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private CartRepository $cartRepository,
        private ProductRepository $productRepository,
        private ProductVariantRepository $variantRepository,
        private StockReservationRepository $reservationRepository,
        private CaisseStockClient $caisseStockClient,
    ) {}

    /**
     * Get or create cart for current user/session
     */
    #[Route('', name: 'api_cart_get', methods: ['GET'])]
    public function getCart(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);

        return $this->json($this->serializeCart($cart));
    }

    /**
     * Add item to cart with stock validation
     */
    #[Route('/items', name: 'api_cart_add_item', methods: ['POST'])]
    public function addItem(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);

        $productId = $data['productId'] ?? null;
        $quantity = (int)($data['quantity'] ?? 1);
        $weight = $data['weight'] ?? '250g';

        if (!$productId) {
            return $this->json(['error' => 'Product ID is required'], Response::HTTP_BAD_REQUEST);
        }

        // Get product
        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        // Get variant for this weight
        $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
        if (!$variant) {
            return $this->json(['error' => 'Ce conditionnement n\'existe pas'], Response::HTTP_BAD_REQUEST);
        }

        if (!$variant->isEnabled()) {
            return $this->json(['error' => 'This packaging is not available'], Response::HTTP_BAD_REQUEST);
        }

        // Get cart
        $cart = $this->getOrCreateCart($request);
        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);

        // Check if item already exists in cart
        $existingItem = $this->findCartItem($cart, $product, $weight);
        $currentQuantity = $existingItem ? $existingItem->getQuantity() : 0;
        $totalQuantity = $currentQuantity + $quantity;

        // Check available stock using the new global stock model
        $availableStock = $this->getAvailableStockForVariant($variant, $user, $sessionId);

        // Add back current user's reservation for this item (if any)
        $currentReservation = $this->reservationRepository->findByVariantAndUserOrSession($variant, $user, $sessionId);
        if ($currentReservation) {
            $availableStock += $currentReservation->getQuantity();
        }

        if ($totalQuantity > $availableStock) {
            return $this->json([
                'error' => 'Insufficient stock',
                'available' => $availableStock,
                'requested' => $totalQuantity,
                'message' => "Seulement {$availableStock} unités disponibles pour ce conditionnement"
            ], Response::HTTP_CONFLICT);
        }

        // Update or create cart item
        if ($existingItem) {
            $existingItem->setQuantity($totalQuantity);
        } else {
            $cartItem = new CartItem();
            $cartItem->setCart($cart);
            $cartItem->setProduct($product);
            $cartItem->setQuantity($quantity);
            $cartItem->setWeight($weight);
            $cartItem->setPrice($variant->getFinalPrice());
            $cart->addItem($cartItem);
        }

        // Update or create reservation
        $gramsToReserve = $totalQuantity * $variant->getWeightInGrams();
        if ($currentReservation) {
            $currentReservation->setQuantity($totalQuantity);
            $currentReservation->setQuantityInGrams($gramsToReserve);
            $currentReservation->extendReservation();
        } else {
            $reservation = new StockReservation();
            $reservation->setProductVariant($variant);
            $reservation->setUser($user);
            $reservation->setSessionId($sessionId);
            $reservation->setQuantity($totalQuantity);
            $reservation->setQuantityInGrams($gramsToReserve);
            $this->em->persist($reservation);
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'cart' => $this->serializeCart($cart),
            'message' => 'Item added to cart'
        ]);
    }

    /**
     * Update item quantity in cart
     */
    #[Route('/items/{productId}/{weight}', name: 'api_cart_update_item', methods: ['PUT'])]
    public function updateItem(Request $request, int $productId, string $weight): JsonResponse
    {
        $data = JsonRequestParser::decode($request);
        $quantity = (int)($data['quantity'] ?? 0);

        if ($quantity < 0) {
            return $this->json(['error' => 'Quantity must be positive'], Response::HTTP_BAD_REQUEST);
        }

        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        $cart = $this->getOrCreateCart($request);
        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);

        $cartItem = $this->findCartItem($cart, $product, $weight);
        if (!$cartItem) {
            return $this->json(['error' => 'Item not in cart'], Response::HTTP_NOT_FOUND);
        }

        // If quantity is 0, remove item
        if ($quantity === 0) {
            return $this->removeItem($request, $productId, $weight);
        }

        // Check stock
        $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
        if (!$variant) {
            return $this->json(['error' => 'Variant not found'], Response::HTTP_NOT_FOUND);
        }

        $availableStock = $this->getAvailableStockForVariant($variant, $user, $sessionId);

        // Add back current reservation
        $currentReservation = $this->reservationRepository->findByVariantAndUserOrSession($variant, $user, $sessionId);
        if ($currentReservation) {
            $availableStock += $currentReservation->getQuantity();
        }

        if ($quantity > $availableStock) {
            return $this->json([
                'error' => 'Insufficient stock',
                'available' => $availableStock,
                'requested' => $quantity,
                'message' => "Seulement {$availableStock} unités disponibles"
            ], Response::HTTP_CONFLICT);
        }

        // Update cart item
        $cartItem->setQuantity($quantity);

        // Update reservation
        $gramsToReserve = $quantity * $variant->getWeightInGrams();
        if ($currentReservation) {
            $currentReservation->setQuantity($quantity);
            $currentReservation->setQuantityInGrams($gramsToReserve);
            $currentReservation->extendReservation();
        } else {
            $reservation = new StockReservation();
            $reservation->setProductVariant($variant);
            $reservation->setUser($user);
            $reservation->setSessionId($sessionId);
            $reservation->setQuantity($quantity);
            $reservation->setQuantityInGrams($gramsToReserve);
            $this->em->persist($reservation);
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'cart' => $this->serializeCart($cart)
        ]);
    }

    /**
     * Remove item from cart
     */
    #[Route('/items/{productId}/{weight}', name: 'api_cart_remove_item', methods: ['DELETE'])]
    public function removeItem(Request $request, int $productId, string $weight): JsonResponse
    {
        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        $cart = $this->getOrCreateCart($request);
        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);

        $cartItem = $this->findCartItem($cart, $product, $weight);
        if ($cartItem) {
            $cart->removeItem($cartItem);
            $this->em->remove($cartItem);
        }

        // Remove reservation
        $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
        if ($variant) {
            $reservation = $this->reservationRepository->findByVariantAndUserOrSession($variant, $user, $sessionId);
            if ($reservation) {
                $this->em->remove($reservation);
            }
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'cart' => $this->serializeCart($cart)
        ]);
    }

    /**
     * Clear cart
     */
    #[Route('', name: 'api_cart_clear', methods: ['DELETE'])]
    public function clearCart(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);

        // Remove all items
        foreach ($cart->getItems() as $item) {
            $this->em->remove($item);
        }

        // Remove all reservations
        $this->reservationRepository->deleteByUserOrSession($user, $sessionId);

        $this->em->flush();

        return $this->json([
            'success' => true,
            'cart' => $this->serializeCart($cart)
        ]);
    }

    /**
     * Check stock availability
     */
    #[Route('/check-stock', name: 'api_cart_check_stock', methods: ['POST'])]
    public function checkStock(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);

        $productId = $data['productId'] ?? null;
        $weight = $data['weight'] ?? '250g';
        $quantity = (int)($data['quantity'] ?? 1);

        if (!$productId) {
            return $this->json(['error' => 'Product ID is required'], Response::HTTP_BAD_REQUEST);
        }

        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
        if (!$variant) {
            return $this->json([
                'available' => false,
                'stock' => 0,
                'message' => 'Ce conditionnement n\'existe pas'
            ]);
        }

        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);
        $availableStock = $this->getAvailableStockForVariant($variant, $user, $sessionId);

        // Add back current user's reservation
        $currentReservation = $this->reservationRepository->findByVariantAndUserOrSession($variant, $user, $sessionId);
        if ($currentReservation) {
            $availableStock += $currentReservation->getQuantity();
        }

        return $this->json([
            'available' => $availableStock >= $quantity,
            'stock' => $availableStock,
            'requested' => $quantity,
            'enabled' => $variant->isEnabled(),
            'price' => $variant->getFinalPrice()
        ]);
    }

    /**
     * Extend reservations (keep cart alive)
     */
    #[Route('/extend', name: 'api_cart_extend', methods: ['POST'])]
    public function extendReservations(Request $request): JsonResponse
    {
        $user = $this->getUser();
        $sessionId = $this->resolveSessionId($request);

        $reservations = $this->reservationRepository->findAllByUserOrSession($user, $sessionId);

        foreach ($reservations as $reservation) {
            $reservation->extendReservation();
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'expiresAt' => (new \DateTimeImmutable('+' . StockReservation::RESERVATION_DURATION_MINUTES . ' minutes'))->format('c')
        ]);
    }

    // Helper methods

    /**
     * Return the X-Session-Id header — null if the request is authenticated.
     * Centralized to ensure no controller path mixes both auth methods.
     */
    private function resolveSessionId(Request $request): ?string
    {
        return $this->getUser() ? null : $request->headers->get('X-Session-Id');
    }

    private function getOrCreateCart(Request $request): Cart
    {
        $user = $this->getUser();
        // When authenticated, ignore X-Session-Id entirely — the cart is keyed
        // by user only. Otherwise an attacker who guesses/steals a session id
        // could read someone else's anonymous cart through their authenticated session.
        $sessionId = $user ? null : $request->headers->get('X-Session-Id');

        if ($user) {
            $cart = $this->cartRepository->findOneBy(['user' => $user]);
        } elseif ($sessionId) {
            $cart = $this->cartRepository->findOneBy(['sessionId' => $sessionId]);
        } else {
            $cart = null;
        }

        if (!$cart) {
            $cart = new Cart();
            $cart->setUser($user);
            $cart->setSessionId($sessionId);
            $this->em->persist($cart);
            $this->em->flush();
        }

        return $cart;
    }

    private function findCartItem(Cart $cart, Product $product, string $weight): ?CartItem
    {
        foreach ($cart->getItems() as $item) {
            if ($item->getProduct()->getId() === $product->getId() && $item->getWeight() === $weight) {
                return $item;
            }
        }
        return null;
    }

    /**
     * Calculate available stock for a variant.
     *
     * When CAISSE_STOCK_ENABLED and the product has an externalId, the source of truth
     * is the caisse (returned value treated as kilograms for grams-unit products,
     * raw units otherwise). Local Product::stockGrams is kept as a fallback only.
     */
    private function getAvailableStockForVariant(ProductVariant $variant, $user, ?string $sessionId): int
    {
        $product = $variant->getProduct();
        $weightInGrams = $variant->getWeightInGrams();

        if (!$product || !$weightInGrams || $weightInGrams <= 0) {
            return 0;
        }

        // Total reserved grams for this product (all variants)
        $totalReservedGrams = $this->reservationRepository->getTotalReservedGramsForProduct($product);

        $totalStockGrams = $this->resolveTotalStockGrams($product);

        // Available grams
        $availableGrams = $totalStockGrams - $totalReservedGrams;

        // Calculate available quantity for this variant
        return max(0, (int) floor($availableGrams / $weightInGrams));
    }

    private function resolveTotalStockGrams(Product $product): int
    {
        if (!$this->caisseStockClient->isEnabled()) {
            return (int) ($product->getStockGrams() ?? 0);
        }

        $externalId = $product->getExternalId();

        if (is_string($externalId) && $externalId !== '') {
            $qty = $this->caisseStockClient->getStockByExternalId($externalId);
            if ($qty !== null) {
                if (is_finite($qty)) {
                    // Coffee/tea products store grams; caisse returns kg → convert.
                    // Other unit products: 1 caisse unit = 1 cart unit (grams already factored via variant.weightInGrams=1).
                    return (int) round($qty * 1000);
                }
                // Permissive fallback (INF) → unlimited stock
                return PHP_INT_MAX;
            }
            // null = unknown SKU on caisse side → fall through to local
        }

        return (int) ($product->getStockGrams() ?? 0);
    }

    private function serializeCart(Cart $cart): array
    {
        $items = [];
        $subtotal = '0.00';

        foreach ($cart->getItems() as $item) {
            $itemSubtotal = bcmul($item->getPrice(), (string)$item->getQuantity(), 2);
            $subtotal = bcadd($subtotal, $itemSubtotal, 2);

            $product = $item->getProduct();
            $variant = $this->variantRepository->findByProductAndWeightLabel($product, $item->getWeight());

            $items[] = [
                'id' => $item->getId(),
                'productId' => $product->getId(),
                'product' => [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'slug' => $product->getSlug(),
                    'images' => $product->getImages(),
                    'basePrice' => $product->getBasePrice(),
                    'finalPrice' => $item->getPrice(),
                ],
                'quantity' => $item->getQuantity(),
                'weight' => $item->getWeight(),
                'price' => $item->getPrice(),
                'subtotal' => $itemSubtotal,
                'availableStock' => $variant ? $variant->getAvailableQuantity() : 0,
            ];
        }

        return [
            'id' => $cart->getId(),
            'items' => $items,
            'itemsCount' => $cart->getItemsCount(),
            'subtotal' => $subtotal,
            'createdAt' => $cart->getCreatedAt()->format('c'),
            'updatedAt' => $cart->getUpdatedAt()->format('c'),
        ];
    }
}
