'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useCartStore } from '@/lib/cart-store';
import { useAuthStore } from '@/lib/auth-store';
import { PackagingWeight } from '@/lib/api';
import { calculatePriceForWeight } from '@/lib/cart-store';
import UserMenu from '@/components/UserMenu';

export default function FavoritesPage() {
  const { items, removeFavorite, getFavoritesCount } = useFavoritesStore();
  const { addItem, getItemCount } = useCartStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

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

  const handleAddToCart = async (product: typeof items[0], weight: PackagingWeight = '250g') => {
    const result = await addItem(product, 1, weight);
    if (result.success) {
      setToastMessage(`${product.name} ajouté au panier`);
    } else {
      setToastMessage(result.error || 'Erreur lors de l\'ajout au panier');
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  const isEmpty = items.length === 0;

  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-forest text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3">
            <i className="fas fa-check-circle text-xl"></i>
            <p className="font-semibold">{toastMessage}</p>
            <button
              onClick={() => setShowToast(false)}
              className="ml-4 text-white/60 hover:text-white"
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

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products" className="text-muted hover:text-caramel transition-colors font-medium">Nos Cafés</Link>
              <Link href="/favorites" className="text-caramel font-medium">Favoris</Link>
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <UserMenu activePage="favorites" />
              ) : (
                <Link href="/login" className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                  <i className="fas fa-user text-lg"></i>
                </Link>
              )}

              <Link href="/favorites" className="relative w-10 h-10 flex items-center justify-center text-burgundy">
                <i className="fas fa-heart text-lg"></i>
                {getFavoritesCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-burgundy text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getFavoritesCount()}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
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
              <span className="text-espresso font-medium">Mes Favoris</span>
            </div>
          </nav>

          {/* Page Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl text-espresso flex items-center gap-3">
                <i className="fas fa-heart text-burgundy"></i>
                Mes Favoris
              </h1>
              {!isEmpty && (
                <p className="text-muted mt-1">
                  {getFavoritesCount()} article{getFavoritesCount() > 1 ? 's' : ''} sauvegardé{getFavoritesCount() > 1 ? 's' : ''}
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
            /* Empty Favorites */
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-white shadow-soft flex items-center justify-center">
                <i className="far fa-heart text-4xl text-muted/40"></i>
              </div>
              <h2 className="font-display text-2xl text-espresso mb-3">
                Aucun favori pour le moment
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Explorez notre sélection et cliquez sur le cœur pour sauvegarder vos cafés et thés préférés
              </p>
              <Link href="/products">
                <button className="btn-primary text-lg px-8 py-4">
                  Découvrir nos produits
                  <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </Link>
            </div>
          ) : (
            /* Favorites Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-transparent hover:border-caramel/30 hover:shadow-medium transition-all duration-300"
                >
                  {/* Product Image */}
                  <Link href={`/product/${product.id}`}>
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

                      {/* Badges */}
                      <div className="absolute top-4 left-4 flex flex-col gap-2">
                        {product.name.toUpperCase().includes('BIO') && (
                          <span className="badge badge-forest text-xs">
                            <i className="fas fa-leaf mr-1"></i>BIO
                          </span>
                        )}
                        {parseFloat(product.discountAmount) > 0 && (
                          <span className="badge badge-burgundy text-xs">
                            -{Math.round((parseFloat(product.discountAmount) / parseFloat(product.basePrice)) * 100)}%
                          </span>
                        )}
                      </div>

                      {/* Remove from favorites */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          removeFavorite(product.id);
                        }}
                        className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full shadow-soft flex items-center justify-center text-burgundy hover:bg-burgundy hover:text-white transition-all"
                      >
                        <i className="fas fa-heart"></i>
                      </button>
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="p-5">
                    <Link href={`/product/${product.id}`}>
                      <h3 className="font-semibold text-espresso mb-2 line-clamp-2 group-hover:text-caramel transition-colors">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Flavor Notes */}
                    {product.flavorNotes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {product.flavorNotes.slice(0, 2).map((note, idx) => (
                          <span key={idx} className="text-xs bg-crema text-muted px-2 py-1 rounded-full">
                            {note}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xl font-bold text-caramel">{product.finalPrice}€</span>
                        <span className="text-xs text-muted ml-1">/250g</span>
                      </div>
                      {parseFloat(product.discountAmount) > 0 && (
                        <span className="text-sm text-muted line-through">{product.basePrice}€</span>
                      )}
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!product.inStock}
                      className="w-full bg-espresso text-white py-3 rounded-xl font-medium hover:bg-roast transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {product.inStock ? (
                        <>
                          <i className="fas fa-shopping-bag"></i>
                          Ajouter au panier
                        </>
                      ) : (
                        'Rupture de stock'
                      )}
                    </button>
                  </div>
                </div>
              ))}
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
