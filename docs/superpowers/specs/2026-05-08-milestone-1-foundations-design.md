# Milestone 1 — Fondations : Email verif + Wishlist serveur + Codes promo backend

**Date** : 2026-05-08
**Statut** : Validé pour implémentation
**Durée estimée** : ~2 semaines (~10 jours dev focalisé)
**Roadmap parent** : `2026-05-08-roadmap-conversion-business.md`

## Contexte

Trois features qui débloquent le reste de la roadmap. Elles partagent des patterns déjà en place dans le code (auth JWT, password reset, mailpit, ApiPlatform) et sont indépendantes les unes des autres — peuvent être livrées en 3 PRs successives.

État actuel :
- `User::isVerified` field présent, **aucun flow de vérification** câblé
- Wishlist en `localStorage` Zustand (`frontend/lib/favorites-store.ts`), **aucune persistance serveur**
- `PromoCodeInput.tsx` lit les codes depuis `useStoreSettings` (localStorage) → **codes côté client, sans validation serveur** = facilement contournable

## Architecture globale

```
B. Email verif:
  User entity ── adds: email_verify_token, email_verify_token_expires_at, email_verify_sent_at
  Service: EmailVerificationService (issueToken / consumeToken)
  Routes:  POST /api/auth/verify-email/send  (auth required, resend)
           POST /api/auth/verify-email        (token + email — public)
  Hook:    AuthenticationController::register → sendVerificationEmail
  Frontend: app/verify-email/page.tsx + UnverifiedEmailBanner component

A. Wishlist serveur:
  New entity: Favorite (user, product, created_at) UNIQUE(user_id, product_id)
  Routes:  GET    /api/favorites               → liste
           POST   /api/favorites                → {productId}
           DELETE /api/favorites/{productId}    → remove
  Frontend: refactor lib/favorites-store.ts to call API when authenticated
            merge logic in useAuthStore.login() and register()

E. Promo codes backend:
  New entity: PromoCode (code unique, type, value, min_cart, gift_product, dates, limits, usage_count)
  Order entity: add promo_code FK + applied_promo_code_label (denormalized for history)
  Service: PromoCodeService (validate, apply, recordUsage)
  Routes:  POST /api/promo-codes/validate      → public, dry-run
           Admin CRUD via API Platform
  Hook:    OrderController::createOrder       → re-validate before commit, apply discount
  Frontend: rewire PromoCodeInput.tsx to call backend, remove localStorage settings logic
```

---

## B. Email verification flow

### Data model

Migration `Version20260508100000.php` :

```sql
ALTER TABLE "user" ADD email_verify_token VARCHAR(64) DEFAULT NULL;
ALTER TABLE "user" ADD email_verify_token_expires_at TIMESTAMP DEFAULT NULL;
ALTER TABLE "user" ADD email_verify_sent_at TIMESTAMP DEFAULT NULL;
CREATE UNIQUE INDEX UNIQ_user_email_verify_token ON "user" (email_verify_token);
```

Champs ajoutés à `User` entity (réutilisent le pattern `reset_token` existant). **Pas de réutilisation** du `reset_token` field — séparation claire (un token email-verify ne doit pas pouvoir reset un mot de passe).

### Backend

**Nouveau fichier** : `backend/src/Service/EmailVerificationService.php`

```php
final class EmailVerificationService {
    public const TOKEN_TTL = 7 * 86400; // 7 jours

    public function issueToken(User $user): string;     // Persist + return token
    public function consumeToken(string $token): User;   // Set isVerified=true, clear token
    public function canResend(User $user): bool;         // True si dernier envoi > 5 min (anti-spam)
}
```

**Étendre** `EmailService` : nouvelle méthode `sendEmailVerification(User $u, string $token)`. Template Twig `emails/email_verification.html.twig` (reproduit le style des templates existants `caisse_activation.html.twig` / `password_reset.html.twig`).

**Étendre** `AuthenticationController` :

