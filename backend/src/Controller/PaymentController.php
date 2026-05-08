<?php

namespace App\Controller;

use App\Http\JsonRequestParser;
use App\Service\StripeService;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PaymentController extends AbstractController
{
    public function __construct(
        private readonly StripeService $stripeService,
        private readonly LoggerInterface $logger,
    ) {}

    #[Route('/api/payment-intents', name: 'api_payment_intent_create', methods: ['POST'])]
    public function createPaymentIntent(Request $request): JsonResponse
    {
        if (!$this->stripeService->isConfigured()) {
            return $this->json(['error' => 'Payments unavailable'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        $data = JsonRequestParser::decode($request);

        $amount = $data['amount'] ?? null;
        $currency = $data['currency'] ?? 'eur';

        if ($amount === null || !is_numeric($amount) || $amount <= 0) {
            return $this->json(['error' => 'Invalid amount'], Response::HTTP_BAD_REQUEST);
        }

        // Convert euros to cents (e.g. 42.50 -> 4250)
        $amountCents = (int) round((float) $amount * 100);

        $user = $this->getUser();

        try {
            $paymentIntent = $this->stripeService->createPaymentIntent($amountCents, $currency, [
                'user_id' => $user?->getUserIdentifier(),
            ]);

            return $this->json([
                'clientSecret' => $paymentIntent->client_secret,
            ]);
        } catch (\Exception $e) {
            $this->logger->error('Stripe PaymentIntent creation failed: ' . $e->getMessage());

            return $this->json(
                ['error' => 'Payment initialization failed'],
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    #[Route('/api/webhooks/stripe', name: 'api_webhook_stripe', methods: ['POST'])]
    public function stripeWebhook(Request $request): JsonResponse
    {
        if (!$this->stripeService->isConfigured()) {
            return $this->json(['error' => 'Payments unavailable'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        $payload = $request->getContent();
        $sigHeader = $request->headers->get('Stripe-Signature');

        if (!$sigHeader) {
            return $this->json(['error' => 'Missing Stripe-Signature header'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $event = $this->stripeService->constructWebhookEvent($payload, $sigHeader);
        } catch (\UnexpectedValueException $e) {
            $this->logger->error('Stripe webhook invalid payload: ' . $e->getMessage());
            return $this->json(['error' => 'Invalid payload'], Response::HTTP_BAD_REQUEST);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            $this->logger->error('Stripe webhook signature verification failed: ' . $e->getMessage());
            return $this->json(['error' => 'Invalid signature'], Response::HTTP_BAD_REQUEST);
        }

        switch ($event->type) {
            case 'payment_intent.succeeded':
                $paymentIntent = $event->data->object;
                $this->logger->info('PaymentIntent succeeded: ' . $paymentIntent->id);
                // Handle successful payment (e.g. update order status)
                break;

            case 'payment_intent.payment_failed':
                $paymentIntent = $event->data->object;
                $this->logger->warning('PaymentIntent failed: ' . $paymentIntent->id, [
                    'last_error' => $paymentIntent->last_payment_error?->message ?? 'unknown',
                ]);
                // Handle failed payment (e.g. notify user, update order status)
                break;

            default:
                $this->logger->info('Unhandled Stripe event type: ' . $event->type);
                break;
        }

        return $this->json(['status' => 'ok'], Response::HTTP_OK);
    }
}
