'use client';

import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

interface PaymentFormProps {
  amount: number;
  onSuccess: (paymentIntentId: string) => void;
}

export default function PaymentForm({ amount, onSuccess }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // For demo purposes, we'll simulate a successful payment
      // In production, you would create a PaymentIntent on your backend
      // and confirm it here with stripe.confirmCardPayment()

      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        throw new Error('Card element not found');
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In production, replace this with actual Stripe payment:
      /*
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret, // Get this from your backend
        {
          payment_method: {
            card: cardElement,
          },
        }
      );

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      if (paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id);
      }
      */

      // Demo mode - simulate success
      const mockPaymentIntentId = `pi_demo_${Date.now()}`;
      onSuccess(mockPaymentIntentId);

    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors du paiement');
    } finally {
      setIsProcessing(false);
    }
  };

  const cardElementOptions = {
    hidePostalCode: true,
    style: {
      base: {
        fontSize: '16px',
        color: '#2D2926',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        '::placeholder': {
          color: '#9CA3AF',
        },
      },
      invalid: {
        color: '#EF4444',
        iconColor: '#EF4444',
      },
    },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-soft">
        <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
          <i className="fas fa-credit-card text-caramel"></i>
          Informations de paiement
        </h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-espresso mb-3">
            Carte bancaire
          </label>
          <div className="border-2 border-border rounded-xl p-4 focus-within:border-caramel transition-colors">
            <CardElement options={cardElementOptions} />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-error/10 border border-error/20 rounded-xl flex items-center gap-3">
            <i className="fas fa-exclamation-circle text-error"></i>
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        <div className="bg-crema rounded-xl p-4 mb-6">
          <p className="text-sm text-espresso flex items-center gap-2">
            <i className="fas fa-info-circle text-caramel"></i>
            <span>
              <strong>Mode démo:</strong> Utilisez le numéro de carte de test Stripe{' '}
              <code className="bg-white px-2 py-1 rounded font-mono text-xs">4242 4242 4242 4242</code>
            </span>
          </p>
        </div>

        <div className="space-y-3 text-sm text-muted">
          <div className="flex items-center gap-2">
            <i className="fas fa-lock text-success"></i>
            <span>Paiement sécurisé SSL 256 bits</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fas fa-shield-alt text-success"></i>
            <span>Protection contre la fraude</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fas fa-user-lock text-success"></i>
            <span>Vos données ne sont jamais stockées</span>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-caramel text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-copper transition-all transform hover:scale-[1.02] shadow-soft disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
      >
        {isProcessing ? (
          <>
            <i className="fas fa-spinner fa-spin"></i>
            <span>Traitement en cours...</span>
          </>
        ) : (
          <>
            <i className="fas fa-lock"></i>
            <span>Payer {amount.toFixed(2)}€</span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-4 text-3xl text-muted/50">
        <i className="fab fa-cc-visa"></i>
        <i className="fab fa-cc-mastercard"></i>
        <i className="fab fa-cc-amex"></i>
        <i className="fab fa-cc-discover"></i>
      </div>
    </form>
  );
}
