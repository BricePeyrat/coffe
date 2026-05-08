'use client';

import { useState } from 'react';
import { useCartStore } from '@/lib/cart-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

export default function PromoCodeInput() {
  const { promoCode, promoLabel, discount, applyPromoCode, removePromoCode, getSubtotal: getCartSubtotal } = useCartStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    setError('');
    if (!code.trim()) {
      setError('Veuillez saisir un code promo');
      return;
    }

    setLoading(true);
    try {
      const subtotal = typeof getCartSubtotal === 'function' ? getCartSubtotal() : 0;
      const res = await fetch(`${API_URL}/promo-codes/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), cartSubtotal: subtotal }),
      });
      const data = await res.json();
      if (!data.valid) {
        setError(data.error || 'Code invalide');
        return;
      }
      applyPromoCode({
        code: data.code,
        type: data.type,
        discount: data.discount ?? 0,
        label: data.message,
        freeGiftProductId: data.freeGiftProductId ?? null,
      });
      setCode('');
    } catch {
      setError('Impossible de verifier le code, reessayez');
    } finally {
      setLoading(false);
    }
  };

  if (promoCode) {
    return (
      <div className="flex items-center justify-between bg-success/10 border border-success/30 rounded-lg px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-espresso">
            <i className="fas fa-tag mr-2 text-success" aria-hidden="true"></i>
            {promoCode}
          </p>
          {promoLabel && <p className="text-xs text-muted">{promoLabel}</p>}
          {discount > 0 && (
            <p className="text-xs text-muted">Reduction appliquee : -{discount.toFixed(2)} €</p>
          )}
        </div>
        <button
          type="button"
          onClick={removePromoCode}
          aria-label="Retirer le code promo"
          className="text-sm text-error hover:underline"
        >
          Retirer
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code promo"
          className="input flex-1"
          disabled={loading}
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={loading}
          className="px-4 py-2 bg-espresso text-white rounded-lg hover:bg-roast disabled:opacity-50"
        >
          {loading ? '…' : 'Appliquer'}
        </button>
      </div>
      {error && (
        <p className="text-error text-sm mt-2 flex items-center gap-1">
          <i className="fas fa-exclamation-circle text-xs" aria-hidden="true"></i>
          {error}
        </p>
      )}
    </div>
  );
}
