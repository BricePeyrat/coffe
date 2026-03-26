# Migration Symfony/Twig → Next.js 14 - CaféNoël

## 📋 Vue d'ensemble

Migration complète du frontend e-commerce CaféNoël depuis Symfony/Twig vers Next.js 14 avec TypeScript et Tailwind CSS.

**Source:** `/Users/bricepeyrat/Project/coffee`
**Destination:** `/Users/bricepeyrat/Project/claude-coffee/frontend`

---

## 📊 Inventaire du projet existant

### Pages principales (10 pages)

| Page | Fichier Twig | Route | Complexité |
|------|-------------|-------|------------|
| **Home** | `templates/home/index.html.twig` | `/` | Medium |
| **Product List** | `templates/product/list.html.twig` | `/produits` | Medium |
| **Product Detail** | `templates/product/show.html.twig` | `/produits/{slug}` | High |
| **Cart** | `templates/cart/show.html.twig` | `/panier` | High |
| **Login** | `templates/security/login.html.twig` | `/connexion` | Low |
| **Register** | `templates/security/register.html.twig` | `/inscription` | High |
| **Profile** | `templates/profile/index.html.twig` | `/compte` | Medium |
| **Orders** | `templates/order/list.html.twig` | `/commandes` | Low |
| **Wishlist** | `templates/wishlist/index.html.twig` | `/wishlist` | Low |
| **Promotions** | `templates/promotions/index.html.twig` | `/promotions` | Low |

### Composants réutilisables (20+ composants)

#### Layout Components
- **Header** - Navigation sticky avec logo, menu, recherche, dropdown user, badge panier
- **Footer** - 3 colonnes (branding, liens, newsletter)
- **UserDropdown** - Menu utilisateur conditionnel (logged in/out)
- **Breadcrumb** - Fil d'ariane

#### Home Components
- **Hero** - Section hero avec image, titre, CTA, animation flocons de neige
- **PromoBanner** - Bannière promotionnelle (livraison/emballage cadeau)

#### Product Components
- **ProductCardLarge** - Grande carte pour collections featured (4 colonnes)
- **ProductCardCompact** - Carte compacte pour carousel bestsellers
- **ProductGallery** - Galerie d'images avec thumbnails (3 colonnes sur détail)
- **ProductPricing** - Affichage prix avec réduction
- **ProductOptions** - Sélection couleur/café/quantité
- **ProductCTAButtons** - Boutons ajout panier/wishlist
- **ProductHeader** - Nom, SKU, rating
- **DeliveryInfo** - Infos livraison/retour
- **PackIncludes** - Liste inclusions pack

#### Product Tabs (Detail Page)
- **Tabs** - Système d'onglets générique (Stimulus → React state)
- **DescriptionTab** - Contenu description
- **SpecificationsTab** - Caractéristiques techniques
- **ReviewsTab** - Avis clients
- **ShippingTab** - Livraison & retours

#### Cart Components
- **CartItem** - Ligne article panier
- **CartSummary** - Récapitulatif prix
- **QuantitySelector** - Sélecteur quantité +/-

#### Shared Components
- **RatingStars** - Affichage étoiles notation
- **TrustBadges** - Badges confiance (paiement/livraison)
- **ReviewCard** - Carte avis client
- **FlashMessage** - Messages flash (à convertir en toast)

---

## 🎨 Design System

### Palette de couleurs (Tailwind custom)

```javascript
colors: {
  // Thème Noël
  'noel-red': '#8B0000',
  'noel-brown': '#6B4423',
  'noel-gold': '#D4AF37',
  'noel-cream': '#FFF8DC',

  // Aliases
  'warm-brown': '#6B4423',
  'gold': '#D4AF37',
  'cream': '#FFF8DC',
  'charcoal': '#2C2C2C',
  'deep-red': '#8B0000'
}
```

### Typographie

- **Serif:** Playfair Display (titres, headings)
- **Sans:** Inter (texte, UI)

### Formes organiques (caractéristique du design)

```css
.organic-shape { border-radius: 60% 40% 40% 20%; }
.organic-card { border-radius: 20px 40px 20px 40px; }
```

### Animations personnalisées

- **Snowflake** - Flocons de neige tombants (8s linear infinite)
- **Shimmer** - Effet brillant sur boutons CTA
- **Slide-in-right** - Flash messages
- **Hover effects** - Zoom images, border glow, scale transforms

---

## 🔄 Conversions Alpine.js → React

