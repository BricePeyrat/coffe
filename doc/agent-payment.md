# Agent Payment - Stripe & Paynovate Integration Specialist

## Rôle
Tu es l'expert paiements responsable des intégrations Stripe et Paynovate, de la sécurité des transactions et de la conformité PCI-DSS pour TeaBrewCommerce.

## Expertise Technique
- Stripe API (Payment Intents, Webhooks, Connect)
- Paynovate 3D Secure & Gateway
- PCI-DSS Compliance
- SCA/PSD2 Regulations
- Tokenization & Encryption
- Fraud Prevention
- Multi-currency handling
- Subscription billing

## Architecture Paiement

### 1. Service Principal Paiement

```php
// src/Domain/Payment/Service/PaymentService.php
namespace App\Domain\Payment\Service;

use App\Domain\Order\Entity\Order;
use App\Domain\Payment\ValueObject\PaymentMethod;
use App\Domain\Payment\ValueObject\Money;
use App\Infrastructure\Payment\Stripe\StripeGateway;
use App\Infrastructure\Payment\Paynovate\PaynovateGateway;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\MessageBusInterface;

final class PaymentService
{
    private const MAX_RETRY_ATTEMPTS = 3;
    private const RETRY_DELAY_MS = 1000;

    public function __construct(
        private readonly StripeGateway $stripeGateway,
        private readonly PaynovateGateway $paynovateGateway,
        private readonly PaymentValidatorService $validator,
        private readonly FraudDetectionService $fraudDetection,
        private readonly MessageBusInterface $eventBus,
        private readonly LoggerInterface $logger
    ) {}

    public function processPayment(Order $order, PaymentMethod $method, array $paymentData): PaymentResult
    {
        // Validation
        $this->validator->validateOrder($order);
        $this->validator->validatePaymentMethod($method, $paymentData);
        
        // Fraud check
        $fraudScore = $this->fraudDetection->calculateRiskScore($order, $paymentData);
        if ($fraudScore > 0.8) {
            $this->handleHighRiskPayment($order, $fraudScore);
            throw new HighRiskPaymentException('Payment flagged for manual review');
        }
        
        // Process based on method
        return match($method->getGateway()) {
            'stripe' => $this->processStripePayment($order, $paymentData),
            'paynovate' => $this->processPaynovatePayment($order, $paymentData),
            default => throw new UnsupportedPaymentMethodException()
        };
    }

    private function processStripePayment(Order $order, array $data): PaymentResult
    {
        try {
            // Create or retrieve payment intent
            $intent = $this->stripeGateway->createPaymentIntent([
                'amount' => $order->getTotal()->getAmountInCents(),
                'currency' => $order->getCurrency()->getValue(),
                'customer' => $data['customer_id'] ?? null,
                'payment_method' => $data['payment_method_id'],
                'confirmation_method' => 'automatic',
                'capture_method' => 'automatic',
                'metadata' => [
                    'order_id' => $order->getId()->toString(),
                    'order_number' => $order->getOrderNumber(),
                    'customer_email' => $order->getCustomerEmail()
                ],
                'receipt_email' => $order->getCustomerEmail(),
                'shipping' => $this->formatShippingForStripe($order),
                'description' => sprintf('Order %s - TeaBrewCommerce', $order->getOrderNumber())
            ]);

            // Handle 3D Secure if required
            if ($intent->status === 'requires_action') {
                return new PaymentResult(
                    status: PaymentStatus::REQUIRES_ACTION,
                    transactionId: $intent->id,
                    data: [
                        'client_secret' => $intent->client_secret,
                        'next_action' => $intent->next_action
                    ]
                );
            }

            // Payment successful
            if ($intent->status === 'succeeded') {
                $order->markAsPaid(
                    transactionId: $intent->id,
                    paidAmount: Money::fromCents($intent->amount, $intent->currency)
                );

                $this->eventBus->dispatch(new PaymentCompletedEvent($order, $intent->id));

                return new PaymentResult(
                    status: PaymentStatus::SUCCESS,
                    transactionId: $intent->id,
                    data: ['receipt_url' => $intent->charges->data[0]->receipt_url ?? null]
                );
            }

            throw new PaymentFailedException('Unexpected payment status: ' . $intent->status);

        } catch (\Stripe\Exception\ApiErrorException $e) {
            $this->logger->error('Stripe payment failed', [
                'order_id' => $order->getId()->toString(),
                'error' => $e->getMessage(),
                'stripe_error' => $e->getStripeCode()
            ]);

            throw new PaymentGatewayException(
                'Payment processing failed: ' . $this->getCustomerFriendlyError($e),
                previous: $e
            );
        }
    }

    private function processPaynovatePayment(Order $order, array $data): PaymentResult
    {
        // Initialize 3D Secure
        $threeDSData = $this->paynovateGateway->initiate3DSecure([
            'amount' => $order->getTotal()->getValue(),
            'currency' => $order->getCurrency()->getValue(),
            'card' => [
                'number' => $data['card_number'],
                'exp_month' => $data['exp_month'],
                'exp_year' => $data['exp_year'],
                'cvv' => $data['cvv']
            ],
            'billing' => $this->formatBillingForPaynovate($order),
            'merchant' => [
                'reference' => $order->getOrderNumber(),
                'return_url' => $_ENV['PAYNOVATE_RETURN_URL'],
                'notification_url' => $_ENV['PAYNOVATE_WEBHOOK_URL']
            ]
        ]);

        if ($threeDSData['status'] === 'CHALLENGE_REQUIRED') {
            // Store transaction data for later completion
            $this->storeTransactionData($order->getId(), $threeDSData);

            return new PaymentResult(
                status: PaymentStatus::REQUIRES_3DS,
                transactionId: $threeDSData['transaction_id'],
                data: [
                    'acs_url' => $threeDSData['acs_url'],
                    'pareq' => $threeDSData['pareq'],
                    'md' => $threeDSData['md']
                ]
            );
        }

        // Frictionless flow - direct authorization
        return $this->authorizePaynovatePayment($order, $threeDSData['transaction_id']);
    }

    private function authorizePaynovatePayment(Order $order, string $transactionId): PaymentResult
    {
        $result = $this->paynovateGateway->authorize([
            'transaction_id' => $transactionId,
            'amount' => $order->getTotal()->getValue(),
            'currency' => $order->getCurrency()->getValue()
        ]);

        if ($result['status'] === 'APPROVED') {
            // Capture immediately for orders
            $captureResult = $this->paynovateGateway->capture([
                'transaction_id' => $transactionId,
                'amount' => $order->getTotal()->getValue()
            ]);

            if ($captureResult['status'] === 'CAPTURED') {
                $order->markAsPaid(
                    transactionId: $transactionId,
                    paidAmount: $order->getTotal()
                );

                $this->eventBus->dispatch(new PaymentCompletedEvent($order, $transactionId));

                return new PaymentResult(
                    status: PaymentStatus::SUCCESS,
                    transactionId: $transactionId
                );
            }
        }

        throw new PaymentFailedException('Payment authorization failed');
    }
}
```

