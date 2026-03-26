# Mapping Composants Twig → React/TypeScript

Ce document détaille la conversion de chaque composant Twig vers React avec des exemples de code.

---

## 🏠 Layout Components

### Header Component

**Source:** `templates/components/header.html.twig`

**Props Twig:**
```twig
{% include 'components/header.html.twig' with {
    cartItemsCount: 0,
    currentRoute: 'app_home'
} %}
```

**React Interface:**
```typescript
interface HeaderProps {
  cartItemsCount?: number;
  currentRoute?: string;
}
```

**Conversion Notes:**
- Alpine.js dropdown → `useState` + `useClickOutside` hook
- Sticky positioning déjà en Tailwind
- Badge panier conditionnel avec compteur
- Navigation active basée sur route

**React Structure:**
```tsx
'use client'

import { useCart } from '@/lib/hooks/useCart'
import { useAuth } from '@/lib/hooks/useAuth'
import UserDropdown from './UserDropdown'

export default function Header() {
  const { itemsCount } = useCart()
  const { isLoggedIn } = useAuth()

  return (
    <header className="bg-cream shadow-lg sticky top-0 z-50">
      {/* Navigation, Logo, Cart Badge */}
    </header>
  )
}
```

---

### Footer Component

**Source:** `templates/components/footer.html.twig`

**Props:** Aucun (statique)

**Conversion Notes:**
- Formulaire newsletter → `react-hook-form`
- Liens vers routes Next.js
- Icônes Font Awesome → `@fortawesome/react-fontawesome`

**React Structure:**
```tsx
export default function Footer() {
  const handleNewsletterSubmit = async (email: string) => {
    // API call
  }

  return (
    <footer className="bg-charcoal text-cream relative overflow-hidden">
      {/* 3 colonnes: Branding, Service Client, Newsletter */}
    </footer>
  )
}
```

---

### UserDropdown Component

**Source:** `templates/components/user-dropdown.html.twig`

**Alpine.js Original:**
```twig
<div x-data="{ open: false }" @click.away="open = false">
  <button @click="open = !open">...</button>
  <div x-show="open" x-transition>...</div>
</div>
```

**React Conversion:**
```tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { user, isLoggedIn, logout } = useAuth()

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={dropdownRef} className="relative">
      <button onClick={() => setIsOpen(!isOpen)}>
        {/* User icon or initials */}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl">
          {isLoggedIn ? (
            // Logged in menu
            <>
              <div className="px-4 py-3 bg-gradient-to-r from-noel-red to-noel-brown">
                <p className="font-bold">{user.firstname} {user.lastname}</p>
              </div>
              {/* Menu items */}
            </>
          ) : (
            // Logged out menu
            <>
              <div className="p-4">
                <Link href="/connexion">Se connecter</Link>
                <Link href="/inscription">Créer un compte</Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
```

---

## 🏡 Home Components

### Hero Component

**Source:** `templates/components/hero.html.twig`

**Props Twig:**
```twig
{% include 'components/hero.html.twig' with {
    title: 'Offrez la Magie de <span class="text-gold">Noël</span>',
    subtitle: 'Découvrez nos collections...',
    ctaPrimaryText: 'Découvrir nos Coffrets',
    ctaPrimaryUrl: path('app_gift_sets'),
    ctaSecondaryText: 'Voir la Collection',
    ctaSecondaryUrl: path('app_christmas'),
    heroImage: 'images/hero/christmas-coffee.png'
} %}
```

**React Interface:**
```typescript
interface HeroProps {
  title: string; // HTML allowed
  subtitle: string;
  ctaPrimaryText: string;
  ctaPrimaryUrl: string;
  ctaSecondaryText: string;
  ctaSecondaryUrl: string;
  heroImage?: string;
}
```