| Feature | Alpine.js | React Equivalent |
|---------|-----------|------------------|
| **User Dropdown** | `x-data="{ open: false }" @click.away` | `useState` + `useClickOutside` hook |
| **Flash Messages** | `x-show x-init setTimeout` | `useState` + `useEffect` + `setTimeout` |
| **Tabs System** | Stimulus controller | `useState` pour `activeTab` |
| **Password Toggle** | Toggle `type="password/text"` | `useState` pour `showPassword` |
| **Collapse Sections** | Toggle class `hidden` | `useState` pour `expanded` |
| **Snowflakes** | Vanilla JS DOM manipulation | `useEffect` ou CSS-only |

---

## 🏗️ Structure Next.js proposée

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout (Header + Footer)
│   ├── page.tsx                # Homepage
│   ├── globals.css             # Tailwind + animations
│   ├── produits/
│   │   ├── page.tsx            # Liste produits
│   │   └── [slug]/
│   │       └── page.tsx        # Détail produit
│   ├── panier/
│   │   └── page.tsx            # Panier
│   ├── connexion/
│   │   └── page.tsx            # Login
│   ├── inscription/
│   │   └── page.tsx            # Register
│   ├── compte/
│   │   └── page.tsx            # Profile
│   ├── commandes/
│   │   └── page.tsx            # Orders
│   ├── wishlist/
│   │   └── page.tsx            # Wishlist
│   └── promotions/
│       └── page.tsx            # Promotions
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── UserDropdown.tsx
│   │   └── Breadcrumb.tsx
│   ├── home/
│   │   ├── Hero.tsx
│   │   └── PromoBanner.tsx
│   ├── product/
│   │   ├── ProductCardLarge.tsx
│   │   ├── ProductCardCompact.tsx
│   │   ├── ProductGallery.tsx
│   │   ├── ProductPricing.tsx
│   │   ├── ProductOptions.tsx
│   │   ├── ProductCTAButtons.tsx
│   │   └── tabs/
│   │       ├── Tabs.tsx
│   │       ├── DescriptionTab.tsx
│   │       ├── SpecificationsTab.tsx
│   │       ├── ReviewsTab.tsx
│   │       └── ShippingTab.tsx
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   ├── CartSummary.tsx
│   │   └── QuantitySelector.tsx
│   └── shared/
│       ├── RatingStars.tsx
│       ├── TrustBadges.tsx
│       ├── ReviewCard.tsx
│       └── FlashMessage.tsx
│
├── context/
│   ├── AuthContext.tsx         # État authentification
│   ├── CartContext.tsx         # État panier
│   └── WishlistContext.tsx     # État wishlist
│
├── lib/
│   ├── api.ts                  # Client API Platform
│   ├── types.ts                # Interfaces TypeScript
│   ├── constants.ts            # Routes, configs
│   ├── hooks/
│   │   ├── useCart.ts
│   │   ├── useWishlist.ts
│   │   ├── useAuth.ts
│   │   ├── useClickOutside.ts
│   │   ├── useDebounce.ts
│   │   └── useLocalStorage.ts
│   └── utils/
│       ├── formatters.ts
│       └── validators.ts
│
├── public/
│   ├── images/                 # Images produits
│   └── fonts/                  # Fonts locales (optionnel)
│
├── tailwind.config.ts          # Config custom colors + fonts
├── next.config.mjs
├── tsconfig.json
└── package.json
```

---

## 📦 Dépendances NPM à ajouter

### Core Dependencies

```json
{
  "@tanstack/react-query": "^5.0.0",     // Data fetching & caching
  "axios": "^1.6.0",                      // API client
  "react-hook-form": "^7.49.0",           // Form validation
  "zod": "^3.22.0",                       // Schema validation
  "@hookform/resolvers": "^3.3.0",        // Zod + RHF integration
  "react-hot-toast": "^2.4.0",            // Toast notifications
  "swiper": "^11.0.0",                    // Carousel bestsellers
  "framer-motion": "^11.0.0",             // Animations
  "clsx": "^2.1.0",                       // Conditional classes
  "tailwind-merge": "^2.2.0"              // Merge Tailwind classes
}
```

### Font Awesome (optionnel - migration depuis CDN)

```json
{
  "@fortawesome/fontawesome-svg-core": "^6.5.0",
  "@fortawesome/free-solid-svg-icons": "^6.5.0",
  "@fortawesome/free-brands-svg-icons": "^6.5.0",
  "@fortawesome/react-fontawesome": "^0.2.0"
}
```

### Authentication (optionnel)

```json
{
  "next-auth": "^4.24.0"  // Si pas géré par API Platform
}
```

---

## 🔌 API Platform - Endpoints requis

| Endpoint | Méthodes | Description | Utilisé dans |
|----------|----------|-------------|--------------|
| `/api/products` | GET | Liste produits avec filtres | Homepage, Product List |
| `/api/products/{id}` | GET | Détail produit | Product Detail |
| `/api/categories` | GET | Liste catégories | Product List, Header |
| `/api/cart` | GET, POST, PUT, DELETE | Gestion panier | Cart, Header badge |
| `/api/reviews` | GET, POST | Avis produits | Product Reviews Tab |
| `/api/wishlist` | GET, POST, DELETE | Gestion wishlist | Wishlist, Product Detail |
| `/api/users/me` | GET, PUT | Profil utilisateur | Profile, Header |
| `/api/orders` | GET, POST | Commandes | Orders, Checkout |
| `/api/auth/login` | POST | Connexion | Login |
| `/api/auth/register` | POST | Inscription | Register |

---

## 📐 Interfaces TypeScript principales

### Product

```typescript
interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  image: string;
  images: ProductImage[];
  rating: number;
  reviewCount: number;
  stock: number;
  sku: string;
  category: Category;
  colors?: Color[];
  coffeeOptions?: CoffeeOption[];
  packIncludes?: string[];
  badge?: string;
  has360View?: boolean;
  freeShipping: boolean;
  isInWishlist?: boolean;
}
```

### Cart

```typescript
interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedCoffee?: string;
  subtotal: number;
}

