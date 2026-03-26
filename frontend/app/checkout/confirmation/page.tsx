'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/lib/cart-store';
import { useCheckoutStore } from '@/lib/checkout-store';
import { useAuthStore } from '@/lib/auth-store';
import { useProductOverridesStore, PackagingWeight } from '@/lib/product-overrides-store';
import ProgressBar from '@/components/checkout/ProgressBar';
import UserMenu from '@/components/UserMenu';

interface OrderData {
  orderId: string;
  paymentIntentId: string;
  items: any[];
  shippingAddress: any;
  shippingMethod: string;
  subtotal: number;
  discount: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  date: string;
}

export default function ConfirmationPage() {
  const router = useRouter();
  const { clearCart } = useCartStore();
  const { clearCheckout } = useCheckoutStore();
  const { isAuthenticated, user } = useAuthStore();
  const { decrementStock } = useProductOverridesStore();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [mounted, setMounted] = useState(false);
  const [stockUpdated, setStockUpdated] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Load order data from localStorage
    const storedOrder = localStorage.getItem('lastOrder');
    if (!storedOrder) {
      router.push('/');
      return;
    }

    const order = JSON.parse(storedOrder);
    setOrderData(order);

    // Save order with order_ prefix for admin panel
    const orderKey = `order_${order.orderId}`;
    const isNewOrder = !localStorage.getItem(orderKey);

    if (isNewOrder) {
      localStorage.setItem(orderKey, storedOrder);

      // Save customer data for admin panel
      const customerData = {
        id: Date.now(),
        email: order.shippingAddress.email,
        firstName: order.shippingAddress.firstname,
        lastName: order.shippingAddress.lastname,
        phone: order.shippingAddress.phone || null,
        roles: ['ROLE_USER'],
        loyaltyPoints: 0,
        isActive: true,
        isVerified: false,
        lastLoginAt: null,
        createdAt: order.date,
      };

      // Get existing customers and add new one if email doesn't exist
      const existingCustomers = JSON.parse(localStorage.getItem('labrulerie-customers') || '[]');
      const emailExists = existingCustomers.some((c: any) => c.email === customerData.email);
      if (!emailExists) {
        existingCustomers.push(customerData);
        localStorage.setItem('labrulerie-customers', JSON.stringify(existingCustomers));
      }

      // Decrement stock for each item in the order (only for new orders)
      if (!stockUpdated) {
        order.items.forEach((item: any) => {
          const productId = item.product?.id;
          const weight = item.weight as PackagingWeight;
          const quantity = item.quantity;

          if (productId && weight && quantity) {
            decrementStock(productId, weight, quantity);
          }
        });
        setStockUpdated(true);
      }
    }

    // Clear cart and checkout data
    clearCart();
    clearCheckout();

    // Keep lastOrder for now (don't remove)
  }, [router, clearCart, clearCheckout, mounted, decrementStock, stockUpdated]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!orderData) {
    return null;
  }

  const orderDate = new Date(orderData.date);

  return (
    <>
      {/* Header */}
      <header className="bg-white shadow-soft sticky top-0 z-50">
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
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-crema min-h-screen">
        <div className="container mx-auto px-6 py-8">
          {/* Progress Bar */}
          <ProgressBar currentStep="confirmation" />

          {/* Success Message */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl p-8 shadow-soft text-center mb-8">
              <div className="inline-block p-6 bg-success/10 rounded-full mb-6">
                <i className="fas fa-check-circle text-6xl text-success"></i>
              </div>
              <h1 className="font-display text-3xl text-espresso mb-4">
                Commande confirmée !
              </h1>
              <p className="text-lg text-muted mb-6">
                Merci pour votre commande. Nous avons bien reçu votre paiement.
              </p>
              <div className="bg-crema rounded-xl p-4 inline-block">
                <p className="text-sm text-muted">Numéro de commande</p>
                <p className="text-2xl font-bold text-caramel">{orderData.orderId}</p>
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-white rounded-2xl p-6 shadow-soft mb-8">
              <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                <i className="fas fa-receipt text-caramel"></i>
                Détails de la commande
              </h2>

              {/* Order Items */}
              <div className="space-y-4 mb-6 pb-6 border-b border-border">
                {orderData.items.map((item) => (
                  <div key={item.product.id} className="flex gap-4">
                    <div className="relative">
                      {item.product.images && item.product.images.length > 0 ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-20 h-20 object-contain rounded-xl bg-crema"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-crema rounded-xl flex items-center justify-center">
                          <i className="fas fa-mug-hot text-3xl text-muted/40"></i>
                        </div>
                      )}
                      <span className="absolute -top-2 -right-2 bg-caramel text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-espresso">{item.product.name}</p>
                      <p className="text-sm text-muted mt-1">
                        {item.quantity} x {item.product.finalPrice}€
                      </p>
                      <p className="text-caramel font-bold mt-1">
                        {(parseFloat(item.product.finalPrice) * item.quantity).toFixed(2)}€
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Summary */}
              <div className="space-y-3 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between text-espresso">
                  <span>Sous-total</span>
                  <span>{orderData.subtotal.toFixed(2)}€</span>
                </div>
                {orderData.discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Réduction</span>
                    <span>-{orderData.discountAmount.toFixed(2)}€</span>
                  </div>
                )}
                <div className="flex justify-between text-espresso">
                  <span>Livraison</span>
                  <span className={orderData.shippingCost === 0 ? 'text-success font-medium' : ''}>
                    {orderData.shippingCost === 0 ? 'GRATUIT' : `${orderData.shippingCost.toFixed(2)}€`}
                  </span>
                </div>
                <div className="flex justify-between text-xl font-bold text-espresso pt-3 border-t border-border">
                  <span>Total payé</span>
                  <span className="text-caramel">{orderData.total.toFixed(2)}€</span>
                </div>
              </div>

              {/* Shipping Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                    <i className="fas fa-truck text-caramel"></i>
                    Adresse de livraison
                  </h3>
                  <div className="text-sm text-muted space-y-1">
                    <p className="font-medium text-espresso">
                      {orderData.shippingAddress.firstname} {orderData.shippingAddress.lastname}
                    </p>
                    <p>{orderData.shippingAddress.address1}</p>
                    {orderData.shippingAddress.address2 && <p>{orderData.shippingAddress.address2}</p>}
                    <p>
                      {orderData.shippingAddress.postalCode} {orderData.shippingAddress.city}
                    </p>
                    <p>{orderData.shippingAddress.country}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-espresso mb-3 flex items-center gap-2">
                    <i className="fas fa-shipping-fast text-caramel"></i>
                    Mode de livraison
                  </h3>
                  <div className="text-sm text-muted space-y-1">
                    <p className="font-medium text-espresso">
                      {orderData.shippingMethod === 'express' ? 'Livraison Express' : 'Livraison Standard'}
                    </p>
                    <p>
                      {orderData.shippingMethod === 'express'
                        ? 'Délai: 24-48h'
                        : 'Délai: 3-5 jours ouvrés'}
                    </p>
                    <p className="mt-2">
                      <i className="far fa-calendar-alt mr-2"></i>
                      Commandé le {orderDate.toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-white rounded-2xl p-6 shadow-soft mb-8">
              <h2 className="font-display text-xl text-espresso mb-6">
                Et maintenant ?
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-envelope text-white"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-espresso">Confirmation par email</p>
                    <p className="text-sm text-muted mt-1">
                      Vous allez recevoir un email de confirmation à l&apos;adresse {orderData.shippingAddress.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-box text-white"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-espresso">Préparation de la commande</p>
                    <p className="text-sm text-muted mt-1">
                      Votre commande sera préparée avec soin dans les 24 heures
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-shipping-fast text-white"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-espresso">Suivi de livraison</p>
                    <p className="text-sm text-muted mt-1">
                      Vous recevrez un numéro de suivi dès l&apos;expédition de votre colis
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/" className="flex-1">
                <button className="w-full bg-caramel text-white py-4 px-6 rounded-xl font-semibold hover:bg-copper transition-all transform hover:scale-[1.02]">
                  <i className="fas fa-home mr-2"></i>
                  Retour à l&apos;accueil
                </button>
              </Link>
              <Link href="/products" className="flex-1">
                <button className="w-full bg-espresso text-white py-4 px-6 rounded-xl font-semibold hover:bg-roast transition-all">
                  <i className="fas fa-shopping-bag mr-2"></i>
                  Continuer mes achats
                </button>
              </Link>
            </div>

            {/* Customer Support */}
            <div className="mt-8 text-center">
              <p className="text-sm text-muted">
                Une question sur votre commande ?{' '}
                <Link href="#" className="text-caramel hover:underline font-medium">
                  Contactez notre service client
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-espresso text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brûlerie</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-white/60">
              <Link href="/retours" className="hover:text-caramel transition-colors">Retours</Link>
              <a href="mailto:contact@labrulerie.fr" className="hover:text-caramel transition-colors">Contact</a>
              <Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link>
            </div>
          </div>
          <div className="text-center mt-6 text-sm text-white/40">
            © 2024 La Brûlerie. Tous droits réservés.
          </div>
        </div>
      </footer>
    </>
  );
}
