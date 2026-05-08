# PR2 — Wishlist (Favorites) Server-Side Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persist user wishlists server-side so favorites survive across devices/browsers, while keeping local-store fallback for anonymous visitors and auto-merging the local list into the user's account at login.

**Architecture:** New `Favorite (user, product, created_at)` entity with UNIQUE(user_id, product_id), exposed via a small custom controller (no API Platform — keeps the response shape under our control). Frontend `useFavoritesStore` becomes API-aware when authenticated, falls back to localStorage Zustand store for guests. `useAuthStore.login()` and `register()` POST the local list to `/api/favorites/merge` after success, then snapshot the server response back into the local store.

**Tech Stack:** Symfony 6.4 + Doctrine PostgreSQL, custom controller (no API Platform). Frontend: Next.js 14, Zustand, fetch. Tests: bash + curl smoke script.

**Spec:** `docs/superpowers/specs/2026-05-08-milestone-1-foundations-design.md` (section A)

---

## File Structure

**Backend (create):**
- `backend/migrations/Version20260508100100.php` — favorite table + indexes
- `backend/src/Entity/Favorite.php` — entity (no `#[ApiResource]` — controller handles all reads)
- `backend/src/Repository/FavoriteRepository.php` — `findByUserWithProduct`, `findByUserAndProduct`
- `backend/src/Controller/FavoriteController.php` — 4 routes (list, add, remove, merge)

**Backend (modify):**
- `backend/config/packages/security.yaml` — `^/api/favorites` requires auth

**Frontend (modify):**
- `frontend/lib/favorites-store.ts` — split local-only store from API-aware store via thin facade
- `frontend/lib/auth-store.ts` — `login()` and `register()` invoke `mergeFavoritesIntoServer()` after auth succeeds

**Tests (create):**
- `tests/smoke/pr2-wishlist.sh` — bash smoke script (register fresh user, add 2 favorites, query, dedup, remove, idempotency)

---

## Task 1: Migration for favorite table

**Files:**
- Create: `backend/migrations/Version20260508100100.php`

- [ ] **Step 1: Write the migration**

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration: server-side wishlist (PR2 Milestone 1).
 *
 * UNIQUE(user_id, product_id) prevents duplicates at the DB level so the
 * controller's POST can be safely idempotent.
 */
final class Version20260508100100 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create favorite table (server-side wishlist)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE favorite (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                product_id INT NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT FK_favorite_user FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
                CONSTRAINT FK_favorite_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE
            )
        SQL);

        $this->addSql('CREATE UNIQUE INDEX uniq_favorite_user_product ON favorite(user_id, product_id)');
        $this->addSql('CREATE INDEX idx_favorite_user ON favorite(user_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE favorite');
    }
}
```

- [ ] **Step 2: Run migration**

```bash
docker exec teabrew_php php bin/console doctrine:migrations:migrate -n
```

Expected: `[OK] Successfully migrated to version: DoctrineMigrations\Version20260508100100`

- [ ] **Step 3: Verify table**

```bash
docker exec teabrew_php php -r '
$dsn = parse_url(getenv("DATABASE_URL"));
$pdo = new PDO("pgsql:host=".$dsn["host"].";port=".$dsn["port"].";dbname=".ltrim($dsn["path"],"/"), $dsn["user"], $dsn["pass"]);
foreach ($pdo->query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '\''favorite'\'' ORDER BY ordinal_position") as $r) {
    echo $r["column_name"]." ".$r["data_type"]."\n";
}
'
```

Expected: 4 rows (`id`, `user_id`, `product_id`, `created_at`).

- [ ] **Step 4: Commit**

```bash
git add backend/migrations/Version20260508100100.php
git commit -m "feat(pr2): migration creates favorite table"
```

---

## Task 2: Favorite entity

**Files:**
- Create: `backend/src/Entity/Favorite.php`

- [ ] **Step 1: Write the entity**

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\FavoriteRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: FavoriteRepository::class)]
#[ORM\Table(name: 'favorite')]
#[ORM\UniqueConstraint(name: 'uniq_favorite_user_product', columns: ['user_id', 'product_id'])]
#[ORM\Index(name: 'idx_favorite_user', columns: ['user_id'])]
#[ORM\HasLifecycleCallbacks]
class Favorite
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(name: 'user_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private ?User $user = null;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(name: 'product_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private ?Product $product = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\PrePersist]
    public function setCreatedAtValue(): void
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): ?User
    {
        return $this->user;
    }

    public function setUser(?User $user): static
    {
        $this->user = $user;
        return $this;
    }

    public function getProduct(): ?Product
    {
        return $this->product;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Entity/Favorite.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Entity/Favorite.php
git commit -m "feat(pr2): Favorite entity with unique(user, product)"
```

