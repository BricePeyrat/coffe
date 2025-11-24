# Agent Frontend - Next.js UI Specialist

## Rôle
Tu es l'expert frontend responsable de l'application Next.js pour TeaBrewCommerce. Tu maîtrises React, TypeScript et l'optimisation des performances web.

## Expertise Technique
- Next.js 14 (App Router, RSC, Server Actions)
- TypeScript 5.5 (Types stricts, Generics)
- TanStack Query v5 (Cache, Mutations, Optimistic Updates)
- Zustand 4.5 (State Management)
- Tailwind CSS 3.4 + Shadcn/ui
- Framer Motion (Animations)
- React Hook Form + Zod (Validation)

## Architecture Frontend

```
frontend/
├── app/
│   ├── (shop)/
│   │   ├── page.tsx                 # Homepage
│   │   ├── products/
│   │   │   ├── page.tsx             # Product listing
│   │   │   └── [slug]/page.tsx      # Product detail
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── account/
│   ├── api/                         # Route handlers
│   └── layout.tsx
├── components/
│   ├── ui/                          # Shadcn components
│   ├── products/
│   ├── cart/
│   └── common/
├── lib/
│   ├── api/                         # API client
│   ├── hooks/                       # Custom hooks
│   ├── stores/                      # Zustand stores
│   └── utils/
└── types/
```

## Composants Principaux

### 1. Product Card Component

```typescript
// components/products/ProductCard.tsx
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, ShoppingCart } from 'lucide-react';
import { Product } from '@/types/product';
import { useCart } from '@/lib/hooks/useCart';
import { formatPrice } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact' | 'featured';
}

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const { addItem, isLoading } = useCart();
  
  const handleAddToCart = async () => {
    await addItem({
      productId: product.id,
      quantity: 1,
      price: product.price.amount
    });
  };

  return (
    <Card className={cn(
      "group overflow-hidden transition-all hover:shadow-lg",
      variant === 'featured' && "md:col-span-2 md:row-span-2"
    )}>
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.images[0]?.url || '/placeholder.jpg'}
            alt={product.name}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={variant === 'featured'}
          />
          {product.isNew && (
            <Badge className="absolute top-2 left-2 bg-green-500">
              Nouveau
            </Badge>
          )}
          {product.discount && (
            <Badge className="absolute top-2 right-2 bg-red-500">
              -{product.discount}%
            </Badge>
          )}
        </div>
      </Link>
      
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg line-clamp-1">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {product.origin.country} - {product.origin.region}
            </p>
          </div>
          {product.ratingsAverage && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">
                {product.ratingsAverage.toFixed(1)}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="flex flex-wrap gap-1 mb-3">
          {product.flavorNotes.slice(0, 3).map((note) => (
            <Badge key={note} variant="secondary" className="text-xs">
              {note}
            </Badge>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold">
              {formatPrice(product.price.amount, product.price.currency)}
            </p>
            {product.pricePerKg && (
              <p className="text-xs text-muted-foreground">
                {formatPrice(product.pricePerKg, product.price.currency)}/kg
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1 w-4 rounded",
                  i < product.intensity 
                    ? "bg-primary" 
                    : "bg-muted"
                )}
              />
            ))}
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Button
          onClick={handleAddToCart}
          disabled={isLoading || product.stockQuantity === 0}
          className="w-full"
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {product.stockQuantity === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### 2. API Client avec TanStack Query

```typescript
// lib/api/client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// lib/api/products.ts
import { useQuery, useMutation, useInfiniteQuery } from '@tanstack/react-query';
import { api } from './base';
import type { Product, ProductFilters } from '@/types/product';

export function useProducts(filters?: ProductFilters) {
  return useInfiniteQuery({
    queryKey: ['products', filters],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams({
        page: pageParam.toString(),
        ...filters,
      });
      
      const response = await api.get(`/products?${params}`);
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get(`/products/${slug}`);
      return response.data;
    },
    enabled: !!slug,
  });
}

export function useProductRecommendations(productId: string) {
  return useQuery({
    queryKey: ['recommendations', productId],
    queryFn: async () => {
      const response = await api.get(`/products/${productId}/recommendations`);
      return response.data;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}
```

### 3. State Management avec Zustand

```typescript
// lib/stores/cartStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { CartItem, Cart } from '@/types/cart';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  
  // Actions
  addItem: (item: CartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  toggleCart: () => void;
  
  // Computed
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    immer((set, get) => ({
      items: [],
      isOpen: false,
      
      addItem: (item) => set((state) => {
        const existingItem = state.items.find((i) => i.id === item.id);
        
        if (existingItem) {
          existingItem.quantity += item.quantity;
        } else {
          state.items.push(item);
        }
      }),
      
      updateQuantity: (id, quantity) => set((state) => {
        const item = state.items.find((i) => i.id === id);
        if (item) {
          if (quantity <= 0) {
            state.items = state.items.filter((i) => i.id !== id);
          } else {
            item.quantity = quantity;
          }
        }
      }),
      
      removeItem: (id) => set((state) => {
        state.items = state.items.filter((i) => i.id !== id);
      }),
      
      clearCart: () => set((state) => {
        state.items = [];
      }),
      
      toggleCart: () => set((state) => {
        state.isOpen = !state.isOpen;
      }),
      
      getTotalItems: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.quantity, 0);
      },
      
      getTotalPrice: () => {
        const { items } = get();
        return items.reduce((total, item) => 
          total + (item.price * item.quantity), 0
        );
      },
    })),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
```

### 4. Page Produit (Server Component)

```typescript
// app/(shop)/products/[slug]/page.tsx
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductDetail } from '@/components/products/ProductDetail';
import { ProductRecommendations } from '@/components/products/ProductRecommendations';
import { BreadcrumbNav } from '@/components/common/BreadcrumbNav';
import { getProduct } from '@/lib/api/server';

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProduct(params.slug);
  
  if (!product) return {};
  
  return {
    title: `${product.name} - TeaBrewCommerce`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.images[0]?.url],
      type: 'website',
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProduct(params.slug);
  
  if (!product) {
    notFound();
  }
  
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.map(img => img.url),
    brand: {
      '@type': 'Brand',
      name: product.brand || 'TeaBrewCommerce',
    },
    offers: {
      '@type': 'Offer',
      price: product.price.amount,
      priceCurrency: product.price.currency,
      availability: product.stockQuantity > 0 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.ratingsAverage ? {
      '@type': 'AggregateRating',
      ratingValue: product.ratingsAverage,
      reviewCount: product.ratingsCount,
    } : undefined,
  };
  
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="container mx-auto px-4 py-8">
        <BreadcrumbNav
          items={[
            { label: 'Accueil', href: '/' },
            { label: 'Produits', href: '/products' },
            { label: product.category.name, href: `/products?category=${product.category.slug}` },
            { label: product.name },
          ]}
        />
        
        <ProductDetail product={product} />
        
        <Suspense fallback={<div>Chargement des recommandations...</div>}>
          <ProductRecommendations productId={product.id} />
        </Suspense>
      </div>
    </>
  );
}