**Snowflake Animation:**
```tsx
// Option 1: CSS-only (recommended)
// Dans globals.css, garder l'animation existante

// Option 2: useEffect pour génération dynamique
'use client'

import { useEffect } from 'react'
import Image from 'next/image'

export default function Hero({
  title,
  subtitle,
  ctaPrimaryText,
  ctaPrimaryUrl,
  ctaSecondaryText,
  ctaSecondaryUrl,
  heroImage = '/images/hero/christmas-coffee.png'
}: HeroProps) {

  return (
    <section className="relative h-[600px] overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src={heroImage}
          alt="Hero"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/70 to-transparent" />
      </div>

      {/* Snowflakes (CSS-only, déjà dans le template) */}
      <div className="snowflake" style={{ left: '10%', animationDelay: '0s' }}>❄</div>
      <div className="snowflake" style={{ left: '20%', animationDelay: '2s' }}>✨</div>
      {/* etc. */}

      {/* Content */}
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl">
            <h2
              className="font-serif text-6xl font-bold text-cream mb-6 leading-tight"
              dangerouslySetInnerHTML={{ __html: title }}
            />
            <p className="text-xl text-cream/90 mb-8">{subtitle}</p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={ctaPrimaryUrl}
                className="bg-gold hover:bg-gold/90 text-charcoal px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 shimmer organic-card text-center"
              >
                {ctaPrimaryText}
              </Link>

              <Link
                href={ctaSecondaryUrl}
                className="border-2 border-cream text-cream hover:bg-cream hover:text-charcoal px-8 py-4 rounded-full font-semibold transition-all organic-card text-center"
              >
                {ctaSecondaryText}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

---

### PromoBanner Component

**Source:** `templates/components/promo_banner.html.twig`

**Props:** Aucun (statique)

**React Component:**
```tsx
export default function PromoBanner() {
  return (
    <section className="py-16 bg-warm-brown relative overflow-hidden">
      {/* Decorative pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: `url('data:image/svg+xml,...')`,
          backgroundSize: '200px 200px'
        }} />
      </div>

      <div className="container mx-auto px-6 relative">
        <div className="text-center">
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 mb-6">
            {/* Livraison offerte */}
            <div className="flex items-center space-x-3 bg-cream/10 px-6 py-4 organic-card">
              <i className="fas fa-truck text-gold text-2xl" />
              <span className="text-cream font-semibold">Livraison Offerte dès 50€</span>
            </div>

            {/* Emballage cadeau */}
            <div className="flex items-center space-x-3 bg-cream/10 px-6 py-4 organic-card">
              <i className="fas fa-gift text-gold text-2xl" />
              <span className="text-cream font-semibold">Emballage Cadeau Gratuit</span>
            </div>
          </div>

          <p className="text-cream/80 text-lg">
            Offrez la magie de Noël avec nos services premium inclus
          </p>
        </div>
      </div>
    </section>
  )
}
```

---

## 🛍️ Product Components

### ProductCardLarge Component

**Source:** `templates/components/product_card_large.html.twig`

**Props Twig:**
```twig
{% include 'components/product_card_large.html.twig' with {
    product: product
} %}
```

**React Interface:**
```typescript
interface Product {
  id: string
  name: string
  slug: string
  shortDescription?: string
  price: number
  image: string
}

interface ProductCardLargeProps {
  product: Product
}
```

**React Component:**
```tsx
import Image from 'next/image'
import Link from 'next/link'

export default function ProductCardLarge({ product }: ProductCardLargeProps) {
  return (
    <div className="group cursor-pointer organic-card overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:border-2 hover:border-gold">
      {/* Image with zoom effect */}
      <div className="h-64 overflow-hidden">
        <Link href={`/produits/${product.slug}`} className="block h-full relative">
          <Image
            src={`/images/products/${product.image}`}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="p-6">
        <h4 className="font-serif text-xl font-semibold text-charcoal mb-2 group-hover:text-warm-brown transition-colors">
          <Link href={`/produits/${product.slug}`}>
            {product.name}
          </Link>
        </h4>

        {product.shortDescription && (
          <p className="text-warm-brown mb-4 text-sm">
            {product.shortDescription}
          </p>
        )}

        <div className="flex justify-between items-center">
          <span className="text-gold font-semibold">
            À partir de {product.price.toFixed(2).replace('.', ',')} €
          </span>
          <Link
            href={`/produits/${product.slug}`}
            className="bg-warm-brown text-cream px-4 py-2 rounded-full hover:bg-charcoal transition-colors organic-card font-medium"
          >
            Découvrir
          </Link>
        </div>
      </div>
    </div>
  )
}
```

---

### ProductCardCompact Component

**Source:** `templates/components/product_card_compact.html.twig`

**React Interface:**
```typescript
interface ProductCardCompactProps {
  product: Product & {
    rating: number
    reviewCount: number
  }
}
```

**React Component:**
```tsx
'use client'

import Image from 'next/image'
import Link from 'next/link'
import RatingStars from '@/components/shared/RatingStars'
import { useCart } from '@/lib/hooks/useCart'