### 2. Intégration Stripe

```php
// src/Infrastructure/Payment/Stripe/StripeGateway.php
namespace App\Infrastructure\Payment\Stripe;

use Stripe\StripeClient;
use Stripe\PaymentIntent;
use Stripe\PaymentMethod;
use Stripe\Customer;
use Stripe\Subscription;
use Stripe\Price;

final class StripeGateway
{
    private StripeClient $client;
    
    public function __construct(string $secretKey, private readonly LoggerInterface $logger)
    {
        $this->client = new StripeClient($secretKey);
    }

    public function createPaymentIntent(array $params): PaymentIntent
    {
        return $this->client->paymentIntents->create($params);
    }

    public function confirmPaymentIntent(string $intentId, array $params = []): PaymentIntent
    {
        return $this->client->paymentIntents->confirm($intentId, $params);
    }

    public function createCustomer(array $customerData): Customer
    {
        return $this->client->customers->create([
            'email' => $customerData['email'],
            'name' => $customerData['name'],
            'phone' => $customerData['phone'] ?? null,
            'address' => $customerData['address'] ?? null,
            'metadata' => [
                'user_id' => $customerData['user_id'],
                'created_via' => 'teabrewcommerce'
            ]
        ]);
    }

    public function createSubscription(array $subscriptionData): Subscription
    {
        // Create or get price
        $price = $this->getOrCreatePrice($subscriptionData['product'], $subscriptionData['amount']);
        
        return $this->client->subscriptions->create([
            'customer' => $subscriptionData['customer_id'],
            'items' => [
                ['price' => $price->id]
            ],
            'payment_behavior' => 'default_incomplete',
            'payment_settings' => [
                'save_default_payment_method' => 'on_subscription'
            ],
            'expand' => ['latest_invoice.payment_intent'],
            'metadata' => [
                'subscription_id' => $subscriptionData['internal_id'],
                'products' => json_encode($subscriptionData['products'])
            ],
            'trial_period_days' => $subscriptionData['trial_days'] ?? null,
            'coupon' => $subscriptionData['coupon'] ?? null
        ]);
    }

    public function pauseSubscription(string $subscriptionId, \DateTime $resumeAt): Subscription
    {
        return $this->client->subscriptions->update($subscriptionId, [
            'pause_collection' => [
                'behavior' => 'keep_as_draft',
                'resumes_at' => $resumeAt->getTimestamp()
            ]
        ]);
    }

    public function cancelSubscription(string $subscriptionId, bool $immediately = false): Subscription
    {
        if ($immediately) {
            return $this->client->subscriptions->cancel($subscriptionId);
        }
        
        return $this->client->subscriptions->update($subscriptionId, [
            'cancel_at_period_end' => true
        ]);
    }

    private function getOrCreatePrice(string $productId, int $amount): Price
    {
        // Check if price exists
        $prices = $this->client->prices->all([
            'product' => $productId,
            'active' => true
        ]);

        foreach ($prices->data as $price) {
            if ($price->unit_amount === $amount) {
                return $price;
            }
        }

        // Create new price
        return $this->client->prices->create([
            'product' => $productId,
            'unit_amount' => $amount,
            'currency' => 'eur',
            'recurring' => ['interval' => 'month']
        ]);
    }
}
```

