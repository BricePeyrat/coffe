'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, fetchProducts, TEA_TYPE_LABELS, ROAST_LEVEL_LABELS } from '@/lib/api';

interface ProductRecommendationsProps {
  currentProduct: Product;
  title?: string;
  maxItems?: number;
}

export default function ProductRecommendations({
  currentProduct,
  title = 'Vous aimerez aussi',
  maxItems = 4,
}: ProductRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecommendations() {
      try {
        // Fetch products of the same type
        const data = await fetchProducts(1, 20, currentProduct.type);
        const products = (data['hydra:member'] || data.member || []) as Product[];

        // Filter out current product
        const otherProducts = products.filter(p => p.id !== currentProduct.id);

        // Score each product based on similarity
        const scoredProducts = otherProducts.map(product => {
          let score = 0;

          // Same flavor notes (high weight)
          const commonFlavors = product.flavorNotes.filter(f =>
            currentProduct.flavorNotes.includes(f)
          );
          score += commonFlavors.length * 10;

          // Same roast level for coffee
          if (currentProduct.type === 'coffee' && product.roastLevel === currentProduct.roastLevel) {
            score += 8;
          }

          // Same tea type for tea
          if (currentProduct.type === 'tea' && product.teaType === currentProduct.teaType) {
            score += 8;
          }

          // Same region/origin
          if (currentProduct.region && product.region === currentProduct.region) {
            score += 5;
          }

          // Same caffeine level for tea
          if (currentProduct.type === 'tea' && product.caffeineLevel === currentProduct.caffeineLevel) {
            score += 4;
          }

          // Same ideal moment for tea
          if (currentProduct.type === 'tea' && product.idealMoment === currentProduct.idealMoment) {
            score += 3;
          }

          // Same certifications
          if (currentProduct.certifications && product.certifications) {
            const commonCerts = product.certifications.filter(c =>
              currentProduct.certifications?.includes(c)
            );
            score += commonCerts.length * 3;
          }

          // Both single origin
          if (currentProduct.isSingleOrigin && product.isSingleOrigin) {
            score += 4;
          }

          // Similar intensity for coffee
          if (currentProduct.type === 'coffee' && currentProduct.intensity && product.intensity) {
            const intensityDiff = Math.abs(currentProduct.intensity - product.intensity);
            score += Math.max(0, 5 - intensityDiff);
          }

          // Similar price range bonus
          const priceDiff = Math.abs(parseFloat(product.finalPrice) - parseFloat(currentProduct.finalPrice));
          if (priceDiff < 5) score += 2;

          return { product, score };
        });

        // Sort by score and take top items
        scoredProducts.sort((a, b) => b.score - a.score);
        const topRecommendations = scoredProducts
          .slice(0, maxItems)
          .filter(s => s.score > 0)
          .map(s => s.product);

        // If we don't have enough scored products, fill with random ones
        if (topRecommendations.length < maxItems) {
          const remaining = otherProducts
            .filter(p => !topRecommendations.some(r => r.id === p.id))
            .slice(0, maxItems - topRecommendations.length);
          topRecommendations.push(...remaining);
        }

        setRecommendations(topRecommendations.slice(0, maxItems));
      } catch (error) {
        console.error('Error loading recommendations:', error);
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, [currentProduct, maxItems]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6">
        <h3 className="font-semibold text-espresso flex items-center gap-2 text-sm uppercase tracking-wide mb-6">
          <i className="fas fa-heart text-caramel"></i>
          {title}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(maxItems)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-xl mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl p-6">
      <h3 className="font-semibold text-espresso flex items-center gap-2 text-sm uppercase tracking-wide mb-6">
        <i className="fas fa-heart text-caramel"></i>
        {title}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recommendations.map((product) => (
          <Link
            key={product.id}
            href={`/product/${product.id}`}
            className="group"
          >
            <div className="aspect-square relative overflow-hidden rounded-xl bg-gray-50 mb-3">
              {product.images.length > 0 ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <i className={`fas text-4xl text-muted/20 ${
                    product.type === 'tea' ? 'fa-leaf' : 'fa-mug-hot'
                  }`}></i>
                </div>
              )}
              {/* Type badge */}
              <div className="absolute top-2 left-2">
                {product.type === 'coffee' && product.roastLevel && (
                  <span className="bg-amber-600/90 text-white text-xs px-2 py-0.5 rounded-full">
                    {ROAST_LEVEL_LABELS[product.roastLevel]?.replace('Torréfaction ', '')}
                  </span>
                )}
                {product.type === 'tea' && product.teaType && (
                  <span className="bg-tea/90 text-white text-xs px-2 py-0.5 rounded-full">
                    {TEA_TYPE_LABELS[product.teaType]}
                  </span>
                )}
              </div>
            </div>
            <h4 className="font-medium text-espresso text-sm line-clamp-2 group-hover:text-caramel transition-colors">
              {product.name}
            </h4>
            {product.flavorNotes.length > 0 && (
              <p className="text-xs text-muted mt-1 line-clamp-1">
                {product.flavorNotes.slice(0, 2).join(', ')}
              </p>
            )}
            <p className="text-caramel font-bold mt-2">
              {product.finalPrice}€
              {(product.type === 'coffee' || product.type === 'tea') && (
                <span className="text-xs text-muted font-normal ml-1">/250g</span>
              )}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
