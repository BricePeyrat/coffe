'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCompareStore } from '@/lib/compare-store';
import { useCartStore } from '@/lib/cart-store';
import {
  Product,
  ROAST_LEVEL_LABELS,
  TEA_TYPE_LABELS,
  CAFFEINE_LEVEL_LABELS,
  IDEAL_MOMENT_LABELS,
  CERTIFICATION_LABELS,
} from '@/lib/api';

export default function ComparePage() {
  const { products, removeProduct, clearAll, getCount } = useCompareStore();
  const { addItem } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddToCart = async (product: Product) => {
    const result = await addItem(product, 1);
    if (result.success) {
      setToastMessage(`${product.name} ajouté au panier`);
    } else {
      setToastMessage(result.error || 'Erreur');
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  const productType = products.length > 0 ? products[0].type : null;
  const isCoffee = productType === 'coffee';
  const isTea = productType === 'tea';

  return (
    <>
      {/* Toast */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 animate-slide-in">
          <div className="bg-forest text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3">
            <i className="fas fa-check-circle text-xl"></i>
            <span className="font-medium">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white shadow-soft">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>
            <Link
              href="/products"
              className="text-muted hover:text-espresso transition-colors flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i>
              Retour aux produits
            </Link>
          </div>
        </div>
      </header>

      <main className="min-h-screen bg-surface py-8">
        <div className="container mx-auto px-6">
          {/* Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl text-espresso">Comparateur</h1>
              <p className="text-muted mt-1">
                {products.length === 0
                  ? 'Aucun produit à comparer'
                  : `${products.length} produit${products.length > 1 ? 's' : ''} à comparer`}
              </p>
            </div>
            {products.length > 0 && (
              <button
                onClick={clearAll}
                className="text-error hover:text-red-700 font-medium flex items-center gap-2"
              >
                <i className="fas fa-trash"></i>
                Tout effacer
              </button>
            )}
          </div>

          {/* Empty State */}
          {products.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-balance-scale text-3xl text-muted"></i>
              </div>
              <h2 className="font-display text-2xl text-espresso mb-2">Aucun produit à comparer</h2>
              <p className="text-muted mb-6">
                Ajoutez des produits depuis le catalogue pour les comparer
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-caramel text-white px-6 py-3 rounded-xl font-medium hover:bg-copper transition-colors"
              >
                <i className="fas fa-shopping-bag"></i>
                Parcourir les produits
              </Link>
            </div>
          )}

          {/* Compare Table */}
          {products.length > 0 && (
            <div className="bg-white rounded-2xl overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left p-4 bg-crema text-espresso font-semibold w-48">
                        Caractéristiques
                      </th>
                      {products.map(product => (
                        <th key={product.id} className="p-4 text-center min-w-[200px]">
                          <div className="relative">
                            <button
                              onClick={() => removeProduct(product.id)}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-error text-white rounded-full text-xs hover:bg-red-700 transition-colors"
                            >
                              <i className="fas fa-times"></i>
                            </button>
                            <Link href={`/product/${product.id}`}>
                              <div className="w-32 h-32 mx-auto mb-3 relative rounded-xl overflow-hidden bg-gray-50">
                                {product.images.length > 0 ? (
                                  <Image
                                    src={product.images[0]}
                                    alt={product.name}
                                    fill
                                    className="object-contain p-2"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <i className={`fas text-3xl text-muted/20 ${
                                      product.type === 'tea' ? 'fa-leaf' : 'fa-mug-hot'
                                    }`}></i>
                                  </div>
                                )}
                              </div>
                              <h3 className="font-semibold text-espresso text-sm hover:text-caramel transition-colors line-clamp-2">
                                {product.name}
                              </h3>
                            </Link>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Price */}
                    <tr className="border-t border-border">
                      <td className="p-4 bg-crema/50 font-medium text-espresso">
                        <i className="fas fa-tag mr-2 text-caramel"></i>
                        Prix
                      </td>
                      {products.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          <span className="text-2xl font-bold text-caramel">{product.finalPrice}€</span>
                          {(product.type === 'coffee' || product.type === 'tea') && (
                            <span className="text-sm text-muted">/250g</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Notes gustatives */}
                    <tr className="border-t border-border">
                      <td className="p-4 bg-crema/50 font-medium text-espresso">
                        <i className="fas fa-lemon mr-2 text-caramel"></i>
                        Notes gustatives
                      </td>
                      {products.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          <div className="flex flex-wrap gap-1 justify-center">
                            {product.flavorNotes.map((note, i) => (
                              <span key={i} className="text-xs bg-crema text-muted px-2 py-1 rounded-full">
                                {note}
                              </span>
                            ))}
                            {product.flavorNotes.length === 0 && (
                              <span className="text-muted text-sm">-</span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Intensity (Coffee) */}
                    {isCoffee && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-bolt mr-2 text-caramel"></i>
                          Intensité
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.intensity ? (
                              <div className="flex items-center justify-center gap-1">
                                {[1, 2, 3, 4, 5].map(level => (
                                  <div
                                    key={level}
                                    className={`w-4 h-4 rounded-full ${
                                      level <= product.intensity! ? 'bg-espresso' : 'bg-gray-200'
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Roast Level (Coffee) */}
                    {isCoffee && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-fire mr-2 text-caramel"></i>
                          Torréfaction
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.roastLevel ? (
                              <span className="text-sm bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">
                                {ROAST_LEVEL_LABELS[product.roastLevel]}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Tea Type */}
                    {isTea && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-leaf mr-2 text-tea"></i>
                          Type de thé
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.teaType ? (
                              <span className="text-sm bg-tea/10 text-tea px-3 py-1 rounded-full font-medium">
                                {TEA_TYPE_LABELS[product.teaType]}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Brewing Temperature (Tea) */}
                    {isTea && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-thermometer-half mr-2 text-tea"></i>
                          Température
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.brewingTemperature ? (
                              <span className="font-semibold text-espresso">
                                {product.brewingTemperature}°C
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Reinfusion Count (Tea) */}
                    {isTea && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-redo mr-2 text-tea"></i>
                          Réinfusions
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.reinfusionCount ? (
                              <span className="font-semibold text-espresso">
                                {product.reinfusionCount}x
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Caffeine Level (Tea) */}
                    {isTea && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-bolt mr-2 text-tea"></i>
                          Caféine
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.caffeineLevel ? (
                              <span className="text-sm bg-purple-50 text-purple-700 px-3 py-1 rounded-full font-medium">
                                {CAFFEINE_LEVEL_LABELS[product.caffeineLevel]}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Ideal Moment (Tea) */}
                    {isTea && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-clock mr-2 text-tea"></i>
                          Moment idéal
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.idealMoment ? (
                              <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                                {IDEAL_MOMENT_LABELS[product.idealMoment]}
                              </span>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Region/Origin */}
                    <tr className="border-t border-border">
                      <td className="p-4 bg-crema/50 font-medium text-espresso">
                        <i className="fas fa-map-marker-alt mr-2 text-caramel"></i>
                        Origine
                      </td>
                      {products.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          {product.region ? (
                            <span className="text-sm text-espresso font-medium">{product.region}</span>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Certifications */}
                    <tr className="border-t border-border">
                      <td className="p-4 bg-crema/50 font-medium text-espresso">
                        <i className="fas fa-certificate mr-2 text-caramel"></i>
                        Certifications
                      </td>
                      {products.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          {product.certifications && product.certifications.length > 0 ? (
                            <div className="flex flex-wrap gap-1 justify-center">
                              {product.certifications.map((cert, i) => (
                                <span key={i} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                                  {CERTIFICATION_LABELS[cert]?.icon} {CERTIFICATION_LABELS[cert]?.label || cert}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Single Origin (Coffee) */}
                    {isCoffee && (
                      <tr className="border-t border-border">
                        <td className="p-4 bg-crema/50 font-medium text-espresso">
                          <i className="fas fa-gem mr-2 text-caramel"></i>
                          Single Origin
                        </td>
                        {products.map(product => (
                          <td key={product.id} className="p-4 text-center">
                            {product.isSingleOrigin ? (
                              <i className="fas fa-check-circle text-green-500 text-xl"></i>
                            ) : (
                              <i className="fas fa-times-circle text-gray-300 text-xl"></i>
                            )}
                          </td>
                        ))}
                      </tr>
                    )}

                    {/* Add to Cart */}
                    <tr className="border-t border-border bg-crema/30">
                      <td className="p-4 font-medium text-espresso">Action</td>
                      {products.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          <button
                            onClick={() => handleAddToCart(product)}
                            disabled={!product.inStock}
                            className={`w-full py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                              product.inStock
                                ? 'bg-caramel text-white hover:bg-copper'
                                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            <i className="fas fa-shopping-cart"></i>
                            {product.inStock ? 'Ajouter au panier' : 'Rupture de stock'}
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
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
        </div>
      </footer>
    </>
  );
}