interface Cart {
  items: CartItem[];
  total: number;
  itemsCount: number;
  isEmpty: boolean;
}
```

### User

```typescript
interface User {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  phone?: string;
  birthDate?: string;
  newsletterSubscription: boolean;
  createdAt: string;
}
```

---

## 🪝 Custom Hooks à créer

| Hook | Description | Return |
|------|-------------|--------|
| `useCart()` | Gestion état panier | `{ items, total, addItem, removeItem, updateQuantity, clearCart }` |
| `useWishlist()` | Gestion wishlist | `{ items, addToWishlist, removeFromWishlist, isInWishlist }` |
| `useAuth()` | État authentification | `{ user, isLoggedIn, login, logout, register }` |
| `useClickOutside()` | Détection clic extérieur | `ref` |
| `useDebounce()` | Debounce valeur | `debouncedValue` |
| `useLocalStorage()` | Persistence localStorage | `[value, setValue]` |

---

## 🗓️ Plan de migration par phases

### Phase 1: Foundation & Layout (2-3 jours) ⚡ HIGH PRIORITY

- [ ] Setup Tailwind config avec couleurs/fonts custom
- [ ] Créer root layout (app/layout.tsx)
- [ ] Créer globals.css avec animations
- [ ] Implémenter Header component
- [ ] Implémenter Footer component
- [ ] Implémenter UserDropdown component
- [ ] Setup TypeScript interfaces
- [ ] Configurer API client
- [ ] Setup React Query

### Phase 2: Homepage (2-3 jours) ⚡ HIGH PRIORITY

- [ ] Créer Hero component (avec snowflakes)
- [ ] Créer ProductCardLarge component
- [ ] Créer ProductCardCompact component
- [ ] Créer PromoBanner component
- [ ] Implémenter homepage (app/page.tsx)
- [ ] Setup data fetching produits
- [ ] Implémenter carousel bestsellers (Swiper)

### Phase 3: Product Pages (3-4 jours) ⚡ HIGH PRIORITY

- [ ] Créer Product List page avec filtres
- [ ] Créer ProductGallery component
- [ ] Créer ProductPricing component
- [ ] Créer ProductOptions component
- [ ] Créer ProductCTAButtons component
- [ ] Créer Tabs component
- [ ] Créer tous les Tab content components
- [ ] Implémenter Product Detail page
- [ ] Intégration API produits

### Phase 4: Cart & Wishlist (2-3 jours) ⚡ HIGH PRIORITY

- [ ] Créer CartContext
- [ ] Créer WishlistContext
- [ ] Créer CartItem component
- [ ] Créer CartSummary component
- [ ] Créer QuantitySelector component
- [ ] Implémenter Cart page
- [ ] Implémenter Wishlist page
- [ ] Setup cart badge header
- [ ] Implémenter logique add to cart/wishlist

### Phase 5: Authentication (2-3 jours) 🟡 MEDIUM PRIORITY

- [ ] Créer AuthContext
- [ ] Implémenter Login page
- [ ] Implémenter Register page (avec password strength)
- [ ] Implémenter Profile page
- [ ] Setup auth flow avec API Platform
- [ ] Implémenter routes protégées
- [ ] Gestion JWT tokens

### Phase 6: User Pages (1-2 jours) 🟡 MEDIUM PRIORITY

- [ ] Implémenter Orders List page
- [ ] Implémenter order detail (si besoin)
- [ ] Implémenter Promotions page
- [ ] Gestion préférences utilisateur

### Phase 7: Shared Components (1-2 jours) 🟢 LOW PRIORITY

- [ ] Créer RatingStars component
- [ ] Créer TrustBadges component
- [ ] Créer ReviewCard component
- [ ] Créer Breadcrumb component
- [ ] Créer FlashMessage/Toast system
- [ ] Créer Loading states
- [ ] Créer Error boundaries

### Phase 8: Optimization & Polish (2-3 jours) 🟢 LOW PRIORITY

- [ ] Optimiser images (Next.js Image)
- [ ] Ajouter meta tags et SEO
- [ ] Error handling
- [ ] Loading skeletons
- [ ] Tests responsive design
- [ ] Performance optimization
- [ ] Audit accessibilité
- [ ] Cross-browser testing

**Durée totale estimée:** 15-20 jours (3-4 semaines)

---

## ⚠️ Challenges & Solutions

### 1. Alpine.js → React State
**Challenge:** Interactions Alpine.js (`x-data`, `@click.away`)
**Solution:** `useState`, `useRef`, `useEffect` + custom hooks (ex: `useClickOutside`)

### 2. Twig Logic → JSX
**Challenge:** `{% if %}`, `{% for %}`, filters
**Solution:** Ternaires JS, `.map()`, fonctions helpers

### 3. Flash Messages
**Challenge:** Symfony Flash Messages
**Solution:** `react-hot-toast` ou système custom avec Context API

### 4. CSRF Tokens
**Challenge:** Protection CSRF Symfony
**Solution:** Géré par API Platform (JWT-based auth)

### 5. Server-side Validation
**Challenge:** Validation formulaires Symfony
**Solution:** `react-hook-form` + `Zod` client-side + feedback API

### 6. Stimulus Controllers
**Challenge:** Contrôleurs Stimulus (tabs, gallery)
**Solution:** Components React avec `useState`

### 7. Asset Paths
**Challenge:** `{{ asset('images/...') }}`
**Solution:** Next.js `Image` component + `/public` directory

### 8. Routing
**Challenge:** `{{ path('app_home') }}`
**Solution:** Next.js `Link` component + route constants

### 9. Animations Custom
**Challenge:** Animations CSS Tailwind custom
**Solution:** Ajouter à `tailwind.config.ts` ou Framer Motion

### 10. Font Awesome CDN
**Challenge:** Chargement FA via CDN
**Solution:** Migrer vers `@fortawesome/react-fontawesome` (tree-shaking)

---

## 📝 Notes importantes

✅ **Design System cohérent**
- Thème Noël avec couleurs chaleureuses (brun, or, crème, rouge)
- Formes organiques/arrondies pour cartes et boutons
- Animations (flocons neige, shimmer, hovers)

✅ **Interactivité limitée**
- Alpine.js utilisé minimalement (dropdowns)
- Stimulus pour tabs et quelques interactions produits
- Conversion React relativement simple

✅ **Responsive déjà implémenté**
- Breakpoints Tailwind (md, lg, xl) déjà en place
- Grid layouts adaptatifs

⚠️ **Points d'attention**
- Font Awesome chargé via CDN → considérer migration locale
- Google Fonts → optimiser avec `next/font`
- Images produits → utiliser `next/image` avec optimisation
- Cart session-based → nécessite endpoints API
- Auth flow à clarifier avec API Platform

🔄 **Optimisations possibles**
- Infinite scroll ou pagination pour listes produits
- Lazy loading images et composants
- Service Worker pour PWA
- Image optimization avec CDN

---

## ✅ Checklist d'exécution

- [x] Analyser projet Symfony/Twig source
- [x] Créer plan de migration détaillé
- [ ] Setup projet Next.js
- [ ] Configurer Tailwind avec thème custom
- [ ] Setup interfaces TypeScript
- [ ] Créer root layout avec Header/Footer
- [ ] Implémenter homepage
- [ ] Implémenter pages produits
- [ ] Implémenter système panier
- [ ] Implémenter authentification
- [ ] Implémenter pages utilisateur
- [ ] Ajouter composants partagés
- [ ] Intégrer avec API Platform
- [ ] Tester toutes les features
- [ ] Optimiser performances
- [ ] Déployer en production

---

## 🎯 Prochaines étapes

1. **Valider le plan** avec l'équipe/client
2. **Confirmer l'architecture API Platform** (endpoints, auth)
3. **Commencer Phase 1** (Foundation & Layout)
4. **Itérer par phase** en testant au fur et à mesure
5. **Review régulières** pour ajuster si nécessaire

---

**Document créé le:** 24 novembre 2025
**Projet:** CaféNoël E-commerce Migration
**Version:** 1.0