```php
// Register hook (existing method)
public function register(Request $request): JsonResponse {
    // ... existing logic ...
    $token = $this->emailVerificationService->issueToken($user);
    try {
        $this->emailService->sendEmailVerification($user, $token);
    } catch (\Throwable $e) {
        $this->logger->error('Email verif send failed', ['error' => $e->getMessage()]);
        // ne pas faire échouer le register si le mail échoue
    }
    // ... return token ...
}

#[Route('/api/auth/verify-email', methods: ['POST'])]
public function verifyEmail(Request $request): JsonResponse {
    $data = JsonRequestParser::decode($request);
    $token = $data['token'] ?? null;
    if (!$token) return new JsonResponse(['error' => 'Token manquant'], 400);
    try {
        $user = $this->emailVerificationService->consumeToken($token);
    } catch (\DomainException $e) {
        return new JsonResponse(['error' => 'Lien invalide ou expire'], 400);
    }
    return new JsonResponse(['message' => 'Email verifie', 'isVerified' => true]);
}

#[Route('/api/auth/verify-email/send', methods: ['POST'])]
public function resendVerification(Request $request): JsonResponse {
    $user = $this->getUser();  // requires auth
    if (!$user) return new JsonResponse(['error' => 'Non authentifie'], 401);
    if ($user->isVerified()) return new JsonResponse(['message' => 'Deja verifie']);
    if (!$this->emailVerificationService->canResend($user)) {
        return new JsonResponse(['error' => 'Patientez 5 minutes avant de redemander'], 429);
    }
    $token = $this->emailVerificationService->issueToken($user);
    $this->emailService->sendEmailVerification($user, $token);
    return new JsonResponse(['message' => 'Email envoye']);
}
```

**security.yaml** : `/api/auth/verify-email` PUBLIC_ACCESS, `/api/auth/verify-email/send` IS_AUTHENTICATED_FULLY.

### Frontend

**Nouvelle page** : `frontend/app/verify-email/page.tsx`
- Lit `?token=` depuis l'URL
- Au mount, POST sur `/api/auth/verify-email`
- Affiche succès → bouton "Aller à mon compte" / erreur → bouton "Renvoyer un lien"

**Nouveau composant** : `frontend/components/UnverifiedEmailBanner.tsx`
- Affiche si `useAuthStore().user && !user.isVerified`
- Bouton "Renvoyer le lien" appelle `/api/auth/verify-email/send`
- Inséré dans `app/layout.tsx` au-dessus du contenu principal pour les utilisateurs connectés non-vérifiés

**Mettre à jour** `frontend/lib/auth-store.ts` :
- Ajouter `isVerified: boolean` au type User
- Ajouter une méthode `refreshUser()` pour récupérer le statut isVerified après vérification

### Tests d'acceptation

1. Register → email reçu dans Mailpit avec lien `/verify-email?token=...`
2. Clic lien → `isVerified=true` en DB, `email_verify_token=null`
3. Login pré-vérif : OK, JWT émis, bandeau jaune visible
4. Resend < 5 min après dernier envoi → 429
5. Token expiré (>7j) → 400 "Lien invalide ou expire"

---

## A. Wishlist serveur

### Data model

Migration `Version20260508100100.php` :

```sql
CREATE TABLE favorite (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES product(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX uniq_favorite_user_product ON favorite(user_id, product_id);
CREATE INDEX idx_favorite_user ON favorite(user_id);
```

**Nouvelle entité** : `backend/src/Entity/Favorite.php`

```php
#[ORM\Entity(repositoryClass: FavoriteRepository::class)]
#[ORM\Table]
#[ORM\UniqueConstraint(name: 'uniq_favorite_user_product', columns: ['user_id', 'product_id'])]
class Favorite {
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $user;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Product $product;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;
}
```

### Backend

**Nouveau** : `backend/src/Controller/FavoriteController.php`