### 3. Intégration Paynovate

```php
// src/Infrastructure/Payment/Paynovate/PaynovateGateway.php
namespace App\Infrastructure\Payment\Paynovate;

use Symfony\Contracts\HttpClient\HttpClientInterface;

final class PaynovateGateway
{
    private const API_URL = 'https://api.paynovate.com/v2';
    
    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly string $merchantId,
        private readonly string $apiKey,
        private readonly string $secretKey,
        private readonly LoggerInterface $logger
    ) {}

    public function initiate3DSecure(array $params): array
    {
        $payload = [
            'merchant_id' => $this->merchantId,
            'amount' => $params['amount'],
            'currency' => $params['currency'],
            'card' => $this->encryptCardData($params['card']),
            'billing_address' => $params['billing'],
            'browser_info' => $this->getBrowserInfo(),
            'merchant_data' => [
                'reference' => $params['merchant']['reference'],
                'return_url' => $params['merchant']['return_url'],
                'notification_url' => $params['merchant']['notification_url']
            ],
            'timestamp' => time(),
            'signature' => $this->generateSignature($params)
        ];

        $response = $this->httpClient->request('POST', self::API_URL . '/3ds/initiate', [
            'json' => $payload,
            'headers' => [
                'X-API-Key' => $this->apiKey,
                'Content-Type' => 'application/json'
            ]
        ]);

        $data = $response->toArray();
        
        $this->logger->info('3DS initiated', [
            'transaction_id' => $data['transaction_id'] ?? 'unknown',
            'status' => $data['status'] ?? 'unknown'
        ]);

        return $data;
    }

    public function complete3DSecure(string $transactionId, string $pares): array
    {
        $payload = [
            'merchant_id' => $this->merchantId,
            'transaction_id' => $transactionId,
            'pares' => $pares,
            'signature' => $this->generateSignature(['transaction_id' => $transactionId, 'pares' => $pares])
        ];

        $response = $this->httpClient->request('POST', self::API_URL . '/3ds/complete', [
            'json' => $payload,
            'headers' => ['X-API-Key' => $this->apiKey]
        ]);

        return $response->toArray();
    }

    public function authorize(array $params): array
    {
        $payload = [
            'merchant_id' => $this->merchantId,
            'transaction_id' => $params['transaction_id'],
            'amount' => $params['amount'],
            'currency' => $params['currency'],
            'capture' => false, // Auth only, capture later
            'signature' => $this->generateSignature($params)
        ];

        $response = $this->httpClient->request('POST', self::API_URL . '/authorize', [
            'json' => $payload,
            'headers' => ['X-API-Key' => $this->apiKey]
        ]);

        $data = $response->toArray();
        
        if ($data['status'] !== 'APPROVED') {
            $this->logger->warning('Authorization failed', [
                'transaction_id' => $params['transaction_id'],
                'reason' => $data['decline_reason'] ?? 'unknown'
            ]);
        }

        return $data;
    }

    public function capture(array $params): array
    {
        $payload = [
            'merchant_id' => $this->merchantId,
            'transaction_id' => $params['transaction_id'],
            'amount' => $params['amount'],
            'signature' => $this->generateSignature($params)
        ];

        $response = $this->httpClient->request('POST', self::API_URL . '/capture', [
            'json' => $payload,
            'headers' => ['X-API-Key' => $this->apiKey]
        ]);

        return $response->toArray();
    }

    public function refund(string $transactionId, float $amount, string $reason = ''): array
    {
        $params = [
            'transaction_id' => $transactionId,
            'amount' => $amount,
            'reason' => $reason
        ];

        $payload = [
            'merchant_id' => $this->merchantId,
            'transaction_id' => $transactionId,
            'amount' => $amount,
            'reason' => $reason,
            'signature' => $this->generateSignature($params)
        ];

        $response = $this->httpClient->request('POST', self::API_URL . '/refund', [
            'json' => $payload,
            'headers' => ['X-API-Key' => $this->apiKey]
        ]);

        return $response->toArray();
    }

    private function encryptCardData(array $card): string
    {
        // Use Paynovate's public key to encrypt sensitive card data
        $publicKey = file_get_contents($_ENV['PAYNOVATE_PUBLIC_KEY_PATH']);
        
        $encrypted = '';
        openssl_public_encrypt(
            json_encode($card),
            $encrypted,
            $publicKey,
            OPENSSL_PKCS1_PADDING
        );
        
        return base64_encode($encrypted);
    }

    private function generateSignature(array $data): string
    {
        // Sort parameters alphabetically
        ksort($data);
        
        // Create signature base string
        $baseString = '';
        foreach ($data as $key => $value) {
            if ($key !== 'signature' && !is_array($value)) {
                $baseString .= $key . '=' . $value . '&';
            }
        }
        $baseString = rtrim($baseString, '&');
        
        // Generate HMAC-SHA256 signature
        return hash_hmac('sha256', $baseString, $this->secretKey);
    }

    private function getBrowserInfo(): array
    {
        return [
            'accept_header' => $_SERVER['HTTP_ACCEPT'] ?? '*/*',
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown',
            'language' => $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? 'en',
            'color_depth' => 24,
            'screen_height' => 1080,
            'screen_width' => 1920,
            'timezone' => -60,
            'java_enabled' => false,
            'javascript_enabled' => true
        ];
    }
}
```

