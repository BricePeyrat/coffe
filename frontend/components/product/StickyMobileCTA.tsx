'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

interface StickyMobileCTAProps {
  product: {
    id: number;
    name: string;
    images: string[];
  };
  price: string;
  canAddToCart: boolean;
  isAdding: boolean;
  onAddToCart: () => void;
}

export const StickyMobileCTA: React.FC<StickyMobileCTAProps> = ({
  product,
  price,
  canAddToCart,
  isAdding,
  onAddToCart
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Afficher le sticky CTA après avoir scrollé 400px
      setIsVisible(window.scrollY > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Sticky CTA Mobile - Only visible on small screens */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 lg:hidden transition-transform duration-300 ease-out ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="bg-white/95 backdrop-blur-md border-t border-border shadow-strong px-4 py-3 safe-area-bottom">
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            {/* Product mini info */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {product.images.length > 0 && (
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-crema flex-shrink-0">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-espresso truncate">{product.name}</p>
                <p className="text-base font-bold text-caramel">{price}€</p>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={onAddToCart}
              disabled={!canAddToCart || isAdding}
              className="flex-shrink-0 btn-primary px-6 py-3 text-sm font-bold shadow-medium disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] min-w-[120px] flex items-center justify-center gap-2"
            >
              {isAdding ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  <span className="sr-only">Ajout...</span>
                </>
              ) : canAddToCart ? (
                <>
                  <i className="fas fa-shopping-bag"></i>
                  <span>Ajouter</span>
                </>
              ) : (
                <span>Rupture</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Spacer for mobile to prevent content being hidden behind sticky CTA */}
      <div className="h-20 lg:hidden" aria-hidden="true"></div>
    </>
  );
};

export default StickyMobileCTA;
