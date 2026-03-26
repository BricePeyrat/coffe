'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Elements } from '@stripe/react-stripe-js';
import { useCartStore } from '@/lib/cart-store';
import { useCheckoutStore } from '@/lib/checkout-store';
import { useAuthStore } from '@/lib/auth-store';
import { getStripe } from '@/lib/stripe';
import { createOrder } from '@/lib/api';
import ProgressBar from '@/components/checkout/ProgressBar';
import PaymentForm from '@/components/checkout/PaymentForm';
import UserMenu from '@/components/UserMenu';

export default function PaymentPage() {
  const router = useRouter();
  const { items, getSubtotal, getItemCount, discount, promoCode } = useCartStore();
  const { shippingAddress, shippingMethod, getShippingCost } = useCheckoutStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Initialize Stripe
    const stripe = getStripe();
    setStripePromise(stripe);
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push('/login?redirect=/checkout/payment');
    }
  }, [isAuthenticated, router, mounted]);

  // Redirect to cart if empty
  useEffect(() => {
    if (mounted && items.length === 0) {
      router.push('/cart');
    }
  }, [items, router, mounted]);

  // Redirect to shipping if no address
  useEffect(() => {
    if (mounted && !shippingAddress) {
      router.push('/checkout/shipping');
    }
  }, [shippingAddress, router, mounted]);

  const subtotal = getSubtotal();
  const discountAmount = (subtotal * discount) / 100;
  const shippingCost = getShippingCost();
  const total = subtotal - discountAmount + shippingCost;

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    // Call the API to create the order and decrement stock
    const result = await createOrder({
      shippingAddress: shippingAddress!,
      shippingCost: shippingCost.toFixed(2),
      discountAmount: discountAmount.toFixed(2),
      paymentMethod: 'card',
      paymentIntentId,
    });

    if (!result.success) {
      console.error('Failed to create order:', result.error);
      // Still proceed to show confirmation with local data as fallback
    }

    // Store order info in localStorage for confirmation page
    const orderData = {
      orderId: result.order?.orderNumber || `CMD-${Date.now()}`,
      paymentIntentId,
      items,
      shippingAddress,
      shippingMethod,
      subtotal,
      discount,
      discountAmount,
      shippingCost,
      total,
      date: new Date().toISOString(),
      // Store the logged-in user's email to properly associate the order with the account
      userEmail: user?.email,
    };
    localStorage.setItem('lastOrder', JSON.stringify(orderData));

    // Redirect to confirmation
    router.push('/checkout/confirmation');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || items.length === 0 || !shippingAddress) {
    return null;
  }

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
          <ProgressBar currentStep="payment" />

          {/* Breadcrumb */}
          <nav className="mb-6">
            <div className="flex items-center gap-2 text-sm text-muted">
              <Link href="/" className="hover:text-caramel transition-colors">Accueil</Link>
              <i className="fas fa-chevron-right text-xs"></i>
              <Link href="/cart" className="hover:text-caramel transition-colors">Panier</Link>
              <i className="fas fa-chevron-right text-xs"></i>
              <Link href="/checkout/shipping" className="hover:text-caramel transition-colors">Livraison</Link>
              <i className="fas fa-chevron-right text-xs"></i>
              <span className="text-espresso font-medium">Paiement</span>
            </div>
          </nav>

          {/* Page Title */}
          <div className="mb-8">
            <h1 className="font-display text-3xl text-espresso">
              Paiement sécurisé
            </h1>
            <p className="text-muted mt-2">
              Finalisez votre commande en toute sécurité
            </p>
          </div>

          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Form */}
            <div className="lg:col-span-2">
              {/* Shipping Summary */}
              <div className="bg-white rounded-2xl p-6 shadow-soft mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg text-espresso flex items-center gap-2">
                    <i className="fas fa-truck text-caramel"></i>
                    Adresse de livraison
                  </h2>
                  <Link
                    href="/checkout/shipping"
                    className="text-sm text-muted hover:text-caramel transition-colors"
                  >
                    Modifier
                  </Link>
                </div>
                <div className="text-espresso">
                  <p className="font-medium">
                    {shippingAddress.firstname} {shippingAddress.lastname}
                  </p>
                  <p className="text-sm text-muted mt-1">
                    {shippingAddress.address1}
                    {shippingAddress.address2 && `, ${shippingAddress.address2}`}
                  </p>
                  <p className="text-sm text-muted">
                    {shippingAddress.postalCode} {shippingAddress.city}
                  </p>
                  <p className="text-sm text-muted">{shippingAddress.country}</p>
                  <p className="text-sm text-muted mt-2">
                    <i className="fas fa-envelope mr-2"></i>
                    {shippingAddress.email}
                  </p>
                  <p className="text-sm text-muted">
                    <i className="fas fa-phone mr-2"></i>
                    {shippingAddress.phone}
                  </p>
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-sm">
                      <span className="font-medium">Mode de livraison:</span>{' '}
                      <span className="text-muted">
                        {shippingMethod === 'express' ? 'Express (24-48h)' : 'Standard (3-5 jours)'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Form with Stripe */}
              {stripePromise && (
                <Elements stripe={stripePromise}>
                  <PaymentForm amount={total} onSuccess={handlePaymentSuccess} />
                </Elements>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
                <h2 className="font-display text-xl text-espresso mb-6">
                  Récapitulatif
                </h2>

                {/* Cart Items */}
                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-3">
                      <div className="relative">
                        {item.product.images && item.product.images.length > 0 ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-16 h-16 object-contain rounded-xl bg-crema"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-crema rounded-xl flex items-center justify-center">
                            <i className="fas fa-mug-hot text-2xl text-muted/40"></i>
                          </div>
                        )}
                        <span className="absolute -top-2 -right-2 bg-caramel text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-espresso text-sm line-clamp-2">
                          {item.product.name}
                        </p>
                        <p className="text-caramel font-bold text-sm">
                          {(parseFloat(item.product.finalPrice) * item.quantity).toFixed(2)}€
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex justify-between text-muted">
                    <span>Sous-total ({getItemCount()} articles)</span>
                    <span>{subtotal.toFixed(2)}€</span>
                  </div>

                  {promoCode && discount > 0 && (
                    <div className="flex justify-between text-success font-medium">
                      <span>Réduction ({promoCode})</span>
                      <span>-{discountAmount.toFixed(2)}€</span>
                    </div>
                  )}

                  <div className="flex justify-between text-muted">
                    <span>Livraison</span>
                    <span className={shippingCost === 0 ? 'text-success font-medium' : ''}>
                      {shippingCost === 0 ? 'GRATUIT' : `${shippingCost.toFixed(2)}€`}
                    </span>
                  </div>

                  <div className="border-t border-border pt-3 flex justify-between text-lg font-bold text-espresso">
                    <span>Total</span>
                    <span className="text-caramel">{total.toFixed(2)}€</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Back to Shipping */}
          <div className="mt-6">
            <Link
              href="/checkout/shipping"
              className="text-muted hover:text-caramel flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-arrow-left"></i>
              Retour aux informations de livraison
            </Link>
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
