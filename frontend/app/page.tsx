'use client';

import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useStoreSettings } from '@/lib/store-settings';
import { fetchProducts, Product, fetchFeaturedOrigin, FeaturedOrigin } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import UserMenu from '@/components/UserMenu';
import ProductImage from '@/components/ProductImage';

export default function Home() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const { getFavoritesCount } = useFavoritesStore();
  const [mobileSearch, setMobileSearch] = useState('');
  const storeSettings = useStoreSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [coffeeProducts, setCoffeeProducts] = useState<Product[]>([]);
  const [teaProducts, setTeaProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [coffeeCount, setCoffeeCount] = useState(0);
  const [teaCount, setTeaCount] = useState(0);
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
        const inStock = productList.filter((p: Product) => p.inStock).slice(0, 6);
        setBestsellers(inStock);

        // Split products by type for category section
        const coffees = productList.filter((p: Product) => p.type === 'coffee' && p.inStock);
        const teas = productList.filter((p: Product) => p.type === 'tea' && p.inStock);
        setCoffeeProducts(coffees.slice(0, 2));
        setTeaProducts(teas.slice(0, 2));
        setCoffeeCount(coffees.length);
        setTeaCount(teas.length);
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

  const stats = [
    { value: `${totalProducts || '20'}+`, label: 'Références' },
    { value: '98%', label: 'Satisfaits' },
    { value: '48h', label: 'Livraison' },
    { value: '3000+', label: 'Clients' },
  ];

  return (
    <>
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
              <span className="font-display text-2xl text-espresso">La Br&ucirc;lerie</span>
            </Link>

            {/* Navigation Desktop */}
            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products?type=coffee" className="text-espresso hover:text-caramel transition-colors font-medium">
                Caf&eacute;s
              </Link>
              <Link href="/products?type=tea" className="text-espresso hover:text-tea transition-colors font-medium">
                Th&eacute;s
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

          {/* Mobile Menu Sheet (slide from right) */}
          {mobileMenuOpen && (
            <>
              <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
              <div className="fixed top-0 right-0 bottom-0 w-[300px] max-w-[85vw] bg-white z-50 lg:hidden shadow-xl animate-slide-in overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-display text-xl text-espresso">Menu</span>
                    <button onClick={() => setMobileMenuOpen(false)} className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso">
                      <i className="fas fa-times text-xl"></i>
                    </button>
                  </div>

                  {/* Search */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (mobileSearch.trim()) {
                        window.location.href = `/products?search=${encodeURIComponent(mobileSearch.trim())}`;
                      }
                    }}
                    className="mb-6"
                  >
                    <div className="relative">
                      <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm"></i>
                      <input
                        type="text"
                        placeholder="Rechercher..."
                        value={mobileSearch}
                        onChange={(e) => setMobileSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-crema text-sm focus:outline-none focus:border-caramel"
                      />
                    </div>
                  </form>

                  {/* Nav links */}
                  <nav className="flex flex-col gap-1 mb-6">
                    <Link href="/products?type=coffee" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Caf&eacute;s</Link>
                    <Link href="/products?type=tea" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Th&eacute;s</Link>
                    <Link href="/products" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Tous les produits</Link>
                    <Link href="/notre-histoire" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Notre Histoire</Link>
                  </nav>

                  <div className="border-t border-border pt-4 space-y-1">
                    <Link href="/favorites" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">
                      <i className="fas fa-heart text-rose-500"></i>
                      Favoris
                      {mounted && getFavoritesCount() > 0 && (
                        <span className="ml-auto w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                          {getFavoritesCount()}
                        </span>
                      )}
                    </Link>
                    <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">
                      <i className="fas fa-shopping-bag text-caramel"></i>
                      Panier
                      {mounted && getItemCount() > 0 && (
                        <span className="ml-auto w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                          {getItemCount()}
                        </span>
                      )}
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      <main>
        {/* ============================================================
            HERO EDITORIAL
            ============================================================ */}
        <section className="relative">
          <div className="min-h-[380px] max-h-[480px] h-[60vh] flex flex-col justify-center relative overflow-hidden">
            {/* Background image */}
            <div className="absolute inset-0">
              <Image
                src="/images/hero-flatlay-premium.png"
                alt="Cafe et the d'exception"
                fill
                className="object-cover"
                priority
              />
            </div>
            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/75 to-espresso/50" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="max-w-2xl">
                {/* Decorative line */}
                <div className="w-12 h-[2px] bg-caramel mb-6" />

                <p className="uppercase tracking-[0.2em] text-caramel text-xs font-semibold mb-4">
                  Torr&eacute;faction artisanale
                </p>

                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-white leading-[1.1] mb-5">
                  L&apos;excellence dans{' '}
                  <br className="hidden sm:block" />
                  chaque <span className="text-caramel">tasse</span>
                </h1>

                <p className="text-white/70 text-base sm:text-lg max-w-lg mb-8 leading-relaxed">
                  Des caf&eacute;s de sp&eacute;cialit&eacute; et des th&eacute;s d&apos;exception, torr&eacute;fi&eacute;s et
                  s&eacute;lectionn&eacute;s avec passion depuis notre atelier.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Link href="/products" className="btn-primary-lg">
                    D&eacute;couvrir la s&eacute;lection
                    <i className="fas fa-arrow-right text-sm"></i>
                  </Link>
                  <Link
                    href="/notre-histoire"
                    className="inline-flex items-center gap-2 text-white/80 border border-white/30 rounded-full px-6 py-3 font-medium text-sm hover:bg-white/10 hover:border-white/50 transition-all"
                  >
                    Notre histoire
                  </Link>
                </div>

                {/* Product counter */}
                {totalProducts > 0 && (
                  <p className="mt-6 text-white/40 text-sm tracking-wide">
                    Plus de {totalProducts} r&eacute;f&eacute;rences disponibles
                  </p>
                )}
              </div>
            </div>

            {/* Trust badges bar */}
            <div className="absolute bottom-0 inset-x-0 bg-black/20 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs sm:text-sm text-white/80">
                <span className="flex items-center gap-2">
                  <i className="fas fa-fire text-caramel"></i>
                  Torr&eacute;fi&eacute; &agrave; la commande
                </span>
                <span className="hidden sm:inline text-white/30">|</span>
                <span className="flex items-center gap-2">
                  <i className="fas fa-truck-fast text-caramel"></i>
                  Livraison 24-48h
                </span>
                <span className="hidden sm:inline text-white/30">|</span>
                <span className="flex items-center gap-2">
                  <i className="fas fa-handshake text-caramel"></i>
                  Commerce &eacute;quitable
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CATEGORIES + PRODUITS
            ============================================================ */}
        <section id="categories" className="bg-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section title */}
            <div className="text-center mb-12">
              <span className="section-label justify-center mb-3">Explorer</span>
              <h2 className="font-display text-3xl sm:text-display-sm mt-2">Notre s&eacute;lection</h2>
            </div>

            {/* 3 columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* --- Cafes --- */}
              <div className="space-y-4">
                <Link
                  href="/products?type=coffee"
                  className="aspect-[16/10] rounded-2xl relative overflow-hidden group cursor-pointer block"
                >
                  <Image
                    src="/images/texture-grains-cafe.png"
                    alt="Nos cafes"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl px-8 py-5 text-center shadow-lg">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <span className="w-8 h-px bg-white/40"></span>
                        <i className="fas fa-mug-hot text-caramel"></i>
                        <span className="w-8 h-px bg-white/40"></span>
                      </div>
                      <p className="font-display text-2xl text-white">Caf&eacute;s</p>
                      <p className="text-white/50 text-xs mt-1 tracking-wide">{coffeeCount || ''} produits d&apos;exception</p>
                    </div>
                  </div>
                </Link>
                {coffeeProducts.map((p) => (
                  <Link key={p.id} href={`/product/${p.id}`} className="block bg-white rounded-xl shadow-sm hover:shadow-md border border-border/50 overflow-hidden transition-all group cursor-pointer">
                    <div className="flex items-center gap-4 p-3">
                      <div className="w-20 h-20 rounded-lg bg-crema flex items-center justify-center flex-shrink-0 overflow-hidden relative">
                        {p.images.length > 0 ? (
                          <ProductImage
                            src={p.images[0]}
                            alt={p.name}
                            className="object-cover w-full h-full"
                            fill
                          />
                        ) : (
                          <i className="fas fa-mug-hot text-caramel/40 text-lg"></i>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-muted uppercase tracking-wider mb-0.5">
                          Caf&eacute;{p.origin ? ` \u00b7 ${p.origin}` : ''}
                        </p>
                        <p className="text-sm font-semibold text-espresso truncate group-hover:text-caramel transition-colors">{p.name}</p>
                        <p className="text-caramel font-bold text-base mt-1 price-tag">{p.finalPrice}&euro;</p>
                      </div>
                      <i className="fas fa-chevron-right text-xs text-muted/40 group-hover:text-caramel transition-colors mr-1"></i>
                    </div>
                  </Link>
                ))}
                {coffeeProducts.length === 0 && !loading && (
                  <>
                    {[{ name: 'Blend Maison Signature', price: '22,90' }, { name: 'Moka Sidamo Bio', price: '25,50' }].map((p, i) => (
                      <div key={i} className="block bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
                        <div className="flex items-center gap-4 p-3">
                          <div className="w-20 h-20 rounded-lg bg-crema flex items-center justify-center flex-shrink-0">
                            <i className="fas fa-mug-hot text-caramel/40 text-lg"></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-muted uppercase tracking-wider mb-0.5">Caf&eacute;</p>
                            <p className="text-sm font-semibold text-espresso truncate">{p.name}</p>
                            <p className="text-caramel font-bold text-base mt-1 price-tag">{p.price}&euro;</p>
                          </div>
                          <i className="fas fa-chevron-right text-xs text-muted/40 mr-1"></i>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* --- Thes --- */}
              <div className="space-y-4">
                <Link
                  href="/products?type=tea"
                  className="aspect-[16/10] rounded-2xl relative overflow-hidden group cursor-pointer block"
                >
                  <Image
                    src="/images/texture-feuilles-the.png"
                    alt="Nos thes"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl px-8 py-5 text-center shadow-lg">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <span className="w-8 h-px bg-white/40"></span>
                        <i className="fas fa-leaf text-tea"></i>
                        <span className="w-8 h-px bg-white/40"></span>
                      </div>
                      <p className="font-display text-2xl text-white">Th&eacute;s</p>
                      <p className="text-white/50 text-xs mt-1 tracking-wide">{teaCount || ''} th&eacute;s d&apos;exception</p>
                    </div>
                  </div>
                </Link>
                {teaProducts.map((p) => (
                  <Link key={p.id} href={`/product/${p.id}`} className="block bg-white rounded-xl shadow-sm hover:shadow-md border border-border/50 overflow-hidden transition-all group cursor-pointer">
                    <div className="flex items-center gap-4 p-3">
                      <div className="w-20 h-20 rounded-lg bg-[#f2f7f5] flex items-center justify-center flex-shrink-0 overflow-hidden relative">
                        {p.images.length > 0 ? (
                          <ProductImage
                            src={p.images[0]}
                            alt={p.name}
                            className="object-cover w-full h-full"
                            fill
                          />
                        ) : (
                          <i className="fas fa-leaf text-forest/40 text-lg"></i>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-muted uppercase tracking-wider mb-0.5">
                          Th&eacute;{p.origin ? ` \u00b7 ${p.origin}` : ''}
                        </p>
                        <p className="text-sm font-semibold text-espresso truncate group-hover:text-forest transition-colors">{p.name}</p>
                        <p className="text-forest font-bold text-base mt-1 price-tag">{p.finalPrice}&euro;</p>
                      </div>
                      <i className="fas fa-chevron-right text-xs text-muted/40 group-hover:text-forest transition-colors mr-1"></i>
                    </div>
                  </Link>
                ))}
                {teaProducts.length === 0 && !loading && (
                  <>
                    {[{ name: 'Sencha Imperial', price: '18,90' }, { name: 'Earl Grey Bergamote', price: '16,50' }].map((p, i) => (
                      <div key={i} className="block bg-white rounded-xl shadow-sm border border-border/50 overflow-hidden">
                        <div className="flex items-center gap-4 p-3">
                          <div className="w-20 h-20 rounded-lg bg-[#f2f7f5] flex items-center justify-center flex-shrink-0">
                            <i className="fas fa-leaf text-forest/40 text-lg"></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-muted uppercase tracking-wider mb-0.5">Th&eacute;</p>
                            <p className="text-sm font-semibold text-espresso truncate">{p.name}</p>
                            <p className="text-forest font-bold text-base mt-1 price-tag">{p.price}&euro;</p>
                          </div>
                          <i className="fas fa-chevron-right text-xs text-muted/40 mr-1"></i>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* --- Coffrets --- */}
              <div className="space-y-4">
                <Link
                  href="/products"
                  className="aspect-[16/10] rounded-2xl relative overflow-hidden group cursor-pointer block"
                >
                  <Image
                    src="/images/ambiance-cafe-latte-art.png"
                    alt="Nos coffrets"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black/40 backdrop-blur-xl border border-white/15 rounded-2xl px-8 py-5 text-center shadow-lg">
                      <div className="flex items-center justify-center gap-3 mb-2">
                        <span className="w-8 h-px bg-white/40"></span>
                        <i className="fas fa-gift text-white/80"></i>
                        <span className="w-8 h-px bg-white/40"></span>
                      </div>
                      <p className="font-display text-2xl text-white">Coffrets</p>
                      <p className="text-white/50 text-xs mt-1 tracking-wide">Id&eacute;es cadeaux</p>
                    </div>
                  </div>
                </Link>
                {bestsellers.slice(0, 2).map((p) => (
                  <Link key={p.id} href={`/product/${p.id}`} className="block bg-white rounded-xl shadow-sm hover:shadow-md border border-border/50 overflow-hidden transition-all group cursor-pointer">
                    <div className="flex items-center gap-4 p-3">
                      <div className="w-20 h-20 rounded-lg bg-burgundy/5 flex items-center justify-center flex-shrink-0 overflow-hidden relative">
                        {p.images.length > 0 ? (
                          <ProductImage
                            src={p.images[0]}
                            alt={p.name}
                            className="object-cover w-full h-full"
                            fill
                          />
                        ) : (
                          <i className="fas fa-gift text-burgundy/40 text-lg"></i>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-muted uppercase tracking-wider mb-0.5">
                          {p.type === 'tea' ? 'Th\u00e9' : 'Caf\u00e9'}{p.origin ? ` \u00b7 ${p.origin}` : ''}
                        </p>
                        <p className="text-sm font-semibold text-espresso truncate group-hover:text-burgundy transition-colors">{p.name}</p>
                        <p className="text-burgundy font-bold text-base mt-1 price-tag">{p.finalPrice}&euro;</p>
                      </div>
                      <i className="fas fa-chevron-right text-xs text-muted/40 group-hover:text-burgundy transition-colors mr-1"></i>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            BESTSELLERS (remonté en position 3)
            ============================================================ */}
        <section id="bestsellers" className="bg-crema py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header row */}
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="section-label mb-2">Les plus aim&eacute;s</span>
                <h2 className="font-display text-3xl sm:text-display-sm mt-2">Bestsellers</h2>
              </div>
              <Link href="/products" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-caramel hover:text-copper transition-colors">
                Voir tout
                <i className="fas fa-arrow-right text-xs"></i>
              </Link>
            </div>

            {/* Product grid */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <div className="aspect-[3/4] skeleton rounded-2xl"></div>
                    <div className="h-4 skeleton rounded w-3/4"></div>
                    <div className="h-4 skeleton rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {bestsellers.slice(0, 4).map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="product-card group cursor-pointer"
                  >
                    {/* Image */}
                    <div className="product-image-wrapper aspect-[3/4] flex items-center justify-center relative">
                      {product.origin && (
                        <span className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-[10px] font-semibold text-muted">
                          {product.origin}
                        </span>
                      )}
                      {product.images.length > 0 ? (
                        product.images[0]?.includes('localhost') ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="object-cover product-image-scale w-full h-full"
                          />
                        ) : (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className="object-cover product-image-scale"
                          />
                        )
                      ) : (
                        <div className="product-image-scale flex items-center justify-center w-full h-full">
                          <i className={`fas ${product.type === 'tea' ? 'fa-leaf' : 'fa-mug-hot'} text-3xl ${product.type === 'tea' ? 'text-forest/30' : 'text-caramel/30'}`}></i>
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <span className="btn-add-cart w-full text-xs sm:text-sm flex items-center justify-center gap-2">
                          <i className="fas fa-plus"></i>
                          Ajouter
                        </span>
                      </div>
                    </div>
                    <div className="p-3 sm:p-4">
                      <p className="text-[11px] text-muted uppercase tracking-wider mb-1">
                        {product.type === 'tea' ? 'Th\u00e9' : 'Caf\u00e9'}{product.origin ? ` \u00b7 ${product.origin}` : ''}
                      </p>
                      <p className="font-medium text-sm line-clamp-2 leading-snug mb-1.5 group-hover:text-caramel transition-colors">
                        {product.name}
                      </p>
                      <p className="price-tag text-caramel text-base">
                        {product.finalPrice}&euro;
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="sm:hidden mt-8 text-center">
              <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-caramel">
                Voir tous les produits
                <i className="fas fa-arrow-right text-xs"></i>
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            NOS SELECTIONS DU MOMENT (café + thé fusionnés, fond sombre)
            ============================================================ */}
        <section className="relative bg-roast text-white py-16 sm:py-20 overflow-hidden">
          {/* Texture de fond subtile */}
          <div className="absolute inset-0">
            <Image
              src="/images/texture-grains-cafe.png"
              alt=""
              fill
              className="object-cover opacity-[0.07]"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section header */}
            <div className="text-center mb-14">
              <div className="flex items-center justify-center gap-4 mb-4">
                <span className="w-10 h-px bg-caramel/50"></span>
                <i className="fas fa-star text-caramel text-sm"></i>
                <span className="w-10 h-px bg-caramel/50"></span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-white">Nos s&eacute;lections du moment</h2>
              <p className="text-white/50 text-sm mt-2">Caf&eacute; et th&eacute; d&apos;exception, choisis ce mois-ci</p>
            </div>

            {/* Deux colonnes : café à gauche, thé à droite */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* === Café du mois === */}
              <div className="bg-white/[0.06] backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-10 h-10 rounded-full bg-caramel/20 flex items-center justify-center">
                    <i className="fas fa-mug-hot text-caramel text-sm"></i>
                  </span>
                  <div>
                    <p className="text-xs text-caramel font-semibold tracking-[0.15em] uppercase">Caf&eacute; du mois</p>
                    <h3 className="font-display text-xl text-white">{featuredCoffee?.title || '&Eacute;thiopie Yirgacheffe'}</h3>
                  </div>
                </div>

                {/* Image */}
                <div className="aspect-[4/3] rounded-2xl overflow-hidden relative mb-6 bg-white/5">
                  {featuredCoffee?.image || featuredCoffee?.product?.images?.[0] ? (
                    <Image
                      src={featuredCoffee.image || featuredCoffee.product!.images[0]}
                      alt={featuredCoffee.title || "Cafe du mois"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <i className="fas fa-mug-hot text-5xl text-white/10"></i>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div
                  className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3 [&_p]:m-0"
                  dangerouslySetInnerHTML={{
                    __html: featuredCoffee?.description ||
                      "Un profil aromatique d'une finesse exceptionnelle. Notes florales d\u00e9licates et acidit\u00e9 vive."
                  }}
                />

                {/* Flavor notes */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {(featuredCoffee?.flavorNotes || ['Jasmin', 'Bergamote']).slice(0, 3).map((note, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-caramel/15 text-caramel text-xs font-medium">
                      {note}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between">
                  <Link
                    href={featuredCoffee?.product ? `/product/${featuredCoffee.product.id}` : '/products?type=coffee'}
                    className="inline-flex items-center gap-2 bg-caramel text-espresso px-5 py-2.5 rounded-full font-medium text-sm hover:bg-caramel/90 transition-colors"
                  >
                    D&eacute;couvrir
                    <i className="fas fa-arrow-right text-xs"></i>
                  </Link>
                  {featuredCoffee?.product && (
                    <span className="font-display text-2xl text-caramel">
                      {featuredCoffee.product.finalPrice}&euro;
                    </span>
                  )}
                </div>
              </div>

              {/* === Thé du mois === */}
              <div className="bg-white/[0.06] backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-10 h-10 rounded-full bg-tea/20 flex items-center justify-center">
                    <i className="fas fa-leaf text-tea text-sm"></i>
                  </span>
                  <div>
                    <p className="text-xs text-tea font-semibold tracking-[0.15em] uppercase">Th&eacute; du mois</p>
                    <h3 className="font-display text-xl text-white">{featuredTea?.title || 'S&eacute;lection th&eacute;'}</h3>
                  </div>
                </div>

                {/* Image */}
                <div className="aspect-[4/3] rounded-2xl overflow-hidden relative mb-6 bg-white/5">
                  {featuredTea?.image || featuredTea?.product?.images?.[0] ? (
                    <Image
                      src={featuredTea.image || featuredTea.product!.images[0]}
                      alt={featuredTea?.title || "The du mois"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <Image
                      src="/images/ambiance-the-tetsubin.png"
                      alt="The du mois"
                      fill
                      className="object-cover"
                    />
                  )}
                </div>

                {/* Description */}
                {featuredTea?.description ? (
                  <div
                    className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3 [&_p]:m-0"
                    dangerouslySetInnerHTML={{ __html: featuredTea.description }}
                  />
                ) : (
                  <p className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-3">
                    Des th&eacute;s s&eacute;lectionn&eacute;s avec soin, aux ar&ocirc;mes d&eacute;licats et aux saveurs authentiques.
                  </p>
                )}

                {/* Flavor notes */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {(featuredTea?.flavorNotes || ['D&eacute;licat', 'Floral']).slice(0, 3).map((note, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-tea/15 text-tea text-xs font-medium">
                      {note}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between">
                  <Link
                    href={featuredTea?.product ? `/product/${featuredTea.product.id}` : '/products?type=tea'}
                    className="inline-flex items-center gap-2 bg-tea text-white px-5 py-2.5 rounded-full font-medium text-sm hover:bg-tea/90 transition-colors"
                  >
                    D&eacute;couvrir
                    <i className="fas fa-arrow-right text-xs"></i>
                  </Link>
                  {featuredTea?.product && (
                    <span className="font-display text-2xl text-tea">
                      {featuredTea.product.finalPrice}&euro;
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            STORYTELLING + REASSURANCE (fond blanc, 2 images café + thé)
            ============================================================ */}
        <section id="storytelling" className="bg-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Citation */}
            <div className="text-center max-w-3xl mx-auto mb-14">
              <blockquote className="font-display italic text-2xl sm:text-3xl leading-snug text-espresso mb-4">
                &laquo;&nbsp;Du producteur &agrave; votre tasse, nous s&eacute;lectionnons
                les meilleurs crus de caf&eacute; et de th&eacute; du monde.&nbsp;&raquo;
              </blockquote>
              <p className="text-muted text-sm">La Br&ucirc;lerie &mdash; Torr&eacute;faction artisanale</p>
            </div>

            {/* 2 images côte à côte */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-14">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                <Image
                  src="/images/ambiance-cafe-latte-art.png"
                  alt="Notre savoir-faire cafe"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-5">
                  <p className="font-display text-lg text-white">Caf&eacute;s torr&eacute;fi&eacute;s</p>
                  <p className="text-white/70 text-sm">Torr&eacute;faction artisanale &agrave; la commande</p>
                </div>
              </div>
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                <Image
                  src="/images/ambiance-the-tetsubin.png"
                  alt="Notre savoir-faire the"
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-5">
                  <p className="font-display text-lg text-white">Th&eacute;s d&apos;exception</p>
                  <p className="text-white/70 text-sm">S&eacute;lectionn&eacute;s dans les meilleurs jardins</p>
                </div>
              </div>
            </div>

            {/* Stats + CTA */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-10">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="font-display text-3xl sm:text-4xl text-caramel">{s.value}</p>
                  <p className="text-muted text-sm mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="text-center">
              <Link
                href="/notre-histoire"
                className="inline-flex items-center gap-2 border border-espresso/30 text-espresso rounded-full px-6 py-3 font-medium text-sm hover:bg-espresso hover:text-white transition-all"
              >
                D&eacute;couvrir notre histoire
                <i className="fas fa-arrow-right text-xs"></i>
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            NEWSLETTER
            ============================================================ */}
        <section className="bg-crema py-14 sm:py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-envelope text-caramel text-lg"></i>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl mb-2">Newsletter</h2>
            <p className="text-muted text-sm sm:text-base mb-6">
              Recevez nos nouveaut&eacute;s et <span className="font-semibold text-espresso">-10%</span> sur votre premi&egrave;re commande.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                placeholder="Votre adresse email"
                className="input flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                S&apos;inscrire
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                  <i className="fas fa-mug-hot text-espresso text-lg"></i>
                </div>
                <span className="font-display text-2xl">La Br&ucirc;lerie</span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">
                Caf&eacute;s torr&eacute;fi&eacute;s et th&eacute;s d&apos;exception, s&eacute;lectionn&eacute;s avec passion.
              </p>
            </div>

            {/* Aide */}
            <div>
              <h4 className="font-semibold mb-6">Aide</h4>
              <ul className="space-y-3">
                <li><Link href="/cgv" className="text-white/60 hover:text-caramel transition-colors text-sm">Conditions g&eacute;n&eacute;rales</Link></li>
                <li><Link href="/confidentialite" className="text-white/60 hover:text-caramel transition-colors text-sm">Confidentialit&eacute;</Link></li>
                <li><Link href="/retours" className="text-white/60 hover:text-caramel transition-colors text-sm">Retours & remboursements</Link></li>
              </ul>
            </div>

            {/* Contact */}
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
                  <span>12 Rue du Caf&eacute;<br />75001 Paris</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/40 text-sm">
              &copy; 2025 La Br&ucirc;lerie. Tous droits r&eacute;serv&eacute;s.
            </p>
            <div className="flex items-center gap-6">
              <i className="fab fa-cc-visa text-2xl text-white/40"></i>
              <i className="fab fa-cc-mastercard text-2xl text-white/40"></i>
              <i className="fas fa-lock text-white/40"></i>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
