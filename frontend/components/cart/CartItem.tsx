'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CartItem as CartItemType } from '@/lib/cart-store';
import { useCartStore } from '@/lib/cart-store';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem, isLoading } = useCartStore();
  const { product, quantity, weight, unitPrice, availableStock } = item;
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Use availableStock from API if present, otherwise fall back to stockQuantity
  const maxStock = availableStock ?? product.stockQuantity ?? 100;

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity > 0 && newQuantity <= maxStock && !updating) {
      setUpdating(true);
      setError(null);
      const result = await updateQuantity(product.id, weight, newQuantity);
      if (!result.success) {
        setError(result.error || 'Erreur');
        setTimeout(() => setError(null), 3000);
      }
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    if (!updating) {
      setUpdating(true);
      await removeItem(product.id, weight);
      setUpdating(false);
    }
  };

  const itemTotal = unitPrice * quantity;

  const images = product.images || [];
  const flavorNotes = product.flavorNotes || [];

  return (
    <div className="flex gap-4 py-6 border-b border-border">
      {/* Product Image */}
      <Link href={`/product/${product.id}`} className="flex-shrink-0">
        <div className="relative w-28 h-28 bg-gradient-to-br from-crema to-[#f0ede9] rounded-2xl overflow-hidden">
          {images.length > 0 ? (
            <Image
              src={images[0]}
              alt={product.name || 'Produit'}
              fill
              className="object-contain p-2"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <i className="fas fa-mug-hot text-3xl text-muted/30"></i>
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex-1">
        <div className="flex justify-between">
          <div>
            <Link
              href={`/product/${product.id}`}
              className="font-semibold text-espresso hover:text-caramel transition-colors"
            >
              {product.name || 'Produit'}
            </Link>
            <p className="text-sm text-muted mt-1">
              {product.type || 'Café'} • <span className="font-medium text-espresso">{weight}</span>
            </p>
            {flavorNotes.length > 0 && (
              <div className="flex gap-1 mt-2">
                {flavorNotes.slice(0, 2).map((note, index) => (
                  <span
                    key={index}
                    className="text-xs bg-crema text-espresso px-2 py-1 rounded-full"
                  >
                    {note}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="font-bold text-caramel">{unitPrice.toFixed(2)}€</p>
            <p className="text-xs text-muted">/{weight}</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-2 text-sm text-error bg-red-50 px-3 py-2 rounded-lg">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        {/* Quantity Controls */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleQuantityChange(quantity - 1)}
              className="w-9 h-9 flex items-center justify-center border border-border/60 rounded-xl hover:bg-caramel/10 hover:border-caramel/20 transition-colors disabled:opacity-50"
              disabled={quantity <= 1 || updating}
            >
              {updating ? (
                <i className="fas fa-spinner fa-spin text-xs text-espresso"></i>
              ) : (
                <i className="fas fa-minus text-xs text-espresso"></i>
              )}
            </button>
            <span className="text-lg font-semibold w-8 text-center text-espresso">{quantity}</span>
            <button
              onClick={() => handleQuantityChange(quantity + 1)}
              className="w-9 h-9 flex items-center justify-center border border-border/60 rounded-xl hover:bg-caramel/10 hover:border-caramel/20 transition-colors disabled:opacity-50"
              disabled={quantity >= maxStock || updating}
            >
              {updating ? (
                <i className="fas fa-spinner fa-spin text-xs text-espresso"></i>
              ) : (
                <i className="fas fa-plus text-xs text-espresso"></i>
              )}
            </button>
            <span className="text-sm text-muted ml-2">
              ({maxStock} disponible{maxStock > 1 ? 's' : ''})
            </span>
          </div>

          {/* Remove Button */}
          <button
            onClick={handleRemove}
            disabled={updating}
            className="text-muted/50 hover:text-error transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <i className={updating ? "fas fa-spinner fa-spin text-xs" : "fas fa-trash-alt text-xs"}></i>
            <span className="text-sm">Supprimer</span>
          </button>
        </div>

        {/* Item Total */}
        <div className="mt-3 text-right">
          <span className="text-sm text-muted">Sous-total: </span>
          <span className="price-tag text-lg text-espresso">{itemTotal.toFixed(2)}€</span>
        </div>
      </div>
    </div>
  );
}
