'use client';

import { useState } from 'react';

// ============================================================
// PROPOSITION B - Full Width Hero (style Verve Coffee / Apple Store)
// ============================================================

const PRODUCT = {
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Grade 1 - Lavage station Konga',
  category: 'Arabica',
  origin: 'Yirgacheffe',
  roast: 'Torrefaction moyenne',
  rating: 4.6,
  reviewCount: 127,
  aromas: ['Jasmin', 'Bergamote', 'Agrumes'],
  formats: [
    { label: '250g', price: 14.9 },
    { label: '500g', price: 28.9 },
    { label: '1kg', price: 52.9 },
  ],
  description:
    'Ce cafe d\'exception provient de la region de Yirgacheffe, berceau historique du cafe en Ethiopie. Cultive entre 1 800 et 2 200 metres d\'altitude par de petits producteurs, il est traite par voie lavee, revelant une tasse d\'une elegance rare. Ses notes florales de jasmin et sa finale d\'agrumes en font l\'un des cafes les plus recherches au monde.',
  preparation: [
    {
      method: 'Filtre V60',
      ratio: '15g / 250ml',
      temp: '93 C',
      time: '2:30',
      grind: 'Moyen-fin',
    },
    {
      method: 'Chemex',
      ratio: '30g / 500ml',
      temp: '94 C',
      time: '4:00',
      grind: 'Moyen',
    },
    {
      method: 'AeroPress',
      ratio: '17g / 220ml',
      temp: '90 C',
      time: '1:30',
      grind: 'Fin',
    },
  ],
  tasting: {
    intensity: 6,
    acidity: 8,
    body: 5,
    sweetness: 7,
  },
  reviews: [
    {
      author: 'Marie L.',
      date: 'Il y a 3 jours',
      rating: 5,
      text: 'Un cafe exceptionnel, les notes de jasmin sont vraiment presentes. Je le prepare en V60 et c\'est un regal chaque matin.',
    },
    {
      author: 'Thomas D.',
      date: 'Il y a 1 semaine',
      rating: 4,
      text: 'Tres bon cafe, equilibre et delicat. J\'aurais aime un corps un peu plus prononce, mais les aromes sont magnifiques.',
    },
    {
      author: 'Sophie M.',
      date: 'Il y a 2 semaines',
      rating: 5,
      text: 'Mon prefere de la boutique ! La bergamote en note de fond est subtile et elegante. Parfait pour l\'apres-midi.',
    },
  ],
};