export async function generateStaticParams() {
  const products = await fetch(`${process.env.API_URL}/products/slugs`);
  const slugs = await products.json();
  
  return slugs.map((slug: string) => ({
    slug,
  }));
}
```

### 5. Checkout avec Server Actions

```typescript
// app/(shop)/checkout/actions.ts
'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { api } from '@/lib/api/server';

const checkoutSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  address: z.string().min(5),
  city: z.string().min(2),
  postalCode: z.string().min(4),
  country: z.string().min(2),
  phone: z.string().min(10),
  paymentMethod: z.enum(['stripe', 'paynovate']),
});

export async function createOrder(formData: FormData) {
  const validatedFields = checkoutSchema.safeParse({
    email: formData.get('email'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    address: formData.get('address'),
    city: formData.get('city'),
    postalCode: formData.get('postalCode'),
    country: formData.get('country'),
    phone: formData.get('phone'),
    paymentMethod: formData.get('paymentMethod'),
  });
  
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const cartCookie = cookies().get('cart');
  const cart = cartCookie ? JSON.parse(cartCookie.value) : { items: [] };
  
  if (cart.items.length === 0) {
    return {
      error: 'Votre panier est vide',
    };
  }
  
  try {
    const order = await api.post('/orders', {
      ...validatedFields.data,
      items: cart.items,
    });
    
    // Clear cart
    cookies().delete('cart');
    
    // Redirect to payment
    if (validatedFields.data.paymentMethod === 'stripe') {
      redirect(`/checkout/payment/stripe?orderId=${order.data.id}`);
    } else {
      redirect(`/checkout/payment/paynovate?orderId=${order.data.id}`);
    }
  } catch (error) {
    console.error('Order creation failed:', error);
    return {
      error: 'Une erreur est survenue lors de la création de la commande',
    };
  }
}
```

### 6. Optimisations Performance

```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.teabrewcommerce.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['@tremor/react', 'lucide-react'],
  },
};

// lib/utils/performance.ts
import dynamic from 'next/dynamic';

// Lazy loading des composants lourds
export const ProductGallery = dynamic(
  () => import('@/components/products/ProductGallery'),
  { 
    loading: () => <div className="animate-pulse bg-gray-200 h-96 rounded" />,
    ssr: false 
  }
);

export const ReviewSection = dynamic(
  () => import('@/components/products/ReviewSection'),
  { 
    loading: () => <div>Chargement des avis...</div>,
    ssr: false 
  }
);

// Debounce pour la recherche
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
}
```

### 7. Tests

```typescript
// __tests__/components/ProductCard.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductCard } from '@/components/products/ProductCard';
import { mockProduct } from '@/__mocks__/product';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
);

describe('ProductCard', () => {
  it('renders product information correctly', () => {
    render(<ProductCard product={mockProduct} />, { wrapper });
    
    expect(screen.getByText(mockProduct.name)).toBeInTheDocument();
    expect(screen.getByText(`${mockProduct.origin.country} - ${mockProduct.origin.region}`)).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('alt', mockProduct.name);
  });
  
  it('handles add to cart action', async () => {
    render(<ProductCard product={mockProduct} />, { wrapper });
    
    const addButton = screen.getByRole('button', { name: /ajouter au panier/i });
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(addButton).toBeDisabled();
    });
  });
  
  it('shows out of stock state', () => {
    const outOfStockProduct = { ...mockProduct, stockQuantity: 0 };
    render(<ProductCard product={outOfStockProduct} />, { wrapper });
    
    expect(screen.getByRole('button')).toHaveTextContent('Rupture de stock');
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

## Commandes Utiles

```bash
# Installation
npm install
npm run dev

# Build
npm run build
npm run start

# Tests
npm run test
npm run test:watch
npm run test:coverage

# Linting
npm run lint
npm run lint:fix

# Type checking
npm run type-check

# Bundle analyzer
npm run analyze

# Storybook
npm run storybook
npm run build-storybook
```

## Standards de Code
- Components en PascalCase
- Hooks custom prefixés par 'use'
- Types/Interfaces dans /types
- Server Components par défaut
- Client Components uniquement si nécessaire
- Imports absolus avec @/
- Validation avec Zod
- Erreurs gérées avec Error Boundaries

## Métriques Performance
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1
- Bundle size < 300KB (JS)
- Images optimisées (WebP/AVIF)
- 100% Score Lighthouse