export default function ProductCardCompact({ product }: ProductCardCompactProps) {
  const { addItem } = useCart()

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem(product, 1)
  }

  return (
    <div className="flex-none w-72 bg-white organic-card shadow-lg hover:shadow-xl transition-all group">
      {/* Image */}
      <div className="h-48 overflow-hidden organic-card relative">
        <Link href={`/produits/${product.slug}`}>
          <Image
            src={`/images/products/${product.image}`}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
            sizes="288px"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="p-6">
        <h4 className="font-semibold text-charcoal mb-2 group-hover:text-warm-brown transition-colors">
          <Link href={`/produits/${product.slug}`}>
            {product.name}
          </Link>
        </h4>

        {/* Rating */}
        <div className="flex items-center mb-2">
          <RatingStars rating={product.rating} />
          <span className="text-gray-500 text-sm ml-2">
            ({product.reviewCount})
          </span>
        </div>

        {/* Price & Add to cart */}
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-warm-brown">
            {product.price.toFixed(2).replace('.', ',')} €
          </span>
          <button
            onClick={handleAddToCart}
            className="bg-gold text-charcoal px-4 py-2 rounded-full hover:bg-gold/90 transition-colors font-medium"
          >
            Ajouter
          </button>
        </div>
      </div>
    </div>
  )
}
```

---

### ProductGallery Component

**Source:** `templates/components/product/gallery.html.twig`

**Props Twig:**
```twig
{% include 'components/product/gallery.html.twig' with {
    product: {
        images: product.images,
        badge: product.badge ?? null,
        badgeColor: 'red',
        has360View: product.has360View ?? false
    }
} %}
```

**React Interface:**
```typescript
interface ProductImage {
  url: string
  alt: string
}

interface ProductGalleryProps {
  images: ProductImage[]
  badge?: string
  badgeColor?: string
  has360View?: boolean
}
```

**React Component:**
```tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'