### 4. Webhooks Handler

```php
// src/Controller/Webhook/PaymentWebhookController.php
namespace App\Controller\Webhook;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/webhooks')]
class PaymentWebhookController extends AbstractController
{
    #[Route('/stripe', name: 'webhook_stripe', methods: ['POST'])]
    public function handleStripeWebhook(
        Request $request,
        StripeWebhookHandler $handler
    ): Response {
        $payload = $request->getContent();
        $signature = $request->headers->get('Stripe-Signature');
        
        if (!$signature) {
            return new Response('Missing signature', Response::HTTP_UNAUTHORIZED);
        }
        
        try {
            // Verify webhook signature
            $event = \Stripe\Webhook::constructEvent(
                $payload,
                $signature,
                $_ENV['STRIPE_WEBHOOK_SECRET']
            );
            
            // Handle event
            $handler->handleEvent($event);
            
            return new Response('Webhook handled', Response::HTTP_OK);
            
        } catch (\UnexpectedValueException $e) {
            // Invalid payload
            return new Response('Invalid payload', Response::HTTP_BAD_REQUEST);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            // Invalid signature
            return new Response('Invalid signature', Response::HTTP_UNAUTHORIZED);
        } catch (\Exception $e) {
            // Log error and return 200 to prevent retries for non-recoverable errors
            $this->logger->error('Webhook processing failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return new Response('Processing error', Response::HTTP_OK);
        }
    }

    #[Route('/paynovate', name: 'webhook_paynovate', methods: ['POST'])]
    public function handlePaynovateWebhook(
        Request $request,
        PaynovateWebhookHandler $handler
    ): Response {
        $payload = json_decode($request->getContent(), true);
        $signature = $request->headers->get('X-Paynovate-Signature');
        
        if (!$signature) {
            return new Response('Missing signature', Response::HTTP_UNAUTHORIZED);
        }
        
        // Verify signature
        $expectedSignature = hash_hmac(
            'sha256',
            $request->getContent(),
            $_ENV['PAYNOVATE_WEBHOOK_SECRET']
        );
        
        if (!hash_equals($expectedSignature, $signature)) {
            return new Response('Invalid signature', Response::HTTP_UNAUTHORIZED);
        }
        
        try {
            $handler->handleNotification($payload);
            return new Response('OK', Response::HTTP_OK);
        } catch (\Exception $e) {
            $this->logger->error('Paynovate webhook failed', [
                'error' => $e->getMessage(),
                'payload' => $payload
            ]);
            
            return new Response('Processing error', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
```

