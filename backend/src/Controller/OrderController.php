<?php

namespace App\Controller;

use App\Entity\Order;
use App\Entity\OrderItem;
use App\Entity\Cart;
use App\Entity\Product;
use App\Entity\PromoCode;
use App\Http\JsonRequestParser;
use App\Repository\CartRepository;
use App\Repository\OrderRepository;
use App\Repository\PromoCodeRepository;
use App\Repository\ProductVariantRepository;
use App\Repository\StockReservationRepository;
use App\Service\CaisseStockClient;
use App\Service\PromoCodeService;
use App\Validator\ShippingAddressValidator;
use Doctrine\DBAL\LockMode;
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
        private StockReservationRepository $reservationRepository,
        private CaisseStockClient $caisseStockClient,
        private PromoCodeRepository $promoCodes,
        private PromoCodeService $promoService,
    ) {}

    /**
     * Create order from cart
     */
    #[Route('', name: 'api_order_create', methods: ['POST'])]
    public function createOrder(Request $request): JsonResponse
    {
        $data = JsonRequestParser::decode($request);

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
        $shippingErrors = ShippingAddressValidator::validate($shippingAddress);
        if (!empty($shippingErrors)) {
            return $this->json(
                ['error' => 'Invalid shipping address', 'details' => $shippingErrors],
                Response::HTTP_BAD_REQUEST
            );
        }

        $billingAddress = $data['billingAddress'] ?? $shippingAddress;
        $billingErrors = ShippingAddressValidator::validate($billingAddress);
        if (!empty($billingErrors)) {
            return $this->json(
                ['error' => 'Invalid billing address', 'details' => $billingErrors],
                Response::HTTP_BAD_REQUEST
            );
        }

        // Create order
        $order = new Order();
        $order->setUser($user);
        $order->setShippingAddress(json_encode($shippingAddress));
        $order->setBillingAddress(json_encode($billingAddress));
        // Compute shipping cost server-side: free if cart subtotal >= 50€, else 2.90€
        $cartSubtotal = '0.00';
        foreach ($cart->getItems() as $item) {
            $itemTotal = bcmul((string)$item->getPrice(), (string)$item->getQuantity(), 2);
            $cartSubtotal = bcadd($cartSubtotal, $itemTotal, 2);
        }
        // Delivery type: retrait is always free, otherwise threshold-based
        $deliveryType = $data['deliveryType'] ?? 'standard';
        $order->setDeliveryType($deliveryType);
        $order->setSource('web');

        if ($deliveryType === 'retrait') {
            $shippingCost = '0.00';
        } else {
            $shippingCost = bccomp($cartSubtotal, '50.00', 2) >= 0 ? '0.00' : '2.90';
        }
        $order->setShippingCost($shippingCost);

        // Pickup point data (Mondial Relay or retrait)
        if (!empty($data['pickupPointId'])) {
            $order->setPickupPointId($data['pickupPointId']);
            $order->setPickupPointName($data['pickupPointName'] ?? null);
            $order->setPickupPointAddress($data['pickupPointAddress'] ?? null);
            $order->setPickupPointCity($data['pickupPointCity'] ?? null);
            $order->setPickupPointZipCode($data['pickupPointZipCode'] ?? null);
        }

        $order->setDiscountAmount($data['discountAmount'] ?? '0.00');
        $order->setPaymentMethod($data['paymentMethod'] ?? 'card');
        $order->setPaymentIntentId($data['paymentIntentId'] ?? null);
        $order->setCustomerNotes($data['notes'] ?? null);
        $order->setStatus('paid');
        $order->setPaidAt(new \DateTimeImmutable());

        // Optional promo code: dry-run validation before we commit Stripe state.
        // The final atomic apply (with row lock) happens inside the transaction below.
        $rawPromoCode = is_string($data['promoCode'] ?? null) ? trim((string) $data['promoCode']) : null;
        $promoForApply = null;
        if ($rawPromoCode !== null && $rawPromoCode !== '') {
            $cartSubtotalFloat = (float) $cartSubtotal;
            $preValidation = $this->promoService->validate($rawPromoCode, $cartSubtotalFloat, $user);
            if (!$preValidation['valid']) {
                return $this->json(
                    ['error' => $preValidation['error'] ?? 'Code promo invalide'],
                    Response::HTTP_BAD_REQUEST
                );
            }
        }

        // Pre-fetch caisse stock in bulk (single HTTP call) before per-line check below.
        // The client memoizes per-request, so subsequent per-variant lookups are free.
        if ($this->caisseStockClient->isEnabled()) {
            $externalIds = [];
            foreach ($cart->getItems() as $cartItem) {
                $extId = $cartItem->getProduct()?->getExternalId();
                if (is_string($extId) && $extId !== '') {
                    $externalIds[] = $extId;
                }
            }
            if (!empty($externalIds)) {
                $this->caisseStockClient->getStockByExternalIds(array_unique($externalIds));
            }
        }

        // Atomic stock check + deduction. Pessimistic write-lock on each Product
        // prevents two concurrent createOrder() calls from passing the check
        // and then both deducting (oversell race).
        $this->em->beginTransaction();
        try {
            foreach ($cart->getItems() as $cartItem) {
                $product = $cartItem->getProduct();
                $weight = $cartItem->getWeight();
                $quantity = $cartItem->getQuantity();

                // Acquire row-level lock; refresh in-memory state from DB.
                $this->em->lock($product, LockMode::PESSIMISTIC_WRITE);
                $this->em->refresh($product);

                $variant = $this->variantRepository->findByProductAndWeightLabel($product, $weight);
                if (!$variant) {
                    $this->em->rollback();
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
                    $this->em->rollback();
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

            // Apply promo code atomically: re-validate against the locked row,
            // mutate order totals (or add a free gift line), record usage.
            if ($rawPromoCode !== null && $rawPromoCode !== '') {
                $cartSubtotalFloat = (float) $cartSubtotal;
                $promo = $this->promoCodes->findActiveByCodeForUpdate($rawPromoCode, $this->em);
                $finalCheck = $this->promoService->validateAgainst($promo, $cartSubtotalFloat, $user);
                if (!$finalCheck['valid']) {
                    $this->em->rollback();
                    return $this->json(
                        ['error' => $finalCheck['error'] ?? 'Code promo invalide'],
                        Response::HTTP_BAD_REQUEST
                    );
                }

                /** @var PromoCode $promo */
                $promoForApply = $promo;
                $type = $finalCheck['type'];

                if ($type === PromoCode::TYPE_PERCENTAGE || $type === PromoCode::TYPE_FIXED) {
                    $order->setDiscountAmount(number_format((float) $finalCheck['discount'], 2, '.', ''));
                } elseif ($type === PromoCode::TYPE_FREE_SHIPPING) {
                    $order->setShippingCost('0.00');
                } elseif ($type === PromoCode::TYPE_FREE_GIFT && $promo->getFreeGiftProduct()) {
                    $giftItem = new OrderItem();
                    $giftItem->setProduct($promo->getFreeGiftProduct());
                    $giftItem->setQuantity(1);
                    $giftItem->setPrice('0.00');
                    $giftItem->setWeight('250g');
                    $order->addItem($giftItem);
                }

                $order->setPromoCode($promo);
                $order->setAppliedPromoCode($promo->getCode());
                $order->setAppliedPromoLabel($this->promoService->labelFor($promo));

                $this->promoService->recordUsage($promo, $order, $user);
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
            $this->em->commit();
        } catch (\Throwable $e) {
            if ($this->em->getConnection()->isTransactionActive()) {
                $this->em->rollback();
            }
            throw $e;
        }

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

        $orders = $this->orderRepository->findByUserWithItems($user);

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
        $this->denyAccessUnlessGranted('ROLE_ADMIN');

        $order = $this->orderRepository->findOneBy(['orderNumber' => $orderNumber]);

        if (!$order) {
            return $this->json(['error' => 'Order not found'], Response::HTTP_NOT_FOUND);
        }

        $data = JsonRequestParser::decode($request);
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
     * Calculate available stock for a variant.
     *
     * When caisse is enabled and the product has an externalId, the source of truth
     * is the caisse (kg → grams). Otherwise falls back to local Product::stockGrams.
     */
    private function getAvailableStockForVariant(\App\Entity\ProductVariant $variant, $user, ?string $sessionId): int
    {
        $product = $variant->getProduct();
        $weightInGrams = $variant->getWeightInGrams();

        if (!$product || !$weightInGrams || $weightInGrams <= 0) {
            return 0;
        }

        $totalReservedGrams = $this->reservationRepository->getTotalReservedGramsForProduct($product);
        $totalStockGrams = $this->resolveTotalStockGrams($product);

        $availableGrams = $totalStockGrams - $totalReservedGrams;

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
                    return (int) round($qty * 1000);
                }
                return PHP_INT_MAX;
            }
        }

        return (int) ($product->getStockGrams() ?? 0);
    }
}
