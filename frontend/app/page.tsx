'use client';

import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useStoreSettings } from '@/lib/store-settings';
import { fetchProducts, Product, fetchFeaturedOrigin, FeaturedOrigin } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import UserMenu from '@/components/UserMenu';

/**
 * Get the display price for a product.
 * If the product has enabled variants, return the cheapest variant price.
 * Otherwise, fall back to finalPrice.
 */
function getDisplayPrice(product: Product): string {
  const enabledVariants = product.variants?.filter(v => v.enabled && v.inStock);
  if (enabledVariants && enabledVariants.length > 0) {
    const cheapest = enabledVariants.reduce((min, v) =>
      parseFloat(v.finalPrice) < parseFloat(min.finalPrice) ? v : min
    );
    return cheapest.finalPrice;
  }
  // Check stocks (older format)
  const enabledStocks = product.stocks?.filter(s => s.quantity > 0 && s.enabled);
  if (enabledStocks && enabledStocks.length > 0) {
    const cheapest = enabledStocks.reduce((min, s) =>
      parseFloat(s.price) < parseFloat(min.price) ? s : min
    );
    return cheapest.price;
  }
  return product.finalPrice;
}

export default function Home() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const storeSettings = useStoreSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [featuredCoffee, setFeaturedCoffee] = useState<FeaturedOrigin | null>(null);
  const [featuredTea, setFeaturedTea] = useState<FeaturedOrigin | null>(null);

  // Get highlight promo code for banner
  const highlightPromo = storeSettings.promoCodes?.find(
    (pc) => pc.code === storeSettings.promoBannerHighlightCode && pc.active
  );

  // Build banner text with dynamic values
  const bannerLeftText = storeSettings.promoBannerLeftText
    ?.replace('{threshold}', storeSettings.freeShippingThreshold?.toString() || '50') || '';
  const bannerRightText = storeSettings.promoBannerRightText
    ?.replace('{code}', highlightPromo?.code || '')
    ?.replace('{discount}', highlightPromo?.discount?.toString() || '') || '';

  const showPromoBanner = storeSettings.promoBannerEnabled && !bannerDismissed && mounted;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function loadBestsellers() {
      try {
        const data = await fetchProducts(1, 20);
        const productList = data['hydra:member'] || data.member || [];
        const total = data['hydra:totalItems'] || data.totalItems || 0;
        setTotalProducts(total);
        const inStock = productList
          .filter((p: Product) => p.inStock && !p.name.toLowerCase().includes('xxx'))
          .slice(0, 6);
        setBestsellers(inStock);
      } catch (error) {
        console.error('Error loading bestsellers:', error);
      } finally {
        setLoading(false);
      }
    }
    loadBestsellers();
  }, []);

  // Load featured origins (coffee and tea)
  useEffect(() => {
    async function loadFeaturedOrigins() {
      try {
        const [coffee, tea] = await Promise.all([
          fetchFeaturedOrigin('coffee'),
          fetchFeaturedOrigin('tea'),
        ]);
        setFeaturedCoffee(coffee);
        setFeaturedTea(tea);
      } catch (error) {
        console.error('Error loading featured origins:', error);
      }
    }
    loadFeaturedOrigins();
  }, []);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "La Brûlerie",
    "description": "Torréfacteur artisanal de cafés de spécialité et thés d'exception.",
    "url": "https://spireat.fr",
    "telephone": "+33123456789",
    "email": "contact@labrulerie.fr",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "12 Rue du Café",
      "addressLocality": "Paris",
      "postalCode": "75001",
      "addressCountry": "FR",
    },
    "sameAs": [],
    "priceRange": "€€",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />

      {/* Promo Banner */}
      {showPromoBanner && (
        <div className="bg-burgundy text-white py-2.5 px-4 relative">
          <div className="container mx-auto flex items-center justify-center gap-3 text-sm">
            <span className="font-medium">
              {bannerLeftText}
            </span>
            {highlightPromo && (
              <>
                <span className="hidden sm:inline text-white/60">|</span>
                <span className="hidden sm:inline">
                  {bannerRightText}
                </span>
              </>
            )}
            <button
              onClick={() => setBannerDismissed(true)}
              className="absolute right-4 text-white/60 hover:text-white transition-colors"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft' : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </span>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>

            {/* Navigation Desktop */}
            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products?type=coffee" className="text-espresso hover:text-caramel transition-colors font-medium">
                Cafés
              </Link>
              <Link href="/products?type=tea" className="text-espresso hover:text-tea transition-colors font-medium">
                Thés
              </Link>
              <Link href="/products" className="text-muted hover:text-caramel transition-colors font-medium">
                Tous les produits
              </Link>
              <Link href="/notre-histoire" className="text-muted hover:text-caramel transition-colors font-medium">
                Notre Histoire
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button className="hidden sm:flex w-10 h-10 items-center justify-center text-muted hover:text-espresso transition-colors">
                <i className="fas fa-search text-lg"></i>
              </button>

              {mounted && isAuthenticated ? (
                <UserMenu />
              ) : (
                <Link href="/login" className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                  <i className="fas fa-user text-lg"></i>
                </Link>
              )}

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg"></i>
                {mounted && getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden w-10 h-10 flex items-center justify-center text-espresso"
              >
                <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-border pt-4 animate-slide-down">
              <nav className="flex flex-col gap-1">
                <Link href="/products?type=coffee" className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Cafés</Link>
                <Link href="/products?type=tea" className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Thés</Link>
                <Link href="/products" className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Tous les produits</Link>
                <Link href="/notre-histoire" className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Notre Histoire</Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      <main>
        {/* Hero Section - Lifestyle (Style Verve) */}
        <section className="relative h-[80vh] min-h-[600px] flex items-center overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0">
            <Image
              src="/images/hero-cafe-the.png"
              alt="L'art du café et du thé"
              fill
              className="object-cover object-center"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/70 to-espresso/40"></div>
          </div>

          {/* Content */}
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-2xl">
              {/* Tagline */}
              <div className="flex items-center gap-3 mb-8">
                <span className="w-12 h-px bg-caramel"></span>
                <span className="text-caramel text-sm font-medium tracking-[0.2em] uppercase">
                  Torréfaction artisanale
                </span>
              </div>

              {/* Main Title */}
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-white mb-6 leading-[1.1]">
                L&apos;excellence<br />
                dans chaque<br />
                <span className="text-caramel">tasse</span>
              </h1>

              {/* Subtitle */}
              <p className="text-white/70 text-lg md:text-xl leading-relaxed mb-10 max-w-lg">
                Cafés torréfiés à la commande et thés d&apos;exception,
                sélectionnés avec passion depuis notre atelier parisien.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-caramel text-white px-8 py-4 rounded-full font-semibold hover:bg-copper transition-colors"
                >
                  Découvrir la collection
                  <i className="fas fa-arrow-right"></i>
                </Link>
                <Link
                  href="/notre-histoire"
                  className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors font-medium"
                >
                  Notre histoire
                  <i className="fas fa-arrow-right text-sm"></i>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom gradient fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
        </section>

        {/* Category Cards - Simple & Elegant */}
        <section className="py-16 bg-white -mt-16 relative z-10">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {/* Coffee Card */}
              <Link
                href="/products?type=coffee"
                className="group relative overflow-hidden rounded-2xl bg-crema p-8 hover:shadow-medium transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center mb-4">
                      <i className="fas fa-mug-hot text-caramel text-xl"></i>
                    </div>
                    <h3 className="font-display text-2xl text-espresso mb-2">Nos Cafés</h3>
                    <p className="text-muted text-sm mb-4">
                      Grains d&apos;exception torréfiés avec passion
                    </p>
                    <span className="inline-flex items-center gap-2 text-caramel font-medium text-sm group-hover:gap-3 transition-all">
                      Explorer
                      <i className="fas fa-arrow-right"></i>
                    </span>
                  </div>
                  <span className="text-6xl font-display text-caramel/10 group-hover:text-caramel/20 transition-colors">
                    01
                  </span>
                </div>
              </Link>

              {/* Tea Card */}
              <Link
                href="/products?type=tea"
                className="group relative overflow-hidden rounded-2xl bg-tea/5 p-8 hover:shadow-medium transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-full bg-tea/10 flex items-center justify-center mb-4">
                      <i className="fas fa-leaf text-tea text-xl"></i>
                    </div>
                    <h3 className="font-display text-2xl text-espresso mb-2">Nos Thés</h3>
                    <p className="text-muted text-sm mb-4">
                      Feuilles précieuses des meilleurs jardins
                    </p>
                    <span className="inline-flex items-center gap-2 text-tea font-medium text-sm group-hover:gap-3 transition-all">
                      Explorer
                      <i className="fas fa-arrow-right"></i>
                    </span>
                  </div>
                  <span className="text-6xl font-display text-tea/10 group-hover:text-tea/20 transition-colors">
                    02
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Trust Badges - Style Blue Bottle: minimaliste */}
        <section className="py-8 bg-white">
          <div className="container mx-auto px-6">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 text-center">
              {[
                { icon: 'fa-fire', text: 'Torréfié à la commande' },
                { icon: 'fa-truck-fast', text: 'Livraison 24-48h' },
                { icon: 'fa-leaf', text: 'Commerce équitable' },
                { icon: 'fa-undo', text: 'Satisfait ou remboursé' },
              ].map((badge, i) => (
                <div key={i} className="flex items-center gap-2 text-muted text-sm">
                  <i className={`fas ${badge.icon} text-caramel`}></i>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Origin - Dynamic or Fallback */}
        <section className="py-24 bg-crema">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div className="order-2 lg:order-1">
                <span className="text-caramel text-xs font-semibold tracking-[0.2em] uppercase">
                  {featuredCoffee ? 'Origine du mois' : 'Notre sélection'}
                </span>
                <h2 className="font-display text-4xl md:text-5xl text-espresso mt-4 mb-6">
                  {featuredCoffee?.title || 'Éthiopie Yirgacheffe'}
                </h2>
                {featuredCoffee?.subtitle && (
                  <p className="text-lg text-caramel mb-4">{featuredCoffee.subtitle}</p>
                )}
                <p className="text-muted leading-relaxed mb-6">
                  {featuredCoffee?.description ||
                    "Berceau du café, l'Éthiopie nous offre ce Yirgacheffe aux notes florales et fruitées exceptionnelles. Cultivé entre 1800 et 2200m d'altitude par des petits producteurs, ce café lavé révèle des arômes de jasmin, bergamote et fruits rouges."}
                </p>
                <div className="flex flex-wrap gap-3 mb-8">
                  {(featuredCoffee?.flavorNotes || ['Jasmin', 'Bergamote', 'Fruits rouges']).map((note, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white rounded-full text-xs text-espresso">
                      {note}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-6">
                  <Link
                    href={featuredCoffee?.product ? `/product/${featuredCoffee.product.id}` : '/products?type=coffee'}
                    className="inline-flex items-center gap-2 bg-espresso text-white px-6 py-3 rounded-full font-medium hover:bg-roast transition-colors"
                  >
                    Découvrir
                    <i className="fas fa-arrow-right text-sm"></i>
                  </Link>
                  {featuredCoffee?.product && (
                    <span className="text-2xl font-display text-caramel">
                      {getDisplayPrice(featuredCoffee.product)}€
                    </span>
                  )}
                </div>
              </div>
              <div className="order-1 lg:order-2 relative">
                <div className="aspect-square rounded-3xl overflow-hidden bg-white shadow-soft">
                  <Image
                    src={featuredCoffee?.image || featuredCoffee?.product?.images?.[0] || "https://storage.googleapis.com/uxpilot-auth.appspot.com/79eea3c270-f4436b4779228f16b2e8.png"}
                    alt={featuredCoffee?.title || "Café Éthiopie Yirgacheffe"}
                    fill
                    className="object-cover"
                  />
                </div>
                {/* Floating badge - Score or country */}
                {(featuredCoffee?.score || featuredCoffee?.country) && (
                  <div className="absolute -bottom-4 -right-4 bg-caramel text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                    {featuredCoffee.score ? (
                      <>
                        <i className="fas fa-award mr-2"></i>
                        Note {featuredCoffee.score}/100
                      </>
                    ) : (
                      <>
                        <i className="fas fa-map-marker-alt mr-2"></i>
                        {featuredCoffee.country}
                      </>
                    )}
                  </div>
                )}
                {!featuredCoffee?.score && !featuredCoffee?.country && (
                  <div className="absolute -bottom-4 -right-4 bg-caramel text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                    <i className="fas fa-award mr-2"></i>
                    Note 87/100
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Tea Origin - Only show if we have tea data */}
        {featuredTea && (
          <section className="py-24 bg-white">
            <div className="container mx-auto px-6">
              <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                <div className="relative">
                  <div className="aspect-square rounded-3xl overflow-hidden bg-crema shadow-soft">
                    <Image
                      src={featuredTea.image || featuredTea.product?.images?.[0] || "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800"}
                      alt={featuredTea.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  {(featuredTea.score || featuredTea.country) && (
                    <div className="absolute -bottom-4 -left-4 bg-tea text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                      {featuredTea.score ? (
                        <>
                          <i className="fas fa-leaf mr-2"></i>
                          Note {featuredTea.score}/100
                        </>
                      ) : (
                        <>
                          <i className="fas fa-map-marker-alt mr-2"></i>
                          {featuredTea.country}
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-tea text-xs font-semibold tracking-[0.2em] uppercase">Thé du mois</span>
                  <h2 className="font-display text-4xl md:text-5xl text-espresso mt-4 mb-6">
                    {featuredTea.title}
                  </h2>
                  {featuredTea.subtitle && (
                    <p className="text-lg text-tea mb-4">{featuredTea.subtitle}</p>
                  )}
                  <p className="text-muted leading-relaxed mb-6">
                    {featuredTea.description}
                  </p>
                  {featuredTea.flavorNotes && featuredTea.flavorNotes.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-8">
                      {featuredTea.flavorNotes.map((note, i) => (
                        <span key={i} className="px-3 py-1.5 bg-tea/10 rounded-full text-xs text-tea">
                          {note}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-6">
                    <Link
                      href={featuredTea.product ? `/product/${featuredTea.product.id}` : '/products?type=tea'}
                      className="inline-flex items-center gap-2 bg-tea text-white px-6 py-3 rounded-full font-medium hover:bg-tea/90 transition-colors"
                    >
                      Découvrir
                      <i className="fas fa-arrow-right text-sm"></i>
                    </Link>
                    {featuredTea.product && (
                      <span className="text-2xl font-display text-tea">
                        {getDisplayPrice(featuredTea.product)}€
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Bestsellers Section - Style Black Fox: Editorial */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
              <div>
                <h2 className="font-display text-4xl md:text-5xl text-espresso">
                  Nos Best-sellers
                </h2>
                <p className="text-muted mt-3 max-w-md">
                  Les cafés et thés préférés de notre communauté
                </p>
              </div>
              <Link href="/products" className="mt-6 md:mt-0 text-espresso font-medium hover:text-caramel transition-colors flex items-center gap-2 group">
                Voir tout
                <i className="fas fa-arrow-right text-sm group-hover:translate-x-1 transition-transform"></i>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <div className="aspect-[3/4] skeleton rounded-2xl"></div>
                    <div className="h-4 skeleton rounded w-3/4"></div>
                    <div className="h-4 skeleton rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {bestsellers.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="group"
                  >
                    <div className="aspect-[3/4] relative overflow-hidden rounded-2xl bg-crema mb-4">
                      {product.images.length > 0 ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-contain p-6 group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <i className="fas fa-mug-hot text-5xl text-muted/20"></i>
                        </div>
                      )}
                      {/* Quick add button */}
                      <button className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm text-espresso py-2.5 rounded-full font-medium text-sm opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 hover:bg-caramel hover:text-white">
                        Ajouter au panier
                      </button>
                    </div>
                    <h3 className="font-medium text-espresso group-hover:text-caramel transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-caramel font-semibold mt-1">{getDisplayPrice(product)}€</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Story Section */}
        <section id="story" className="py-20 bg-roast text-white overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-caramel text-sm font-semibold tracking-wide uppercase">Notre Savoir-Faire</span>
                <h2 className="font-display text-4xl md:text-5xl mt-3 mb-6">
                  La Passion au Service<br />du Goût
                </h2>
                <p className="text-white/70 text-lg leading-relaxed mb-8">
                  Depuis notre atelier, nous sélectionnons les meilleurs cafés et thés des terroirs d&apos;exception. Chaque produit est choisi avec soin pour révéler toute sa richesse aromatique.
                </p>
                <div className="grid grid-cols-4 gap-4 mb-8">
                  {[
                    { value: `${totalProducts}+`, label: 'Références' },
                    { value: '20', label: 'Origines' },
                    { value: '98%', label: 'Satisfaits' },
                    { value: '48h', label: 'Livraison' },
                  ].map((stat, i) => (
                    <div key={i} className="text-center">
                      <div className="text-2xl font-bold text-caramel mb-1">{stat.value}</div>
                      <div className="text-white/50 text-xs">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden">
                  <Image
                    src="https://storage.googleapis.com/uxpilot-auth.appspot.com/a5eb8ffbd0-91a7bbad48d529fe8de0.png"
                    alt="Notre atelier de torréfaction"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subscription CTA - Style Greater Goods */}
        <section className="py-20 bg-espresso text-white">
          <div className="container mx-auto px-6">
            <div className="max-w-4xl mx-auto text-center">
              <span className="text-caramel text-xs font-semibold tracking-[0.2em] uppercase">Abonnement</span>
              <h2 className="font-display text-4xl md:text-5xl mt-4 mb-4">
                Ne manquez jamais<br />votre café du matin
              </h2>
              <p className="text-white/60 mb-10 max-w-xl mx-auto">
                Recevez vos cafés préférés automatiquement, fraîchement torréfiés.
                Livraison gratuite et -15% sur tous vos abonnements.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-caramel text-white px-8 py-4 rounded-full font-semibold hover:bg-copper transition-colors"
                >
                  Créer mon abonnement
                  <i className="fas fa-arrow-right"></i>
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-white/10 text-white px-8 py-4 rounded-full font-semibold hover:bg-white/20 transition-colors"
                >
                  En savoir plus
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials - Style éditorial */}
        <section className="py-24 bg-crema">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center">
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="fas fa-star text-caramel text-xl"></i>
                ))}
              </div>
              <blockquote className="font-display text-2xl md:text-3xl text-espresso leading-relaxed mb-8">
                &ldquo;Le meilleur café que j&apos;ai jamais goûté. La fraîcheur de la torréfaction fait toute la différence.
                Je ne peux plus m&apos;en passer.&rdquo;
              </blockquote>
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full bg-espresso flex items-center justify-center text-white font-semibold">
                  MC
                </div>
                <div className="text-left">
                  <p className="font-semibold text-espresso">Marie C.</p>
                  <p className="text-sm text-muted">Cliente depuis 2023</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-16 pt-16 border-t border-border">
              <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto text-center">
                <div>
                  <div className="text-4xl font-display text-caramel mb-1">4.9</div>
                  <div className="text-sm text-muted">Note moyenne</div>
                </div>
                <div>
                  <div className="text-4xl font-display text-caramel mb-1">2000+</div>
                  <div className="text-sm text-muted">Avis clients</div>
                </div>
                <div>
                  <div className="text-4xl font-display text-caramel mb-1">98%</div>
                  <div className="text-sm text-muted">Recommandent</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter - Minimaliste */}
        <section className="py-16 bg-white border-t border-border">
          <div className="container mx-auto px-6">
            <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 text-center sm:text-left">
                <p className="font-semibold text-espresso">Newsletter</p>
                <p className="text-sm text-muted">-10% sur votre première commande</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <input
                  type="email"
                  placeholder="Votre email"
                  className="input flex-1 sm:w-64"
                />
                <button type="button" className="btn-primary">
                  <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                  <i className="fas fa-mug-hot text-espresso text-lg"></i>
                </div>
                <span className="font-display text-2xl">La Brûlerie</span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                Cafés torréfiés et thés d&apos;exception, sélectionnés avec passion.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-caramel transition-colors">
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-caramel transition-colors">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-caramel transition-colors">
                  <i className="fab fa-twitter"></i>
                </a>
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-semibold mb-6">Boutique</h4>
              <ul className="space-y-3">
                <li><Link href="/products?type=coffee" className="text-white/60 hover:text-caramel transition-colors text-sm">Nos Cafés</Link></li>
                <li><Link href="/products?type=tea" className="text-white/60 hover:text-tea-light transition-colors text-sm">Nos Thés</Link></li>
                <li><Link href="/products" className="text-white/60 hover:text-caramel transition-colors text-sm">Tous les produits</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6">Aide</h4>
              <ul className="space-y-3">
                <li><Link href="/cgv" className="text-white/60 hover:text-caramel transition-colors text-sm">CGV</Link></li>
                <li><Link href="/confidentialite" className="text-white/60 hover:text-caramel transition-colors text-sm">Confidentialité</Link></li>
                <li><Link href="/retours" className="text-white/60 hover:text-caramel transition-colors text-sm">Retours</Link></li>
                <li><a href="mailto:contact@labrulerie.fr" className="text-white/60 hover:text-caramel transition-colors text-sm">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6">Contact</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li className="flex items-center gap-3">
                  <i className="fas fa-envelope text-caramel"></i>
                  contact@labrulerie.fr
                </li>
                <li className="flex items-center gap-3">
                  <i className="fas fa-phone text-caramel"></i>
                  01 23 45 67 89
                </li>
                <li className="flex items-start gap-3">
                  <i className="fas fa-map-marker-alt text-caramel mt-1"></i>
                  <span>12 Rue du Café<br />75001 Paris</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/40 text-sm">
              © 2024 La Brûlerie. Tous droits réservés.
            </p>
            <div className="flex items-center gap-6">
              <i className="fab fa-cc-visa text-2xl text-white/40"></i>
              <i className="fab fa-cc-mastercard text-2xl text-white/40"></i>
              <i className="fab fa-cc-paypal text-2xl text-white/40"></i>
              <i className="fas fa-lock text-white/40"></i>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
