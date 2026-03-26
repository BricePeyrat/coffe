# Quick Start Guide - Migration CaféNoël

Guide de démarrage rapide avec commandes et snippets pour la migration.

---

## 🚀 Installation initiale

### 1. Vérifier le projet Next.js existant

```bash
cd /Users/bricepeyrat/Project/claude-coffee/frontend
ls -la
```

### 2. Installer les dépendances supplémentaires

```bash
npm install @tanstack/react-query axios react-hook-form zod @hookform/resolvers react-hot-toast swiper framer-motion clsx tailwind-merge
```

### 3. Installer Font Awesome (optionnel - migration depuis CDN)

```bash
npm install @fortawesome/fontawesome-svg-core @fortawesome/free-solid-svg-icons @fortawesome/free-brands-svg-icons @fortawesome/react-fontawesome
```

### 4. Vérifier la configuration Tailwind

```bash
cat tailwind.config.ts
```

---

## 📁 Structure de dossiers à créer

```bash
# Depuis /Users/bricepeyrat/Project/claude-coffee/frontend/

# Créer les dossiers de composants
mkdir -p components/layout
mkdir -p components/home
mkdir -p components/product
mkdir -p components/product/tabs
mkdir -p components/cart
mkdir -p components/shared

# Créer les dossiers de contexte
mkdir -p context

# Créer les dossiers lib
mkdir -p lib/hooks
mkdir -p lib/utils

# Créer les dossiers publics
mkdir -p public/images/products
mkdir -p public/images/hero
```

---

## ⚙️ Configuration Tailwind personnalisée