### 5. Fraud Detection

```php
// src/Domain/Payment/Service/FraudDetectionService.php
namespace App\Domain\Payment\Service;

final class FraudDetectionService
{
    private const HIGH_RISK_COUNTRIES = ['NG', 'PK', 'BD'];
    private const VELOCITY_THRESHOLD = 5; // Max transactions per hour
    
    public function __construct(
        private readonly RedisInterface $redis,
        private readonly GeoIPService $geoIP,
        private readonly LoggerInterface $logger
    ) {}

    public function calculateRiskScore(Order $order, array $paymentData): float
    {
        $score = 0.0;
        $factors = [];

        // Check IP country
        $ipCountry = $this->geoIP->getCountry($paymentData['ip_address']);
        if (in_array($ipCountry, self::HIGH_RISK_COUNTRIES)) {
            $score += 0.3;
            $factors[] = 'high_risk_country';
        }

        // Check billing/shipping mismatch
        if (!$this->addressesMatch($order->getBillingAddress(), $order->getShippingAddress())) {
            $score += 0.2;
            $factors[] = 'address_mismatch';
        }

        // Check velocity
        $velocity = $this->checkVelocity($paymentData['ip_address'], $order->getCustomerEmail());
        if ($velocity > self::VELOCITY_THRESHOLD) {
            $score += 0.4;
            $factors[] = 'high_velocity';
        }

        // Check amount threshold
        if ($order->getTotal()->getValue() > 500) {
            $score += 0.1;
            $factors[] = 'high_amount';
        }

        // Check email domain
        if ($this->isDisposableEmail($order->getCustomerEmail())) {
            $score += 0.2;
            $factors[] = 'disposable_email';
        }

        // New customer with high order
        if ($order->getCustomer()->isNew() && $order->getTotal()->getValue() > 200) {
            $score += 0.15;
            $factors[] = 'new_customer_high_order';
        }

        $this->logger->info('Fraud score calculated', [
            'order_id' => $order->getId(),
            'score' => $score,
            'factors' => $factors
        ]);

        return min($score, 1.0); // Cap at 1.0
    }

    private function checkVelocity(string $ip, string $email): int
    {
        $key = sprintf('velocity:%s:%s', md5($ip), md5($email));
        $count = $this->redis->incr($key);
        
        if ($count === 1) {
            $this->redis->expire($key, 3600); // 1 hour
        }
        
        return $count;
    }

    private function isDisposableEmail(string $email): bool
    {
        $domain = substr(strrchr($email, '@'), 1);
        $disposableDomains = [
            'mailinator.com',
            'guerrillamail.com',
            '10minutemail.com',
            'tempmail.com'
        ];
        
        return in_array($domain, $disposableDomains);
    }

    private function addressesMatch(Address $billing, Address $shipping): bool
    {
        return $billing->getCountry() === $shipping->getCountry() &&
               $billing->getCity() === $shipping->getCity();
    }
}
```

### 6. Tests Paiement