```php
#[Route('/api/favorites')]
class FavoriteController extends AbstractController {
    #[Route('', methods: ['GET'])]
    public function list(): JsonResponse {
        $user = $this->getUser();
        $favorites = $this->favoriteRepo->findByUserWithProduct($user);
        return $this->json([
            'favorites' => array_map(fn(Favorite $f) => [
                'id' => $f->getId(),
                'productId' => $f->getProduct()->getId(),
                'product' => $this->serializeProduct($f->getProduct()),
                'createdAt' => $f->getCreatedAt()->format('c'),
            ], $favorites),
        ]);
    }

    #[Route('', methods: ['POST'])]
    public function add(Request $request): JsonResponse {
        $data = JsonRequestParser::decode($request);
        $productId = $data['productId'] ?? null;
        // ... validate product exists, idempotent (no error if already favorited) ...
    }

    #[Route('/{productId}', methods: ['DELETE'], requirements: ['productId' => '\d+'])]
    public function remove(int $productId): JsonResponse {
        // idempotent — 204 même si pas favori
    }

    #[Route('/merge', methods: ['POST'])]
    public function merge(Request $request): JsonResponse {
        // Body: { productIds: [int, int, ...] }
        // Adds any missing favorites for current user. Returns the full merged list.
        // Used at login to merge local store -> server.
    }
}
```

**security.yaml** : `^/api/favorites` requires IS_AUTHENTICATED_FULLY.

### Frontend

**Refactor** `frontend/lib/favorites-store.ts` :
- Garde le store Zustand pour les utilisateurs anonymes (compatibilité actuelle)
- Quand `useAuthStore().isAuthenticated`, les méthodes `addFavorite`/`removeFavorite` appellent l'API au lieu de muter le store local
- `getFavorites()` :
  - Anonyme → store local
  - Authentifié → fetch depuis API + cache localement avec TTL court

**Hook merge au login** : modifier `auth-store.ts::login()` (et register) :

```ts
login: async (email, password) => {
  // ... existing fetch ...
  const data = await res.json();
  setUser(data.user, data.token);

  // Merge local favorites into server
  const localFavorites = useFavoritesStore.getState().getLocalProductIds();
  if (localFavorites.length > 0) {
    const res = await fetch(`${API_URL}/favorites/merge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.token}` },
      body: JSON.stringify({ productIds: localFavorites }),
    });
    if (res.ok) {
      const merged = await res.json();
      useFavoritesStore.getState().replaceFromServer(merged.favorites);
    }
  }
}
```

**Page `/favorites`** : déjà existe, à mettre à jour pour utiliser la nouvelle source authentifiée. Pas de design change — juste la source de données.

### Tests d'acceptation

1. Anonyme : ajouter 2 favoris, fermer browser, rouvrir → favoris toujours là (Zustand persist)
2. Login : les 2 favoris locaux apparaissent dans l'API + persistent en DB
3. Logout puis re-login depuis autre device : les favoris sont là
4. Ajouter 2× le même produit → 1 seule ligne en DB (UNIQUE constraint), 200 idempotent
5. Supprimer un produit en DB → favorite cascadée

---

## E. Codes promo backend

### Data model

Migration `Version20260508100200.php` :

```sql
CREATE TABLE promo_code (
    id SERIAL PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    type VARCHAR(32) NOT NULL,         -- percentage | fixed | free_shipping | free_gift
    value NUMERIC(10, 2) DEFAULT NULL, -- % pour 'percentage', € pour 'fixed', NULL pour shipping/gift
    min_cart_amount NUMERIC(10, 2) DEFAULT NULL,
    free_gift_product_id INT DEFAULT NULL REFERENCES product(id),
    starts_at TIMESTAMP DEFAULT NULL,
    expires_at TIMESTAMP DEFAULT NULL,
    usage_limit INT DEFAULT NULL,       -- max global, NULL = illimité
    usage_count INT NOT NULL DEFAULT 0,
    per_user_limit INT DEFAULT 1,       -- max par utilisateur (1 par défaut)
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT promo_code_type_chk CHECK (type IN ('percentage', 'fixed', 'free_shipping', 'free_gift'))
);
CREATE INDEX idx_promo_code_active ON promo_code(is_active, expires_at);

CREATE TABLE promo_code_usage (
    id SERIAL PRIMARY KEY,
    promo_code_id INT NOT NULL REFERENCES promo_code(id) ON DELETE CASCADE,
    user_id INT REFERENCES "user"(id) ON DELETE SET NULL,
    order_id INT NOT NULL REFERENCES "order"(id) ON DELETE CASCADE,
    used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_promo_usage_user ON promo_code_usage(promo_code_id, user_id);

ALTER TABLE "order" ADD promo_code_id INT DEFAULT NULL REFERENCES promo_code(id) ON DELETE SET NULL;
ALTER TABLE "order" ADD applied_promo_code VARCHAR(64) DEFAULT NULL;
ALTER TABLE "order" ADD applied_promo_label VARCHAR(255) DEFAULT NULL;  -- snapshot human-readable
```

