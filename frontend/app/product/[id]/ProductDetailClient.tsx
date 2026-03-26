'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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

export default function ProductDetailPage() {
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
  const [activeTab, setActiveTab] = useState<'profil' | 'tracabilite' | 'timeline' | 'preparation'>('profil');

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
        } else if (data.type === 'coffee' || data.type === 'tea') {
          // Pour cafe/the sans variants, utiliser 250g par defaut
          setSelectedWeight('250g');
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
    const totalImages = product.images.length;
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#c9a86c]/20 border-t-[#c9a86c] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#6b5344]">Chargement...</p>
        </div>
      </div>
    );
  }

  const productIsDisabled = product && isDisabled(product.id);
  const categoryIsDisabled = product && isProductTypeDisabled(product.type);

  if (!product || productIsDisabled || categoryIsDisabled) {
    return (
      <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white flex items-center justify-center">
            <i className="fas fa-exclamation-triangle text-3xl text-amber-500"></i>
          </div>
          <h1 className="font-display text-2xl text-[#2d1810] mb-2">Produit introuvable</h1>
          <p className="text-[#6b5344] mb-6">Ce produit n&apos;existe pas ou a ete supprime</p>
          <Link href="/products" className="inline-block px-6 py-3 bg-[#c9a86c] text-white rounded-xl font-semibold hover:bg-[#b89960] transition-colors">
            Retour aux produits
          </Link>
        </div>
      </div>
    );
  }

  const isBio = product.name.toUpperCase().includes('BIO');
  const coffeeDetails = extractCoffeeDetails(product);
  const teaDetails = extractTeaDetails(product);
  const isCoffee = product.type === 'coffee';
  const isTea = product.type === 'tea';

  const getIntensity = (): number => {
    if (product.intensity) return product.intensity;
    const text = (product.name + ' ' + product.description).toLowerCase();
    if (text.includes('intense') || text.includes('corse') || text.includes('robusta')) return 8;
    if (text.includes('puissant') || text.includes('fort')) return 7;
    if (text.includes('equilibre') || text.includes('blend')) return 5;
    if (text.includes('doux') || text.includes('leger')) return 3;
    return 5;
  };
  const intensity = getIntensity();

  const getVariantPrice = (weight: string): string => {
    const stockInfo = getStockForWeight(product, weight);
    if (stockInfo) return stockInfo.finalPrice;
    return getPackagingPrice(product.finalPrice, weight, productOverride);
  };

  const calculatedPrice = getVariantPrice(selectedWeight);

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

  // Strip HTML for schema descriptions
  const cleanDescription = (product.description || '')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

  // Schema.org BreadcrumbList
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://spireat.fr" },
      { "@type": "ListItem", "position": 2, "name": product.type === 'tea' ? 'Thés' : 'Cafés', "item": `https://spireat.fr/products?type=${product.type}` },
      { "@type": "ListItem", "position": 3, "name": product.name, "item": `https://spireat.fr/product/${product.id}` },
    ],
  };

  // Schema.org JSON-LD for SEO
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": cleanDescription || `${product.name} - Café et thé d'exception par La Brûlerie`,
    "image": product.images && product.images.length > 0
      ? product.images.map(img => img.startsWith('http') ? img : `${process.env.NEXT_PUBLIC_API_URL || ''}${img}`)
      : undefined,
    "sku": `PROD-${product.id}`,
    "brand": { "@type": "Brand", "name": "La Brûlerie" },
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

  // Simulated roast date (in production, this would come from the API)
  const roastDate = new Date();
  roastDate.setDate(roastDate.getDate() - 2);
  const optimalStart = new Date(roastDate);
  optimalStart.setDate(optimalStart.getDate() + 7);
  const optimalEnd = new Date(roastDate);
  optimalEnd.setDate(optimalEnd.getDate() + 21);

  const formatDate = (date: Date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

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
          <div className={`${isFavorite(product.id) ? 'bg-rose-600' : 'bg-[#2d1810]'} text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3`}>
            <i className="fas fa-heart text-xl"></i>
            <p className="font-semibold">{isFavorite(product.id) ? 'Ajoute aux favoris' : 'Retire des favoris'}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white'}`}>
        <div className="max-w-[1400px] mx-auto px-5 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-[#2d1810] rounded-full flex items-center justify-center group-hover:bg-[#6b5344] transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-[#2d1810]">La Brûlerie</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products?type=coffee" className="text-[#2d1810] hover:text-[#c9a86c] transition-colors font-medium">Cafés</Link>
              <Link href="/products?type=tea" className="text-[#2d1810] hover:text-[#c9a86c] transition-colors font-medium">Thés</Link>
              <Link href="/products" className="text-[#6b5344] hover:text-[#c9a86c] transition-colors font-medium">Tous les produits</Link>
              <Link href="/notre-histoire" className="text-[#6b5344] hover:text-[#c9a86c] transition-colors font-medium">Notre Histoire</Link>
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? <UserMenu /> : (
                <Link href="/login" className="w-10 h-10 flex items-center justify-center text-[#6b5344] hover:text-[#2d1810] transition-colors">
                  <i className="fas fa-user text-lg"></i>
                </Link>
              )}
              <Link href="/favorites" className="relative w-10 h-10 flex items-center justify-center text-[#6b5344] hover:text-rose-600 transition-colors">
                <i className="fas fa-heart text-lg"></i>
                {mounted && getFavoritesCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getFavoritesCount()}
                  </span>
                )}
              </Link>
              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-[#6b5344] hover:text-[#2d1810] transition-colors">
                <i className="fas fa-shopping-bag text-lg"></i>
                {mounted && getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#c9a86c] text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="bg-[#f5f0eb] min-h-screen">
        <div className="max-w-[1400px] mx-auto px-5 py-8">
          {/* Breadcrumb */}
          <nav className="mb-6">
            <div className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-[#6b5344] hover:text-[#c9a86c] transition-colors">Accueil</Link>
              <i className="fas fa-chevron-right text-xs text-[#6b5344]/50"></i>
              <Link href="/products" className="text-[#6b5344] hover:text-[#c9a86c] transition-colors">
                {isCoffee ? 'Cafes' : isTea ? 'Thes' : 'Produits'}
              </Link>
              <i className="fas fa-chevron-right text-xs text-[#6b5344]/50"></i>
              <span className="text-[#2d1810] font-medium">{product.name}</span>
            </div>
          </nav>

          {/* ══════════════════════════════════════════════════════════════════
              LAYOUT HYBRIDE : Main Content (gauche) + Sidebar Sticky (droite)
              ══════════════════════════════════════════════════════════════════ */}
          <div className="grid lg:grid-cols-[1fr_400px] gap-10">

            {/* ══════════ COLONNE GAUCHE : MAIN CONTENT ══════════ */}
            <div>
              {/* Titre */}
              <h1 className="text-4xl font-bold text-[#2d1810] mb-4">{product.name}</h1>

              {/* Barre de Certifications - Compacte */}
              <div className="flex bg-white rounded-xl overflow-hidden shadow-sm mb-6">
                {/* Origine */}
                <div className="flex-1 p-3 text-center border-r border-[#ebe3d9] hover:bg-[#ebe3d9] transition-colors">
                  <div className="w-9 h-9 mx-auto mb-1.5 rounded-full bg-gradient-to-br from-emerald-800 to-emerald-600 flex items-center justify-center text-lg">
                    {isCoffee ? '🇪🇹' : '🇯🇵'}
                  </div>
                  <div className="text-[10px] text-[#6b5344] uppercase tracking-wide">Origine</div>
                  <div className="text-sm font-semibold text-[#2d1810]">{product.region || coffeeDetails.region || teaDetails.origin || 'Origine unique'}</div>
                </div>

                {/* Score SCA (cafe) ou Type (the) */}
                <div className="flex-1 p-3 text-center border-r border-[#ebe3d9] hover:bg-[#ebe3d9] transition-colors">
                  <div className="w-9 h-9 mx-auto mb-1.5 rounded-full bg-gradient-to-br from-[#2d1810] to-[#6b5344] flex items-center justify-center text-white text-xs font-bold">
                    {isCoffee ? 'SCA' : isTea ? '🍵' : '☕'}
                  </div>
                  <div className="text-[10px] text-[#6b5344] uppercase tracking-wide">{isCoffee ? 'Score' : 'Type'}</div>
                  <div className="text-sm font-semibold text-[#2d1810]">{isCoffee ? '86/100' : product.variety || 'Premium'}</div>
                </div>

                {/* Bio */}
                {isBio && (
                  <div className="flex-1 p-3 text-center border-r border-[#ebe3d9] hover:bg-[#ebe3d9] transition-colors">
                    <div className="w-9 h-9 mx-auto mb-1.5 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-400 flex items-center justify-center text-lg">
                      🌱
                    </div>
                    <div className="text-[10px] text-[#6b5344] uppercase tracking-wide">Certifie</div>
                    <div className="text-sm font-semibold text-[#2d1810]">Bio</div>
                  </div>
                )}

                {/* Intensite (cafe) */}
                {isCoffee && (
                  <div className="flex-1 p-3 text-center hover:bg-[#ebe3d9] transition-colors">
                    <div className="w-9 h-9 mx-auto mb-1.5 rounded-full bg-gradient-to-br from-[#c9a86c] to-[#b89960] flex items-center justify-center text-lg">
                      🔥
                    </div>
                    <div className="text-[10px] text-[#6b5344] uppercase tracking-wide">Intensite</div>
                    <div className="text-sm font-semibold text-[#2d1810]">{intensity}/10</div>
                  </div>
                )}
              </div>

              {/* Image Produit - Grande (400px comme Conversion First) */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm mb-6">
                <div
                  className="relative h-[400px] cursor-zoom-in group"
                  onClick={() => product.images.length > 0 && setLightboxOpen(true)}
                >
                  {product.images.length > 0 ? (
                    <Image
                      src={product.images[selectedImage]}
                      alt={product.name}
                      fill
                      className="object-contain p-6 transition-transform duration-300 group-hover:scale-105"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#ebe3d9] to-[#c9a86c]">
                      <span className="text-[120px]">☕</span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {isBio && (
                      <span className="px-3 py-1.5 bg-emerald-600 text-white rounded-full text-xs font-semibold">
                        <i className="fas fa-leaf mr-1"></i> BIO
                      </span>
                    )}
                    {product.ratingsCount > 10 && rating >= 4.5 && (
                      <span className="px-3 py-1.5 bg-gradient-to-r from-[#c9a86c] to-[#b89960] text-white rounded-full text-xs font-semibold">
                        <i className="fas fa-fire mr-1"></i> Bestseller
                      </span>
                    )}
                  </div>

                  {/* Navigation images */}
                  {product.images.length > 1 && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigateImage('prev'); }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#2d1810] rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <i className="fas fa-chevron-left"></i>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigateImage('next'); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#2d1810] rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <i className="fas fa-chevron-right"></i>
                      </button>
                    </>
                  )}
                </div>

                {/* Miniatures */}
                {product.images.length > 1 && (
                  <div className="flex gap-2 justify-center p-4 border-t border-[#ebe3d9]">
                    {product.images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-14 h-14 rounded-lg overflow-hidden bg-[#f5f0eb] transition-all ${
                          selectedImage === index ? 'ring-2 ring-[#c9a86c] ring-offset-1' : 'hover:ring-1 hover:ring-[#c9a86c]/50'
                        }`}
                      >
                        <Image src={img} alt={`${product.name} - photo ${index + 1}`} width={56} height={56} className="w-full h-full object-contain p-1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Row : Description + Profil Degustatif (apercu) */}
              <div className="grid md:grid-cols-2 gap-5 mb-6">
                {/* Description + Notes */}
                <div className="bg-white rounded-xl p-5 shadow-sm">
                  <p className="text-[#6b5344] text-[15px] leading-relaxed mb-4">
                    {product.description}
                  </p>
                  {product.flavorNotes.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#2d1810] mb-2 flex items-center gap-1.5">
                        <span>🌸</span> Notes dominantes
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {product.flavorNotes.slice(0, 4).map((note, i) => (
                          <span key={i} className={`px-3 py-1 rounded-full text-xs font-medium ${i < 2 ? 'bg-[#2d1810] text-white' : 'bg-[#ebe3d9] text-[#2d1810]'}`}>
                            {note}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profil Degustatif - Apercu */}
                <div className="bg-white rounded-xl p-5 shadow-sm">
                  <div className="text-xs font-semibold text-[#2d1810] mb-4 flex items-center gap-1.5">
                    <span>👅</span> Profil degustatif
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: 'Acidite', value: product.roastProfile?.acidity || 4 },
                      { label: 'Corps', value: product.roastProfile?.body || 2 },
                      { label: 'Sucrosite', value: product.roastProfile?.sweetness || 4 },
                      { label: 'Finale', value: 4 },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2">
                        <span className="text-xs text-[#6b5344] w-16">{item.label}</span>
                        <div className="flex-1 h-1.5 bg-[#ebe3d9] rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#c9a86c] to-[#2d1810] rounded-full" style={{ width: `${item.value * 20}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ══════════ ONGLETS : Infos detaillees ══════════ */}
              <div className="bg-white rounded-xl overflow-hidden shadow-sm">
                {/* Nav onglets */}
                <nav className="flex bg-[#ebe3d9] p-1.5 gap-1">
                  {[
                    { id: 'profil', label: 'Profil Degustatif' },
                    { id: 'tracabilite', label: 'Tracabilite' },
                    { id: 'timeline', label: 'Timeline' },
                    { id: 'preparation', label: 'Preparation' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all ${
                        activeTab === tab.id
                          ? 'bg-white text-[#2d1810] shadow-sm'
                          : 'text-[#6b5344] hover:text-[#2d1810] hover:bg-white/50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>

                {/* Contenu onglets */}
                <div className="p-6">
                  {/* Tab: Profil Degustatif */}
                  {activeTab === 'profil' && (
                    <div>
                      <div className="space-y-4 mb-6">
                        {[
                          { label: 'Acidite', value: product.roastProfile?.acidity || 4, desc: 'Vive' },
                          { label: 'Corps', value: product.roastProfile?.body || 2, desc: 'Leger' },
                          { label: 'Sucrosite', value: product.roastProfile?.sweetness || 4, desc: 'Elevee' },
                          { label: 'Finale', value: 4, desc: 'Longue' },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-3">
                            <span className="text-sm font-medium text-[#6b5344] w-20">{item.label}</span>
                            <div className="flex-1 h-2.5 bg-[#ebe3d9] rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-[#c9a86c] to-[#2d1810] rounded-full" style={{ width: `${item.value * 20}%` }}></div>
                            </div>
                            <span className="text-sm text-[#6b5344] w-20 text-right">{item.desc} ({item.value}/5)</span>
                          </div>
                        ))}
                      </div>

                      {product.flavorNotes.length > 0 && (
                        <div>
                          <div className="text-xs text-[#6b5344] uppercase tracking-wide mb-3">Notes aromatiques hierarchisees</div>
                          <div className="flex flex-wrap gap-6">
                            <div>
                              <div className="text-[11px] text-[#6b5344] uppercase mb-2">Dominantes</div>
                              <div className="flex gap-2">
                                {product.flavorNotes.slice(0, 2).map((note, i) => (
                                  <span key={i} className="px-3 py-1.5 bg-[#2d1810] text-white rounded-full text-sm">{note}</span>
                                ))}
                              </div>
                            </div>
                            {product.flavorNotes.length > 2 && (
                              <div>
                                <div className="text-[11px] text-[#6b5344] uppercase mb-2">Secondaires</div>
                                <div className="flex gap-2">
                                  {product.flavorNotes.slice(2, 4).map((note, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-[#ebe3d9] text-[#2d1810] rounded-full text-sm">{note}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab: Tracabilite */}
                  {activeTab === 'tracabilite' && (
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Origine', value: product.region || coffeeDetails.region || 'Origine unique' },
                        { label: 'Producteurs', value: 'Cooperative locale' },
                        { label: 'Recolte', value: 'Saison 2024' },
                        { label: 'Sechage', value: 'Lits africains' },
                        { label: 'Process', value: coffeeDetails.process || 'Lave (Washed)' },
                        { label: 'Torreaction', value: ROAST_LEVEL_LABELS[product.roastLevel || ''] || 'Claire' },
                        { label: 'Altitude', value: product.altitude || coffeeDetails.altitude || '1500-2000m' },
                        { label: 'Variete', value: product.variety || coffeeDetails.species || 'Arabica' },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between p-3 bg-[#f5f0eb] rounded-lg">
                          <span className="text-sm text-[#6b5344]">{item.label}</span>
                          <span className="text-sm font-semibold text-[#2d1810]">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tab: Timeline */}
                  {activeTab === 'timeline' && (
                    <div className="flex gap-4">
                      {[
                        { period: 'J+3 a J+7', title: 'Aromes explosifs', desc: 'Notes florales tres prononcees', optimal: false },
                        { period: 'J+7 a J+21', title: 'Equilibre optimal', desc: 'Harmonie parfaite des aromes', optimal: true },
                        { period: 'J+21 a J+45', title: 'Rondeur accrue', desc: 'Notes plus douces, corps plus rond', optimal: false },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className={`flex-1 text-center p-5 rounded-xl ${
                            item.optimal
                              ? 'bg-gradient-to-br from-[#c9a86c] to-[#b89960] text-white'
                              : 'bg-[#f5f0eb]'
                          }`}
                        >
                          <div className="font-bold text-base mb-1">{item.period}</div>
                          <div className="font-semibold text-sm mb-1">{item.title}</div>
                          <div className={`text-xs ${item.optimal ? 'text-white/80' : 'text-[#6b5344]'}`}>{item.desc}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tab: Preparation */}
                  {activeTab === 'preparation' && (
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { method: 'V60', icon: '☕', dose: '15g / 250ml', temp: '93C - 2min30', recommended: true },
                        { method: 'Chemex', icon: '🫖', dose: '30g / 500ml', temp: '94C - 4min', recommended: false },
                        { method: 'Aeropress', icon: '🔬', dose: '15g / 200ml', temp: '90C - 1min30', recommended: false },
                      ].map((item) => (
                        <div
                          key={item.method}
                          className={`text-center p-5 rounded-xl ${
                            item.recommended
                              ? 'bg-gradient-to-br from-[#2d1810] to-[#6b5344] text-white'
                              : 'bg-[#f5f0eb]'
                          }`}
                        >
                          <div className="text-3xl mb-2">{item.icon}</div>
                          <div className="font-semibold mb-1">{item.method}</div>
                          <div className={`text-sm ${item.recommended ? 'text-white/80' : 'text-[#6b5344]'}`}>
                            {item.dose}<br/>{item.temp}
                          </div>
                          {item.recommended && (
                            <div className="mt-2 text-[11px] bg-white/20 rounded px-2 py-1 inline-block">Recommande</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Section Avis */}
              <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
                <ReviewSection
                  productId={product.id}
                  ratingsAverage={product.ratingsAverage}
                  ratingsCount={product.ratingsCount}
                />
              </div>
            </div>

            {/* ══════════ COLONNE DROITE : SIDEBAR STICKY ══════════ */}
            <aside className="lg:sticky lg:top-24 h-fit">
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-[#ebe3d9]">

                {/* Date de Torreaction - PRIORITE #1 */}
                <div className="bg-gradient-to-br from-[#2d1810] to-[#6b5344] text-white p-5 rounded-xl mb-6 text-center">
                  <div className="text-xs uppercase tracking-wider opacity-90 mb-1">🔥 Torrefie le</div>
                  <div className="text-xl font-bold mb-1">{formatDate(roastDate)}</div>
                  <div className="text-sm opacity-80">Optimal: {formatDate(optimalStart)} → {formatDate(optimalEnd)}</div>
                </div>

                {/* Prix */}
                <div className="mb-6 pb-6 border-b-2 border-[#ebe3d9]">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-[#2d1810]">{calculatedPrice} EUR</span>
                    <span className="text-sm text-[#6b5344]">pour {selectedWeight === 'unit' ? 'l\'unite' : selectedWeight}</span>
                  </div>
                  {!isUnitProduct && selectedWeight && (
                    <div className="mt-2">
                      <span className="inline-block bg-[#ebe3d9] px-3 py-1 rounded-md text-sm">
                        {((parseFloat(calculatedPrice) / parseWeightToGrams(selectedWeight)) * 1000).toFixed(2)} EUR / kg
                      </span>
                    </div>
                  )}
                </div>

                {/* Options Format - Toujours afficher pour cafe/the */}
                {(isCoffee || isTea) && (
                  <div className="mb-5">
                    <label className="block text-sm font-semibold text-[#6b5344] mb-2">Format</label>
                    <div className="space-y-2">
                      {(availablePackagings.length > 0 ? availablePackagings : [
                        { weight: '250g', label: '250g', weightInGrams: 250 },
                        { weight: '500g', label: '500g', weightInGrams: 500 },
                        { weight: '1kg', label: '1 kg', weightInGrams: 1000 },
                      ]).map((option, index, arr) => {
                        const baseProductPrice = parseFloat(product.finalPrice);
                        const variantPrice = hasVariants && availablePackagings.length > 0
                          ? getVariantPrice(option.weight)
                          : (baseProductPrice * (option.weightInGrams / 250)).toFixed(2);
                        const basePrice = hasVariants && availablePackagings.length > 0
                          ? parseFloat(getVariantPrice(arr[0].weight))
                          : baseProductPrice;
                        const currentPrice = parseFloat(variantPrice);
                        const expectedPrice = basePrice * (option.weightInGrams / arr[0].weightInGrams);
                        const discount = expectedPrice > currentPrice ? Math.round((1 - currentPrice / expectedPrice) * 100) : 0;

                        return (
                          <button
                            key={option.weight}
                            onClick={() => setSelectedWeight(option.weight)}
                            className={`w-full p-3 rounded-lg border-2 flex justify-between items-center transition-all ${
                              selectedWeight === option.weight
                                ? 'border-[#2d1810] bg-[#2d1810] text-white'
                                : 'border-[#ebe3d9] hover:border-[#c9a86c]'
                            }`}
                          >
                            <span className="font-medium">{option.label}</span>
                            <span className="flex items-center gap-2">
                              {variantPrice} EUR
                              {discount > 0 && index > 0 && (
                                <span className={`text-xs font-semibold ${selectedWeight === option.weight ? 'text-emerald-300' : 'text-emerald-600'}`}>
                                  -{discount}%
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}


                {/* Quantite + CTA */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center bg-[#f5f0eb] border border-[#ebe3d9] rounded-lg overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="w-10 h-10 flex items-center justify-center text-[#6b5344] hover:bg-white transition-colors disabled:opacity-50"
                    >
                      <i className="fas fa-minus text-sm"></i>
                    </button>
                    <span className="w-10 text-center font-bold text-[#2d1810]">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(selectedPackagingStock, quantity + 1))}
                      disabled={quantity >= selectedPackagingStock}
                      className="w-10 h-10 flex items-center justify-center text-[#6b5344] hover:bg-white transition-colors disabled:opacity-50"
                    >
                      <i className="fas fa-plus text-sm"></i>
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={!canAddToCart || isAdding}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#c9a86c] to-[#b89960] hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAdding ? (
                      <><i className="fas fa-spinner fa-spin mr-2"></i>Ajout...</>
                    ) : canAddToCart ? (
                      <>Ajouter au panier</>
                    ) : (
                      'Rupture de stock'
                    )}
                  </button>
                </div>

                {/* Bouton Favoris */}
                <button
                  onClick={() => {
                    toggleFavorite(product);
                    setShowFavoriteToast(true);
                    setTimeout(() => setShowFavoriteToast(false), 2000);
                  }}
                  className={`w-full py-3 rounded-xl font-semibold border-2 transition-all ${
                    mounted && isFavorite(product.id)
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-white border-[#2d1810] text-[#2d1810] hover:bg-[#2d1810] hover:text-white'
                  }`}
                >
                  <i className={`${mounted && isFavorite(product.id) ? 'fas' : 'far'} fa-heart mr-2`}></i>
                  {mounted && isFavorite(product.id) ? 'Dans vos favoris' : 'Ajouter aux favoris'}
                </button>

                {/* Trust Badges */}
                <div className="mt-6 pt-5 border-t-2 border-[#ebe3d9]">
                  <div className="flex justify-between">
                    {[
                      { icon: '🚚', label: 'Livraison', sublabel: 'gratuite 40EUR' },
                      { icon: '✓', label: 'Paiement', sublabel: 'securise' },
                      { icon: '↻', label: 'Retours', sublabel: '14 jours' },
                    ].map((badge) => (
                      <div key={badge.label} className="text-center">
                        <div className="w-8 h-8 mx-auto mb-1 bg-[#ebe3d9] rounded-full flex items-center justify-center text-sm">
                          {badge.icon}
                        </div>
                        <div className="text-[11px] text-[#6b5344]">{badge.label}<br/>{badge.sublabel}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Recommandations */}
          <div className="mt-12">
            <ProductRecommendations currentProduct={product} title="Vous aimerez aussi" maxItems={4} />
          </div>
        </div>
      </main>

      {/* Lightbox */}
      {lightboxOpen && product.images.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightboxOpen(false)}>
          <button onClick={() => setLightboxOpen(false)} className="absolute top-6 right-6 w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center">
            <i className="fas fa-times text-2xl"></i>
          </button>
          <div className="relative max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <Image src={product.images[selectedImage]} alt={product.name} width={1200} height={1200} className="max-w-full max-h-[85vh] object-contain" />
          </div>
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
      <footer className="bg-[#2d1810] text-white py-12">
        <div className="max-w-[1400px] mx-auto px-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#c9a86c] rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-[#2d1810] text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brûlerie</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/60">
              <Link href="/retours" className="hover:text-[#c9a86c] transition-colors">Retours</Link>
              <a href="mailto:contact@labrulerie.fr" className="hover:text-[#c9a86c] transition-colors">Contact</a>
              <Link href="/cgv" className="hover:text-[#c9a86c] transition-colors">CGV</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
            2024 La Brûlerie. Tous droits reserves.
          </div>
        </div>
      </footer>
    </>
  );
}