const RECOMMENDATIONS = [
  {
    name: 'Kenya AA Nyeri',
    origin: 'Kenya',
    price: 16.9,
    rating: 4.5,
    reviews: 89,
  },
  {
    name: 'Guatemala Antigua',
    origin: 'Guatemala',
    price: 13.9,
    rating: 4.3,
    reviews: 64,
  },
  {
    name: 'Colombie Huila',
    origin: 'Colombie',
    price: 12.9,
    rating: 4.7,
    reviews: 152,
  },
  {
    name: 'Costa Rica Tarrazu',
    origin: 'Costa Rica',
    price: 15.9,
    rating: 4.4,
    reviews: 73,
  },
];

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'md' ? 'text-base' : 'text-sm';
  return (
    <div className={`flex items-center gap-0.5 ${sizeClass}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`${star <= Math.floor(rating) ? 'fas' : star - 0.5 <= rating ? 'fas fa-star-half-alt' : 'far'} fa-star text-caramel`}
        />
      ))}
    </div>
  );
}

function TastingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-crema rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-caramel to-copper transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-sm font-medium text-espresso w-8 text-right">{value}/10</span>
    </div>
  );
}

export default function ProductBPage() {
  const [selectedFormat, setSelectedFormat] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'reviews'>('description');
  const [isFavorite, setIsFavorite] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentFormat = PRODUCT.formats[selectedFormat];

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* ============================================================
          BANDEAU IDENTIFICATION PROPOSITION
          ============================================================ */}
      <div className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white text-center py-2 text-sm font-semibold tracking-wide shadow-md">
        PROPOSITION B -- Full Width Hero (style Verve/Apple)
      </div>

      {/* ============================================================
          HEADER COMPACT
          ============================================================ */}
      <header className="sticky top-8 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="#" className="flex items-center gap-2">
              <span className="font-display text-xl text-espresso">La Brulerie</span>
            </a>

            {/* Nav desktop */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">
                Cafe
              </a>
              <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">
                The
              </a>
              <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">
                Accessoires
              </a>
              <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">
                Coffrets
              </a>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button className="btn-icon text-muted hover:text-espresso transition-colors">
                <i className="fas fa-search text-lg" />
              </button>
              <button className="btn-icon text-muted hover:text-espresso transition-colors">
                <i className="fas fa-user text-lg" />
              </button>
              <button className="btn-icon relative text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  2
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================
          HERO IMAGE PLEINE LARGEUR
          ============================================================ */}
      <section className="bg-gradient-to-b from-crema to-white pt-8 pb-24">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <nav className="flex items-center gap-2 text-sm text-muted">
            <a href="#" className="hover:text-espresso transition-colors">Accueil</a>
            <i className="fas fa-chevron-right text-[10px]" />
            <a href="#" className="hover:text-espresso transition-colors">Cafe</a>
            <i className="fas fa-chevron-right text-[10px]" />
            <span className="text-espresso font-medium">Ethiopie Yirgacheffe</span>
          </nav>
        </div>

        {/* Image grand format centree */}
        <div className="max-w-2xl mx-auto px-4">
          <div className="relative max-h-[50vh] aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-[#f0ede9] to-crema flex items-center justify-center">
            <div className="text-center">
              <i className="fas fa-mug-hot text-8xl text-caramel/30 mb-4" />
              <p className="text-muted/50 text-sm">Photo produit haute definition</p>
            </div>
            {/* Badge */}
            <div className="absolute top-4 left-4">
              <span className="badge badge-forest">
                <i className="fas fa-leaf mr-1 text-[10px]" /> Bio
              </span>
            </div>
            {/* Thumbnails overlay */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                    i === 0
                      ? 'border-caramel shadow-md'
                      : 'border-white/80 opacity-70 hover:opacity-100'
                  } bg-gradient-to-br from-[#f0ede9] to-crema flex items-center justify-center`}
                >
                  <i className="fas fa-mug-hot text-caramel/40 text-xs" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CARD FLOTTANTE
          ============================================================ */}
      <div className="max-w-2xl mx-auto px-4 -mt-16 relative z-10 mb-16">
        <div className="bg-white rounded-3xl shadow-strong p-6 sm:p-8">
          {/* Titre + Etoiles */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <h1 className="font-display text-2xl sm:text-3xl text-espresso leading-tight">
              Ethiopie Yirgacheffe
            </h1>
            <div className="flex items-center gap-2 shrink-0 pt-1">
              <StarRating rating={PRODUCT.rating} size="md" />
              <span className="text-sm text-muted">({PRODUCT.reviewCount})</span>
            </div>
          </div>

          {/* Meta ligne */}
          <p className="text-sm text-muted mb-5">
            {PRODUCT.category}
            <span className="mx-2 text-border">|</span>
            {PRODUCT.origin}
            <span className="mx-2 text-border">|</span>
            {PRODUCT.roast}
          </p>

          {/* Notes aromatiques */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs text-muted font-medium uppercase tracking-wider mr-1">Aromes</span>
            {PRODUCT.aromas.map((aroma) => (
              <span
                key={aroma}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-crema text-espresso border border-border/50"
              >
                {aroma}
              </span>
            ))}
          </div>

          {/* Format selector */}
          <div className="mb-6">
            <span className="text-xs text-muted font-medium uppercase tracking-wider block mb-3">Format</span>
            <div className="flex items-center gap-2">
              {PRODUCT.formats.map((format, index) => (
                <button
                  key={format.label}
                  onClick={() => setSelectedFormat(index)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                    selectedFormat === index
                      ? 'bg-espresso text-white shadow-md'
                      : 'bg-crema text-espresso hover:bg-border/50 border border-border'
                  }`}
                >
                  {format.label}
                  {selectedFormat === index && (
                    <i className="fas fa-check ml-2 text-[10px]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Separateur */}
          <div className="border-t border-border mb-6" />

          {/* Prix + Quantite + CTA */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mb-6">
            {/* Prix */}
            <div className="shrink-0">
              <span className="price-tag text-3xl text-caramel">
                {currentFormat.price.toFixed(2).replace('.', ',')}&#8364;
              </span>
              <span className="text-sm text-muted ml-1">/ {currentFormat.label}</span>
            </div>

            {/* Quantite */}
            <div className="flex items-center border border-border rounded-full overflow-hidden">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
              >
                <i className="fas fa-minus text-xs" />
              </button>
              <span className="w-10 text-center font-medium text-espresso text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
              >
                <i className="fas fa-plus text-xs" />
              </button>
            </div>

            {/* Ajouter au panier */}
            <button
              onClick={handleAddToCart}
              className={`btn-primary flex-1 sm:flex-initial whitespace-nowrap ${
                addedToCart ? 'animate-added !bg-forest' : ''
              }`}
            >
              {addedToCart ? (
                <>
                  <i className="fas fa-check" />
                  Ajoute !
                </>
              ) : (
                <>
                  <i className="fas fa-shopping-bag" />
                  Ajouter au panier
                </>
              )}
            </button>

            {/* Favoris */}
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                isFavorite
                  ? 'bg-burgundy/10 border-burgundy/30 text-burgundy'
                  : 'border-border text-muted hover:text-burgundy hover:border-burgundy/30'
              }`}
            >
              <i className={`${isFavorite ? 'fas' : 'far'} fa-heart`} />
            </button>
          </div>

          {/* Reassurance */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <i className="fas fa-truck text-forest" />
              Gratuit des 50&#8364;
            </span>
            <span className="flex items-center gap-1.5">
              <i className="fas fa-shield-alt text-forest" />
              Paiement securise
            </span>
            <span className="flex items-center gap-1.5">
              <i className="fas fa-undo text-forest" />
              Retour sous 14 jours
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================
          ONGLETS : Description | Preparation | Avis
          ============================================================ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        {/* Tab headers */}
        <div className="flex items-center border-b border-border mb-8">
          {(
            [
              { key: 'description', label: 'Description' },
              { key: 'preparation', label: 'Preparation' },
              { key: 'reviews', label: `Avis (${PRODUCT.reviewCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`relative px-5 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-espresso'
                  : 'text-muted hover:text-espresso'
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="animate-fade-in">
          {/* ---------- DESCRIPTION ---------- */}
          {activeTab === 'description' && (
            <div className="space-y-8">
              <p className="text-base text-muted leading-relaxed max-w-prose">
                {PRODUCT.description}
              </p>

              {/* Notes de degustation */}
              <div>
                <h3 className="font-display text-xl text-espresso mb-5">
                  Notes de degustation
                </h3>
                <div className="space-y-3 max-w-md">
                  <TastingBar label="Intensite" value={PRODUCT.tasting.intensity} />
                  <TastingBar label="Acidite" value={PRODUCT.tasting.acidity} />
                  <TastingBar label="Corps" value={PRODUCT.tasting.body} />
                  <TastingBar label="Douceur" value={PRODUCT.tasting.sweetness} />
                </div>
              </div>

              {/* Infos complementaires */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { icon: 'fa-mountain', label: 'Altitude', value: '1 800 - 2 200m' },
                  { icon: 'fa-seedling', label: 'Variete', value: 'Heirloom' },
                  { icon: 'fa-water', label: 'Process', value: 'Lave' },
                  { icon: 'fa-calendar-alt', label: 'Recolte', value: '2025' },
                ].map((info) => (
                  <div key={info.label} className="bg-crema rounded-xl p-4 text-center">
                    <i className={`fas ${info.icon} text-caramel text-lg mb-2`} />
                    <p className="text-xs text-muted mb-1">{info.label}</p>
                    <p className="text-sm font-medium text-espresso">{info.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------- PREPARATION ---------- */}
          {activeTab === 'preparation' && (
            <div className="space-y-6">
              <p className="text-base text-muted leading-relaxed max-w-prose mb-4">
                Ce cafe revele tout son potentiel avec des methodes douces. Voici nos recommandations pour chaque methode :
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {PRODUCT.preparation.map((prep) => (
                  <div key={prep.method} className="card p-5 hover:shadow-medium">
                    <h4 className="font-display text-lg text-espresso mb-4">{prep.method}</h4>
                    <div className="space-y-3">
                      {[
                        { icon: 'fa-balance-scale', label: 'Ratio', value: prep.ratio },
                        { icon: 'fa-thermometer-half', label: 'Temperature', value: prep.temp },
                        { icon: 'fa-clock', label: 'Temps', value: prep.time },
                        { icon: 'fa-mortar-pestle', label: 'Mouture', value: prep.grind },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-3 text-sm">
                          <i className={`fas ${item.icon} w-4 text-center text-caramel`} />
                          <span className="text-muted">{item.label}</span>
                          <span className="ml-auto font-medium text-espresso">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------- AVIS ---------- */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Resume */}
              <div className="flex items-center gap-6 bg-white rounded-2xl p-6 shadow-soft mb-8">
                <div className="text-center">
                  <div className="price-tag text-4xl text-espresso mb-1">{PRODUCT.rating}</div>
                  <StarRating rating={PRODUCT.rating} size="md" />
                  <p className="text-xs text-muted mt-1">{PRODUCT.reviewCount} avis</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const percentage =
                      star === 5 ? 68 : star === 4 ? 22 : star === 3 ? 7 : star === 2 ? 2 : 1;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-xs text-muted w-3">{star}</span>
                        <i className="fas fa-star text-[10px] text-caramel" />
                        <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
                          <div
                            className="h-full bg-caramel rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted w-8">{percentage}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Liste d'avis */}
              <div className="space-y-4">
                {PRODUCT.reviews.map((review, index) => (
                  <div key={index} className="bg-white rounded-xl p-5 shadow-soft">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-crema flex items-center justify-center text-sm font-semibold text-caramel">
                          {review.author.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-espresso">{review.author}</p>
                          <p className="text-xs text-muted">{review.date}</p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} />
                    </div>
                    <p className="text-sm text-muted leading-relaxed">{review.text}</p>
                  </div>
                ))}
              </div>

              {/* Bouton voir plus */}
              <div className="text-center pt-4">
                <button className="btn-secondary text-sm">
                  Voir tous les avis
                  <i className="fas fa-arrow-right text-xs" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          RECOMMANDATIONS
          ============================================================ */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="section-label mx-auto mb-3">Selection</span>
            <h2 className="font-display text-display-sm text-espresso mt-3">
              Vous aimerez aussi
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {RECOMMENDATIONS.map((product) => (
              <div key={product.name} className="product-card group cursor-pointer">
                {/* Image */}
                <div className="product-image-wrapper aspect-product">
                  <div className="w-full h-full product-image-scale bg-gradient-to-br from-[#f0ede9] to-crema flex items-center justify-center">
                    <i className="fas fa-mug-hot text-4xl text-caramel/25 group-hover:text-caramel/40 transition-colors" />
                  </div>
                </div>
                {/* Info */}
                <div className="p-4">
                  <p className="text-xs text-muted mb-1">{product.origin}</p>
                  <h3 className="font-display text-base text-espresso mb-2 line-clamp-1">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mb-3">
                    <StarRating rating={product.rating} />
                    <span className="text-xs text-muted">({product.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="price-tag text-lg text-caramel">
                      {product.price.toFixed(2).replace('.', ',')}&#8364;
                    </span>
                    <button className="btn-add-cart text-xs !px-3 !py-1.5">
                      <i className="fas fa-plus" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          FOOTER MINIMAL
          ============================================================ */}
      <footer className="bg-espresso text-white/70 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-display text-lg text-white">La Brulerie</span>
            <p className="text-sm">Page de test -- Proposition B</p>
          </div>
        </div>
      </footer>

      {/* ============================================================
          STICKY ADD TO CART (MOBILE)
          ============================================================ */}
      <div className="fixed bottom-0 left-0 right-0 z-50 sm:hidden bg-white border-t border-border px-4 py-3 safe-area-bottom">
        <div className="flex items-center gap-3">
          <div>
            <span className="price-tag text-xl text-caramel">
              {currentFormat.price.toFixed(2).replace('.', ',')}&#8364;
            </span>
            <span className="text-xs text-muted ml-1">/ {currentFormat.label}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className="btn-primary flex-1"
          >
            <i className="fas fa-shopping-bag" />
            Ajouter au panier
          </button>
        </div>
      </div>
    </div>
  );
}
