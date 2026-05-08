<?php

declare(strict_types=1);

namespace App\Service;

use Psr\Log\LoggerInterface;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface as HttpExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Reads product stock from the colleague's POS API ("caisse").
 *
 * Bulk-aware (1 HTTP call per request handler) + per-id 60s cache.
 * On HTTP failure, returns according to CAISSE_STOCK_FALLBACK ('available' | 'unavailable').
 * Never poisons the cache with failures.
 */
final class CaisseStockClient
{
    public const FALLBACK_AVAILABLE = 'available';
    public const FALLBACK_UNAVAILABLE = 'unavailable';

    private const CACHE_KEY_PREFIX = 'caisse.stock.';
    private const CACHE_TTL = 60;
    private const BULK_MAX_IDS = 200;

    /** @var array<string, ?float> in-memory memoization for the current request lifecycle */
    private array $requestMemo = [];

    public function __construct(
        private readonly HttpClientInterface $caisseClient,
        private readonly CacheInterface $caisseStockCache,
        private readonly LoggerInterface $logger,
        private readonly string $fallbackMode,
        private readonly float $threshold,
        private readonly bool $enabled,
    ) {}

    public function isEnabled(): bool
    {
        return $this->enabled;
    }

    /**
     * Returns the stock quantity for a single externalId.
     * Returns null when the SKU is unknown to the caisse OR when the feature is disabled.
     */
    public function getStockByExternalId(string $externalId): ?float
    {
        $map = $this->getStockByExternalIds([$externalId]);
        return $map[$externalId] ?? null;
    }

    /**
     * Bulk fetch — splits cache hits/misses, makes a single HTTP call for misses.
     *
     * @param string[] $externalIds
     * @return array<string, ?float> map externalId => quantity (null if unknown SKU)
     */
    public function getStockByExternalIds(array $externalIds): array
    {
        if (!$this->enabled || empty($externalIds)) {
            return [];
        }

        $externalIds = array_values(array_unique(array_filter($externalIds, static fn ($id) => is_string($id) && $id !== '')));
        if (empty($externalIds)) {
            return [];
        }

        $result = [];
        $toFetch = [];

        foreach ($externalIds as $id) {
            if (array_key_exists($id, $this->requestMemo)) {
                $result[$id] = $this->requestMemo[$id];
                continue;
            }

            $cached = $this->caisseStockCache->get(self::CACHE_KEY_PREFIX . $id, function (ItemInterface $item) {
                $item->expiresAfter(0);
                return null;
            });

            if ($cached !== null) {
                $result[$id] = (float) $cached;
                $this->requestMemo[$id] = (float) $cached;
            } else {
                $toFetch[] = $id;
            }
        }

        if (!empty($toFetch)) {
            $fetched = $this->fetchFromCaisse($toFetch);
            foreach ($toFetch as $id) {
                if (array_key_exists($id, $fetched)) {
                    $qty = $fetched[$id];
                    $result[$id] = $qty;
                    $this->requestMemo[$id] = $qty;
                    if ($qty !== null) {
                        $this->caisseStockCache->delete(self::CACHE_KEY_PREFIX . $id);
                        $this->caisseStockCache->get(self::CACHE_KEY_PREFIX . $id, function (ItemInterface $item) use ($qty) {
                            $item->expiresAfter(self::CACHE_TTL);
                            return $qty;
                        });
                    }
                } else {
                    // Failure path — fallback per config
                    $fallback = $this->resolveFallback();
                    $result[$id] = $fallback;
                    $this->requestMemo[$id] = $fallback;
                }
            }
        }

        return $result;
    }

    public function isAvailable(string $externalId, float $requestedQty = 0.0): bool
    {
        if (!$this->enabled) {
            // When disabled, callers should fall back to local stock check
            return true;
        }

        $qty = $this->getStockByExternalId($externalId);
        if ($qty === null) {
            // Unknown SKU — be conservative
            return $this->fallbackMode === self::FALLBACK_AVAILABLE;
        }

        return $qty >= max($this->threshold, $requestedQty);
    }

    /**
     * Seed the local cache (used by ImportCaisseProductsCommand to avoid cold-start).
     */
    public function seedCache(string $externalId, float $quantity): void
    {
        if (!$this->enabled) {
            return;
        }

        $key = self::CACHE_KEY_PREFIX . $externalId;
        $this->caisseStockCache->delete($key);
        $this->caisseStockCache->get($key, function (ItemInterface $item) use ($quantity) {
            $item->expiresAfter(self::CACHE_TTL);
            return $quantity;
        });
        $this->requestMemo[$externalId] = $quantity;
    }

    /**
     * @param string[] $externalIds
     * @return array<string, ?float>|array<string, never> map id => qty (null = unknown SKU); empty array on HTTP error.
     */
    private function fetchFromCaisse(array $externalIds): array
    {
        $chunks = array_chunk($externalIds, self::BULK_MAX_IDS);
        $merged = [];

        foreach ($chunks as $chunk) {
            try {
                $response = $this->caisseClient->request('GET', '/stocks', [
                    'query' => ['externalIds' => implode(',', $chunk)],
                ]);

                $status = $response->getStatusCode();
                if ($status !== 200) {
                    $this->logger->warning('Caisse stock API returned non-200', [
                        'status' => $status,
                        'count' => count($chunk),
                    ]);
                    return [];
                }

                $payload = $response->toArray(false);
                $stocks = $payload['stocks'] ?? null;
                if (!is_array($stocks)) {
                    $this->logger->warning('Caisse stock API returned malformed payload', ['payload' => $payload]);
                    return [];
                }

                foreach ($chunk as $id) {
                    if (array_key_exists($id, $stocks)) {
                        $value = $stocks[$id];
                        $merged[$id] = $value === null ? null : (float) $value;
                    } else {
                        $merged[$id] = null;
                    }
                }
            } catch (HttpExceptionInterface $e) {
                $this->logger->warning('Caisse stock API call failed', [
                    'error' => $e->getMessage(),
                    'count' => count($chunk),
                ]);
                return [];
            }
        }

        return $merged;
    }

    private function resolveFallback(): ?float
    {
        return $this->fallbackMode === self::FALLBACK_AVAILABLE ? INF : 0.0;
    }
}
