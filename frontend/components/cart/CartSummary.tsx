'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/cart-store';
import { useAuthStore } from '@/lib/auth-store';

interface CartSummaryProps {
  showCheckoutButton?: boolean;
}

export default function CartSummary({ showCheckoutButton = true }: CartSummaryProps) {
  const router = useRouter();
  const { getSubtotal, getTotal, discount, promoCode } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const handleCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout/shipping');
    } else {
      router.push('/checkout/shipping');
    }
  };

  const subtotal = getSubtotal();
  const discountAmount = (subtotal * discount) / 100;
  const shippingCost = subtotal >= 50 ? 0 : 4.90;
  const total = getTotal();

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
      <h2 className="font-display text-xl text-espresso mb-6">
        Récapitulatif
      </h2>

      <div className="space-y-3 mb-6">
        {/* Subtotal */}
        <div className="flex justify-between text-espresso">
          <span>Sous-total</span>
          <span className="font-medium">{subtotal.toFixed(2)}€</span>
        </div>

        {/* Discount */}
        {discount > 0 && promoCode && (
          <div className="flex justify-between text-success">
            <span className="flex items-center gap-2">
              <i className="fas fa-tag"></i>
              Réduction ({promoCode})
            </span>
            <span className="font-medium">-{discountAmount.toFixed(2)}€</span>
          </div>
        )}

        {/* Shipping */}
        <div className="flex justify-between text-espresso">
          <span className="flex items-center gap-2">
            <i className="fas fa-truck text-muted"></i>
            Livraison
          </span>
          {shippingCost === 0 ? (
            <span className="font-medium text-success">Gratuite</span>
          ) : (
            <span className="font-medium">{shippingCost.toFixed(2)}€</span>
          )}
        </div>

        {/* Free Shipping Progress */}
        {subtotal < 50 && subtotal > 0 && (
          <div className="pt-3 border-t border-border">
            <div className="flex items-center gap-2 mb-2">
              <i className="fas fa-gift text-caramel"></i>
              <span className="text-sm text-muted">
                Plus que <strong className="text-espresso">{(50 - subtotal).toFixed(2)}€</strong> pour la livraison gratuite
              </span>
            </div>
            <div className="w-full bg-border rounded-full h-2.5">
              <div
                className="bg-gradient-to-r from-caramel to-copper h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((subtotal / 50) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="border-t-2 border-espresso pt-4 mb-6 -mx-6 px-6 pb-4 bg-crema/40 rounded-b-none">
        <div className="flex justify-between items-center">
          <span className="text-lg font-display font-bold text-espresso">Total</span>
          <span className="price-tag text-2xl text-caramel">{total.toFixed(2)}€</span>
        </div>
        <p className="text-xs text-muted mt-2">TVA incluse</p>
      </div>

      {/* Checkout Button */}
      {showCheckoutButton && (
        <button
          onClick={handleCheckout}
          className="btn-checkout"
        >
          {isAuthenticated ? 'Passer la commande' : 'Se connecter pour commander'}
          <i className={`fas ${isAuthenticated ? 'fa-arrow-right' : 'fa-sign-in-alt'}`}></i>
        </button>
      )}

      {/* Trust Badges */}
      <div className="mt-6 space-y-2.5">
        <div className="flex items-center gap-3 text-sm text-espresso bg-crema/60 rounded-xl px-4 py-3">
          <i className="fas fa-shield-alt text-success"></i>
          <span>Paiement 100% sécurisé</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-espresso bg-crema/60 rounded-xl px-4 py-3">
          <i className="fas fa-undo text-info"></i>
          <span>Retours gratuits sous 30 jours</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-espresso bg-crema/60 rounded-xl px-4 py-3">
          <i className="fas fa-headset text-caramel"></i>
          <span>Service client 7j/7</span>
        </div>
      </div>

      {/* Payment Icons */}
      <div className="mt-6 pt-6 border-t border-border">
        <p className="text-xs text-muted mb-3 text-center">Moyens de paiement</p>
        <div className="flex justify-center items-center gap-3 text-2xl text-muted/50">
          <i className="fab fa-cc-visa"></i>
          <i className="fab fa-cc-mastercard"></i>
          <i className="fab fa-cc-amex"></i>
          <i className="fab fa-paypal"></i>
        </div>
      </div>
    </div>
  );
}
