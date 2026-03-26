'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import UserMenu from '@/components/UserMenu';
import { useDisabledCategoriesStore } from '@/lib/disabled-categories-store';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  weight?: string;
  image?: string;
}

interface Order {
  orderId: string;
  paymentIntentId: string;
  items: OrderItem[];
  shippingAddress: {
    firstname: string;
    lastname: string;
    email: string;
    phone?: string;
    address1: string;
    address2?: string;
    city: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: string;
  subtotal: number;
  discount: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  date: string;
  status?: string;
  userEmail?: string; // Email of the logged-in user who placed the order
}

const ORDER_STATUSES: Record<string, { label: string; icon: string; color: string }> = {
  pending: { label: 'En attente', icon: 'fa-clock', color: 'text-warning bg-warning/10' },
  paid: { label: 'Payée', icon: 'fa-check-circle', color: 'text-success bg-success/10' },
  processing: { label: 'En préparation', icon: 'fa-box', color: 'text-info bg-info/10' },
  shipped: { label: 'Expédiée', icon: 'fa-truck', color: 'text-info bg-info/10' },
  delivered: { label: 'Livrée', icon: 'fa-check-double', color: 'text-forest bg-forest/10' },
  cancelled: { label: 'Annulée', icon: 'fa-times-circle', color: 'text-error bg-error/10' },
};

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const { getFavoritesCount } = useFavoritesStore();
  const { isProductTypeDisabled } = useDisabledCategoriesStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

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
    if (mounted && !isAuthenticated) {
      router.push('/login?redirect=/orders');
    }
  }, [isAuthenticated, router, mounted]);

  useEffect(() => {
    if (mounted && user) {
      loadUserOrders();
    }
  }, [mounted, user]);

  const loadUserOrders = () => {
    const userOrders: Order[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('order_')) {
        try {
          const order = JSON.parse(localStorage.getItem(key) || '');
          // Filter orders for the current user
          // Use userEmail (logged-in user's email) if available, fallback to shippingAddress.email for backward compatibility
          const orderUserEmail = order.userEmail || order.shippingAddress?.email;
          if (orderUserEmail === user?.email) {
            userOrders.push({
              ...order,
              status: order.status || 'paid',
            });
          }
        } catch (e) {}
      }
    }

    userOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setOrders(userOrders);
  };

  const hasDisabledCategory = (order: Order): boolean => {
    return order.items.some((item: any) => {
      // Check for product type in different formats
      const productType = item.product?.type || item.type;
      return productType && isProductTypeDisabled(productType);
    });
  };

  const getStatusBadge = (status: string) => {
    const config = ORDER_STATUSES[status] || ORDER_STATUSES.paid;
    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${config.color}`}>
        <i className={`fas ${config.icon}`}></i>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleReorder = async (order: Order) => {
    const { addItem } = useCartStore.getState();

    for (const item of order.items) {
      // Recréer un objet produit basique pour l'ajout au panier
      const product = {
        id: item.id,
        name: item.name,
        price: item.price.toString(),
        finalPrice: item.price.toString(),
        images: item.image ? [item.image] : [],
        inStock: true,
        flavorNotes: [],
        description: '',
        weight: item.weight || '250g',
        createdAt: new Date().toISOString(),
        sku: '',
        slug: '',
        type: 'coffee' as const,
        longDescription: '',
        origin: '',
        roastLevel: '',
        intensity: 0,
        category: null,
        packagingOptions: [],
      };
      await addItem(product as any, item.quantity);
    }

    router.push('/cart');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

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

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products" className="text-muted hover:text-caramel transition-colors font-medium">Nos Cafés</Link>
              <Link href="/favorites" className="text-muted hover:text-caramel transition-colors font-medium">Favoris</Link>
            </nav>

            <div className="flex items-center gap-4">
              <UserMenu activePage="orders" />

              <Link href="/favorites" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-burgundy transition-colors">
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
              <span className="text-espresso font-medium">Mes Commandes</span>
            </div>
          </nav>

          {/* Page Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl text-espresso flex items-center gap-3">
                <i className="fas fa-box text-caramel"></i>
                Mes Commandes
              </h1>
              {orders.length > 0 && (
                <p className="text-muted mt-1">
                  {orders.length} commande{orders.length > 1 ? 's' : ''}
                </p>
              )}
            </div>
            <Link href="/products" className="text-caramel font-medium hover:text-copper transition-colors flex items-center gap-2">
              <i className="fas fa-arrow-left"></i>
              Continuer mes achats
            </Link>
          </div>

          {orders.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-white shadow-soft flex items-center justify-center">
                <i className="fas fa-box-open text-4xl text-muted/40"></i>
              </div>
              <h2 className="font-display text-2xl text-espresso mb-3">
                Aucune commande pour le moment
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Découvrez notre sélection de cafés d'exception et passez votre première commande
              </p>
              <Link href="/products">
                <button className="btn-primary text-lg px-8 py-4">
                  Découvrir nos cafés
                  <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </Link>
            </div>
          ) : (
            /* Orders List */
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="bg-white rounded-2xl shadow-soft overflow-hidden"
                >
                  {/* Order Header */}
                  <div
                    className="p-6 cursor-pointer hover:bg-crema/30 transition-colors"
                    onClick={() => setExpandedOrder(expandedOrder === order.orderId ? null : order.orderId)}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
                          <i className="fas fa-receipt text-caramel text-xl"></i>
                        </div>
                        <div>
                          <p className="font-mono text-sm text-muted">Commande #{order.orderId}</p>
                          <p className="text-espresso font-semibold">{formatDate(order.date)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 md:gap-6">
                        {getStatusBadge(order.status || 'paid')}
                        <div className="text-right">
                          <p className="text-sm text-muted">Total</p>
                          <p className="text-xl font-bold text-caramel">{order.total.toFixed(2)}€</p>
                        </div>
                        {hasDisabledCategory(order) ? (
                          <span
                            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-500 rounded-xl font-medium text-sm cursor-not-allowed"
                            title="Certains produits de cette commande ne sont plus disponibles"
                          >
                            <i className="fas fa-ban"></i>
                            Indisponible
                          </span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReorder(order);
                            }}
                            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-caramel text-white rounded-xl font-medium text-sm hover:bg-copper transition-colors"
                          >
                            <i className="fas fa-redo"></i>
                            Commander à nouveau
                          </button>
                        )}
                        <button className="w-10 h-10 rounded-full bg-crema flex items-center justify-center text-muted hover:text-espresso transition-colors">
                          <i className={`fas fa-chevron-${expandedOrder === order.orderId ? 'up' : 'down'}`}></i>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Order Details (Expanded) */}
                  {expandedOrder === order.orderId && (
                    <div className="border-t border-border animate-slide-down">
                      {/* Items */}
                      <div className="p-6 bg-crema/30">
                        <h3 className="font-semibold text-espresso mb-4">Articles commandés</h3>
                        <div className="space-y-3">
                          {order.items.map((item: any, idx) => {
                            // Handle both cart format (product object) and old format (flat)
                            const name = item.product?.name || item.name;
                            const image = item.product?.images?.[0] || item.image;
                            const price = item.unitPrice || item.price || 0;
                            const weight = item.weight;
                            const quantity = item.quantity;

                            return (
                              <div key={idx} className="flex items-center gap-4 bg-white rounded-xl p-3">
                                <div className="w-16 h-16 rounded-lg bg-crema flex items-center justify-center overflow-hidden">
                                  {image ? (
                                    <Image
                                      src={image}
                                      alt={name}
                                      width={64}
                                      height={64}
                                      className="object-contain"
                                    />
                                  ) : (
                                    <i className="fas fa-mug-hot text-2xl text-muted/30"></i>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-espresso">{name}</p>
                                  <p className="text-sm text-muted">
                                    {weight && <span className="mr-2">{weight}</span>}
                                    Qté: {quantity}
                                  </p>
                                </div>
                                <p className="font-semibold text-caramel">
                                  {(parseFloat(String(price)) * quantity).toFixed(2)}€
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Shipping & Payment Info */}
                      <div className="grid md:grid-cols-2 gap-6 p-6">
                        {/* Shipping Address */}
                        <div>
                          <h3 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                            <i className="fas fa-map-marker-alt text-caramel"></i>
                            Adresse de livraison
                          </h3>
                          <div className="bg-crema/50 rounded-xl p-4 text-sm">
                            <p className="font-medium text-espresso">
                              {order.shippingAddress.firstname} {order.shippingAddress.lastname}
                            </p>
                            <p className="text-muted">{order.shippingAddress.address1}</p>
                            {order.shippingAddress.address2 && (
                              <p className="text-muted">{order.shippingAddress.address2}</p>
                            )}
                            <p className="text-muted">
                              {order.shippingAddress.postalCode} {order.shippingAddress.city}
                            </p>
                            <p className="text-muted">{order.shippingAddress.country}</p>
                          </div>
                        </div>

                        {/* Order Summary */}
                        <div>
                          <h3 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                            <i className="fas fa-receipt text-caramel"></i>
                            Récapitulatif
                          </h3>
                          <div className="bg-crema/50 rounded-xl p-4 text-sm space-y-2">
                            <div className="flex justify-between">
                              <span className="text-muted">Sous-total</span>
                              <span className="text-espresso">{order.subtotal.toFixed(2)}€</span>
                            </div>
                            {order.discountAmount > 0 && (
                              <div className="flex justify-between text-forest">
                                <span>Réduction ({order.discount}%)</span>
                                <span>-{order.discountAmount.toFixed(2)}€</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-muted">Livraison ({order.shippingMethod})</span>
                              <span className="text-espresso">
                                {order.shippingCost === 0 ? 'Gratuit' : `${order.shippingCost.toFixed(2)}€`}
                              </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-border font-semibold">
                              <span className="text-espresso">Total</span>
                              <span className="text-caramel">{order.total.toFixed(2)}€</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Reorder button for mobile */}
                      <div className="p-6 pt-0 sm:hidden">
                        {hasDisabledCategory(order) ? (
                          <div className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-300 text-gray-500 rounded-xl font-medium cursor-not-allowed">
                            <i className="fas fa-ban"></i>
                            <span>Indisponible</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleReorder(order)}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-caramel text-white rounded-xl font-medium hover:bg-copper transition-colors"
                          >
                            <i className="fas fa-redo"></i>
                            Commander à nouveau
                          </button>
                        )}
                      </div>
                    </div>
                  )}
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
