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
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
        const productList = data['hydra:member'] || data.member || [];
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

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.flavorNotes.some(n => n.toLowerCase().includes(q)) ||
        (p.origin && p.origin.toLowerCase().includes(q)) ||
        (p.region && p.region.toLowerCase().includes(q))
      );
    }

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
  }, [products, sortBy, stockFilter, priceRange, selectedFlavors, disabledProductIds, isDisabled, disabledTypes, isProductTypeDisabled, selectedRoastLevels, selectedCertifications, singleOriginOnly, selectedTeaTypes, selectedCaffeineLevels, selectedMoments, searchQuery]);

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

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-forest text-white px-6 py-4 rounded-2xl shadow-medium flex items-center gap-3">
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
                <Link href="/products" className="px-4 py-3 text-caramel bg-caramel/5 rounded-lg font-semibold">Nos Cafés</Link>
                <Link href="/products?type=tea" className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Nos Thés</Link>
                <Link href="/notre-histoire" className="px-4 py-3 text-muted hover:bg-crema rounded-lg font-medium">Notre Histoire</Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-screen bg-surface">
        {/* Hero Banner */}
        <section className="relative py-16 md:py-20 overflow-hidden">
          {/* Background image */}
          <Image
            src={
              typeFilter === 'coffee' ? '/images/hero-cafes-exception.png' :
              typeFilter === 'tea' ? '/images/hero-thes-exception.png' :
              typeFilter === 'accessory' ? '/images/hero-accessoires.png' :
              typeFilter === 'gift-set' ? '/images/ambiance-cafe-latte-art.png' :
              '/images/hero-flatlay-premium.png'
            }
            alt=""
            fill
            className="object-cover"
            priority
          />
          {/* Dark overlay for readability */}
          <div className={`absolute inset-0 ${
            typeFilter === 'tea' ? 'bg-espresso/70' :
            typeFilter === 'equipment' ? 'bg-espresso/80' :
            typeFilter === 'accessory' ? 'bg-copper/75' :
            typeFilter === 'gift-set' ? 'bg-burgundy/70' :
            'bg-roast/75'
          }`} />
          <div className="relative z-10 container mx-auto px-6">
            <div className="max-w-2xl">
              <span className="section-label text-caramel/80 mb-3 block">Notre Collection</span>
              <h1 className="font-display text-3xl md:text-4xl text-white mt-2 mb-3">
                {typeFilter === 'coffee' && "Cafés d'Exception"}
                {typeFilter === 'tea' && "Thés d'Exception"}
                {typeFilter === 'equipment' && "Machines & Équipements"}
                {typeFilter === 'accessory' && "Accessoires"}
                {typeFilter === 'gift-set' && "Coffrets Cadeaux"}
                {!typeFilter && "Tous nos Produits"}
              </h1>
              <p className="text-white/60 text-base md:text-lg leading-relaxed">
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
          {/* Search + Sort Bar */}
          <div className="bg-white rounded-2xl shadow-soft p-4 mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {/* Results count */}
              {!loading && !error && (
                <span className="hidden sm:block text-sm text-muted whitespace-nowrap font-medium">
                  {filteredProducts.length} produit{filteredProducts.length !== 1 ? 's' : ''}
                </span>
              )}
              {/* Search */}
              <div className="relative flex-1">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un produit..."
                  className="w-full pl-11 pr-4 py-2.5 border border-border rounded-xl bg-white text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>

              {/* Sort dropdown */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-4 py-2.5 border border-border rounded-xl bg-white text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
              >
                <option value="name-asc">Nom (A-Z)</option>
                <option value="name-desc">Nom (Z-A)</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix decroissant</option>
                <option value="newest">Plus recents</option>
              </select>

              {/* Toggle filters */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap ${
                  showFilters || activeFiltersCount > 0
                    ? 'bg-caramel text-white shadow-soft'
                    : 'border border-border text-muted hover:text-espresso hover:border-caramel/30'
                }`}
              >
                <i className="fas fa-sliders-h"></i>
                Filtrer
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-xs">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-sm text-muted">{filteredProducts.length} resultats</span>
              {selectedRoastLevels.map(level => (
                <button key={level} onClick={() => toggleRoastLevel(level)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-espresso shadow-soft hover:shadow-medium transition-shadow">
                  {ROAST_LEVEL_LABELS[level]?.replace('Torrefaction ', '') || level}
                  <i className="fas fa-times text-xs text-muted"></i>
                </button>
              ))}
              {selectedTeaTypes.map(type => (
                <button key={type} onClick={() => toggleTeaType(type)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-espresso shadow-soft hover:shadow-medium transition-shadow">
                  {TEA_TYPE_LABELS[type] || type}
                  <i className="fas fa-times text-xs text-muted"></i>
                </button>
              ))}
              {selectedCertifications.map(cert => (
                <button key={cert} onClick={() => toggleCertification(cert)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-espresso shadow-soft hover:shadow-medium transition-shadow">
                  {CERTIFICATION_LABELS[cert]?.label || cert}
                  <i className="fas fa-times text-xs text-muted"></i>
                </button>
              ))}
              {(priceRange[0] !== 0 || priceRange[1] !== 100) && (
                <button onClick={() => setPriceRange([0, 100])} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-espresso shadow-soft hover:shadow-medium transition-shadow">
                  {priceRange[0]}€ - {priceRange[1]}€
                  <i className="fas fa-times text-xs text-muted"></i>
                </button>
              )}
              {singleOriginOnly && (
                <button onClick={() => setSingleOriginOnly(false)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-espresso shadow-soft hover:shadow-medium transition-shadow">
                  Single Origin
                  <i className="fas fa-times text-xs text-muted"></i>
                </button>
              )}
              <button
                onClick={clearFilters}
                className="text-error text-sm font-medium hover:text-red-700 transition-colors"
              >
                Tout effacer
              </button>
            </div>
          )}

          {/* Filters Panel — Progressive disclosure */}
          {showFilters && (
            <div className="bg-white rounded-2xl shadow-soft p-4 mb-8 animate-slide-down">
              {/* Level 1: Main filters (always visible when panel open) */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold text-espresso mb-3">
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

                {/* Coffee: Roast Level / Tea: Tea Type */}
                {(typeFilter === 'coffee' || (!typeFilter && !typeFilter)) && (
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      Torrefaction
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(ROAST_LEVEL_LABELS).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => toggleRoastLevel(key)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            selectedRoastLevels.includes(key)
                              ? 'bg-caramel text-white'
                              : 'bg-crema text-muted hover:bg-caramel/10 hover:text-espresso'
                          }`}
                        >
                          {label.replace('Torrefaction ', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(typeFilter === 'tea') && (
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      Type de the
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

                {/* No specific type: show both roast + tea type */}
                {!typeFilter && (
                  <div>
                    <label className="block text-sm font-semibold text-espresso mb-3">
                      Type de the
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

                {/* Stock filter */}
                <div>
                  <label className="block text-sm font-semibold text-espresso mb-3">
                    Disponibilite
                  </label>
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value as StockFilter)}
                    className="w-full px-4 py-2.5 border border-border rounded-xl bg-white text-espresso text-sm focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  >
                    <option value="all">Tous</option>
                    <option value="in-stock">En stock</option>
                    <option value="out-of-stock">En rupture</option>
                  </select>
                </div>
              </div>

              {/* Level 2: "Plus de filtres" — advanced filters hidden by default */}
              <div className="mt-4 pt-4 border-t border-border">
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="text-sm text-muted hover:text-caramel transition-colors flex items-center gap-2 font-medium"
                >
                  <i className={`fas fa-chevron-${showAdvancedFilters ? 'up' : 'down'} text-xs`}></i>
                  Plus de filtres
                </button>

                {showAdvancedFilters && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4 animate-slide-down">
                    {/* Certifications */}
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">Certifications</label>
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

                    {/* Flavor Notes */}
                    <div>
                      <label className="block text-sm font-semibold text-espresso mb-3">Notes gustatives</label>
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

                    {/* Single Origin */}
                    {(typeFilter === 'coffee' || !typeFilter) && (
                      <div>
                        <label className="block text-sm font-semibold text-espresso mb-3">Origine unique</label>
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

                    {/* Caffeine Level */}
                    {(typeFilter === 'tea' || !typeFilter) && (
                      <div>
                        <label className="block text-sm font-semibold text-espresso mb-3">Niveau de cafeine</label>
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

                    {/* Ideal Moment */}
                    {(typeFilter === 'tea' || !typeFilter) && (
                      <div>
                        <label className="block text-sm font-semibold text-espresso mb-3">Moment ideal</label>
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
                )}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="product-card">
                  <div className="aspect-[4/5] product-image-wrapper skeleton"></div>
                  <div className="p-5 space-y-3">
                    <div className="h-5 skeleton rounded-lg w-3/4"></div>
                    <div className="flex gap-2">
                      <div className="h-6 skeleton rounded-full w-16"></div>
                      <div className="h-6 skeleton rounded-full w-14"></div>
                    </div>
                    <div className="h-7 skeleton rounded-lg w-20 mt-2"></div>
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
                <i className="fas fa-search text-3xl text-muted/30"></i>
              </div>
              <h3 className="font-display text-2xl text-espresso mb-2">Aucun résultat</h3>
              <p className="text-muted mb-8">Aucun produit ne correspond à vos critères de recherche.</p>
              <button
                onClick={clearFilters}
                className="btn-primary"
              >
                <i className="fas fa-rotate-left"></i>
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {/* Products Grid */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
                  className={`group product-card ${
                    !hasAnyAvailablePackaging ? 'opacity-70' : ''
                  }`}
                >
                  <div className="product-image-wrapper aspect-[4/5] relative">
                    {product.images.length > 0 ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover product-image-scale"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className={`fas text-5xl text-muted/15 ${
                          product.type === 'tea' ? 'fa-leaf' :
                          product.type === 'equipment' ? 'fa-blender' :
                          product.type === 'accessory' ? 'fa-mug-saucer' :
                          product.type === 'gift-set' ? 'fa-gift' :
                          'fa-mug-hot'
                        }`}></i>
                      </div>
                    )}

                    {/* Type badge — shown when no type filter is active */}
                    {!typeFilter && product.type && (
                      <div className="absolute top-3 left-3">
                        <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm text-espresso/70 inline-flex items-center gap-1">
                          <i className={`fas text-[9px] ${
                            product.type === 'coffee' ? 'fa-mug-hot text-caramel' :
                            product.type === 'tea' ? 'fa-leaf text-tea' :
                            product.type === 'equipment' ? 'fa-blender text-copper' :
                            product.type === 'accessory' ? 'fa-mug-saucer text-copper' :
                            product.type === 'gift-set' ? 'fa-gift text-burgundy' : ''
                          }`}></i>
                          {product.type === 'coffee' ? 'Caf\u00e9' :
                           product.type === 'tea' ? 'Th\u00e9' :
                           product.type === 'equipment' ? 'Machine' :
                           product.type === 'accessory' ? 'Accessoire' :
                           product.type === 'gift-set' ? 'Coffret' : ''}
                        </span>
                      </div>
                    )}

                    {/* Out of stock badge — subtle style */}
                    {!hasAnyAvailablePackaging && (
                      <div className="absolute top-3 left-3">
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-red-500">
                          Rupture
                        </span>
                      </div>
                    )}

                    {/* Favorite — always visible with glass bg */}
                    <button
                      onClick={(e) => handleToggleFavorite(e, product)}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                        mounted && isFavorite(product.id)
                          ? 'bg-burgundy text-white shadow-soft'
                          : 'bg-white/80 backdrop-blur-sm text-muted hover:text-burgundy opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <i className={`${mounted && isFavorite(product.id) ? 'fas' : 'far'} fa-heart text-sm`}></i>
                    </button>

                    {/* Compare button */}
                    <button
                      onClick={(e) => handleToggleCompare(e, product)}
                      className={`absolute top-3 right-14 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                        mounted && isInCompare(product.id)
                          ? 'bg-blue-600 text-white shadow-soft'
                          : 'bg-white/80 backdrop-blur-sm text-muted hover:text-blue-600 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <i className="fas fa-balance-scale text-sm"></i>
                    </button>

                    {/* Quick add button */}
                    {hasAnyAvailablePackaging && (
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className="btn-add-cart absolute bottom-3 right-3 w-11 h-11 !p-0 !rounded-full opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                      >
                        <i className="fas fa-plus text-sm"></i>
                      </button>
                    )}
                  </div>

                  <div className="p-4 pb-5">
                    <h3 className="font-medium text-espresso mb-2 line-clamp-2 group-hover:text-caramel transition-colors leading-snug">
                      {product.name}
                    </h3>

                    {product.flavorNotes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {product.flavorNotes.slice(0, 2).map((note, idx) => (
                          <span key={idx} className="text-[11px] text-muted bg-crema px-2.5 py-1 rounded-full font-medium">
                            {note}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="price-tag text-2xl text-caramel">{displayPrice}€</span>
                        {isWeightProduct && <span className="text-xs text-muted ml-1">/250g</span>}
                      </div>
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
      <footer className="bg-espresso text-white pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                  <i className="fas fa-mug-hot text-espresso text-lg"></i>
                </div>
                <span className="font-display text-xl">La Brulerie</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed max-w-xs">
                Torrefacteur artisanal depuis 1985. Des cafes et thes d&apos;exception, selectionnes et torrefies avec passion.
              </p>
            </div>

            {/* Liens utiles */}
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-white/70 mb-4">Liens utiles</h4>
              <nav className="flex flex-col gap-2.5 text-sm text-white/50">
                <Link href="/products" className="hover:text-caramel transition-colors">Nos produits</Link>
                <Link href="/notre-histoire" className="hover:text-caramel transition-colors">Notre histoire</Link>
                <Link href="/cgv" className="hover:text-caramel transition-colors">Conditions generales</Link>
                <Link href="/confidentialite" className="hover:text-caramel transition-colors">Confidentialite</Link>
                <Link href="/retours" className="hover:text-caramel transition-colors">Retours & echanges</Link>
              </nav>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-white/70 mb-4">Contact</h4>
              <div className="flex flex-col gap-2.5 text-sm text-white/50">
                <span className="flex items-center gap-2">
                  <i className="fas fa-envelope text-xs text-caramel/60"></i>
                  contact@labrulerie.fr
                </span>
                <span className="flex items-center gap-2">
                  <i className="fas fa-phone text-xs text-caramel/60"></i>
                  01 23 45 67 89
                </span>
              </div>
              {/* Payment icons */}
              <div className="flex items-center gap-3 mt-6">
                <div className="w-10 h-7 bg-white/10 rounded flex items-center justify-center">
                  <i className="fab fa-cc-visa text-white/40 text-lg"></i>
                </div>
                <div className="w-10 h-7 bg-white/10 rounded flex items-center justify-center">
                  <i className="fab fa-cc-mastercard text-white/40 text-lg"></i>
                </div>
                <div className="w-10 h-7 bg-white/10 rounded flex items-center justify-center">
                  <i className="fab fa-cc-stripe text-white/40 text-lg"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-white/30 text-sm">
            &copy; 2025 La Brulerie. Tous droits reserves.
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