**Nouvelles entités** :
- `backend/src/Entity/PromoCode.php` (ApiResource avec ROLE_ADMIN sur Post/Put/Patch/Delete, GetCollection PUBLIC pour la simulation)
- `backend/src/Entity/PromoCodeUsage.php` (pas d'ApiResource, accès via repository uniquement)
- `Order` entity : ajouter `$promoCode`, `$appliedPromoCode`, `$appliedPromoLabel` + getters/setters

### Backend

**Nouveau service** : `backend/src/Service/PromoCodeService.php`

```php
final class PromoCodeService {
    public function __construct(
        private PromoCodeRepository $repo,
        private PromoCodeUsageRepository $usageRepo,
        private EntityManagerInterface $em,
    ) {}

    /**
     * @return array{valid: bool, error?: string, type?: string, discount?: float, freeGiftProductId?: int, message?: string}
     */
    public function validate(string $code, float $cartSubtotal, ?User $user = null): array {
        $promo = $this->repo->findOneBy(['code' => strtoupper(trim($code)), 'isActive' => true]);
        if (!$promo) return ['valid' => false, 'error' => 'Code invalide'];

        $now = new \DateTimeImmutable();
        if ($promo->getStartsAt() && $promo->getStartsAt() > $now) {
            return ['valid' => false, 'error' => 'Code pas encore actif'];
        }
        if ($promo->getExpiresAt() && $promo->getExpiresAt() < $now) {
            return ['valid' => false, 'error' => 'Code expire'];
        }
        if ($promo->getMinCartAmount() && $cartSubtotal < $promo->getMinCartAmount()) {
            return ['valid' => false, 'error' => sprintf('Panier minimum %s €', $promo->getMinCartAmount())];
        }
        if ($promo->getUsageLimit() && $promo->getUsageCount() >= $promo->getUsageLimit()) {
            return ['valid' => false, 'error' => 'Code epuise'];
        }
        if ($user && $promo->getPerUserLimit()) {
            $userUses = $this->usageRepo->countByUserAndCode($user, $promo);
            if ($userUses >= $promo->getPerUserLimit()) {
                return ['valid' => false, 'error' => 'Code deja utilise'];
            }
        }

        return [
            'valid' => true,
            'type' => $promo->getType(),
            'discount' => $this->computeDiscount($promo, $cartSubtotal),
            'freeGiftProductId' => $promo->getFreeGiftProductId(),
            'message' => $this->labelFor($promo),
        ];
    }

    public function recordUsage(PromoCode $promo, Order $order, ?User $user): void {
        $usage = new PromoCodeUsage();
        $usage->setPromoCode($promo);
        $usage->setUser($user);
        $usage->setOrder($order);
        $promo->incrementUsageCount();
        $this->em->persist($usage);
        // flush géré par le caller (transaction de la commande)
    }

    private function computeDiscount(PromoCode $promo, float $subtotal): float {
        return match ($promo->getType()) {
            'percentage' => round($subtotal * (float)$promo->getValue() / 100, 2),
            'fixed' => min((float)$promo->getValue(), $subtotal),
            'free_shipping', 'free_gift' => 0.0,
            default => 0.0,
        };
    }

    private function labelFor(PromoCode $promo): string {
        return match ($promo->getType()) {
            'percentage' => sprintf('-%s%%', $promo->getValue()),
            'fixed' => sprintf('-%s €', $promo->getValue()),
            'free_shipping' => 'Frais de port offerts',
            'free_gift' => 'Cadeau offert',
        };
    }
}
```

**Nouveau controller** : `backend/src/Controller/PromoCodeController.php`

```php
#[Route('/api/promo-codes')]
class PromoCodeController extends AbstractController {
    #[Route('/validate', methods: ['POST'])]
    public function validate(Request $request): JsonResponse {
        $data = JsonRequestParser::decode($request);
        $code = $data['code'] ?? '';
        $subtotal = (float)($data['cartSubtotal'] ?? 0);
        $result = $this->promoService->validate($code, $subtotal, $this->getUser());
        return new JsonResponse($result, $result['valid'] ? 200 : 400);
    }
}
```

**Hook OrderController::createOrder** :
- Avant `em->beginTransaction()` : si `$data['promoCode']` présent, appeler `validate()`. Si invalide, return 400.
- Après le check stock, avant `calculateTotals()` :
  - Si type `percentage` ou `fixed` → `$order->setDiscountAmount($discount)`
  - Si type `free_shipping` → `$order->setShippingCost('0.00')`
  - Si type `free_gift` → ajouter un `OrderItem` avec qty=1, price=0 pour le produit cadeau
  - Set `$order->setPromoCode($promo)` + `setAppliedPromoCode($promo->getCode())` + `setAppliedPromoLabel($label)`
- Après `flush()` : appeler `recordUsage()` + flush

**security.yaml** :
- `/api/promo-codes/validate` POST : PUBLIC_ACCESS
- `/api/promo_codes` (API Platform GET/POST/PATCH/DELETE) : ROLE_ADMIN sauf simulation

### Frontend

**Refactor** `frontend/components/cart/PromoCodeInput.tsx` :
- Remplacer la lecture depuis `useStoreSettings.promoCodes` par un `fetch` vers `/api/promo-codes/validate`
- Sur succès, `applyPromoCode(code, discount, type, label)` via `useCartStore`
- Affiche label retourné par l'API (`-10%`, `Frais de port offerts`, etc.)

**Refactor** `frontend/lib/cart-store.ts` :
- `applyPromoCode()` accepte maintenant le résultat backend (type, discount, label)
- Quand l'utilisateur change la composition du panier, refetch validate (sinon code peut devenir invalide si on passe sous le min_cart)

**Au checkout** : envoyer `promoCode: <string>` dans le body de `POST /api/orders` pour que le backend re-valide et applique.

**Admin** : nouvelle page `/admin/promo-codes` (CRUD basique via API Platform). Réutilise les patterns existants des autres pages admin.

### Tests d'acceptation

1. POST `/api/promo-codes/validate {code: "PROMO10", cartSubtotal: 50}` → `{valid: true, type: "percentage", discount: 5.00, message: "-10%"}`
2. PROMO10 avec `min_cart_amount=60` et subtotal=50 → 400 "Panier minimum 60 €"
3. Code expiré → 400 "Code expire"
4. `usage_limit=10`, déjà utilisé 10 fois → 400 "Code epuise"
5. `per_user_limit=1`, user a déjà commandé avec → 400 "Code deja utilise"
6. Commande avec FREESHIPPING : `shippingCost = 0.00` en DB, `applied_promo_code='FREESHIPPING'`
7. Commande avec OFFERT (free_gift) : 1 OrderItem supplémentaire avec price=0
8. Race condition : 2 commandes parallèles avec un code `usage_limit=1` → 1 réussit, 1 échoue (lock pessimiste sur la row promo_code à la validation finale dans la transaction)

---

## Vérification end-to-end M1

À exécuter après les 3 features livrées :

```
docker exec teabrew_php php bin/console doctrine:migrations:migrate -n
# → 3 migrations exécutées (Version20260508100000, 100100, 100200)

# B - Email verification
curl -X POST http://localhost:3112/api/register -d '{"email":"new@test.fr",...}'
# → mail dans Mailpit
# → cliquer le lien → /verify-email?token=X → POST validate → isVerified=true

# A - Wishlist
# Anonyme: ajouter 3 favoris
# Login: GET /api/favorites → 3 favoris persistés
# Logout, autre browser, login → toujours 3 favoris

# E - Promo codes
# Admin: créer PROMO10 (percentage, value=10, min_cart=30)
# Front: panier 50€ + code PROMO10 → -5€
# Front: panier 20€ + code PROMO10 → erreur "Panier minimum 30€"
# Checkout complet → DB: order.promo_code_id, order.discount_amount, promo_code_usage row
```

## Critères d'acceptation business

| Feature | Critère | Mesure |
|---|---|---|
| B | Email verif envoyé sous 30 s du register | Logs + Mailpit |
| B | Bandeau visible si !isVerified | DOM check |
| A | Favoris persistent cross-device | Test manuel |
| A | Pas de doublons en DB | UNIQUE constraint |
| E | Validation server-side bloque les codes inventés | Curl test direct |
| E | Race condition gérée sur usage_limit | Test parallèle |

## Critères de qualité technique

- [ ] Tests PHPUnit pour `EmailVerificationService`, `PromoCodeService` (au moins happy + 3 edge cases chacun)
- [ ] Tests fonctionnels pour les 3 nouveaux controllers (smoke endpoints + auth)
- [ ] `npx tsc --noEmit` : 0 erreur après les changements front
- [ ] Migrations rejouables (down/up) testées en local
- [ ] Pas de hardcoded URL — tous les fetch utilisent `lib/config.ts::API_URL`

## Hors scope du M1

- Notifications push pour la vérification (utilise email seulement)
- Gestion des rappels de vérif (relance auto à J+3 si pas cliqué) — peut être ajouté en M2
- UI premium pour la modération admin des codes (CRUD basique suffit)
- Codes promo générés automatiquement (single-use, par utilisateur) — utile en M2 (G — abandoned cart) qui en aura besoin

## Fichiers critiques (récapitulatif)

**Backend (à créer)**
- `migrations/Version20260508100000.php` (email verif fields)
- `migrations/Version20260508100100.php` (favorite table)
- `migrations/Version20260508100200.php` (promo_code + promo_code_usage tables + order columns)
- `src/Entity/Favorite.php`, `src/Repository/FavoriteRepository.php`
- `src/Entity/PromoCode.php`, `src/Repository/PromoCodeRepository.php`
- `src/Entity/PromoCodeUsage.php`, `src/Repository/PromoCodeUsageRepository.php`
- `src/Service/EmailVerificationService.php`
- `src/Service/PromoCodeService.php`
- `src/Controller/FavoriteController.php`
- `src/Controller/PromoCodeController.php`
- `templates/emails/email_verification.html.twig`

**Backend (à modifier)**
- `src/Entity/User.php` (3 champs email_verify_*)
- `src/Entity/Order.php` (3 champs promo_code_*)
- `src/Service/EmailService.php` (méthode sendEmailVerification)
- `src/Controller/AuthenticationController.php` (register hook + 2 routes verify-email)
- `src/Controller/OrderController.php` (hook promo code dans createOrder)
- `config/packages/security.yaml` (3 nouvelles routes)

**Frontend (à créer)**
- `app/verify-email/page.tsx`
- `components/UnverifiedEmailBanner.tsx`
- `app/admin/promo-codes/page.tsx` + `[id]/page.tsx`

**Frontend (à modifier)**
- `lib/auth-store.ts` (refreshUser + merge favorites au login)
- `lib/favorites-store.ts` (API-aware quand authentifié)
- `lib/cart-store.ts` (applyPromoCode reçoit type + label)
- `components/cart/PromoCodeInput.tsx` (fetch backend au lieu de localStorage)
- `app/layout.tsx` (insertion UnverifiedEmailBanner)
- `app/checkout/payment/page.tsx` (envoi promoCode dans le body de POST /api/orders)