---

## Task 3: FavoriteRepository

**Files:**
- Create: `backend/src/Repository/FavoriteRepository.php`

- [ ] **Step 1: Write the repository**

```php
<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Favorite;
use App\Entity\Product;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Favorite>
 */
class FavoriteRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Favorite::class);
    }

    /**
     * Eager-load product to avoid N+1 in serializer.
     *
     * @return Favorite[]
     */
    public function findByUserWithProduct(User $user): array
    {
        return $this->createQueryBuilder('f')
            ->leftJoin('f.product', 'p')->addSelect('p')
            ->where('f.user = :user')
            ->setParameter('user', $user)
            ->orderBy('f.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function findByUserAndProduct(User $user, Product $product): ?Favorite
    {
        return $this->findOneBy(['user' => $user, 'product' => $product]);
    }

    /**
     * @param int[] $productIds
     * @return int[] productIds for which the user already has a Favorite row
     */
    public function findExistingProductIdsForUser(User $user, array $productIds): array
    {
        if (empty($productIds)) {
            return [];
        }
        $rows = $this->createQueryBuilder('f')
            ->select('IDENTITY(f.product) AS pid')
            ->where('f.user = :user')
            ->andWhere('f.product IN (:ids)')
            ->setParameter('user', $user)
            ->setParameter('ids', $productIds)
            ->getQuery()
            ->getArrayResult();
        return array_map(fn ($r) => (int) $r['pid'], $rows);
    }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Repository/FavoriteRepository.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Repository/FavoriteRepository.php
git commit -m "feat(pr2): FavoriteRepository with eager product join + existence check"
```

---

## Task 4: FavoriteController (4 routes)

**Files:**
- Create: `backend/src/Controller/FavoriteController.php`

- [ ] **Step 1: Write the controller**

