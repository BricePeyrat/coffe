<?php

namespace App\Service;

use Psr\Log\LoggerInterface;
use Stripe\Event;
use Stripe\PaymentIntent;
use Stripe\Stripe;
use Stripe\Webhook;

final class StripeService
{
    private bool $configured;

    public function __construct(
        private readonly string $stripeSecretKey,
        private readonly string $stripeWebhookSecret,
        private readonly LoggerInterface $logger,
    ) {
        $this->configured = $this->isRealKey($this->stripeSecretKey);

        if ($this->configured) {
            Stripe::setApiKey($this->stripeSecretKey);
        } else {
            $this->logger->warning('StripeService not configured: STRIPE_SECRET_KEY is a placeholder. Payment endpoints will return 503.');
        }
    }

    public function isConfigured(): bool
    {
        return $this->configured;
    }

    public function createPaymentIntent(int $amountCents, string $currency, array $metadata = []): PaymentIntent
    {
        $this->ensureConfigured();
        return PaymentIntent::create([
            'amount' => $amountCents,
            'currency' => $currency,
            'metadata' => $metadata,
        ]);
    }

    public function retrievePaymentIntent(string $id): PaymentIntent
    {
        $this->ensureConfigured();
        return PaymentIntent::retrieve($id);
    }

    public function constructWebhookEvent(string $payload, string $sigHeader): Event
    {
        $this->ensureConfigured();
        if ($this->stripeWebhookSecret === '' || $this->isRealKey($this->stripeWebhookSecret) === false && !str_starts_with($this->stripeWebhookSecret, 'whsec_')) {
            throw new \LogicException('STRIPE_WEBHOOK_SECRET is not configured.');
        }
        return Webhook::constructEvent($payload, $sigHeader, $this->stripeWebhookSecret);
    }

    private function ensureConfigured(): void
    {
        if (!$this->configured) {
            throw new \LogicException('StripeService is not configured. Set STRIPE_SECRET_KEY in .env.local.');
        }
    }

    private function isRealKey(string $key): bool
    {
        if ($key === '' || str_contains($key, 'your_') || str_contains($key, 'change_me')) {
            return false;
        }
        return str_starts_with($key, 'sk_live_') || str_starts_with($key, 'sk_test_') || str_starts_with($key, 'rk_');
    }
}