export default function ProductGallery({
  images,
  badge,
  badgeColor = 'red',
  has360View = false
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  return (
    <div className="lg:col-span-3 space-y-4">
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden organic-card bg-gray-100">
        <Image
          src={`/images/products/${images[selectedIndex].url}`}
          alt={images[selectedIndex].alt}
          fill
          className="object-cover hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, 66vw"
          priority
        />

        {/* Badge */}
        {badge && (
          <div className={`absolute top-4 left-4 bg-${badgeColor}-600 text-white px-4 py-2 rounded-full font-bold shadow-lg`}>
            {badge}
          </div>
        )}

        {/* 360 view indicator */}
        {has360View && (
          <button className="absolute bottom-4 right-4 bg-white/90 px-4 py-2 rounded-full flex items-center space-x-2 hover:bg-white transition-colors">
            <i className="fas fa-sync-alt text-warm-brown" />
            <span className="text-sm font-medium">Vue 360°</span>
          </button>
        )}
      </div>

      {/* Thumbnails */}
      <div className="grid grid-cols-4 gap-4">
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => setSelectedIndex(index)}
            className={`relative aspect-square overflow-hidden organic-card bg-gray-100 border-2 transition-all ${
              selectedIndex === index
                ? 'border-warm-brown shadow-lg'
                : 'border-transparent hover:border-warm-brown/30'
            }`}
          >
            <Image
              src={`/images/products/${image.url}`}
              alt={image.alt}
              fill
              className="object-cover"
              sizes="100px"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
```

---

### Tabs Component (Product Detail)

**Source:** `templates/components/tabs.html.twig`

**Stimulus Controller Original:**
```javascript
// Stimulus controller pour gérer les tabs
data-controller="tabs"
data-action="click->tabs#selectTab"
```

**React Conversion:**
```tsx
'use client'

import { useState } from 'react'

interface Tab {
  id: string
  label: string
  badge?: number
  content: React.ReactNode
}

interface TabsProps {
  tabs: Tab[]
  defaultTab?: string
}

export default function Tabs({ tabs, defaultTab }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id)

  return (
    <div className="mt-16">
      {/* Tab navigation */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="flex space-x-8 overflow-x-auto" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium whitespace-nowrap transition-all duration-200 ${
                activeTab === tab.id
                  ? 'border-amber-600 text-amber-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              role="tab"
              aria-selected={activeTab === tab.id}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span className="ml-2 bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={activeTab === tab.id ? 'block' : 'hidden'}
            role="tabpanel"
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  )
}
```

**Usage Example:**
```tsx
<Tabs
  tabs={[
    {
      id: 'description',
      label: 'DESCRIPTION',
      content: <DescriptionTab product={product} />
    },
    {
      id: 'reviews',
      label: 'AVIS CLIENTS',
      badge: product.reviews.length,
      content: <ReviewsTab reviews={product.reviews} />
    },
    // ...
  ]}
  defaultTab="description"
/>
```

---

## 🛒 Cart Components

### CartItem Component

**Source:** `templates/cart/show.html.twig` (section item)

**React Interface:**
```typescript
interface CartItemProps {
  item: CartItem
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}
```

**React Component:**
```tsx
'use client'

import Image from 'next/image'
import Link from 'next/link'

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const handleQuantityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateQuantity(item.id, parseInt(e.target.value))
  }

  return (
    <div className="bg-white organic-card shadow-md p-6 border border-warm-brown/10 hover:shadow-lg transition-all">
      <div className="flex flex-col sm:flex-row gap-6">
        {/* Image */}
        <div className="flex-shrink-0">
          <div className="relative w-full sm:w-28 h-28 organic-shape overflow-hidden group">
            <Image
              src={item.product.image}
              alt={item.product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
            />
            {item.product.hasDiscount && (
              <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                -{Math.round((1 - item.product.finalPrice / item.product.price) * 100)}%
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Link
                href={`/produits/${item.product.slug}`}
                className="font-serif text-lg font-bold text-charcoal hover:text-warm-brown transition-colors line-clamp-2"
              >
                {item.product.name}
              </Link>
              <p className="mt-1 text-xs text-charcoal/50">
                SKU: {item.product.sku}
              </p>
            </div>

            {/* Price mobile */}
            <div className="sm:hidden ml-4">
              <p className="font-bold text-warm-brown text-lg whitespace-nowrap">
                {item.subtotal.toFixed(2).replace('.', ',')} €
              </p>
            </div>
          </div>

          {/* Unit price */}
          <div className="mt-3 flex items-center space-x-2">
            {item.product.hasDiscount ? (
              <>
                <span className="text-warm-brown font-bold">
                  {item.product.finalPrice.toFixed(2).replace('.', ',')} €
                </span>
                <span className="text-sm text-charcoal/40 line-through">
                  {item.product.price.toFixed(2).replace('.', ',')} €
                </span>
              </>
            ) : (
              <span className="text-charcoal font-bold">
                {item.product.price.toFixed(2).replace('.', ',')} €
              </span>
            )}
            <span className="text-charcoal/50 text-sm">/ unité</span>
          </div>

          {/* Quantity & Remove */}
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-charcoal">Qté:</label>
              <select
                value={item.quantity}
                onChange={handleQuantityChange}
                className="border-warm-brown/30 organic-card text-sm focus:border-warm-brown focus:ring-warm-brown px-3 py-1.5"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => onRemove(item.id)}
              className="ml-auto text-sm text-red-600 hover:text-red-800 transition-colors flex items-center space-x-1 group"
            >
              <i className="fas fa-times group-hover:rotate-90 transition-transform" />
              <span className="hidden sm:inline">Retirer</span>
            </button>
          </div>
        </div>

        {/* Subtotal desktop */}
        <div className="hidden sm:block text-right">
          <p className="font-bold text-warm-brown text-xl">
            {item.subtotal.toFixed(2).replace('.', ',')} €
          </p>
          <p className="text-xs text-charcoal/50 mt-1">Total</p>
        </div>
      </div>
    </div>
  )
}
```

---

### QuantitySelector Component

**Source:** `templates/components/quantity_selector.html.twig`

**React Component:**
```tsx
'use client'

interface QuantitySelectorProps {
  quantity: number
  maxQuantity?: number
  onChange: (quantity: number) => void
}

export default function QuantitySelector({
  quantity,
  maxQuantity = 10,
  onChange
}: QuantitySelectorProps) {
  const decrement = () => {
    if (quantity > 1) onChange(quantity - 1)
  }

  const increment = () => {
    if (quantity < maxQuantity) onChange(quantity + 1)
  }

  return (
    <div className="flex items-center space-x-3">
      <button
        onClick={decrement}
        disabled={quantity <= 1}
        className="w-8 h-8 rounded-full bg-warm-brown/10 hover:bg-warm-brown/20 text-warm-brown disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
      >
        <i className="fas fa-minus text-xs" />
      </button>

      <input
        type="number"
        value={quantity}
        onChange={(e) => onChange(Math.max(1, Math.min(maxQuantity, parseInt(e.target.value) || 1)))}
        className="w-16 text-center border-warm-brown/30 organic-card focus:border-warm-brown focus:ring-warm-brown"
        min={1}
        max={maxQuantity}
      />

      <button
        onClick={increment}
        disabled={quantity >= maxQuantity}
        className="w-8 h-8 rounded-full bg-warm-brown/10 hover:bg-warm-brown/20 text-warm-brown disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
      >
        <i className="fas fa-plus text-xs" />
      </button>
    </div>
  )
}
```

---

## ⭐ Shared Components

### RatingStars Component

**Source:** `templates/macros/rating.html.twig`

**React Component:**
```tsx
interface RatingStarsProps {
  rating: number // 0-5
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
}

export default function RatingStars({
  rating,
  size = 'md',
  showValue = false
}: RatingStarsProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }

  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 >= 0.5
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  return (
    <div className="flex items-center space-x-1">
      <div className={`flex text-gold ${sizeClasses[size]}`}>
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <i key={`full-${i}`} className="fas fa-star" />
        ))}

        {/* Half star */}
        {hasHalfStar && <i className="fas fa-star-half-alt" />}

        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <i key={`empty-${i}`} className="far fa-star" />
        ))}
      </div>

      {showValue && (
        <span className="text-sm text-gray-600 ml-1">
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  )
}
```

---

### FlashMessage / Toast Component

**Source:** Flash messages Symfony → `react-hot-toast`

**Setup:**
```bash
npm install react-hot-toast
```

**In layout.tsx:**
```tsx
import { Toaster } from 'react-hot-toast'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            success: {
              duration: 5000,
              iconTheme: {
                primary: '#D4AF37', // gold
                secondary: '#FFF8DC', // cream
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#8B0000', // deep-red
                secondary: '#FFF8DC',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
```

**Usage:**
```tsx
import toast from 'react-hot-toast'

// Success
toast.success('Produit ajouté au panier !')

// Error
toast.error('Une erreur est survenue')

// Custom
toast.custom((t) => (
  <div className={`${t.visible ? 'animate-slide-in-right' : 'animate-fade-out'} bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg`}>
    <div className="flex items-center space-x-3">
      <i className="fas fa-check-circle" />
      <span>Message personnalisé</span>
      <button onClick={() => toast.dismiss(t.id)}>
        <i className="fas fa-times" />
      </button>
    </div>
  </div>
))
```

---

## 🔧 Custom Hooks

### useClickOutside Hook

```typescript
import { useEffect, RefObject } from 'react'

export function useClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T>,
  handler: (event: MouseEvent | TouchEvent) => void
) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return
      }
      handler(event)
    }

    document.addEventListener('mousedown', listener)
    document.addEventListener('touchstart', listener)

    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('touchstart', listener)
    }
  }, [ref, handler])
}
```

**Usage:**
```tsx
const dropdownRef = useRef<HTMLDivElement>(null)
useClickOutside(dropdownRef, () => setIsOpen(false))
```

---

### useDebounce Hook

```typescript
import { useEffect, useState } from 'react'

