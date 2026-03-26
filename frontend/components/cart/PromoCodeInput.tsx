'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';
import { useStoreSettings } from '@/lib/store-settings';

export default function PromoCodeInput() {
  const { promoCode, discount, applyPromoCode, removePromoCode } = useCartStore();
  const { promoCodes } = useStoreSettings();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get active promo codes from settings
  const activePromoCodes = promoCodes.filter((pc) => pc.active);

  const handleApply = () => {
    if (!code.trim()) {
      setError('Veuillez saisir un code promo');
      return;
    }

    const foundCode = activePromoCodes.find(
      (pc) => pc.code.toUpperCase() === code.toUpperCase()
    );

    if (foundCode) {
      applyPromoCode(code);
      setSuccess(true);
      setError('');
      setCode('');
      setTimeout(() => setSuccess(false), 3000);
    } else {
      setError('Code promo invalide');
      setSuccess(false);
    }
  };

  const handleRemove = () => {
    removePromoCode();
    setCode('');
    setError('');
    setSuccess(false);
  };

  if (promoCode) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <i className="fas fa-check-circle text-green-600 text-xl"></i>
            <div>
              <p className="font-semibold text-green-800">Code promo appliqué</p>
              <p className="text-sm text-green-700">
                {promoCode} - {discount}% de réduction
              </p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-green-700 hover:text-green-900 transition-colors"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-coffee-dark">
        Code promo
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError('');
          }}
          onKeyPress={(e) => e.key === 'Enter' && handleApply()}
          placeholder={activePromoCodes[0]?.code || 'CODE'}
          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gold-vintage"
        />
        <button
          onClick={handleApply}
          className="bg-coffee-medium text-vanilla-cream px-6 py-2 rounded-lg font-medium hover:bg-coffee-dark transition-colors"
        >
          Appliquer
        </button>
      </div>
      {error && (
        <p className="text-sm text-sienna flex items-center gap-2">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </p>
      )}
      {success && (
        <p className="text-sm text-green-600 flex items-center gap-2 animate-fade-in">
          <i className="fas fa-check-circle"></i>
          Code promo appliqué avec succès !
        </p>
      )}
      {activePromoCodes.length > 0 && (
        <div className="text-xs text-coffee-medium mt-2">
          <p>
            Codes valides:{' '}
            {activePromoCodes.map((pc, i) => (
              <span key={pc.code}>
                {pc.code} (-{pc.discount}%)
                {i < activePromoCodes.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}