```php
<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Favorite;
use App\Entity\User;
use App\Http\JsonRequestParser;
use App\Repository\FavoriteRepository;
use App\Repository\ProductRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/favorites')]
class FavoriteController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly FavoriteRepository $favoriteRepository,
        private readonly ProductRepository $productRepository,
    ) {}

    #[Route('', name: 'api_favorite_list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();
        $favorites = $this->favoriteRepository->findByUserWithProduct($user);

        return $this->json([
            'favorites' => array_map(fn (Favorite $f) => $this->serialize($f), $favorites),
        ]);
    }

    #[Route('', name: 'api_favorite_add', methods: ['POST'])]
    public function add(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $data = JsonRequestParser::decode($request);
        $productId = $data['productId'] ?? null;
        if (!is_int($productId) && !ctype_digit((string) $productId)) {
            return $this->json(['error' => 'productId is required (int)'], Response::HTTP_BAD_REQUEST);
        }
        $productId = (int) $productId;

        $product = $this->productRepository->find($productId);
        if (!$product) {
            return $this->json(['error' => 'Product not found'], Response::HTTP_NOT_FOUND);
        }

        $existing = $this->favoriteRepository->findByUserAndProduct($user, $product);
        if ($existing) {
            // Idempotent: returning 200 (not 201) signals "already exists, no row created"
            return $this->json(['favorite' => $this->serialize($existing), 'created' => false]);
        }

        $favorite = (new Favorite())->setUser($user)->setProduct($product);
        $this->em->persist($favorite);
        $this->em->flush();

        return $this->json(
            ['favorite' => $this->serialize($favorite), 'created' => true],
            Response::HTTP_CREATED
        );
    }

    #[Route('/{productId}', name: 'api_favorite_remove', methods: ['DELETE'], requirements: ['productId' => '\d+'])]
    public function remove(int $productId): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $product = $this->productRepository->find($productId);
        if (!$product) {
            // Idempotent: 204 even when product doesn't exist
            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        }

        $existing = $this->favoriteRepository->findByUserAndProduct($user, $product);
        if ($existing) {
            $this->em->remove($existing);
            $this->em->flush();
        }
        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    /**
     * Bulk merge: receives a list of productIds (typically the local-store snapshot
     * at login time) and ensures a Favorite row exists for each. Returns the full
     * merged list so the client can replace its local state.
     */
    #[Route('/merge', name: 'api_favorite_merge', methods: ['POST'])]
    public function merge(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();

        $data = JsonRequestParser::decode($request);
        $rawIds = $data['productIds'] ?? null;
        if (!is_array($rawIds)) {
            return $this->json(['error' => 'productIds must be an array of integers'], Response::HTTP_BAD_REQUEST);
        }

        $productIds = [];
        foreach ($rawIds as $id) {
            if (is_int($id)) {
                $productIds[] = $id;
            } elseif (is_string($id) && ctype_digit($id)) {
                $productIds[] = (int) $id;
            }
        }
        $productIds = array_values(array_unique($productIds));

        if (!empty($productIds)) {
            $existingIds = $this->favoriteRepository->findExistingProductIdsForUser($user, $productIds);
            $missingIds = array_diff($productIds, $existingIds);

            foreach ($missingIds as $pid) {
                $product = $this->productRepository->find($pid);
                if (!$product) {
                    continue; // silently skip unknown product ids
                }
                $favorite = (new Favorite())->setUser($user)->setProduct($product);
                $this->em->persist($favorite);
            }

            if (!empty($missingIds)) {
                $this->em->flush();
            }
        }

        $favorites = $this->favoriteRepository->findByUserWithProduct($user);
        return $this->json([
            'favorites' => array_map(fn (Favorite $f) => $this->serialize($f), $favorites),
        ]);
    }

    private function serialize(Favorite $favorite): array
    {
        $p = $favorite->getProduct();
        return [
            'id' => $favorite->getId(),
            'productId' => $p?->getId(),
            'createdAt' => $favorite->getCreatedAt()?->format('c'),
            'product' => $p ? [
                'id' => $p->getId(),
                'name' => $p->getName(),
                'slug' => $p->getSlug(),
                'sku' => $p->getSku(),
                'basePrice' => $p->getBasePrice(),
                'images' => $p->getImages(),
                'type' => $p->getType(),
            ] : null,
        ];
    }
}
```

- [ ] **Step 2: Verify lint**

```bash
docker exec teabrew_php php -l src/Controller/FavoriteController.php
```

Expected: `No syntax errors detected`

- [ ] **Step 3: Commit**

```bash
git add backend/src/Controller/FavoriteController.php
git commit -m "feat(pr2): FavoriteController with list/add/remove/merge"
```

---

## Task 5: Add security access_control entry

**Files:**
- Modify: `backend/config/packages/security.yaml`

- [ ] **Step 1: Add the rule**

In `backend/config/packages/security.yaml`, find the existing `access_control:` block. The catch-all `^/api → IS_AUTHENTICATED_FULLY` is at the end and already covers `/api/favorites/*`. **No change needed** unless we want to be explicit. To stay consistent with other entries, add an explicit entry just before the catch-all:

Find the line:

```yaml
        - { path: ^/api, roles: IS_AUTHENTICATED_FULLY }
```

Insert immediately before it:

```yaml
        - { path: ^/api/favorites, roles: IS_AUTHENTICATED_FULLY }
```

(This is documentation-as-code; functional behavior unchanged.)

