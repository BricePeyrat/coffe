'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProductImage from '@/components/ProductImage';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useDisabledProductsStore } from '@/lib/disabled-products-store';
import { useDisabledCategoriesStore } from '@/lib/disabled-categories-store';
import {
  useProductOverridesStore,
  mergeProductWithOverride,
  getPackagingPrice,
  getPackagingStock,
  isPackagingAvailable,
} from '@/lib/product-overrides-store';
import { fetchProduct, Product, extractCoffeeDetails, extractTeaDetails, getStockForWeight, ROAST_LEVEL_LABELS } from '@/lib/api';
import { useParams } from 'next/navigation';
import UserMenu from '@/components/UserMenu';
import ReviewSection from '@/components/product/ReviewSection';
import ProductRecommendations from '@/components/product/ProductRecommendations';
import StickyMobileCTA from '@/components/product/StickyMobileCTA';

// ---------- HELPERS ----------

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

function CircularGauge({ label, value, max = 5 }: { label: string; value: number; max?: number }) {
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (value / max) * circumference;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="3" className="text-border/30" />
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="3" className="text-caramel" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-espresso">{value}</span>
      </div>
      <span className="text-[10px] text-muted mt-1">{label}</span>
    </div>
  );
}

function TasteBar({ label, value, max = 5, isTea = false }: { label: string; value: number; max?: number; isTea?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted w-24 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-border/50 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${isTea ? 'bg-gradient-to-r from-teal-400 to-teal-600' : 'bg-caramel'}`}
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
      <span className="text-xs font-medium text-espresso w-8 text-right">{value}/{max}</span>
    </div>
  );
}

// ---------- MAIN COMPONENT ----------

export default function ProductDetailClient() {
  const { isAuthenticated } = useAuthStore();
  const { addItem, getItemCount } = useCartStore();
  const { toggleFavorite, isFavorite, getFavoritesCount } = useFavoritesStore();
  const { isDisabled } = useDisabledProductsStore();
  const { isProductTypeDisabled } = useDisabledCategoriesStore();
  const { getOverride } = useProductOverridesStore();
  const params = useParams();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [productOverride, setProductOverride] = useState<ReturnType<typeof getOverride>>(undefined);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [showFavoriteToast, setShowFavoriteToast] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedWeight, setSelectedWeight] = useState<string>('');
  const [availablePackagings, setAvailablePackagings] = useState<Array<{ weight: string; label: string; weightInGrams: number }>>([]);
  const [mounted, setMounted] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'reviews'>('description');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formatWeightLabel = (weight: string): string => {
    const match = weight.match(/(\d+)(g|kg)/i);
    if (match) {
      const value = parseInt(match[1]);
      const unit = match[2].toLowerCase();
      if (unit === 'kg') return `${value} kg`;
      return `${value}g`;
    }
    return weight;
  };

  const parseWeightToGrams = (weight: string): number => {
    const match = weight.match(/(\d+)(g|kg)/i);
    if (match) {
      const value = parseInt(match[1]);
      const unit = match[2].toLowerCase();
      return unit === 'kg' ? value * 1000 : value;
    }
    return 250;
  };

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await fetchProduct(parseInt(productId));
        const override = getOverride(parseInt(productId));
        setProductOverride(override);
        const mergedData = mergeProductWithOverride(data, override);
        setProduct(mergedData);

        let packagings: Array<{ weight: string; label: string; weightInGrams: number }> = [];
        if (data.variants && data.variants.length > 0) {
          packagings = data.variants
            .filter(v => v.enabled && isPackagingAvailable(v.weight, override))
            .map(v => ({
              weight: v.weight,
              label: formatWeightLabel(v.weight),
              weightInGrams: v.weightInGrams || parseWeightToGrams(v.weight),
            }))
            .sort((a, b) => a.weightInGrams - b.weightInGrams);
        }
        setAvailablePackagings(packagings);
        if (packagings.length > 0) {
          setSelectedWeight(packagings[0].weight);
        } else {
          setSelectedWeight('unit');
        }
      } catch (error) {
        console.error('Error loading product:', error);
      } finally {
        setLoading(false);
      }
    }
    if (productId) {
      loadProduct();
    }
  }, [productId, getOverride]);

  useEffect(() => {
    if (product) {
      const stockInfo = getStockForWeight(product, selectedWeight);
      const maxStock = stockInfo?.availableQuantity ?? product.stockQuantity;
      if (quantity > maxStock) {
        setQuantity(Math.max(1, maxStock));
      }
    }
  }, [selectedWeight, product, quantity]);

  const navigateImage = (direction: 'prev' | 'next') => {
    if (!product) return;
    const totalImages = product.images?.length || 0;
    if (totalImages <= 1) return;
    if (direction === 'prev') {
      setSelectedImage((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    } else {
      setSelectedImage((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    }
  };

  const handleAddToCart = async () => {
    if (product && !isAdding) {
      setIsAdding(true);
      setStockError(null);
      const result = await addItem(product, quantity, selectedWeight);
      if (result.success) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } else {
        setStockError(result.error || 'Erreur lors de l\'ajout au panier');
        setTimeout(() => setStockError(null), 5000);
      }
      setIsAdding(false);
    }
  };

  const scrollToReviews = () => {
    setActiveTab('reviews');
    document.getElementById('tabs-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted">Chargement...</p>
        </div>
      </div>
    );
  }

  const productIsDisabled = product && isDisabled(product.id);
  const categoryIsDisabled = product && isProductTypeDisabled(product.type);

  if (!product || productIsDisabled || categoryIsDisabled) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white shadow-soft flex items-center justify-center">
            <i className="fas fa-exclamation-triangle text-3xl text-amber-500"></i>
          </div>
          <h1 className="font-display text-2xl text-espresso mb-2">Produit introuvable</h1>
          <p className="text-muted mb-6">Ce produit n&apos;existe pas ou a ete supprime</p>
          <Link href="/products" className="btn-primary inline-flex">
            Retour aux produits
          </Link>
        </div>
      </div>
    );
  }

  const isBio = product.name.toUpperCase().includes('BIO') || product.certifications?.includes('bio');
  const coffeeDetails = extractCoffeeDetails(product);
  const teaDetails = extractTeaDetails(product);
  const isCoffee = product.type === 'coffee';
  const isTea = product.type === 'tea';

  const getIntensity = (): number => {
    if (product.intensity) return product.intensity;
    const text = (product.name + ' ' + product.description).toLowerCase();
    if (text.includes('intense') || text.includes('corse') || text.includes('robusta')) return 4;
    if (text.includes('puissant') || text.includes('fort')) return 4;
    if (text.includes('equilibre') || text.includes('blend')) return 3;
    if (text.includes('doux') || text.includes('leger')) return 2;
    return 3;
  };
  const intensity = getIntensity();

  const getVariantPrice = (weight: string): string => {
    const stockInfo = getStockForWeight(product, weight);
    if (stockInfo) return stockInfo.finalPrice;
    return getPackagingPrice(product.finalPrice, weight, productOverride);
  };

  const calculatedPrice = getVariantPrice(selectedWeight);
  const totalPrice = (parseFloat(calculatedPrice) * quantity);

  const getActualStock = (weight: string): number => {
    if (weight === 'unit' || !product.variants || product.variants.length === 0) {
      return product.stockQuantity;
    }
    const stockInfo = getStockForWeight(product, weight);
    if (stockInfo) return stockInfo.availableQuantity;
    return getPackagingStock(product.stockQuantity, weight, productOverride);
  };

  const hasVariants = product.variants && product.variants.length > 0;
  const isUnitProduct = !hasVariants;
  const selectedPackagingStock = selectedWeight ? getActualStock(selectedWeight) : 0;
  const isSelectedPackagingAvailable = selectedWeight
    ? (isUnitProduct || (isPackagingAvailable(selectedWeight, productOverride) && selectedPackagingStock > 0))
    : false;
  const canAddToCart = (isUnitProduct && product.inStock && selectedPackagingStock > 0) ||
    (isSelectedPackagingAvailable && selectedPackagingStock > 0);

  const rating = product.ratingsAverage ? parseFloat(product.ratingsAverage) : 0;

  // Roast profile values for circular gauges (coffee)
  const roastAcidity = product.roastProfile?.acidity ?? null;
  const roastBody = product.roastProfile?.body ?? null;
  const roastSweetness = product.roastProfile?.sweetness ?? null;
  const roastBitterness = product.roastProfile?.bitterness ?? null;
  const hasRoastProfile = roastAcidity !== null || roastBody !== null || roastSweetness !== null || roastBitterness !== null;

  // Tea profile values for circular gauges
  const teaBody = product.body ?? null;
  const teaAstringency = product.astringency ?? null;
  const hasTeaProfile = teaBody !== null || teaAstringency !== null;

  // Origin / region display
  const displayOrigin = product.origin || product.region || coffeeDetails.region || teaDetails.origin || '';
  const displayRegion = product.region || coffeeDetails.region || '';
  const displayAltitude = product.altitude || coffeeDetails.altitude || '';
  const displayProcess = product.processingMethod || product.process || coffeeDetails.process || '';
  const displayVariety = product.variety || product.species || coffeeDetails.species || '';
  const displayRoast = product.roastLevel ? (ROAST_LEVEL_LABELS[product.roastLevel] || product.roastLevel) : '';

  // Build hero specs (only show what exists)
  const heroSpecs: Array<{ icon: string; text: string }> = [];
  if (displayRegion || displayOrigin) heroSpecs.push({ icon: 'fa-map-marker-alt', text: displayRegion || displayOrigin });
  if (displayAltitude) heroSpecs.push({ icon: 'fa-mountain', text: displayAltitude });
  if (displayProcess) heroSpecs.push({ icon: 'fa-tint', text: displayProcess });
  if (displayVariety) heroSpecs.push({ icon: 'fa-seedling', text: displayVariety });
  if (displayRoast) heroSpecs.push({ icon: 'fa-fire', text: displayRoast });
  if (isTea && product.teaType) {
    const teaTypeLabels: Record<string, string> = { green: 'The vert', black: 'The noir', oolong: 'Oolong', white: 'The blanc', 'pu-erh': 'Pu-erh', rooibos: 'Rooibos', herbal: 'Infusion', matcha: 'Matcha' };
    heroSpecs.push({ icon: 'fa-leaf', text: teaTypeLabels[product.teaType] || product.teaType });
  }
  if (product.harvestYear || product.harvestSeason) {
    heroSpecs.push({ icon: 'fa-gem', text: `Recolte ${product.harvestSeason || product.harvestYear}` });
  }

  // Schema.org JSON-LD for SEO
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": stripHtml(product.description || ''),
    "image": product.images && product.images?.length > 0
      ? product.images?.map(img => img.startsWith('http') ? img : `${process.env.NEXT_PUBLIC_API_URL || ''}${img}`)
      : undefined,
    "sku": `PROD-${product.id}`,
    "brand": { "@type": "Brand", "name": "La Brulerie" },
    "offers": {
      "@type": "Offer",
      "priceCurrency": "EUR",
      "price": parseFloat(calculatedPrice),
      "availability": product.inStock && selectedPackagingStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.ratingsCount > 0 && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": rating.toFixed(1),
        "reviewCount": product.ratingsCount,
      }
    })
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />

      {/* Toast Notifications */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
            <i className="fas fa-check-circle text-xl"></i>
            <div>
              <p className="font-semibold">Ajoute au panier</p>
              <p className="text-sm text-white/80">{quantity} x {product.name}</p>
            </div>
            <button onClick={() => setShowToast(false)} className="ml-4 text-white/60 hover:text-white">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {stockError && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-red-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
            <i className="fas fa-exclamation-triangle text-xl"></i>
            <div>
              <p className="font-semibold">Stock insuffisant</p>
              <p className="text-sm text-white/80">{stockError}</p>
            </div>
            <button onClick={() => setStockError(null)} className="ml-4 text-white/60 hover:text-white">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {showFavoriteToast && product && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className={`${isFavorite(product.id) ? 'bg-rose-600' : 'bg-espresso'} text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3`}>
            <i className="fas fa-heart text-xl"></i>
            <p className="font-semibold">{isFavorite(product.id) ? 'Ajoute aux favoris' : 'Retire des favoris'}</p>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-crema">
        {/* ========== HEADER COMPACT (52px) ========== */}
        <header
          className={`sticky top-0 z-40 h-[52px] flex items-center justify-between px-6 transition-all duration-300 ${
            scrolled
              ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-border/50'
              : 'bg-espresso/80 backdrop-blur-sm'
          }`}
        >
          <Link href="/" className="flex items-center gap-2 group">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${scrolled ? 'bg-espresso' : 'bg-white/20'}`}>
              <i className={`fas fa-mug-hot text-sm ${scrolled ? 'text-white' : 'text-white'}`}></i>
            </div>
            <span className={`font-display text-xl tracking-tight transition-colors ${scrolled ? 'text-espresso' : 'text-white'}`}>
              La Brulerie
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {[
              { label: 'Cafes', href: '/products?type=coffee' },
              { label: 'Thes', href: '/products?type=tea' },
              { label: 'Tous les produits', href: '/products' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-caramel ${
                  scrolled ? 'text-espresso' : 'text-white/90 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? <UserMenu /> : (
              <Link
                href="/login"
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-colors ${scrolled ? 'text-muted hover:text-espresso' : 'text-white/80 hover:text-white'}`}
              >
                <i className="fas fa-user text-sm"></i>
              </Link>
            )}
            <Link
              href="/favorites"
              className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors ${scrolled ? 'text-muted hover:text-burgundy' : 'text-white/80 hover:text-white'}`}
            >
              <i className="fas fa-heart text-sm"></i>
              {mounted && getFavoritesCount() > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-burgundy text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {getFavoritesCount()}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors ${scrolled ? 'text-muted hover:text-espresso' : 'text-white/80 hover:text-white'}`}
            >
              <i className="fas fa-shopping-bag text-sm"></i>
              {mounted && getItemCount() > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-caramel text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {getItemCount()}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* ========== HERO IMMERSIF (250px) ========== */}
        <section className={`h-[250px] relative overflow-hidden ${isTea ? 'bg-gradient-to-r from-teal-900 via-teal-800 to-teal-900' : 'bg-gradient-to-r from-espresso via-roast to-espresso/90'}`}>
          {/* Subtle texture overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'1\'/%3E%3C/g%3E%3C/svg%3E")',
          }} />

          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
            {/* Tagline */}
            <div className="section-label text-caramel mb-2">
              <span>
                {product.flavorNotes?.length > 0 && product.showFlavorNotes !== false
                  ? `Notes de ${product.flavorNotes?.slice(0, 2).join(' et ')}`
                  : (isTea ? 'The de specialite' : 'Cafe de specialite')}
                {product.ratingsCount > 0 && ` \u00b7 ${rating.toFixed(1)}/5`}
              </span>
            </div>

            {/* H1 */}
            <h1 className="font-display text-3xl md:text-4xl text-white mb-3 tracking-tight">
              {product.name}
            </h1>

            {/* Specs inline as pills */}
            {heroSpecs.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                {heroSpecs.map((spec) => (
                  <span key={spec.text} className="flex items-center gap-1.5 text-sm text-white/80">
                    <i className={`fas ${spec.icon} text-caramel text-xs`} />
                    {spec.text}
                  </span>
                ))}
              </div>
            )}

            {/* Aroma chips */}
            {product.flavorNotes?.length > 0 && product.showFlavorNotes !== false && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                {product.flavorNotes?.map((note) => (
                  <span
                    key={note}
                    className="px-3 py-1 text-xs font-medium text-white bg-white/10 border border-white/20 rounded-full"
                  >
                    {note}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ========== CARD FLOTTANTE LARGE ========== */}
        <div className="-mt-8 relative z-10 px-4 mb-12">
          <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-strong p-4 sm:p-6 lg:p-8 animate-fade-in">
            <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">

              {/* --- GAUCHE : Image (col-span-3) --- */}
              <div className="lg:col-span-3">
                {/* Image principale */}
                <div
                  className="relative aspect-[4/3] w-full rounded-2xl bg-crema flex items-center justify-center overflow-hidden cursor-zoom-in group"
                  onClick={() => product.images?.length > 0 && setLightboxOpen(true)}
                >
                  {product.images?.length > 0 ? (
                    product.images[selectedImage]?.includes('localhost') ? (
                      <img
                        src={product.images[selectedImage]}
                        alt={product.name}
                        className="object-cover w-full h-full product-image-scale"
                      />
                    ) : (
                      <Image
                        src={product.images[selectedImage]}
                        alt={product.name}
                        fill
                        className="object-cover product-image-scale"
                        priority
                      />
                    )
                  ) : (
                    <div className="text-center text-muted">
                      <i className={`fas ${isTea ? 'fa-leaf' : 'fa-mug-hot'} text-[80px] text-caramel/20`} />
                    </div>
                  )}

                  {/* Badge Bio overlay */}
                  {isBio && (
                    <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-forest text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md">
                      <i className="fas fa-leaf text-[10px]" />
                      BIO
                    </div>
                  )}

                  {/* Bestseller badge overlay */}
                  {product.ratingsCount > 10 && rating >= 4.5 && (
                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-espresso text-xs font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                      <i className="fas fa-fire text-caramel text-[10px]" />
                      Bestseller
                    </div>
                  )}

                  {/* Navigation images */}
                  {product.images?.length > 1 && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigateImage('prev'); }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm hover:bg-white text-espresso rounded-full shadow-soft flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <i className="fas fa-chevron-left text-sm"></i>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigateImage('next'); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm hover:bg-white text-espresso rounded-full shadow-soft flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <i className="fas fa-chevron-right text-sm"></i>
                      </button>
                    </>
                  )}

                  {/* Bouton favoris overlay */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(product);
                      setShowFavoriteToast(true);
                      setTimeout(() => setShowFavoriteToast(false), 2000);
                    }}
                    className={`absolute top-14 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md z-10 ${
                      mounted && isFavorite(product.id) ? 'bg-burgundy text-white' : 'bg-white/90 backdrop-blur-sm text-muted hover:text-burgundy'
                    }`}
                    aria-label="Ajouter aux favoris"
                  >
                    <i className={`${mounted && isFavorite(product.id) ? 'fas' : 'far'} fa-heart text-lg`} />
                  </button>
                </div>

                {/* Miniatures */}
                {product.images?.length > 1 && (
                  <div className="flex gap-2 mt-3">
                    {product.images?.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-16 h-16 rounded-xl overflow-hidden bg-crema flex items-center justify-center transition-all ${
                          selectedImage === idx
                            ? 'ring-2 ring-caramel ring-offset-2'
                            : 'hover:ring-1 hover:ring-border'
                        }`}
                        aria-label={`Vue ${idx + 1}`}
                      >
                        <ProductImage src={img} alt="" width={64} height={64} className="w-full h-full object-contain p-1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* --- DROITE : Zone d'achat (col-span-2) --- */}
              <div className="lg:col-span-2 flex flex-col">

                {/* == BLOC 1 : Identification == */}

                {/* H2 - catchphrase or short description */}
                <h2
                  className="font-display text-2xl text-espresso mb-1.5 tracking-tight"
                  dangerouslySetInnerHTML={{
                    __html: product.shortDescription || (product.flavorNotes?.length > 0 && product.showFlavorNotes !== false
                      ? `Notes de ${product.flavorNotes?.slice(0, 2).join(' et ')}`
                      : (isTea ? 'The d\'exception' : 'Cafe de specialite'))
                  }}
                />

                {/* Rating cliquable */}
                {product.ratingsCount > 0 && (
                  <button onClick={scrollToReviews} className="flex items-center gap-2 mb-2.5 hover:opacity-80 transition-opacity">
                    <span className="inline-flex items-center gap-0.5 text-xs">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <i
                          key={i}
                          className={`fa-star ${i <= Math.floor(rating) ? 'fas text-caramel' : i - 0.5 <= rating ? 'fas text-caramel' : 'far text-border'}`}
                        />
                      ))}
                    </span>
                    <span className="text-sm font-medium text-espresso">{rating.toFixed(1)}</span>
                    <span className="text-xs text-muted underline underline-offset-2">({product.ratingsCount} avis)</span>
                  </button>
                )}

                {/* Description sensorielle */}
                <div
                  className="text-muted text-sm leading-relaxed mb-2.5 line-clamp-3 [&_p]:m-0"
                  dangerouslySetInnerHTML={{ __html: product.description || '' }}
                />

                {/* Micro-storytelling */}
                {(product.producerName || product.roastDate) && (
                  <div className="flex items-start gap-2 bg-crema/50 rounded-xl px-3 py-2 mb-4">
                    <i className="fas fa-quote-left text-caramel/40 text-xs mt-0.5 shrink-0" />
                    <p className="text-xs text-muted leading-relaxed">
                      {product.producerName && <>{product.producerName} &middot; </>}
                      {product.roastDate && <>Torrefie le {new Date(product.roastDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</>}
                    </p>
                  </div>
                )}

                {/* Profil aromatique - jauges circulaires (coffee) */}
                {isCoffee && hasRoastProfile && (
                  <div className="flex items-center justify-between mb-4">
                    {[
                      ...(roastAcidity !== null ? [{ label: 'Acidite', value: roastAcidity }] : []),
                      ...(roastBody !== null ? [{ label: 'Corps', value: roastBody }] : []),
                      ...(roastSweetness !== null ? [{ label: 'Douceur', value: roastSweetness }] : []),
                      ...(roastBitterness !== null ? [{ label: 'Amertume', value: roastBitterness }] : []),
                    ].map((item) => (
                      <CircularGauge key={item.label} label={item.label} value={item.value} max={5} />
                    ))}
                    {intensity > 0 && <CircularGauge label="Intensite" value={intensity} max={5} />}
                  </div>
                )}

                {/* Profil aromatique - jauges circulaires (tea) */}
                {isTea && hasTeaProfile && (
                  <div className="flex items-center justify-around mb-4">
                    {teaBody !== null && product.showBody !== false && <CircularGauge label="Corps" value={teaBody} max={5} />}
                    {teaAstringency !== null && product.showAstringency !== false && <CircularGauge label="Astringence" value={teaAstringency} max={5} />}
                    {intensity > 0 && <CircularGauge label="Intensite" value={intensity} max={5} />}
                  </div>
                )}

                {/* == SEPARATEUR IDENTIFICATION / ACHAT == */}
                <div className="border-t border-border mb-4" />

                {/* == BLOC 2 : Decision d'achat == */}

                {/* Prix unitaire (fixe, ne change pas avec la quantite) */}
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="price-tag text-3xl text-caramel">
                    {calculatedPrice}&euro;
                  </span>
                  <span className="text-sm text-muted">/ {selectedWeight === 'unit' ? 'unite' : selectedWeight}</span>
                </div>
                {!isUnitProduct && selectedWeight && selectedWeight !== 'unit' && (
                  <span className="text-xs text-muted mb-2 block">
                    soit {((parseFloat(calculatedPrice) / parseWeightToGrams(selectedWeight)) * 1000).toFixed(2)}&euro;/kg
                  </span>
                )}

                {/* Stock */}
                <div className="flex items-center gap-1.5 mb-3">
                  {product.unlimitedStock ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-success" />
                      <span className="text-sm font-medium text-success">En stock</span>
                      <span className="text-xs text-muted">&mdash; Expedition sous 48h</span>
                    </>
                  ) : selectedPackagingStock === 0 ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-sm font-medium text-red-600">Rupture de stock</span>
                    </>
                  ) : selectedPackagingStock <= 5 ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-sm font-medium text-amber-700">Plus que {selectedPackagingStock} en stock</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span className="text-sm font-medium text-success">En stock</span>
                      <span className="text-xs text-muted">&mdash; Expedition sous 48h</span>
                    </>
                  )}
                </div>

                {/* Format pills */}
                {availablePackagings.length > 0 && (
                  <div className="mb-3">
                    <label className="text-xs font-semibold text-espresso uppercase tracking-wider mb-2 block">Format</label>
                    <div className="flex flex-wrap gap-2">
                      {availablePackagings.map((option, index, arr) => {
                        const variantPrice = getVariantPrice(option.weight);
                        const basePrice = parseFloat(getVariantPrice(arr[0].weight));
                        const currentPrice = parseFloat(variantPrice);
                        const expectedPrice = basePrice * (option.weightInGrams / arr[0].weightInGrams);
                        const discount = expectedPrice > currentPrice ? Math.round((1 - currentPrice / expectedPrice) * 100) : 0;

                        return (
                          <button
                            key={option.weight}
                            onClick={() => setSelectedWeight(option.weight)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                              selectedWeight === option.weight
                                ? 'bg-espresso text-white shadow-sm'
                                : 'bg-crema text-espresso hover:bg-border/50'
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantite + CTA */}
                <div className="flex gap-3 mb-2">
                  <div className="flex items-center shrink-0">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="w-11 h-11 flex items-center justify-center rounded-full border border-border text-muted hover:text-espresso hover:bg-crema hover:border-caramel/30 transition-colors disabled:opacity-40"
                      aria-label="Diminuer la quantite"
                    >
                      <i className="fas fa-minus text-xs" />
                    </button>
                    <span className="w-9 text-center font-semibold text-sm text-espresso">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(selectedPackagingStock, quantity + 1))}
                      disabled={quantity >= selectedPackagingStock}
                      className="w-11 h-11 flex items-center justify-center rounded-full border border-border text-muted hover:text-espresso hover:bg-crema hover:border-caramel/30 transition-colors disabled:opacity-40"
                      aria-label="Augmenter la quantite"
                    >
                      <i className="fas fa-plus text-xs" />
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={!canAddToCart || isAdding}
                    className={`btn-primary w-full !py-3.5 text-base font-bold tracking-wide ${showToast ? '!bg-success !shadow-none' : ''}`}
                    style={showToast ? { background: '#059669', boxShadow: 'none' } : undefined}
                  >
                    {isAdding ? (
                      <>
                        <i className="fas fa-spinner fa-spin" />
                        Ajout...
                      </>
                    ) : showToast ? (
                      <>
                        <i className="fas fa-check" />
                        Ajoute au panier
                      </>
                    ) : canAddToCart ? (
                      <>
                        <i className="fas fa-shopping-bag" />
                        Ajouter au panier &mdash; {totalPrice.toFixed(2)}&euro;
                      </>
                    ) : (
                      'Rupture de stock'
                    )}
                  </button>
                </div>

                {/* == BLOC 3 : Reassurance == */}
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border mt-3">
                  {[
                    { icon: 'fa-truck', label: 'Livraison offerte des 50\u20ac d\'achat' },
                    { icon: 'fa-fire-alt', label: isTea ? 'Selection artisanale' : 'Torrefie a la commande' },
                    { icon: 'fa-shield-alt', label: 'Satisfait ou rembourse \u00b7 14j' },
                  ].map((item) => (
                    <div key={item.icon} className="text-center">
                      <i className={`fas ${item.icon} text-caramel text-sm mb-1 block`} />
                      <span className="text-[11px] text-muted leading-tight block">{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Logos paiement */}
                <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t border-border">
                  <span className="text-[10px] text-muted uppercase tracking-wider">Paiement securise</span>
                  <div className="flex items-center gap-2">
                    {[
                      { icon: 'cc-visa', color: '#1a1f71' },
                      { icon: 'cc-mastercard', color: '#eb001b' },
                      { icon: 'cc-amex', color: '#006fcf' },
                      { icon: 'cc-stripe', color: '#635bff' },
                    ].map((card) => (
                      <div key={card.icon} className="w-8 h-5 rounded bg-crema flex items-center justify-center">
                        <i className={`fab fa-${card.icon} text-sm`} style={{ color: card.color }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========== ONGLETS ========== */}
        <section id="tabs-section" className="max-w-6xl mx-auto px-4 mb-16">
          {/* Tab headers */}
          <div className="flex border-b border-border mb-8">
            {([
              { key: 'description' as const, label: isTea ? 'L\'histoire de ce the' : 'L\'histoire de ce cafe' },
              { key: 'preparation' as const, label: isTea ? 'Infusion' : 'Preparation' },
              { key: 'reviews' as const, label: `Avis (${product.ratingsCount})` },
            ]).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-sm font-medium transition-colors relative ${
                  activeTab === tab.key
                    ? 'text-espresso'
                    : 'text-muted hover:text-espresso'
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="animate-fade-in">
            {/* --- Description --- */}
            {activeTab === 'description' && (
              <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                  <h3 className="font-display text-2xl text-espresso mb-4">Du terroir a la tasse</h3>
                  <div
                    className="text-muted text-sm leading-relaxed [&_p]:mb-4 [&_p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: product.longDescription || product.description || '' }}
                  />
                  {product.producerStory && (
                    <div className="mt-6 p-4 bg-crema/50 rounded-xl">
                      <h4 className="font-semibold text-espresso text-sm mb-2">Le producteur</h4>
                      <div className="text-muted text-sm leading-relaxed [&_p]:m-0" dangerouslySetInnerHTML={{ __html: product.producerStory || '' }} />
                    </div>
                  )}
                </div>
                <div className="lg:col-span-2">
                  <div className="bg-crema rounded-2xl p-6">
                    {/* Taste profile bars */}
                    {isCoffee && hasRoastProfile && (
                      <>
                        <h4 className="font-semibold text-espresso text-sm mb-4 uppercase tracking-wider">
                          Profil aromatique
                        </h4>
                        <div className="space-y-3 mb-5">
                          {roastAcidity !== null && <TasteBar label="Acidite" value={roastAcidity} max={5} />}
                          {roastBody !== null && <TasteBar label="Corps" value={roastBody} max={5} />}
                          {roastSweetness !== null && <TasteBar label="Douceur" value={roastSweetness} max={5} />}
                          {roastBitterness !== null && <TasteBar label="Amertume" value={roastBitterness} max={5} />}
                        </div>
                      </>
                    )}

                    {isTea && hasTeaProfile && (
                      <>
                        <h4 className="font-semibold text-espresso text-sm mb-4 uppercase tracking-wider">
                          Profil gustatif
                        </h4>
                        <div className="space-y-3 mb-5">
                          {teaBody !== null && product.showBody !== false && <TasteBar label="Corps" value={teaBody} max={5} isTea />}
                          {teaAstringency !== null && product.showAstringency !== false && <TasteBar label="Astringence" value={teaAstringency} max={5} isTea />}
                        </div>
                      </>
                    )}

                    {/* All flavor notes */}
                    {product.flavorNotes?.length > 0 && product.showFlavorNotes !== false && (
                      <div className="mb-5">
                        <h4 className="font-semibold text-espresso text-sm mb-3 uppercase tracking-wider">
                          Notes aromatiques
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {product.flavorNotes?.map((note, i) => (
                            <span key={i} className={`px-3 py-1 rounded-full text-xs font-medium ${i < 2 ? (isTea ? 'bg-teal-600 text-white' : 'bg-espresso text-white') : 'bg-white text-espresso'}`}>
                              {note}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Fiche technique */}
                    <div className="pt-4 border-t border-border">
                      <h4 className="font-semibold text-espresso text-sm mb-3 uppercase tracking-wider">
                        Fiche technique
                      </h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {(isTea ? [
                          displayOrigin && ['Origine', displayOrigin],
                          displayRegion && ['Region', displayRegion],
                          displayAltitude && ['Altitude', displayAltitude],
                          displayVariety && ['Variete', displayVariety],
                          product.harvestSeason && ['Recolte', product.harvestSeason],
                        ] : [
                          displayOrigin && ['Origine', displayOrigin],
                          displayRegion && displayRegion !== displayOrigin && ['Region', displayRegion],
                          displayAltitude && ['Altitude', displayAltitude],
                          displayProcess && ['Procede', displayProcess],
                          displayVariety && ['Variete', displayVariety],
                          displayRoast && ['Torrefaction', displayRoast],
                          product.producerName && ['Producteur', product.producerName],
                          (product.harvestYear || product.harvestSeason) && ['Recolte', product.harvestSeason || String(product.harvestYear)],
                        ]).filter(Boolean).map((entry) => {
                          const [label, value] = entry as [string, string];
                          return (
                            <div key={label}>
                              <span className="text-muted text-xs">{label}</span>
                              <p className="font-medium text-espresso">{value}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- Preparation --- */}
            {activeTab === 'preparation' && (
              <div>
                <h3 className="font-display text-2xl text-espresso mb-6">
                  {isTea ? 'Conseils d\'infusion' : 'Conseils de preparation'}
                </h3>

                {isCoffee && (
                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      { key: 'espresso', name: 'Espresso', icon: 'fa-coffee', dose: '18g \u2192 36ml', temp: '92-96\u00b0C', grind: 'Tres fine' },
                      { key: 'v60', name: 'V60', icon: 'fa-flask', dose: '15g / 250ml', temp: '93-96\u00b0C', grind: 'Moyenne-fine' },
                      { key: 'french_press', name: 'French Press', icon: 'fa-wine-glass-alt', dose: '30g / 500ml', temp: '93-96\u00b0C', grind: 'Grosse' },
                    ].map((method) => {
                      const isRecommended = product.brewingMethods?.includes(method.key);
                      return (
                        <div key={method.key} className={`rounded-2xl p-6 border transition-colors ${isRecommended ? 'bg-gradient-to-br from-espresso to-roast text-white border-transparent' : 'bg-white border-border/50 hover:border-caramel/30'}`}>
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isRecommended ? 'bg-white/20' : 'bg-caramel/10'}`}>
                              <i className={`fas ${method.icon} text-sm ${isRecommended ? 'text-white' : 'text-caramel'}`} />
                            </div>
                            <h4 className={`font-semibold ${isRecommended ? 'text-white' : 'text-espresso'}`}>{method.name}</h4>
                          </div>
                          <div className="space-y-2.5">
                            {[
                              { label: 'Dose', value: method.dose, icon: 'fa-balance-scale' },
                              { label: 'Temperature', value: method.temp, icon: 'fa-thermometer-half' },
                              { label: 'Mouture', value: method.grind, icon: 'fa-mortar-pestle' },
                            ].map((item) => (
                              <div key={item.label} className="flex items-center justify-between text-sm">
                                <span className={`flex items-center gap-2 ${isRecommended ? 'text-white/70' : 'text-muted'}`}>
                                  <i className={`fas ${item.icon} w-4 text-center text-xs`} />
                                  {item.label}
                                </span>
                                <span className={`font-medium ${isRecommended ? 'text-white' : 'text-espresso'}`}>{item.value}</span>
                              </div>
                            ))}
                          </div>
                          {isRecommended && <div className="mt-3 text-[10px] bg-white/20 rounded px-2 py-0.5 inline-block">Recommande</div>}
                        </div>
                      );
                    })}
                  </div>
                )}

                {isTea && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-6 bg-teal-50 rounded-2xl">
                      <div className="text-3xl mb-2"><i className="fas fa-thermometer-half text-teal-600"></i></div>
                      <div className="text-xs text-muted mb-1">Temperature</div>
                      <div className="text-2xl font-bold text-teal-700">{product.brewingTemperature || teaDetails.brewingTemperature || 85}&deg;C</div>
                    </div>
                    <div className="text-center p-6 bg-amber-50 rounded-2xl">
                      <div className="text-3xl mb-2"><i className="fas fa-clock text-amber-600"></i></div>
                      <div className="text-xs text-muted mb-1">Infusion</div>
                      <div className="text-2xl font-bold text-amber-700">{product.brewingTime || teaDetails.brewingTime || '3-4 min'}</div>
                    </div>
                    <div className="text-center p-6 bg-blue-50 rounded-2xl">
                      <div className="text-3xl mb-2"><i className="fas fa-redo text-blue-600"></i></div>
                      <div className="text-xs text-muted mb-1">Reinfusions</div>
                      <div className="text-2xl font-bold text-blue-700">{product.reinfusionCount || teaDetails.reinfusionCount || 3}x</div>
                    </div>
                  </div>
                )}

                {isTea && product.brewingTips && (
                  <div className="mt-6 p-4 bg-teal-50 rounded-xl">
                    <h4 className="font-semibold text-teal-800 text-sm mb-2">Conseils du sommelier</h4>
                    <p className="text-teal-700 text-sm leading-relaxed">{product.brewingTips}</p>
                  </div>
                )}
              </div>
            )}

            {/* --- Avis --- */}
            {activeTab === 'reviews' && (
              <ReviewSection
                productId={product.id}
                ratingsAverage={product.ratingsAverage}
                ratingsCount={product.ratingsCount}
              />
            )}
          </div>
        </section>

        {/* ========== RECOMMANDATIONS ========== */}
        <section className="max-w-6xl mx-auto px-4 pb-24 lg:pb-20">
          <ProductRecommendations currentProduct={product} title="Dans le meme esprit" maxItems={4} />
        </section>
      </div>

      {/* Lightbox */}
      {lightboxOpen && product.images?.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
          <button onClick={() => setLightboxOpen(false)} className="absolute top-6 right-6 w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center">
            <i className="fas fa-times text-2xl"></i>
          </button>
          <div className="relative max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <ProductImage src={product.images[selectedImage]} alt={product.name} width={1200} height={1200} className="max-w-full max-h-[85vh] object-contain" />
          </div>
          {product.images?.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); navigateImage('prev'); }}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center"
              >
                <i className="fas fa-chevron-left text-xl"></i>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); navigateImage('next'); }}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center"
              >
                <i className="fas fa-chevron-right text-xl"></i>
              </button>
            </>
          )}
        </div>
      )}

      {/* Sticky Mobile CTA */}
      <StickyMobileCTA
        product={product}
        price={calculatedPrice}
        canAddToCart={canAddToCart}
        isAdding={isAdding}
        onAddToCart={handleAddToCart}
      />

      {/* Footer */}
      <footer className="bg-espresso text-white py-12">
        <div className="max-w-[1400px] mx-auto px-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-espresso text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brulerie</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/60">
              <Link href="#" className="hover:text-caramel transition-colors">FAQ</Link>
              <Link href="#" className="hover:text-caramel transition-colors">Contact</Link>
              <Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
            2024 La Brulerie. Tous droits reserves.
          </div>
        </div>
      </footer>
    </>
  );
}
