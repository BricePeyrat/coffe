'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useDisabledProductsStore } from '@/lib/disabled-products-store';
import { useDisabledCategoriesStore, ProductType } from '@/lib/disabled-categories-store';
import {
  useProductOverridesStore,
  mergeProductWithOverride,
  getPackagingPrice,
  isPackagingAvailable
} from '@/lib/product-overrides-store';
import {
  fetchProducts,
  Product,
  ROAST_LEVEL_LABELS,
  TEA_TYPE_LABELS,
  CAFFEINE_LEVEL_LABELS,
  IDEAL_MOMENT_LABELS,
  CERTIFICATION_LABELS,
} from '@/lib/api';
import UserMenu from '@/components/UserMenu';
import { useCompareStore } from '@/lib/compare-store';

type SortOption = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc' | 'newest';
type StockFilter = 'all' | 'in-stock' | 'out-of-stock';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const typeFilter = searchParams.get('type');
  const { isAuthenticated, user, logout } = useAuthStore();
  const { addItem, getItemCount } = useCartStore();
  const { toggleFavorite, isFavorite, getFavoritesCount } = useFavoritesStore();
  const { isDisabled, disabledProductIds } = useDisabledProductsStore();
  const { isTypeDisabled, isProductTypeDisabled, disabledTypes } = useDisabledCategoriesStore();
  const { overrides, getOverride } = useProductOverridesStore();
  const { addProduct: addToCompare, removeProduct: removeFromCompare, isInCompare, getCount: getCompareCount } = useCompareStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if accessing a disabled category
  useEffect(() => {
    if (mounted && typeFilter && isTypeDisabled(typeFilter as ProductType)) {
      router.push('/products');
    }
  }, [mounted, typeFilter, isTypeDisabled, router]);

  // Filters & Sort
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Advanced filters - Coffee
  const [selectedRoastLevels, setSelectedRoastLevels] = useState<string[]>([]);
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>([]);
  const [singleOriginOnly, setSingleOriginOnly] = useState(false);

  // Advanced filters - Tea
  const [selectedTeaTypes, setSelectedTeaTypes] = useState<string[]>([]);
  const [selectedCaffeineLevels, setSelectedCaffeineLevels] = useState<string[]>([]);
  const [selectedMoments, setSelectedMoments] = useState<string[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const data = await fetchProducts(1, 50, typeFilter || undefined);
        const productList = (data['hydra:member'] || data.member || [])
          .filter((p: Product) => !p.name.toLowerCase().includes('xxx'));
        // Apply any admin overrides to each product
        const mergedProducts = productList.map((product: Product) => {
          const override = getOverride(product.id);
          return mergeProductWithOverride(product, override);
        });
        setProducts(mergedProducts);
        setFilteredProducts(mergedProducts);
      } catch (error) {
        console.error('Error loading products:', error);
        setError('Impossible de charger les produits');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [getOverride, typeFilter]);

  // Extract all unique flavor notes
  const allFlavors = Array.from(
    new Set(products.flatMap(p => p.flavorNotes))
  ).sort();

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...products];

    // Filter out disabled products (admin-disabled)
    filtered = filtered.filter(p => !isDisabled(p.id));

    // Filter out products from disabled categories
    filtered = filtered.filter(p => !isProductTypeDisabled(p.type));

    // Stock filter
    if (stockFilter === 'in-stock') {
      filtered = filtered.filter(p => p.inStock);
    } else if (stockFilter === 'out-of-stock') {
      filtered = filtered.filter(p => !p.inStock);
    }

    // Price filter
    filtered = filtered.filter(p => {
      const price = parseFloat(p.finalPrice);
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Flavor filter
    if (selectedFlavors.length > 0) {
      filtered = filtered.filter(p =>
        selectedFlavors.some(flavor => p.flavorNotes.includes(flavor))
      );
    }

    // Coffee-specific filters
    if (selectedRoastLevels.length > 0) {
      filtered = filtered.filter(p =>
        p.roastLevel && selectedRoastLevels.includes(p.roastLevel)
      );
    }

    if (selectedCertifications.length > 0) {
      filtered = filtered.filter(p =>
        p.certifications && selectedCertifications.some(cert => p.certifications?.includes(cert))
      );
    }

    if (singleOriginOnly) {
      filtered = filtered.filter(p => p.isSingleOrigin === true);
    }

    // Tea-specific filters
    if (selectedTeaTypes.length > 0) {
      filtered = filtered.filter(p =>
        p.teaType && selectedTeaTypes.includes(p.teaType)
      );
    }

    if (selectedCaffeineLevels.length > 0) {
      filtered = filtered.filter(p =>
        p.caffeineLevel && selectedCaffeineLevels.includes(p.caffeineLevel)
      );
    }

    if (selectedMoments.length > 0) {
      filtered = filtered.filter(p =>
        p.idealMoment && selectedMoments.includes(p.idealMoment)
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-asc':
          return parseFloat(a.finalPrice) - parseFloat(b.finalPrice);
        case 'price-desc':
          return parseFloat(b.finalPrice) - parseFloat(a.finalPrice);
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  }, [products, sortBy, stockFilter, priceRange, selectedFlavors, disabledProductIds, isDisabled, disabledTypes, isProductTypeDisabled, selectedRoastLevels, selectedCertifications, singleOriginOnly, selectedTeaTypes, selectedCaffeineLevels, selectedMoments]);

  const toggleFlavor = (flavor: string) => {
    setSelectedFlavors(prev =>
      prev.includes(flavor)
        ? prev.filter(f => f !== flavor)
        : [...prev, flavor]
    );
  };

  const toggleRoastLevel = (level: string) => {
    setSelectedRoastLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleCertification = (cert: string) => {
    setSelectedCertifications(prev =>
      prev.includes(cert) ? prev.filter(c => c !== cert) : [...prev, cert]
    );
  };

  const toggleTeaType = (type: string) => {
    setSelectedTeaTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleCaffeineLevel = (level: string) => {
    setSelectedCaffeineLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleMoment = (moment: string) => {
    setSelectedMoments(prev =>
      prev.includes(moment) ? prev.filter(m => m !== moment) : [...prev, moment]
    );
  };

  const clearFilters = () => {
    setStockFilter('all');
    setPriceRange([0, 100]);
    setSelectedFlavors([]);
    setSelectedRoastLevels([]);
    setSelectedCertifications([]);
    setSingleOriginOnly(false);
    setSelectedTeaTypes([]);
    setSelectedCaffeineLevels([]);
    setSelectedMoments([]);
  };

  const handleAddToCart = async (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.inStock) return;

    const result = await addItem(product, 1);
    if (result.success) {
      setToastMessage(`${product.name} ajouté au panier`);
    } else {
      setToastMessage(result.error || 'Erreur lors de l\'ajout au panier');
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleToggleFavorite = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();

    const wasFavorite = isFavorite(product.id);
    toggleFavorite(product);
    setToastMessage(wasFavorite ? `${product.name} retiré des favoris` : `${product.name} ajouté aux favoris`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleToggleCompare = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInCompare(product.id)) {
      removeFromCompare(product.id);
      setToastMessage(`${product.name} retiré du comparateur`);
    } else {
      const added = addToCompare(product);
      if (added) {
        setToastMessage(`${product.name} ajouté au comparateur`);
      } else {
        setToastMessage('Maximum 4 produits du même type');
      }
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const isBio = (name: string) => name.toUpperCase().includes('BIO');

  const activeFiltersCount = (stockFilter !== 'all' ? 1 : 0) +
    (priceRange[0] !== 0 || priceRange[1] !== 100 ? 1 : 0) +
    selectedFlavors.length +
    selectedRoastLevels.length +
    selectedCertifications.length +
    (singleOriginOnly ? 1 : 0) +
    selectedTeaTypes.length +
    selectedCaffeineLevels.length +
    selectedMoments.length;

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": typeFilter === 'coffee' ? 'Nos Cafés' : typeFilter === 'tea' ? 'Nos Thés' : 'Tous nos produits',
    "numberOfItems": filteredProducts.length,
    "itemListElement": filteredProducts.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "url": `https://spireat.fr/product/${p.id}`,
      "name": p.name,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-forest text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3">
            <i className="fas fa-check-circle text-xl"></i>
            <span className="font-medium">{toastMessage}</span>
            <button
              onClick={() => setShowToast(false)}
              className="ml-2 text-white/60 hover:text-white"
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
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-6">
              {!isTypeDisabled('coffee') && (
                <Link href="/products?type=coffee" className={`transition-colors font-medium ${typeFilter === 'coffee' ? 'text-caramel font-semibold' : 'text-espresso hover:text-caramel'}`}>Cafés</Link>
              )}
              {!isTypeDisabled('tea') && (
                <Link href="/products?type=tea" className={`transition-colors font-medium ${typeFilter === 'tea' ? 'text-tea font-semibold' : 'text-espresso hover:text-tea'}`}>Thés</Link>
              )}
              {!isTypeDisabled('equipment') && (
                <Link href="/products?type=equipment" className={`transition-colors font-medium ${typeFilter === 'equipment' ? 'text-copper font-semibold' : 'text-espresso hover:text-copper'}`}>Machines</Link>
              )}
              {!isTypeDisabled('accessory') && (
                <Link href="/products?type=accessory" className={`transition-colors font-medium ${typeFilter === 'accessory' ? 'text-copper font-semibold' : 'text-espresso hover:text-copper'}`}>Accessoires</Link>
              )}
              {!isTypeDisabled('gift-set') && (
                <Link href="/products?type=gift-set" className={`transition-colors font-medium ${typeFilter === 'gift-set' ? 'text-burgundy font-semibold' : 'text-espresso hover:text-burgundy'}`}>Coffrets</Link>
              )}
              <Link href="/notre-histoire" className="text-muted hover:text-caramel transition-colors font-medium">Notre Histoire</Link>
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <UserMenu />
              ) : (
                <Link href="/login" className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                  <i className="fas fa-user text-lg"></i>
                </Link>
              )}

              <Link href="/favorites" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-burgundy transition-colors">
                <i className="fas fa-heart text-lg"></i>
                {mounted && getFavoritesCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-burgundy text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getFavoritesCount()}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg"></i>
                {mounted && getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden w-10 h-10 flex items-center justify-center text-espresso"
              >
                <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-border pt-4 animate-slide-down">
              <nav className="flex flex-col gap-1">
                <Link href="/products?type=coffee" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Cafés</Link>
                <Link href="/products?type=tea" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-espresso hover:bg-crema rounded-lg font-medium">Thés</Link>
                <Link href="/products" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Tous les produits</Link>
                <Link href="/notre-histoire" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Notre Histoire</Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-screen bg-surface">
        {/* Hero Banner */}
        <section className={`py-16 ${
          typeFilter === 'tea' ? 'bg-tea' :
          typeFilter === 'equipment' ? 'bg-espresso' :
          typeFilter === 'accessory' ? 'bg-copper' :
          typeFilter === 'gift-set' ? 'bg-burgundy' :
          'bg-roast'
        }`}>
          <div className="container mx-auto px-6">
            <div className="max-w-2xl">
              <span className="text-caramel text-sm font-semibold tracking-wide uppercase">Notre Collection</span>
              <h1 className="font-display text-4xl md:text-5xl text-white mt-3 mb-4">
                {typeFilter === 'coffee' && "Cafés d'Exception"}
                {typeFilter === 'tea' && "Thés d'Exception"}
                {typeFilter === 'equipment' && "Machines & Équipements"}
                {typeFilter === 'accessory' && "Accessoires"}
                {typeFilter === 'gift-set' && "Coffrets Cadeaux"}
                {!typeFilter && "Tous nos Produits"}
              </h1>
              <p className="text-white/70 text-lg">
                {typeFilter === 'coffee' && "Explorez notre sélection de cafés artisanaux, torréfiés avec passion pour révéler des arômes uniques."}
                {typeFilter === 'tea' && "Découvrez notre collection de thés fins, sélectionnés pour leurs saveurs subtiles et leurs bienfaits."}
                {typeFilter === 'equipment' && "Des machines et équipements professionnels pour préparer votre café et thé comme un barista."}
                {typeFilter === 'accessory' && "Tous les accessoires indispensables pour sublimer votre expérience café et thé."}
                {typeFilter === 'gift-set' && "Des coffrets soigneusement composés pour offrir ou se faire plaisir."}
                {!typeFilter && "Parcourez notre collection complète de cafés, thés, machines et accessoires."}
              </p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 py-8">
          {/* Filters Bar */}
          <div className="bg-white rounded-2xl shadow-soft p-4 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Results count */}
              <div className="flex items-center gap-3">
                <span className="text-espresso font-semibold">
                  {filteredProducts.length} {
                    typeFilter === 'tea' ? (filteredProducts.length > 1 ? 'thés' : 'thé') :
                    typeFilter === 'coffee' ? (filteredProducts.length > 1 ? 'cafés' : 'café') :
                    typeFilter === 'equipment' ? (filteredProducts.length > 1 ? 'machines' : 'machine') :
                    typeFilter === 'accessory' ? (filteredProducts.length > 1 ? 'accessoires' : 'accessoire') :
                    typeFilter === 'gift-set' ? (filteredProducts.length > 1 ? 'coffrets' : 'coffret') :
                    (filteredProducts.length > 1 ? 'produits' : 'produit')
                  }
                </span>
                <span className="text-muted text-sm">{filteredProducts.length > 1 ? 'disponibles' : 'disponible'}</span>
              </div>

              {/* Sort and Filter buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Sort dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-4 py-2.5 border border-border rounded-xl bg-white text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                >
                  <option value="name-asc">Nom (A-Z)</option>
                  <option value="name-desc">Nom (Z-A)</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                  <option value="newest">Plus récents</option>
                </select>

                {/* Stock filter */}
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value as StockFilter)}
                  className="px-4 py-2.5 border border-border rounded-xl bg-white text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                >
                  <option value="all">Tous les produits</option>
                  <option value="in-stock">En stock</option>
                  <option value="out-of-stock">En rupture</option>
                </select>

                {/* Toggle filters */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    showFilters || activeFiltersCount > 0
                      ? 'bg-caramel text-white'
                      : 'bg-crema text-espresso hover:bg-caramel/10'
                  }`}
                >
                  <i className="fas fa-sliders-h"></i>
                  Filtres
                  {activeFiltersCount > 0 && (
                    <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-xs">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Advanced Filters Panel */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-border animate-slide-down">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Price Range */}
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      <i className="fas fa-euro-sign mr-2 text-caramel"></i>
                      Prix : {priceRange[0]}€ - {priceRange[1]}€
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
                        className="flex-1 accent-caramel"
                      />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                        className="flex-1 accent-caramel"
                      />
                    </div>
                  </div>

                  {/* Flavor Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      <i className="fas fa-lemon mr-2 text-caramel"></i>
                      Notes gustatives
                    </label>
                    <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                      {allFlavors.map((flavor) => (
                        <button
                          key={flavor}
                          onClick={() => toggleFlavor(flavor)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            selectedFlavors.includes(flavor)
                              ? 'bg-caramel text-white'
                              : 'bg-crema text-muted hover:bg-caramel/10 hover:text-espresso'
                          }`}
                        >
                          {flavor}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Certifications - Always visible */}
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      <i className="fas fa-certificate mr-2 text-caramel"></i>
                      Certifications
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(CERTIFICATION_LABELS).map(([key, { label, icon }]) => (
                        <button
                          key={key}
                          onClick={() => toggleCertification(key)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
                            selectedCertifications.includes(key)
                              ? 'bg-green-600 text-white'
                              : 'bg-green-50 text-green-700 hover:bg-green-100'
                          }`}
                        >
                          <span>{icon}</span>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Coffee-specific: Roast Level */}
                  {(typeFilter === 'coffee' || !typeFilter) && (
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">
                        <i className="fas fa-fire mr-2 text-caramel"></i>
                        Niveau de torréfaction
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(ROAST_LEVEL_LABELS).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => toggleRoastLevel(key)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                              selectedRoastLevels.includes(key)
                                ? 'bg-amber-600 text-white'
                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            }`}
                          >
                            {label.replace('Torréfaction ', '')}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Coffee-specific: Single Origin */}
                  {(typeFilter === 'coffee' || !typeFilter) && (
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">
                        <i className="fas fa-gem mr-2 text-caramel"></i>
                        Origine unique
                      </label>
                      <button
                        onClick={() => setSingleOriginOnly(!singleOriginOnly)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                          singleOriginOnly
                            ? 'bg-caramel text-white'
                            : 'bg-crema text-muted hover:bg-caramel/10 hover:text-espresso'
                        }`}
                      >
                        <i className={`fas ${singleOriginOnly ? 'fa-check-circle' : 'fa-circle'}`}></i>
                        Single Origin uniquement
                      </button>
                    </div>
                  )}

                  {/* Tea-specific: Tea Type */}
                  {(typeFilter === 'tea' || !typeFilter) && (
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">
                        <i className="fas fa-leaf mr-2 text-tea"></i>
                        Type de thé
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(TEA_TYPE_LABELS).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => toggleTeaType(key)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                              selectedTeaTypes.includes(key)
                                ? 'bg-tea text-white'
                                : 'bg-tea/10 text-tea hover:bg-tea/20'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tea-specific: Caffeine Level */}
                  {(typeFilter === 'tea' || !typeFilter) && (
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">
                        <i className="fas fa-bolt mr-2 text-tea"></i>
                        Niveau de caféine
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(CAFFEINE_LEVEL_LABELS).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => toggleCaffeineLevel(key)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                              selectedCaffeineLevels.includes(key)
                                ? 'bg-purple-600 text-white'
                                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tea-specific: Ideal Moment */}
                  {(typeFilter === 'tea' || !typeFilter) && (
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">
                        <i className="fas fa-clock mr-2 text-tea"></i>
                        Moment idéal
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(IDEAL_MOMENT_LABELS).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => toggleMoment(key)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                              selectedMoments.includes(key)
                                ? 'bg-blue-600 text-white'
                                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Clear filters */}
                {activeFiltersCount > 0 && (
                  <div className="mt-6 pt-4 border-t border-border text-center">
                    <button
                      onClick={clearFilters}
                      className="text-error hover:text-red-700 font-medium text-sm flex items-center gap-2 mx-auto"
                    >
                      <i className="fas fa-times"></i>
                      Réinitialiser tous les filtres ({activeFiltersCount})
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden">
                  <div className="aspect-square skeleton"></div>
                  <div className="p-5 space-y-3">
                    <div className="h-6 skeleton rounded-lg w-3/4"></div>
                    <div className="h-4 skeleton rounded-lg w-1/2"></div>
                    <div className="h-10 skeleton rounded-lg w-full mt-4"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-20">
              <div className="inline-flex items-center gap-3 bg-red-50 text-error px-6 py-4 rounded-xl">
                <i className="fas fa-exclamation-triangle text-xl"></i>
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-search text-3xl text-muted"></i>
              </div>
              <h3 className="font-display text-2xl text-espresso mb-2">Aucun résultat</h3>
              <p className="text-muted mb-6">Aucun produit ne correspond à vos critères</p>
              <button
                onClick={clearFilters}
                className="text-caramel font-semibold hover:text-copper transition-colors"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* Products Grid */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const override = getOverride(product.id);
                const isWeightProduct = product.hasWeightVariants !== false && (product.type === 'coffee' || product.type === 'tea');
                // Use variant price from API if available, otherwise fallback to calculated price
                const variant250g = product.variants?.find(v => v.weight === '250g');
                const displayPrice = isWeightProduct
                  ? (variant250g?.finalPrice || getPackagingPrice(product.finalPrice, '250g', override))
                  : product.finalPrice;
                const hasAnyAvailablePackaging = isWeightProduct
                  ? (isPackagingAvailable('250g', override) ||
                     isPackagingAvailable('500g', override) ||
                     isPackagingAvailable('1kg', override))
                  : product.stockQuantity > 0;

                return (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className={`group bg-white rounded-2xl overflow-hidden border border-transparent hover:border-caramel/30 hover:shadow-medium transition-all duration-300 ${
                    !hasAnyAvailablePackaging ? 'opacity-70' : ''
                  }`}
                >
                  <div className="aspect-square relative overflow-hidden">
                    {product.images.length > 0 ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-contain p-6 group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className={`fas text-5xl text-muted/20 ${
                          product.type === 'tea' ? 'fa-leaf' :
                          product.type === 'equipment' ? 'fa-blender' :
                          product.type === 'accessory' ? 'fa-mug-saucer' :
                          product.type === 'gift-set' ? 'fa-gift' :
                          'fa-mug-hot'
                        }`}></i>
                      </div>
                    )}

                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      {/* Bio badge */}
                      {(isBio(product.name) || product.certifications?.includes('bio')) && (
                        <span className="badge badge-forest">
                          <i className="fas fa-leaf mr-1"></i>BIO
                        </span>
                      )}
                      {/* Single Origin badge */}
                      {product.isSingleOrigin && (
                        <span className="bg-caramel/90 text-white text-xs px-2 py-1 rounded-full font-medium">
                          <i className="fas fa-gem mr-1"></i>Single Origin
                        </span>
                      )}
                      {/* Roast level badge for coffee */}
                      {product.type === 'coffee' && product.roastLevel && (
                        <span className="bg-amber-600/90 text-white text-xs px-2 py-1 rounded-full font-medium">
                          {ROAST_LEVEL_LABELS[product.roastLevel]?.replace('Torréfaction ', '') || product.roastLevel}
                        </span>
                      )}
                      {/* Tea type badge */}
                      {product.type === 'tea' && product.teaType && (
                        <span className="bg-tea/90 text-white text-xs px-2 py-1 rounded-full font-medium">
                          {TEA_TYPE_LABELS[product.teaType] || product.teaType}
                        </span>
                      )}
                    </div>

                    {/* Favorite & Compare buttons + Stock badge */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                      {/* Favorite button */}
                      <button
                        onClick={(e) => handleToggleFavorite(e, product)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-soft ${
                          mounted && isFavorite(product.id)
                            ? 'bg-burgundy text-white'
                            : 'bg-white text-muted hover:text-burgundy'
                        }`}
                      >
                        <i className={`${mounted && isFavorite(product.id) ? 'fas' : 'far'} fa-heart text-sm`}></i>
                      </button>
                      {/* Compare button */}
                      {(product.type === 'coffee' || product.type === 'tea') && (
                        <button
                          onClick={(e) => handleToggleCompare(e, product)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-soft ${
                            mounted && isInCompare(product.id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-muted hover:text-blue-600'
                          }`}
                          title={isInCompare(product.id) ? 'Retirer du comparateur' : 'Ajouter au comparateur'}
                        >
                          <i className="fas fa-balance-scale text-sm"></i>
                        </button>
                      )}
                      {/* Out of stock badge */}
                      {!hasAnyAvailablePackaging && (
                        <span className="badge badge-burgundy">Rupture</span>
                      )}
                    </div>

                    {/* Quick add button */}
                    {hasAnyAvailablePackaging && (
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className="absolute bottom-4 right-4 w-12 h-12 bg-caramel text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-copper shadow-medium"
                      >
                        <i className="fas fa-plus"></i>
                      </button>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-espresso mb-2 line-clamp-2 group-hover:text-caramel transition-colors">
                      {product.name}
                    </h3>

                    {product.flavorNotes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {product.flavorNotes.slice(0, 2).map((note, idx) => (
                          <span key={idx} className="text-xs text-muted bg-crema px-2 py-1 rounded-md">
                            {note}
                          </span>
                        ))}
                        {product.flavorNotes.length > 2 && (
                          <span className="text-xs text-muted bg-crema px-2 py-1 rounded-md">
                            +{product.flavorNotes.length - 2}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div>
                        <span className="text-2xl font-bold text-caramel">{displayPrice}€</span>
                        {isWeightProduct && <span className="text-xs text-muted ml-1">/250g</span>}
                      </div>
                      {hasAnyAvailablePackaging ? (
                        <span className="text-xs text-forest font-medium flex items-center gap-1">
                          <i className="fas fa-check-circle"></i>
                          En stock
                        </span>
                      ) : (
                        <span className="text-xs text-error font-medium">Indisponible</span>
                      )}
                    </div>
                  </div>
                </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-espresso text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brûlerie</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/60">
              <Link href="/retours" className="hover:text-caramel transition-colors">Retours</Link>
              <a href="mailto:contact@labrulerie.fr" className="hover:text-caramel transition-colors">Contact</a>
              <Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
            © 2024 La Brûlerie. Tous droits réservés.
          </div>
        </div>
      </footer>

      {/* Floating Compare Button */}
      {mounted && getCompareCount() > 0 && (
        <Link
          href="/compare"
          className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-6 py-4 rounded-2xl shadow-strong flex items-center gap-3 hover:bg-blue-700 transition-colors animate-slide-in"
        >
          <i className="fas fa-balance-scale text-xl"></i>
          <span className="font-medium">Comparer ({getCompareCount()})</span>
        </Link>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}
