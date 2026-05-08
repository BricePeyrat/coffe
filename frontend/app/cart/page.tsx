'use client';

import { useCartStore } from '@/lib/cart-store';
import { useAuthStore } from '@/lib/auth-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import Link from 'next/link';
import Image from 'next/image';
import CartItem from '@/components/cart/CartItem';
import CartSummary from '@/components/cart/CartSummary';
import PromoCodeInput from '@/components/cart/PromoCodeInput';
import { useEffect, useState } from 'react';
import { fetchProducts, Product } from '@/lib/api';
import UserMenu from '@/components/UserMenu';

export default function CartPage() {
  const { items, getItemCount } = useCartStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getFavoritesCount } = useFavoritesStore();
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function loadRecommended() {
      try {
        const data = await fetchProducts(1, 20);
        const productList = data['hydra:member'] || data.member || [];
        const inStock = productList.filter((p: Product) => p.inStock);
        const shuffled = inStock.sort(() => 0.5 - Math.random());
        setRecommendedProducts(shuffled.slice(0, 3));
      } catch (error) {
        console.error('Error loading recommended products:', error);
      } finally {
        setLoading(false);
      }
    }
    loadRecommended();
  }, []);

  const isEmpty = items.length === 0;

  return (
    <>
      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft' : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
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
                {getFavoritesCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-burgundy text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getFavoritesCount()}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-caramel">
                <i className="fas fa-shopping-bag text-lg"></i>
                {getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-crema min-h-screen">
        <div className="container mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <div className="inline-flex items-center gap-2.5 text-sm bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft">
              <Link href="/" className="text-muted hover:text-caramel transition-colors flex items-center gap-1.5">
                <i className="fas fa-home text-xs"></i>
                Accueil
              </Link>
              <i className="fas fa-chevron-right text-[10px] text-muted/40"></i>
              <span className="text-espresso font-medium">Panier</span>
            </div>
          </nav>

          {/* Page Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl text-espresso">
                Mon Panier
              </h1>
              {!isEmpty && (
                <p className="text-muted mt-1">
                  {getItemCount()} article{getItemCount() > 1 ? 's' : ''}
                </p>
              )}
            </div>
            {!isEmpty && (
              <Link href="/products" className="text-caramel font-medium hover:text-copper transition-colors flex items-center gap-2">
                <i className="fas fa-arrow-left"></i>
                Continuer mes achats
              </Link>
            )}
          </div>

          {isEmpty ? (
            /* Empty Cart */
            <div className="text-center py-24">
              <div className="w-32 h-32 mx-auto mb-10 rounded-full bg-white shadow-medium flex items-center justify-center">
                <i className="fas fa-shopping-bag text-5xl text-caramel/30"></i>
              </div>
              <h2 className="font-display text-2xl md:text-3xl text-espresso mb-3">
                Votre panier est vide
              </h2>
              <p className="text-muted mb-10 max-w-md mx-auto leading-relaxed">
                Explorez notre sélection de cafés d&apos;exception et trouvez votre prochain coup de coeur
              </p>
              <Link href="/products">
                <button className="btn-primary-lg">
                  Découvrir nos cafés
                  <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </Link>
              <p className="text-sm text-muted/60 mt-6">Livraison gratuite dès 50EUR d&apos;achat</p>
            </div>
          ) : (
            /* Cart Content */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-soft">
                  <div className="space-y-1">
                    {items.map((item) => (
                      <CartItem key={`${item.product.id}_${item.weight}`} item={item} />
                    ))}
                  </div>
                </div>

                {/* Promo Code */}
                <div className="bg-white rounded-2xl p-6 shadow-soft">
                  <PromoCodeInput />
                </div>
              </div>

              {/* Cart Summary */}
              <div className="lg:col-span-1">
                <CartSummary />
              </div>
            </div>
          )}

          {/* Recommended Products */}
          {!loading && recommendedProducts.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl text-espresso">
                  Vous aimerez aussi
                </h2>
                <Link href="/products" className="text-caramel font-medium hover:text-copper transition-colors text-sm">
                  Voir tout
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recommendedProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="group product-card"
                  >
                    <div className="aspect-square product-image-wrapper relative">
                      {product.images.length > 0 ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-contain p-6 product-image-scale"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <i className="fas fa-mug-hot text-5xl text-muted/20"></i>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/5 transition-colors duration-300 flex items-center justify-center">
                        <span className="btn-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm">
                          Voir le produit
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-espresso mb-2 line-clamp-2 group-hover:text-caramel transition-colors">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="price-tag text-xl text-caramel">{product.finalPrice}€</span>
                        <span className="text-xs text-muted">/250g</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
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
                <span className="font-display text-2xl">La Brûlerie</span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">
                Cafés torréfiés et thés d&apos;exception, sélectionnés avec passion.
              </p>
            </div>

            {/* Aide */}
            <div>
              <h4 className="font-semibold mb-6">Aide</h4>
              <ul className="space-y-3">
                <li><Link href="/cgv" className="text-white/60 hover:text-caramel transition-colors text-sm">Conditions générales</Link></li>
                <li><Link href="/confidentialite" className="text-white/60 hover:text-caramel transition-colors text-sm">Confidentialité</Link></li>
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
                  <span>12 Rue du Café<br />75001 Paris</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/40 text-sm">
              &copy; 2025 La Brûlerie. Tous droits réservés.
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