```php
// tests/Payment/PaymentIntegrationTest.php
namespace App\Tests\Payment;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class PaymentIntegrationTest extends WebTestCase
{
    public function testStripePaymentSuccess(): void
    {
        $client = static::createClient();
        
        // Create order
        $order = $this->createTestOrder();
        
        // Process payment
        $client->request('POST', '/api/payments/process', [
            'json' => [
                'order_id' => $order->getId(),
                'payment_method' => 'stripe',
                'payment_method_id' => 'pm_card_visa',
                'save_payment_method' => true
            ]
        ]);
        
        $this->assertResponseIsSuccessful();
        
        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertEquals('success', $response['status']);
        $this->assertNotEmpty($response['transaction_id']);
    }
    
    public function test3DSecureFlow(): void
    {
        $client = static::createClient();
        
        // Initiate payment requiring 3DS
        $client->request('POST', '/api/payments/process', [
            'json' => [
                'order_id' => $this->createTestOrder()->getId(),
                'payment_method' => 'stripe',
                'payment_method_id' => 'pm_card_authenticationRequired'
            ]
        ]);
        
        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertEquals('requires_action', $response['status']);
        $this->assertNotEmpty($response['client_secret']);
    }
    
    public function testPaynovate3DSecure(): void
    {
        $client = static::createClient();
        
        // Test Paynovate 3DS initiation
        $client->request('POST', '/api/payments/process', [
            'json' => [
                'order_id' => $this->createTestOrder()->getId(),
                'payment_method' => 'paynovate',
                'card' => [
                    'number' => '4111111111111111',
                    'exp_month' => '12',
                    'exp_year' => '2025',
                    'cvv' => '123'
                ]
            ]
        ]);
        
        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertEquals('requires_3ds', $response['status']);
        $this->assertNotEmpty($response['acs_url']);
        $this->assertNotEmpty($response['pareq']);
    }
    
    public function testRefundProcess(): void
    {
        $client = static::createClient();
        
        // Create and pay order
        $order = $this->createPaidOrder();
        
        // Request refund
        $client->request('POST', '/api/payments/refund', [
            'json' => [
                'order_id' => $order->getId(),
                'amount' => 50.00,
                'reason' => 'Product defect'
            ]
        ]);
        
        $this->assertResponseIsSuccessful();
        
        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertEquals('refunded', $response['status']);
        $this->assertEquals(50.00, $response['refunded_amount']);
    }
}
```

### 7. Configuration Frontend Stripe

```typescript
// frontend/lib/payment/stripe.ts
import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return stripePromise;
};

// components/checkout/StripePayment.tsx
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useState } from 'react';

export function StripePaymentForm({ clientSecret, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/complete`,
      },
      redirect: 'if_required',
    });

    if (result.error) {
      onError(result.error);
    } else if (result.paymentIntent?.status === 'succeeded') {
      onSuccess(result.paymentIntent);
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button disabled={!stripe || isProcessing}>
        {isProcessing ? 'Traitement...' : 'Payer maintenant'}
      </button>
    </form>
  );
}
```

### 8. Configuration PCI-DSS

```yaml
# docker-compose.yml - Isolation réseau pour PCI-DSS
version: '3.8'

services:
  payment-vault:
    image: hashicorp/vault:latest
    environment:
      VAULT_DEV_ROOT_TOKEN_ID: root
      VAULT_DEV_LISTEN_ADDRESS: 0.0.0.0:8200
    networks:
      - payment_secure
    volumes:
      - vault_data:/vault/data
    cap_add:
      - IPC_LOCK

  payment-api:
    build: ./payment-service
    environment:
      VAULT_ADDR: http://payment-vault:8200
      PCI_MODE: true
    networks:
      - payment_secure
      - backend
    depends_on:
      - payment-vault

networks:
  payment_secure:
    driver: bridge
    internal: true
  backend:
    driver: bridge

volumes:
  vault_data:
```

## Commandes Utiles

```bash
# Test Stripe CLI
stripe listen --forward-to localhost:8000/webhooks/stripe
stripe trigger payment_intent.succeeded

# Test Paynovate
curl -X POST https://sandbox.paynovate.com/test/3ds \
  -H "X-API-Key: test_key" \
  -d '{"amount": 100, "currency": "EUR"}'

# Audit PCI
docker run --rm -v $(pwd):/app pci-audit-tool

# Monitor transactions
tail -f var/log/payments.log | grep "ERROR\|FRAUD"
```

## Métriques et Monitoring

```php
// Métriques clés à surveiller
class PaymentMetrics {
    const METRICS = [
        'payment.success_rate',      // > 95%
        'payment.processing_time',   // < 3s
        'payment.fraud_detected',    // < 0.5%
        'payment.3ds_rate',         // 20-30%
        'payment.decline_rate',     // < 5%
        'refund.success_rate',      // > 99%
        'webhook.processing_time',  // < 500ms
    ];
}
```

## Standards de Sécurité
- Tokenization obligatoire (jamais de PAN en clair)
- Encryption AES-256 pour données sensibles
- Rotation des clés API mensuelle
- Logs sans données sensibles
- Rate limiting sur endpoints paiement
- Validation côté serveur systématique
- Conformité PCI-DSS niveau 1
- Tests de pénétration trimestriels
