<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Entity\Cart;
use App\Repository\CartRepository;
use App\Repository\OrderRepository;
use App\Repository\ProductVariantRepository;
use App\Repository\StockReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/orders')]
class OrderController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private CartRepository $cartRepository,
        private OrderRepository $orderRepository,
        private ProductVariantRepository $variantRepository,
        private StockReservationRepository $reservationRepository
    ) {}

    /**
     * Create order from cart
     */
    #[Route('', name: 'api_order_create', methods: ['POST'])]
    public function createOrder(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $user = $this->getUser();
        $sessionId = $request->headers->get('X-Session-Id');

        // Get cart
        $cart = null;
        if ($user) {
            $cart = $this->cartRepository->findOneBy(['user' => $user]);
        } elseif ($sessionId) {
            $cart = $this->cartRepository->findOneBy(['sessionId' => $sessionId]);
        }

        if (!$cart || $cart->isEmpty()) {
            return $this->json(['error' => 'Cart is empty'], Response::HTTP_BAD_REQUEST);
        }

        // Validate shipping address
        $shippingAddress = $data['shippingAddress'] ?? null;
        if (!$shippingAddress) {
            return $this->json(['error' => 'Shipping address is required'], Response::HTTP_BAD_REQUEST);
        }

        // Create order
        $order = new Order();
        $order->setUser($user);
        $order->setShippingAddress(json_encode($shippingAddress));
        $order->setBillingAddress(json_encode($data['billingAddress'] ?? $shippingAddress));
        // Compute shipping cost server-side: free if cart subtotal >= 50€, else 2.90€
        $cartSubtotal = '0.00';
        foreach ($cart->getItems() as $item) {
            $itemTotal = bcmul((string)$item->getPrice(), (string)$item->getQuantity(), 2);
            $cartSubtotal = bcadd($cartSubtotal, $itemTotal, 2);
        }
        $shippingCost = bccomp($cartSubtotal, '50.00', 2) >= 0 ? '0.00' : '2.90';
        $order->setShippingCost($shippingCost);
        $order->setDiscountAmount($data['discountAmount'] ?? '0.00');
        $order->setPaymentMethod($data['paymentMethod'] ?? 'card');
        $order->setPaymentIntentId($data['paymentIntentId'] ?? null);
        $order->setCustomerNotes($data['notes'] ?? null);
        $order->setStatus('paid');
        $order->setPaidAt(new \DateTimeImmutable());

        // Create order items and update stock
        foreach ($cart->getItems() as $cartItem) {
            $product = $cartItem->getProduct();
            $weight = $cartItem->getWeight();
            $quantity = $cartItem->getQuantity();

            // Get variant
            $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
            if (!$variant) {
                return $this->json([
                    'error' => 'Variant not found',
                    'product' => $product->getName(),
                    'weight' => $weight
                ], Response::HTTP_BAD_REQUEST);
            }

            // Verify stock is still available using global stock model
            $availableStock = $this->getAvailableStockForVariant($variant, $user, $sessionId);

            // For this user's reservation, add back their reserved quantity
            $reservation = $this->reservationRepository->findByVariantAndUserOrSession($variant, $user, $sessionId);
            if ($reservation) {
                $availableStock += $reservation->getQuantity();
            }

            if ($availableStock < $quantity) {
                return $this->json([
                    'error' => 'Insufficient stock',
                    'product' => $product->getName(),
                    'weight' => $weight,
                    'available' => $availableStock,
                    'requested' => $quantity
                ], Response::HTTP_CONFLICT);
            }

            // Create order item with variant reference
            $orderItem = new OrderItem();
            $orderItem->setProduct($product);
            $orderItem->setVariant($variant);
            $orderItem->setQuantity($quantity);
            $orderItem->setPrice($cartItem->getPrice());
            $orderItem->setWeight($weight);
            $order->addItem($orderItem);

            // Deduct from global stock in grams
            $gramsToDeduct = $quantity * $variant->getWeightInGrams();
            $product->deductStockGrams($gramsToDeduct);
        }

        // Calculate totals
        $order->calculateTotals();

        // Save order
        $this->em->persist($order);

        // Mark reservations as converted
        $this->reservationRepository->convertReservations($user, $sessionId);

        // Clear cart
        foreach ($cart->getItems() as $item) {
            $this->em->remove($item);
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'order' => $this->serializeOrder($order)
        ], Response::HTTP_CREATED);
    }

    /**
     * Get user's orders
     */
    #[Route('', name: 'api_order_list', methods: ['GET'])]
    public function listOrders(): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return $this->json(['error' => 'Authentication required'], Response::HTTP_UNAUTHORIZED);
        }

        $orders = $this->orderRepository->findBy(['user' => $user], ['createdAt' => 'DESC']);

        return $this->json([
            'orders' => array_map(fn($order) => $this->serializeOrder($order), $orders)
        ]);
    }

    /**
     * Get single order
     */
    #[Route('/{orderNumber}', name: 'api_order_get', methods: ['GET'])]
    public function getOrder(string $orderNumber): JsonResponse
    {
        $order = $this->orderRepository->findOneBy(['orderNumber' => $orderNumber]);

        if (!$order) {
            return $this->json(['error' => 'Order not found'], Response::HTTP_NOT_FOUND);
        }

        // Check ownership
        $user = $this->getUser();
        if ($order->getUser() !== $user) {
            return $this->json(['error' => 'Access denied'], Response::HTTP_FORBIDDEN);
        }

        return $this->json([
            'order' => $this->serializeOrder($order, true)
        ]);
    }

    /**
     * Update order status (admin)
     */
    #[Route('/{orderNumber}/status', name: 'api_order_update_status', methods: ['PUT'])]
    public function updateStatus(Request $request, string $orderNumber): JsonResponse
    {
        // TODO: Add admin check

        $order = $this->orderRepository->findOneBy(['orderNumber' => $orderNumber]);

        if (!$order) {
            return $this->json(['error' => 'Order not found'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);
        $status = $data['status'] ?? null;

        $validStatuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!in_array($status, $validStatuses)) {
            return $this->json(['error' => 'Invalid status'], Response::HTTP_BAD_REQUEST);
        }

        $order->setStatus($status);

        // Update timestamps
        if ($status === 'shipped') {
            $order->setShippedAt(new \DateTimeImmutable());
        } elseif ($status === 'delivered') {
            $order->setDeliveredAt(new \DateTimeImmutable());
        }

        $this->em->flush();

        return $this->json([
            'success' => true,
            'order' => $this->serializeOrder($order)
        ]);
    }

    private function serializeOrder(Order $order, bool $detailed = false): array
    {
        $items = [];
        foreach ($order->getItems() as $item) {
            $product = $item->getProduct();
            $itemData = [
                'id' => $item->getId(),
                'productId' => $product->getId(),
                'productName' => $item->getProductName(),
                'productSku' => $item->getProductSku(),
                'quantity' => $item->getQuantity(),
                'weight' => $item->getWeight(),
                'price' => $item->getPrice(),
                'subtotal' => $item->getSubtotal(),
            ];

            if ($detailed) {
                $itemData['product'] = [
                    'id' => $product->getId(),
                    'name' => $product->getName(),
                    'slug' => $product->getSlug(),
                    'images' => $product->getImages(),
                ];
            }

            $items[] = $itemData;
        }

        $data = [
            'id' => $order->getId(),
            'orderNumber' => $order->getOrderNumber(),
            'status' => $order->getStatus(),
            'subtotal' => $order->getSubtotal(),
            'shippingCost' => $order->getShippingCost(),
            'discountAmount' => $order->getDiscountAmount(),
            'totalAmount' => $order->getTotalAmount(),
            'currency' => $order->getCurrency(),
            'createdAt' => $order->getCreatedAt()->format('c'),
            'items' => $items,
        ];

        if ($detailed) {
            $data['shippingAddress'] = json_decode($order->getShippingAddress(), true);
            $data['billingAddress'] = json_decode($order->getBillingAddress(), true);
            $data['paymentMethod'] = $order->getPaymentMethod();
            $data['paymentIntentId'] = $order->getPaymentIntentId();
            $data['customerNotes'] = $order->getCustomerNotes();
            $data['paidAt'] = $order->getPaidAt()?->format('c');
            $data['shippedAt'] = $order->getShippedAt()?->format('c');
            $data['deliveredAt'] = $order->getDeliveredAt()?->format('c');
        }

        return $data;
    }

    /**
     * Calculate available stock for a variant considering the global stock in grams
     */
    private function getAvailableStockForVariant(\App\Entity\ProductVariant $variant, $user, ?string $sessionId): int
    {
        $product = $variant->getProduct();
        $weightInGrams = $variant->getWeightInGrams();

        if (!$product || !$weightInGrams || $weightInGrams <= 0) {
            return 0;
        }

        // Get the total stock in grams for this product
        $totalStockGrams = $product->getStockGrams() ?? 0;

        // Calculate total reserved grams for this product (all variants)
        $totalReservedGrams = $this->reservationRepository->getTotalReservedGramsForProduct($product);

        // Available grams
        $availableGrams = $totalStockGrams - $totalReservedGrams;

        // Calculate available quantity for this variant
        return max(0, (int) floor($availableGrams / $weightInGrams));
    }
}
