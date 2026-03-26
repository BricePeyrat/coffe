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
              <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>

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
            <div className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-muted hover:text-caramel transition-colors">Accueil</Link>
              <i className="fas fa-chevron-right text-xs text-muted/50"></i>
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
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-white shadow-soft flex items-center justify-center">
                <i className="fas fa-shopping-bag text-4xl text-muted/40"></i>
              </div>
              <h2 className="font-display text-2xl text-espresso mb-3">
                Votre panier est vide
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Explorez notre sélection de cafés d&apos;exception et trouvez votre prochain coup de coeur
              </p>
              <Link href="/products">
                <button className="btn-primary text-lg px-8 py-4">
                  Découvrir nos cafés
                  <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </Link>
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
                    className="group bg-white rounded-2xl overflow-hidden border border-transparent hover:border-caramel/30 hover:shadow-medium transition-all duration-300"
                  >
                    <div className="aspect-square relative overflow-hidden bg-crema">
                      {product.images.length > 0 ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-contain p-6 group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <i className="fas fa-mug-hot text-5xl text-muted/20"></i>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-espresso mb-2 line-clamp-2 group-hover:text-caramel transition-colors">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-bold text-caramel">{product.finalPrice}€</span>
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
    </>
  );
}