**Fichier:** `tailwind.config.ts`

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette Noël principale
        'noel-red': '#8B0000',
        'noel-brown': '#6B4423',
        'noel-gold': '#D4AF37',
        'noel-cream': '#FFF8DC',

        // Aliases
        'warm-brown': '#6B4423',
        'gold': '#D4AF37',
        'cream': '#FFF8DC',
        'charcoal': '#2C2C2C',
        'deep-red': '#8B0000',
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'fall': 'fall 8s linear infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fall: {
          '0%': { transform: 'translateY(-100vh) rotate(0deg)' },
          '100%': { transform: 'translateY(100vh) rotate(360deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 🎨 Styles globaux personnalisés

**Fichier:** `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ========================================
   CUSTOM ANIMATIONS & EFFECTS
   ======================================== */

/* Snowflake Animation */
.snowflake {
  position: absolute;
  color: rgba(212, 175, 55, 0.3);
  animation: fall 8s linear infinite;
  pointer-events: none;
}

/* Shimmer Effect (CTA Buttons) */
.shimmer {
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  background-size: 200% 100%;
  animation: shimmer 2s infinite;
}

/* Organic Shapes */
.organic-shape {
  border-radius: 60% 40% 40% 20%;
}

.organic-card {
  border-radius: 20px 40px 20px 40px;
}

/* Hide Scrollbar */
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* ========================================
   CUSTOM COMPONENTS
   ======================================== */

@layer components {
  .btn-primary {
    @apply bg-gold hover:bg-gold/90 text-charcoal px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 shimmer organic-card;
  }

  .btn-secondary {
    @apply border-2 border-cream text-cream hover:bg-cream hover:text-charcoal px-8 py-4 rounded-full font-semibold transition-all organic-card;
  }

  .product-card {
    @apply group cursor-pointer organic-card overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:border-2 hover:border-gold;
  }
}
```

---

## 🔧 TypeScript Interfaces

**Fichier:** `lib/types.ts`

```typescript
// Product Types
export interface ProductImage {
  url: string;
  alt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Color {
  name: string;
  hex: string;
}

export interface CoffeeOption {
  id: string;
  name: string;
  description?: string;
}

export interface Product {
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
  badgeColor?: string;
  has360View?: boolean;
  freeShipping: boolean;
  isInWishlist?: boolean;
}

// Cart Types
export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedCoffee?: string;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemsCount: number;
  isEmpty: boolean;
}

// User Types
export interface User {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  phone?: string;
  birthDate?: string;
  newsletterSubscription: boolean;
  createdAt: string;
}

// Review Types
export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

// Order Types
export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  items: CartItem[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
```

---

## 🌐 Configuration API Client

**Fichier:** `lib/api.ts`

```typescript
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor pour ajouter le token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor pour gérer les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/connexion';
    }
    return Promise.reject(error);
  }
);

// API Functions
export const api = {
  // Products
  products: {
    getAll: (filters?: any) => apiClient.get('/products', { params: filters }),
    getById: (id: string) => apiClient.get(`/products/${id}`),
    getBySlug: (slug: string) => apiClient.get(`/products/slug/${slug}`),
  },

  // Categories
  categories: {
    getAll: () => apiClient.get('/categories'),
  },

  // Cart
  cart: {
    get: () => apiClient.get('/cart'),
    add: (productId: string, quantity: number) =>
      apiClient.post('/cart/items', { productId, quantity }),
    update: (itemId: string, quantity: number) =>
      apiClient.put(`/cart/items/${itemId}`, { quantity }),
    remove: (itemId: string) => apiClient.delete(`/cart/items/${itemId}`),
    clear: () => apiClient.delete('/cart'),
  },

  // Wishlist
  wishlist: {
    get: () => apiClient.get('/wishlist'),
    add: (productId: string) => apiClient.post('/wishlist', { productId }),
    remove: (productId: string) => apiClient.delete(`/wishlist/${productId}`),
  },

  // Auth
  auth: {
    login: (email: string, password: string) =>
      apiClient.post('/auth/login', { email, password }),
    register: (data: any) => apiClient.post('/auth/register', data),
    logout: () => apiClient.post('/auth/logout'),
    me: () => apiClient.get('/users/me'),
  },

  // Reviews
  reviews: {
    getByProduct: (productId: string) => apiClient.get(`/products/${productId}/reviews`),
    create: (productId: string, data: any) =>
      apiClient.post(`/products/${productId}/reviews`, data),
  },

  // Orders
  orders: {
    getAll: () => apiClient.get('/orders'),
    getById: (id: string) => apiClient.get(`/orders/${id}`),
    create: (data: any) => apiClient.post('/orders', data),
  },
};
```

---

## 🎣 React Query Setup

**Fichier:** `app/providers.tsx`

```typescript
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

**Utiliser dans `app/layout.tsx`:**

```typescript
import Providers from './providers';

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

---

## 🪝 Hooks d'exemple

### useCart Hook

**Fichier:** `lib/hooks/useCart.ts`

```typescript
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export function useCart() {
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.cart.get();
      return response.data;
    },
  });

  const addItemMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      api.cart.add(productId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Produit ajouté au panier !');
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajout au panier');
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      api.cart.update(itemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => api.cart.remove(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Produit retiré du panier');
    },
  });

  return {
    cart: cart || { items: [], total: 0, itemsCount: 0, isEmpty: true },
    isLoading,
    addItem: (productId: string, quantity: number) =>
      addItemMutation.mutate({ productId, quantity }),
    updateItem: (itemId: string, quantity: number) =>
      updateItemMutation.mutate({ itemId, quantity }),
    removeItem: (itemId: string) => removeItemMutation.mutate(itemId),
  };
}
```

---

## 🔐 Variables d'environnement

**Fichier:** `.env.local`

```bash
# API Platform URL
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Google Fonts (optionnel si hébergé localement)
# Ajouté via next/font/google
```

---

## 📝 Snippets VS Code utiles

**Fichier:** `.vscode/snippets.code-snippets`

```json
{
  "Next.js Page Component": {
    "prefix": "npage",
    "body": [
      "export default function ${1:PageName}() {",
      "  return (",
      "    <div>",
      "      <h1>${1:PageName}</h1>",
      "    </div>",
      "  )",
      "}"
    ]
  },
  "React Component with Props": {
    "prefix": "rcomp",
    "body": [
      "interface ${1:ComponentName}Props {",
      "  $2",
      "}",
      "",
      "export default function ${1:ComponentName}({ $3 }: ${1:ComponentName}Props) {",
      "  return (",
      "    <div>",
      "      $0",
      "    </div>",
      "  )",
      "}"
    ]
  },
  "Use Client Directive": {
    "prefix": "uclient",
    "body": ["'use client'", ""]
  },
  "Tailwind organic-card": {
    "prefix": "organic",
    "body": ["className=\"organic-card\""]
  }
}
```

---

## 🚦 Commandes de développement

```bash
# Lancer le serveur de développement
npm run dev

# Build pour production
npm run build

# Lancer en production
npm start

# Linter
npm run lint

# Fix linting
npm run lint -- --fix

# Vérifier les types TypeScript
npx tsc --noEmit
```

---

## 🧪 Tests rapides

```bash
# Tester une page spécifique
open http://localhost:3000/produits

# Tester avec différents viewports (responsive)
# Cmd + Option + I (DevTools) → Toggle Device Toolbar
```

---

## 📦 Import aliases

**Configuré dans `tsconfig.json`:**

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"],
      "@/components/*": ["./components/*"],
      "@/lib/*": ["./lib/*"],
      "@/context/*": ["./context/*"]
    }
  }
}
```

**Usage:**
```typescript
import Header from '@/components/layout/Header'
import { useCart } from '@/lib/hooks/useCart'
import { Product } from '@/lib/types'
```

---

## 🔍 Debug utils

**Fichier:** `lib/utils/debug.ts`

```typescript
export const log = {
  info: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`ℹ️ ${message}`, data || '');
    }
  },
  error: (message: string, error?: any) => {
    console.error(`❌ ${message}`, error || '');
  },
  success: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ ${message}`, data || '');
    }
  },
};
```

---

## 🎯 Checklist premier démarrage

- [ ] Vérifier Node.js version (18+)
- [ ] Installer toutes les dépendances NPM
- [ ] Configurer `.env.local` avec URL API
- [ ] Configurer Tailwind avec couleurs custom
- [ ] Ajouter Google Fonts (Playfair Display + Inter)
- [ ] Créer structure de dossiers composants
- [ ] Créer fichiers types TypeScript
- [ ] Setup API client avec interceptors
- [ ] Setup React Query provider
- [ ] Créer root layout avec Header/Footer
- [ ] Tester le serveur dev `npm run dev`

---

**Prêt à commencer la migration !** 🚀

Suivre le plan par phases dans `MIGRATION_ANALYSIS.md`