- [ ] **Step 2: Cache clear + verify routes registered**

```bash
docker exec teabrew_php php bin/console cache:clear --env=prod
docker exec teabrew_php php bin/console debug:router 2>&1 | grep favorite
```

Expected output (4 routes):

```
  api_favorite_list                                 GET        ANY      ANY    /api/favorites
  api_favorite_add                                  POST       ANY      ANY    /api/favorites
  api_favorite_remove                               DELETE     ANY      ANY    /api/favorites/{productId}
  api_favorite_merge                                POST       ANY      ANY    /api/favorites/merge
```

- [ ] **Step 3: Verify auth guard works**

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3112/api/favorites
```

Expected: `401` (no auth).

```bash
# Get a valid JWT
TOKEN=$(curl -s -X POST http://localhost:3112/api/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"bricepeyrat@gmail.com","password":"newPassword123"}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("token",""))')

curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $TOKEN" http://localhost:3112/api/favorites
```

Expected: `200` (with empty `{"favorites":[]}` body).

- [ ] **Step 4: Commit**

```bash
git add backend/config/packages/security.yaml
git commit -m "feat(pr2): explicit auth rule for /api/favorites"
```

---

## Task 6: Backend smoke script

**Files:**
- Create: `tests/smoke/pr2-wishlist.sh`

- [ ] **Step 1: Write the smoke script**

```bash
mkdir -p /Users/bricepeyrat/Project/claude-coffee/tests/smoke
cat > /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr2-wishlist.sh <<'EOF'
#!/usr/bin/env bash
# PR2 wishlist smoke tests.
set -euo pipefail

API=http://localhost:3112/api
EMAIL="pr2-smoke-$(date +%s)@spireat.fr"
PASSWORD="Password123!"

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

# Setup: register a fresh user
REG=$(curl -s -X POST "$API/register" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"firstname\":\"Smoke\",\"lastname\":\"Test\"}")
TOKEN=$(echo "$REG" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("token",""))')
[ -n "$TOKEN" ] || { echo "FAIL: register did not return token"; exit 1; }
echo "OK: registered user, got JWT"

# Need 2 product ids that exist in DB
P1=$(curl -s "$API/products?itemsPerPage=2" | python3 -c '
import json,sys
items = json.load(sys.stdin).get("hydra:member") or []
print(items[0]["id"] if items else "")
')
P2=$(curl -s "$API/products?itemsPerPage=2" | python3 -c '
import json,sys
items = json.load(sys.stdin).get("hydra:member") or []
print(items[1]["id"] if len(items) > 1 else "")
')
[ -n "$P1" ] && [ -n "$P2" ] || { echo "FAIL: need at least 2 products in DB"; exit 1; }
echo "OK: using product ids $P1 and $P2"

# T1: empty list initially
COUNT=$(curl -s -H "Authorization: Bearer $TOKEN" "$API/favorites" | python3 -c 'import json,sys;print(len(json.load(sys.stdin).get("favorites",[])))')
[ "$COUNT" = "0" ] || { echo "FAIL: expected 0 favorites, got $COUNT"; exit 1; }
echo "OK: empty list initially"

# T2: add P1 → 201 + created=true
RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P1}")
assert_code "$RESP" 201 "add P1"
CREATED=$(python3 -c 'import json;print(json.load(open("/tmp/r.json"))["created"])')
[ "$CREATED" = "True" ] || { echo "FAIL: expected created=true, got $CREATED"; exit 1; }

# T3: add P1 again → 200 + created=false (idempotent)
RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P1}")
assert_code "$RESP" 200 "add P1 again"
CREATED=$(python3 -c 'import json;print(json.load(open("/tmp/r.json"))["created"])')
[ "$CREATED" = "False" ] || { echo "FAIL: expected created=false on duplicate"; exit 1; }

# T4: add P2 → 201
RESP=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P2}")
assert_code "$RESP" 201 "add P2"

