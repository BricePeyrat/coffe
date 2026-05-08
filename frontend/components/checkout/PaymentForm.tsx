'use client';

import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { createPaymentIntent } from '@/lib/api';

interface PaymentFormProps {
  amount: number;
  onSuccess: (paymentIntentId: string) => void;
  token: string;
}

export default function PaymentForm({ amount, onSuccess, token }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardComplete, setCardComplete] = useState(false);

  const handleCardChange = (event: any) => {
    setCardComplete(event.complete);
    if (event.error) {
      setError(event.error.message);
    } else {
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    if (!cardComplete) {
      setError('Veuillez entrer les informations de votre carte bancaire');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        throw new Error('Card element not found');
      }

      // Create PaymentIntent on backend
      const { clientSecret } = await createPaymentIntent(amount, token);

      // Confirm payment with Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      );

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent.id);
      } else {
        throw new Error('Le paiement n\'a pas pu etre confirme');
      }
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
            <CardElement options={cardElementOptions} onChange={handleCardChange} />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-error/10 border border-error/20 rounded-xl flex items-center gap-3">
            <i className="fas fa-exclamation-circle text-error"></i>
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-muted">
          <i className="fas fa-lock text-success"></i>
          <span>Paiement securise par Stripe</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || isProcessing || !cardComplete}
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
            <span>Payer {amount.toFixed(2)}EUR</span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-4 text-3xl text-muted/50">
        <i className="fab fa-cc-visa"></i>
        <i className="fab fa-cc-mastercard"></i>
      </div>
    </form>
  );
}
