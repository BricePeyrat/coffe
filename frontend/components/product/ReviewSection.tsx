'use client';

import { useState, useEffect } from 'react';
import { Review, fetchProductReviews, markReviewHelpful, BREWING_METHOD_LABELS } from '@/lib/api';

interface ReviewSectionProps {
  productId: number;
  ratingsAverage?: string;
  ratingsCount: number;
}

export default function ReviewSection({ productId, ratingsAverage, ratingsCount }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [helpfulClicked, setHelpfulClicked] = useState<Set<number>>(new Set());

  useEffect(() => {
    async function loadReviews() {
      try {
        const data = await fetchProductReviews(productId);
        setReviews(data);
      } catch (error) {
        console.error('Error loading reviews:', error);
      } finally {
        setLoading(false);
      }
    }
    loadReviews();
  }, [productId]);

  const handleHelpful = async (reviewId: number) => {
    if (helpfulClicked.has(reviewId)) return;

    const result = await markReviewHelpful(reviewId);
    if (result.success) {
      setHelpfulClicked(prev => new Set(prev).add(reviewId));
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
        )
      );
    }
  };

  // Calculate real average or use provided
  const displayAverage = ratingsAverage
    ? parseFloat(ratingsAverage)
    : reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const displayCount = ratingsCount || reviews.length;

  // Star rating distribution
  const distribution = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: reviews.filter(r => r.rating === stars).length,
    percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === stars).length / reviews.length) * 100 : 0,
  }));

  return (
    <div className="bg-white rounded-2xl p-6 space-y-6">
      {/* Header */}
      <h3 className="font-semibold text-espresso flex items-center gap-2 text-sm uppercase tracking-wide">
        <i className="fas fa-star text-caramel"></i>
        Avis clients
      </h3>

      {/* Summary */}
      <div className="flex flex-col md:flex-row gap-6 p-4 bg-crema/50 rounded-xl">
        {/* Average */}
        <div className="text-center md:text-left md:border-r md:border-border md:pr-6">
          <div className="text-4xl font-bold text-espresso">
            {displayAverage.toFixed(1)}
          </div>
          <div className="flex items-center justify-center md:justify-start gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <i
                key={star}
                className={`fas fa-star text-sm ${
                  star <= Math.round(displayAverage) ? 'text-caramel' : 'text-gray-300'
                }`}
              ></i>
            ))}
          </div>
          <p className="text-sm text-muted mt-1">{displayCount} avis</p>
        </div>

        {/* Distribution */}
        <div className="flex-1 space-y-2">
          {distribution.map(({ stars, count, percentage }) => (
            <div key={stars} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-muted">{stars} <i className="fas fa-star text-xs"></i></span>
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-caramel rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-8 text-right text-muted">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-caramel"></div>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <i className="fas fa-comment-slash text-2xl text-gray-400"></i>
          </div>
          <p className="text-muted">Aucun avis pour le moment</p>
          <p className="text-sm text-muted mt-1">Soyez le premier à donner votre avis !</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="p-4 bg-gray-50 rounded-xl space-y-3">
              {/* Review Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-caramel/20 flex items-center justify-center">
                    <i className="fas fa-user text-caramel"></i>
                  </div>
                  <div>
                    <p className="font-semibold text-espresso">
                      {review.user?.firstName || 'Client'}
                      {review.isVerifiedPurchase && (
                        <span className="ml-2 text-xs font-normal text-green-600">
                          <i className="fas fa-check-circle mr-1"></i>
                          Achat vérifié
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(review.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={`fas fa-star text-sm ${
                        star <= review.rating ? 'text-caramel' : 'text-gray-300'
                      }`}
                    ></i>
                  ))}
                </div>
              </div>

              {/* Review Title */}
              {review.title && (
                <p className="font-semibold text-espresso">{review.title}</p>
              )}

              {/* Review Comment */}
              <p className="text-sm text-muted leading-relaxed">{review.comment}</p>

              {/* Brewing Method */}
              {review.brewingMethod && (
                <div className="flex items-center gap-2 text-xs text-muted">
                  <i className="fas fa-coffee"></i>
                  Préparé en {BREWING_METHOD_LABELS[review.brewingMethod] || review.brewingMethod}
                </div>
              )}

              {/* Detailed Ratings */}
              {review.detailedRatings && (
                <div className="flex flex-wrap gap-4 pt-2">
                  {review.detailedRatings.taste && (
                    <div className="text-xs">
                      <span className="text-muted">Goût:</span>
                      <span className="ml-1 font-semibold">{review.detailedRatings.taste}/5</span>
                    </div>
                  )}
                  {review.detailedRatings.aroma && (
                    <div className="text-xs">
                      <span className="text-muted">Arôme:</span>
                      <span className="ml-1 font-semibold">{review.detailedRatings.aroma}/5</span>
                    </div>
                  )}
                  {review.detailedRatings.value && (
                    <div className="text-xs">
                      <span className="text-muted">Rapport Q/P:</span>
                      <span className="ml-1 font-semibold">{review.detailedRatings.value}/5</span>
                    </div>
                  )}
                </div>
              )}

              {/* Review Images */}
              {review.images && review.images.length > 0 && (
                <div className="flex gap-2 pt-2">
                  {review.images.map((img, i) => (
                    <div key={i} className="w-16 h-16 rounded-lg overflow-hidden bg-gray-200">
                      <img src={img} alt={`Avis ${i + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* Helpful Button */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <button
                  onClick={() => handleHelpful(review.id)}
                  disabled={helpfulClicked.has(review.id)}
                  className={`text-xs flex items-center gap-1 transition-colors ${
                    helpfulClicked.has(review.id)
                      ? 'text-green-600 cursor-default'
                      : 'text-muted hover:text-espresso'
                  }`}
                >
                  <i className={`fas fa-thumbs-up ${helpfulClicked.has(review.id) ? 'text-green-600' : ''}`}></i>
                  {helpfulClicked.has(review.id) ? 'Merci !' : 'Utile'}
                  {review.helpfulCount > 0 && (
                    <span className="ml-1">({review.helpfulCount})</span>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