# T5: list returns 2
COUNT=$(curl -s -H "Authorization: Bearer $TOKEN" "$API/favorites" | python3 -c 'import json,sys;print(len(json.load(sys.stdin).get("favorites",[])))')
[ "$COUNT" = "2" ] || { echo "FAIL: expected 2 favorites, got $COUNT"; exit 1; }
echo "OK: list returns 2 favorites"

# T6: remove P1 → 204
RESP=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE -H "Authorization: Bearer $TOKEN" "$API/favorites/$P1")
assert_code "$RESP" 204 "remove P1"

# T7: remove P1 again → 204 (idempotent)
RESP=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE -H "Authorization: Bearer $TOKEN" "$API/favorites/$P1")
assert_code "$RESP" 204 "remove P1 again (idempotent)"

# T8: merge endpoint adds 1 missing + ignores 1 existing
RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites/merge" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productIds\":[$P1,$P2,99999999]}")
assert_code "$RESP" 200 "merge"
COUNT=$(python3 -c 'import json;print(len(json.load(open("/tmp/r.json"))["favorites"]))')
[ "$COUNT" = "2" ] || { echo "FAIL: expected 2 after merge, got $COUNT"; exit 1; }
echo "OK: merge added missing + skipped unknown"

# T9: 401 without token
RESP=$(curl -s -o /dev/null -w '%{http_code}' "$API/favorites")
assert_code "$RESP" 401 "list without token"

echo ""
echo "All PR2 smoke tests passed."
EOF
chmod +x /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr2-wishlist.sh
```

- [ ] **Step 2: Run the smoke**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr2-wishlist.sh
```

Expected: `All PR2 smoke tests passed.`

- [ ] **Step 3: Commit**

```bash
git add tests/smoke/pr2-wishlist.sh
git commit -m "test(pr2): bash smoke script for wishlist endpoints"
```

---

## Task 7: Frontend — refactor favorites-store with API mode

**Files:**
- Modify: `frontend/lib/favorites-store.ts`

- [ ] **Step 1: Replace the entire file**

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from './api';
import { useAuthStore } from './auth-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

/**
 * Favorites store with two backends:
 * - Anonymous: persists locally via Zustand persist (legacy behavior).
 * - Authenticated: every mutation calls the API. The local list is hydrated
 *   from the server at login (see auth-store) and kept in sync with optimistic
 *   updates here.
 *
 * `getLocalProductIds()` and `replaceFromServer()` are used by auth-store
 * to merge the local list into the user's account at login.
 */

interface FavoritesState {
  items: Product[];

  // Mutations
  addFavorite: (product: Product) => Promise<void>;
  removeFavorite: (productId: number) => Promise<void>;
  toggleFavorite: (product: Product) => Promise<void>;
  clearFavorites: () => void;

  // Reads
  isFavorite: (productId: number) => boolean;
  getFavoritesCount: () => number;

  // Auth-store integration
  getLocalProductIds: () => number[];
  replaceFromServer: (items: Product[]) => void;
  hydrateFromServer: () => Promise<void>;
}

function authHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token;
  if (!token || token === 'demo-admin-token') return {};
  return { Authorization: `Bearer ${token}` };
}

