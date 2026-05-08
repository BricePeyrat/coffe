<?php

declare(strict_types=1);

namespace App\EventSubscriber;

use App\Service\CaisseStockClient;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Enriches API Platform Product responses with live stock data from the caisse.
 *
 * Triggered on /api/products and /api/products/{id} JSON responses.
 * Adds three virtual fields per product entry:
 *   - stockAvailable: bool
 *   - stockQuantity: float|null
 *   - stockSource: 'caisse' | 'local' | 'unknown'
 *
 * Gated by CAISSE_STOCK_ENABLED — when disabled, this subscriber is a no-op
 * and clients fall back to the legacy local stock fields already in the payload.
 */
final class ProductStockEnrichmentSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private readonly CaisseStockClient $stockClient,
    ) {}

    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::RESPONSE => ['onKernelResponse', -8],
        ];
    }

    public function onKernelResponse(ResponseEvent $event): void
    {
        if (!$event->isMainRequest() || !$this->stockClient->isEnabled()) {
            return;
        }

        $request = $event->getRequest();
        $path = $request->getPathInfo();
        if (!preg_match('#^/api/products(?:/[^/]+)?/?$#', $path)) {
            return;
        }

        if ($request->getMethod() !== 'GET') {
            return;
        }

        $response = $event->getResponse();
        $contentType = (string) $response->headers->get('Content-Type');
        if (!str_contains($contentType, 'json') && !str_contains($contentType, 'ld+json')) {
            return;
        }

        $body = $response->getContent();
        if ($body === false || $body === '') {
            return;
        }

        $payload = json_decode($body, true);
        if (!is_array($payload)) {
            return;
        }

        $products = $this->extractProductEntries($payload);
        if (empty($products)) {
            return;
        }

        $externalIds = [];
        foreach ($products as $entry) {
            $extId = $entry['externalId'] ?? null;
            if (is_string($extId) && $extId !== '') {
                $externalIds[] = $extId;
            }
        }

        $stockMap = $externalIds ? $this->stockClient->getStockByExternalIds(array_unique($externalIds)) : [];

        $this->mutateProductEntries($payload, $stockMap);

        $response->setContent(json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function extractProductEntries(array $payload): array
    {
        // Single resource (Get): product is the root payload
        if (isset($payload['@type']) || isset($payload['id']) || isset($payload['sku'])) {
            return [$payload];
        }

        // Collection (GetCollection): API Platform shape with hydra:member or member key
        $items = $payload['hydra:member'] ?? $payload['member'] ?? null;
        if (is_array($items)) {
            return $items;
        }

        return [];
    }

    /**
     * @param array<string, ?float> $stockMap
     */
    private function mutateProductEntries(array &$payload, array $stockMap): void
    {
        if (isset($payload['@type']) || isset($payload['id']) || isset($payload['sku'])) {
            $this->enrichEntry($payload, $stockMap);
            return;
        }

        $itemsKey = isset($payload['hydra:member']) ? 'hydra:member' : (isset($payload['member']) ? 'member' : null);
        if ($itemsKey === null) {
            return;
        }

        foreach ($payload[$itemsKey] as &$entry) {
            if (is_array($entry)) {
                $this->enrichEntry($entry, $stockMap);
            }
        }
        unset($entry);
    }

    /**
     * @param array<string, ?float> $stockMap
     */
    private function enrichEntry(array &$entry, array $stockMap): void
    {
        $extId = $entry['externalId'] ?? null;

        if (is_string($extId) && $extId !== '' && array_key_exists($extId, $stockMap)) {
            $qty = $stockMap[$extId];
            $entry['stockSource'] = 'caisse';
            $entry['stockQuantity'] = $qty;
            $entry['stockAvailable'] = $qty !== null && $qty > 0.0;
            return;
        }

        // Unknown to caisse: fall back to local stockQuantity field if present
        $localQty = $entry['stockQuantity'] ?? null;
        if (is_numeric($localQty)) {
            $entry['stockSource'] = 'local';
            $entry['stockQuantity'] = (float) $localQty;
            $entry['stockAvailable'] = (float) $localQty > 0.0;
            return;
        }

        $entry['stockSource'] = 'unknown';
        $entry['stockQuantity'] = null;
        $entry['stockAvailable'] = false;
    }
}