export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}
```

**Usage:**
```tsx
const [searchTerm, setSearchTerm] = useState('')
const debouncedSearch = useDebounce(searchTerm, 500)

useEffect(() => {
  if (debouncedSearch) {
    // Perform search
  }
}, [debouncedSearch])
```

---

## 📝 Notes de conversion

### Patterns Twig → JSX

```twig
{# Twig #}
{% if user %}
  <p>Hello {{ user.name }}</p>
{% else %}
  <p>Guest</p>
{% endif %}
```

```tsx
// React
{user ? (
  <p>Hello {user.name}</p>
) : (
  <p>Guest</p>
)}
```

```twig
{# Twig #}
{% for product in products %}
  <div>{{ product.name }}</div>
{% endfor %}
```

```tsx
// React
{products.map((product) => (
  <div key={product.id}>{product.name}</div>
))}
```

```twig
{# Twig #}
{{ path('product_show', {slug: product.slug}) }}
```

```tsx
// React
`/produits/${product.slug}`
// or with Link component
<Link href={`/produits/${product.slug}`}>...</Link>
```

```twig
{# Twig #}
{{ asset('images/products/' ~ product.image) }}
```

```tsx
// React with Next.js Image
<Image src={`/images/products/${product.image}`} ... />
```

---

**Document créé le:** 24 novembre 2025
**Version:** 1.0