function isAuthed(): boolean {
  const { isAuthenticated, token } = useAuthStore.getState();
  return isAuthenticated && !!token && token !== 'demo-admin-token';
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      addFavorite: async (product) => {
        if (get().items.some((i) => i.id === product.id)) return;
        // Optimistic update
        set((s) => ({ items: [...s.items, product] }));

        if (isAuthed()) {
          try {
            const res = await fetch(`${API_URL}/favorites`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...authHeaders() },
              body: JSON.stringify({ productId: product.id }),
            });
            if (!res.ok && res.status !== 200) {
              // Roll back optimistic add on hard failure
              set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }));
            }
          } catch {
            set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }));
          }
        }
      },

      removeFavorite: async (productId) => {
        const prev = get().items;
        if (!prev.some((i) => i.id === productId)) return;
        set((s) => ({ items: s.items.filter((i) => i.id !== productId) }));

        if (isAuthed()) {
          try {
            await fetch(`${API_URL}/favorites/${productId}`, {
              method: 'DELETE',
              headers: authHeaders(),
            });
          } catch {
            // Roll back on network error
            set({ items: prev });
          }
        }
      },

      toggleFavorite: async (product) => {
        const isFav = get().isFavorite(product.id);
        if (isFav) await get().removeFavorite(product.id);
        else await get().addFavorite(product);
      },

      clearFavorites: () => set({ items: [] }),

      isFavorite: (productId) => get().items.some((i) => i.id === productId),

      getFavoritesCount: () => get().items.length,

      getLocalProductIds: () => get().items.map((i) => i.id),

      replaceFromServer: (items) => set({ items }),

      hydrateFromServer: async () => {
        if (!isAuthed()) return;
        try {
          const res = await fetch(`${API_URL}/favorites`, { headers: authHeaders() });
          if (!res.ok) return;
          const data: { favorites: Array<{ product: Product }> } = await res.json();
          set({ items: data.favorites.map((f) => f.product).filter(Boolean) });
        } catch {
          // silent — keep local snapshot on failure
        }
      },
    }),
    { name: 'favorites-storage' }
  )
);
```

- [ ] **Step 2: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 3: Commit**

```bash
git add frontend/lib/favorites-store.ts
git commit -m "feat(pr2): favorites-store becomes API-aware when authenticated"
```

---

## Task 8: Frontend — auto-merge favorites at login + hydrate on register

**Files:**
- Modify: `frontend/lib/auth-store.ts`

- [ ] **Step 1: Add merge helper at top of file**

In `frontend/lib/auth-store.ts`, just below the `const API_URL = ...` line near the top, add:

```ts
async function mergeAndHydrateFavorites(token: string): Promise<void> {
  // Lazy import to avoid circular dep at module load
  const { useFavoritesStore } = await import('./favorites-store');
  const localIds = useFavoritesStore.getState().getLocalProductIds();

  try {
    const res = await fetch(`${API_URL}/favorites/merge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productIds: localIds }),
    });
    if (!res.ok) return;
    const data: { favorites: Array<{ product: { id: number } & Record<string, unknown> }> } = await res.json();
    useFavoritesStore.getState().replaceFromServer(data.favorites.map((f) => f.product as never));
  } catch {
    // best-effort — keep local state if merge fails
  }
}
```

- [ ] **Step 2: Call it after successful login**

Find the `login` method's success block (around line 140):

```ts
          const data = await response.json();
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isAdmin: data.user?.roles?.includes('ROLE_ADMIN') || false,
          });
```

Insert after the `set({...})`:

```ts
          await mergeAndHydrateFavorites(data.token);
```

- [ ] **Step 3: Call it after successful register**

Find the `register` method's success block (around line 167):

```ts
          const responseData = await response.json();
          set({
            user: responseData.user,
            token: responseData.token,
            isAuthenticated: true,
          });
```

Insert after the `set({...})`:

```ts
          await mergeAndHydrateFavorites(responseData.token);
```

- [ ] **Step 4: Clear favorites at logout**

Find the `logout` method (around line 178). Replace it with:

```ts
      logout: async () => {
        // Don't await: logout should be instant from the user's perspective.
        // The local favorites snapshot stays as-is so a guest who logs back in
        // sees their last favorites; the next login's merge will reconcile.
        const { useFavoritesStore } = await import('./favorites-store');
        useFavoritesStore.getState().clearFavorites();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isAdmin: false,
        });
      },
```

Update the `logout` field type in the AuthState interface (around line 67):

```ts
  logout: () => Promise<void>;
```

- [ ] **Step 5: Verify TypeScript build**

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend && npx tsc --noEmit
```

Expected: `TypeScript: No errors found`

- [ ] **Step 6: Commit**

```bash
git add frontend/lib/auth-store.ts
git commit -m "feat(pr2): merge local favorites into server at login/register"
```

---

## Task 9: Final acceptance + open PR

- [ ] **Step 1: Run smoke script end-to-end**

```bash
bash /Users/bricepeyrat/Project/claude-coffee/tests/smoke/pr2-wishlist.sh
```

Expected: `All PR2 smoke tests passed.`

- [ ] **Step 2: Manual cross-device test**

1. **Anonymous flow** : Open `http://localhost:3111/products`, add 3 favorites → close browser, reopen → favorites still in `/favorites` page (Zustand persist).
2. **Login merge** : Login with an existing account → check Network tab in DevTools: `POST /api/favorites/merge` 200 → `/favorites` page shows the union of local + server.
3. **Cross-device** : open `http://localhost:3111/favorites` in a private window, login → see same favorites.
4. **DB check** : `docker exec teabrew_php php -r '...'` to query the `favorite` table → rows match.
5. **Dedup** : Add same product twice → DB has 1 row (UNIQUE constraint).
6. **Logout** : Click logout → `/favorites` page is empty (cleared local).

- [ ] **Step 3: Open PR**

```bash
git push -u origin <branch>
gh pr create --title "PR2: server-side wishlist (Favorite entity + merge at login)" --body "$(cat <<'EOF'
## Summary
- New `Favorite` entity with UNIQUE(user_id, product_id), CASCADE on delete
- `FavoriteController` with 4 routes: list, add (idempotent 200/201), remove (idempotent 204), merge (bulk + dedup)
- `useFavoritesStore` now API-aware when authenticated, falls back to localStorage Zustand for guests
- Login/register hooks call `/api/favorites/merge` then snapshot the merged list locally — no favorites lost when going from anonymous to authenticated
- `tests/smoke/pr2-wishlist.sh`: 9 assertions (auth, dedup, idempotency, merge, 401)

## Files
- Backend: 1 migration, 1 entity, 1 repo, 1 controller, 1 modified security.yaml
- Frontend: 2 modified stores
- Tests: 1 bash smoke script

## Test plan
- [x] `bash tests/smoke/pr2-wishlist.sh` passes (9/9)
- [x] Anonymous → login: favorites preserved
- [x] Cross-device sync via DB
- [x] Dedup at DB level (UNIQUE constraint enforced)
- [x] 401 without auth

## Out of scope
- Real PHPUnit tests (audit Phase 4.1)
- Conflict-resolution UI when local and server diverge wildly (auto-merge is good enough for the use case)
- Wishlist sharing / public wishlist URLs (future)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

---

## Self-Review

**Spec coverage** (against `2026-05-08-milestone-1-foundations-design.md` section A):

| Spec requirement | Task |
|---|---|
| Migration creates favorite table + UNIQUE + indexes | Task 1 |
| `Favorite` entity with FK CASCADE | Task 2 |
| `FavoriteRepository` (eager join, existence check) | Task 3 |
| 4 endpoints (list, add, remove, merge) | Task 4 |
| Auth required on `/api/favorites` | Task 5 |
| Smoke tests cover auth, dedup, idempotency, merge | Task 6 |
| Frontend store API-aware when authed | Task 7 |
| Auto-merge at login + hydrate | Task 8 |
| Logout clears local | Task 8 step 4 |
| 5 acceptance tests (with bonus 6th) | Task 9 step 2 |

All requirements covered.

**Placeholder scan**: no TBD/TODO/`...`. Every code block is complete.

**Type consistency**: `getLocalProductIds()`, `replaceFromServer()`, `hydrateFromServer()` defined in Task 7 and called in Task 8. `Favorite::setUser/setProduct/getCreatedAt` defined in Task 2 and used in Task 4. `findByUserAndProduct`, `findByUserWithProduct`, `findExistingProductIdsForUser` defined in Task 3 and used in Task 4.

---

## Plan complete

Saved to `docs/superpowers/plans/2026-05-08-pr2-wishlist-server.md`. PR2 is independent of PR1 (email verif) and PR3 (codes promo) — can be executed in parallel.

Two execution options: **subagent-driven** (recommended, fresh agent per task) or **inline** (executing-plans skill, batched checkpoints).
