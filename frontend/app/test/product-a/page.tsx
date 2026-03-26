'use client';

import { useState } from 'react';

/* ═══════════════════════════════════════════════════════════
   PROPOSITION A - Split Screen (style Blue Bottle Coffee)
   Fiche produit e-commerce cafe/the
   ═══════════════════════════════════════════════════════════ */

// --- Mock Data ---

const product = {
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Grade 1 - Lavé',
  rating: 4.8,
  reviewCount: 127,
  origin: 'Ethiopie',
  roast: 'Torrefaction legere',
  altitude: '1800-2200m',
  process: 'Lave',
  notes: ['Jasmin', 'Bergamote', 'Agrumes', 'Miel'],
  formats: [
    { label: '250g', price: 28.9, pricePerKg: 115.6 },
    { label: '500g', price: 52.9, pricePerKg: 105.8 },
    { label: '1kg', price: 98.9, pricePerKg: 98.9 },
  ],
  inStock: true,
  description: `Notre Ethiopie Yirgacheffe est un cafe d'exception, cultive entre 1800 et 2200 metres d'altitude dans la region de Gedeo, berceau historique du cafe arabica. Les cerises sont cueillies a la main a pleine maturite, puis traitees par voie humide (process lave) pour reveler une tasse d'une clarte cristalline.

En tasse, vous decouvrirez un profil aromatique d'une elegance rare : des notes florales de jasmin et de fleur d'oranger se melent a une bergamote delicate, soutenues par une acidite vive et juteuse rappelant les agrumes frais. La finale, longue et soyeuse, laisse une impression de miel d'acacia.

Ce lot provient de la cooperative Konga, qui regroupe plus de 300 petits producteurs engages dans une agriculture durable et respectueuse de la biodiversite locale.`,
  preparations: [
    {
      method: 'V60 / Pour Over',
      icon: 'fas fa-flask',
      dose: '15g pour 250ml',
      grind: 'Mouture moyenne-fine',
      temp: '92-94 C',
      time: '2min30 - 3min',
      tip: 'Versez en spirale depuis le centre. Pre-infusion de 30 secondes avec 50ml.',
    },
    {
      method: 'Espresso',
      icon: 'fas fa-bolt',
      dose: '18g pour 36ml',
      grind: 'Mouture fine',
      temp: '93 C',
      time: '25-30 secondes',
      tip: 'Un espresso lumineux et floral, ideal en debut de journee.',
    },
    {
      method: 'Cafetiere italienne',
      icon: 'fas fa-fire',
      dose: '20g pour 300ml',
      grind: 'Mouture moyenne',
      temp: 'Eau frémissante',
      time: '4-5 minutes',
      tip: 'Retirez du feu des que le cafe commence a monter pour eviter l\'amertume.',
    },
  ],
  reviews: [
    {
      author: 'Marie L.',
      date: '12 janvier 2026',
      rating: 5,
      comment: 'Un cafe absolument exceptionnel ! Les notes de jasmin sont incroyables, on dirait presque qu\'on boit un the floral mais avec toute la richesse du cafe. Je recommande en V60 pour en profiter pleinement.',
    },
    {
      author: 'Thomas D.',
      date: '28 decembre 2025',
      rating: 5,
      comment: 'Ma reference absolue en cafe de specialite. La torrefaction legere met parfaitement en valeur le terroir ethiopien. Livraison rapide et emballage soigne comme toujours.',
    },
    {
      author: 'Sophie M.',
      date: '15 decembre 2025',
      rating: 4,
      comment: 'Tres bon cafe, tres aromatique. Un peu trop acide a mon gout en espresso, mais parfait en filtre. La bergamote est bien presente, c\'est original et agreable.',
    },
  ],
};

const relatedProducts = [
  { name: 'Kenya AA Nyeri', origin: 'Kenya', price: 26.9, rating: 4.7, reviews: 89 },
  { name: 'Guatemala Antigua', origin: 'Guatemala', price: 24.9, rating: 4.6, reviews: 64 },
  { name: 'Colombie Huila', origin: 'Colombie', price: 22.9, rating: 4.5, reviews: 112 },
  { name: 'Costa Rica Tarrazu', origin: 'Costa Rica', price: 27.9, rating: 4.8, reviews: 53 },
];

// --- Helpers ---

function StarRating({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.3;
  const empty = 5 - full - (hasHalf ? 1 : 0);
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`}>
      {Array.from({ length: full }).map((_, i) => (
        <i key={`f${i}`} className="fas fa-star text-amber-400" />
      ))}
      {hasHalf && <i className="fas fa-star-half-alt text-amber-400" />}
      {Array.from({ length: empty }).map((_, i) => (
        <i key={`e${i}`} className="far fa-star text-amber-400/40" />
      ))}
    </span>
  );
}

// --- Page Component ---

export default function ProductPropositionA() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'avis'>('description');
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [showAllNotes, setShowAllNotes] = useState(false);

  const currentFormat = product.formats[selectedFormat];

  const visibleNotes = showAllNotes ? product.notes : product.notes.slice(0, 2);
  const hiddenCount = product.notes.length - 2;

  return (
    <div className="min-h-screen bg-crema">
      {/* ─── Bandeau identification proposition ─── */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-center py-2 text-sm font-semibold tracking-wide">
        PROPOSITION A -- Split Screen (style Blue Bottle)
      </div>

      {/* ─── Header compact ─── */}
      <header className="fixed top-[36px] left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-border" style={{ height: 56 }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="font-display text-xl text-espresso tracking-tight">
            La Brulerie
          </a>
          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">Cafe</a>
            <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">The</a>
            <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">Accessoires</a>
            <a href="#" className="text-sm font-medium text-muted hover:text-espresso transition-colors">Coffrets</a>
          </nav>
          {/* Actions */}
          <div className="flex items-center gap-4">
            <button className="text-espresso hover:text-caramel transition-colors" aria-label="Rechercher">
              <i className="fas fa-search text-lg" />
            </button>
            <button className="text-espresso hover:text-caramel transition-colors" aria-label="Compte">
              <i className="fas fa-user text-lg" />
            </button>
            <button className="relative text-espresso hover:text-caramel transition-colors" aria-label="Panier">
              <i className="fas fa-shopping-bag text-lg" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-caramel text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                2
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ─── Spacer for fixed header + bandeau ─── */}
      <div style={{ height: 92 }} />

      {/* ─── Breadcrumb (desktop only) ─── */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ height: 36 }}>
        <nav className="flex items-center h-full text-xs text-muted gap-1.5">
          <a href="#" className="hover:text-espresso transition-colors">Accueil</a>
          <i className="fas fa-chevron-right text-[8px] text-border" />
          <a href="#" className="hover:text-espresso transition-colors">Cafe</a>
          <i className="fas fa-chevron-right text-[8px] text-border" />
          <a href="#" className="hover:text-espresso transition-colors">Afrique</a>
          <i className="fas fa-chevron-right text-[8px] text-border" />
          <span className="text-espresso font-medium">{product.name}</span>
        </nav>
      </div>

      {/* ═══════════════════════════════════════════════════════════
         ABOVE THE FOLD - Split Screen 50/50
         ═══════════════════════════════════════════════════════════ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* ─── GAUCHE : Image produit ─── */}
          <div className="lg:pt-2">
            <div className="lg:sticky lg:top-[100px]">
              {/* Image principale */}
              <div className="bg-white rounded-2xl shadow-soft overflow-hidden" style={{ maxHeight: 380 }}>
                <div className="aspect-square max-h-[380px] bg-gradient-to-br from-crema to-border flex items-center justify-center relative">
                  <i className="fas fa-mug-hot text-6xl text-caramel/30" />
                  {/* Badge */}
                  <span className="absolute top-4 left-4 badge badge-forest">
                    <i className="fas fa-leaf mr-1 text-[10px]" /> Bio
                  </span>
                </div>
              </div>
              {/* Miniatures */}
              <div className="flex items-center gap-3 mt-4">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedThumb(idx)}
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedThumb === idx
                        ? 'border-caramel shadow-soft'
                        : 'border-transparent hover:border-border'
                    }`}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-crema to-border flex items-center justify-center">
                      <i className="fas fa-mug-hot text-xs text-caramel/30" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ─── DROITE : Infos produit ─── */}
          <div className="flex flex-col gap-5 lg:pt-2">
            {/* H1 */}
            <div>
              <h1 className="font-display text-2xl lg:text-3xl text-espresso leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-muted mt-1">{product.subtitle}</p>
            </div>

            {/* Rating inline */}
            <div className="flex items-center gap-2">
              <StarRating rating={product.rating} />
              <span className="text-sm font-semibold text-espresso">{product.rating}</span>
              <span className="text-sm text-muted">({product.reviewCount} avis)</span>
            </div>

            {/* Meta inline */}
            <div className="flex items-center gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <i className="fas fa-map-marker-alt text-caramel text-xs" />
                {product.origin}
              </span>
              <span className="text-border">|</span>
              <span className="inline-flex items-center gap-1.5">
                <i className="fas fa-fire text-caramel text-xs" />
                {product.roast}
              </span>
            </div>

            {/* Notes aromatiques - chips */}
            <div className="flex items-center gap-2 flex-wrap">
              {visibleNotes.map((note) => (
                <span
                  key={note}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-espresso text-white"
                >
                  {note}
                </span>
              ))}
              {!showAllNotes && hiddenCount > 0 && (
                <button
                  onClick={() => setShowAllNotes(true)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-surface text-muted border border-border hover:bg-crema transition-colors"
                >
                  +{hiddenCount}
                </button>
              )}
            </div>

            {/* Divider */}
            <hr className="border-border" />

            {/* Prix */}
            <div className="flex items-baseline gap-3">
              <span className="price-tag text-3xl text-caramel">
                {currentFormat.price.toFixed(2).replace('.', ',')}€
              </span>
              <span className="text-sm text-muted">pour {currentFormat.label}</span>
              <span className="text-xs text-muted/70">
                {currentFormat.pricePerKg.toFixed(2).replace('.', ',')}€/kg
              </span>
            </div>

            {/* Format selector - pills */}
            <div className="flex items-center gap-2">
              {product.formats.map((fmt, idx) => (
                <button
                  key={fmt.label}
                  onClick={() => setSelectedFormat(idx)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium border-2 transition-all ${
                    selectedFormat === idx
                      ? 'border-espresso bg-espresso text-white'
                      : 'border-border bg-white text-espresso hover:border-muted'
                  }`}
                >
                  {fmt.label} <span className={selectedFormat === idx ? 'text-white/70' : 'text-muted'}>{fmt.price.toFixed(2).replace('.', ',')}€</span>
                </button>
              ))}
            </div>

            {/* Stock */}
            {product.inStock && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success" />
                <span className="text-xs text-success font-medium">En stock</span>
              </div>
            )}

            {/* CTA line */}
            <div className="flex items-center gap-3">
              {/* Quantity selector */}
              <div className="inline-flex items-center bg-crema rounded-full overflow-hidden border border-border">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-espresso hover:bg-border/50 transition-colors"
                  aria-label="Diminuer la quantite"
                >
                  <i className="fas fa-minus text-xs" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-espresso select-none">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-espresso hover:bg-border/50 transition-colors"
                  aria-label="Augmenter la quantite"
                >
                  <i className="fas fa-plus text-xs" />
                </button>
              </div>

              {/* Add to cart */}
              <button className="btn-primary flex-1 !py-3">
                <i className="fas fa-shopping-bag" />
                Ajouter au panier
              </button>

              {/* Favorite */}
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${
                  isFavorite
                    ? 'border-burgundy bg-burgundy/5 text-burgundy'
                    : 'border-border bg-white text-muted hover:border-burgundy hover:text-burgundy'
                }`}
                aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                <i className={`${isFavorite ? 'fas' : 'far'} fa-heart text-lg`} />
              </button>
            </div>

            {/* Reassurance */}
            <div className="flex items-center gap-2 text-xs text-muted bg-surface rounded-xl px-4 py-3">
              <i className="fas fa-truck text-caramel" />
              <span>Livraison gratuite des 50€ &middot; Expedition 24-48h</span>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════
           BELOW THE FOLD - Tabs + Related
           ═══════════════════════════════════════════════════════════ */}

        {/* ─── Tabs ─── */}
        <section className="mt-16">
          {/* Tab headers */}
          <div className="flex border-b border-border">
            {([
              { key: 'description', label: 'Description' },
              { key: 'preparation', label: 'Preparation' },
              { key: 'avis', label: `Avis (${product.reviewCount})` },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-6 py-3.5 text-sm font-medium transition-colors ${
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
          <div className="py-8 max-w-3xl">
            {/* Description */}
            {activeTab === 'description' && (
              <div className="animate-fade-in space-y-6">
                {/* Origin details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: 'fas fa-globe-africa', label: 'Origine', value: product.origin },
                    { icon: 'fas fa-mountain', label: 'Altitude', value: product.altitude },
                    { icon: 'fas fa-tint', label: 'Process', value: product.process },
                    { icon: 'fas fa-fire', label: 'Torrefaction', value: 'Legere' },
                  ].map((item) => (
                    <div key={item.label} className="bg-white rounded-xl p-4 text-center shadow-soft">
                      <i className={`${item.icon} text-caramel text-lg mb-2`} />
                      <p className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-1">{item.label}</p>
                      <p className="text-sm font-medium text-espresso">{item.value}</p>
                    </div>
                  ))}
                </div>
                {/* Text */}
                <div className="prose prose-sm max-w-none">
                  {product.description.split('\n\n').map((paragraph, i) => (
                    <p key={i} className="text-muted leading-relaxed mb-4">{paragraph}</p>
                  ))}
                </div>
                {/* Tasting notes visual bar */}
                <div className="bg-white rounded-xl p-6 shadow-soft space-y-4">
                  <h3 className="text-sm font-semibold text-espresso uppercase tracking-wider">Profil de degustation</h3>
                  {[
                    { label: 'Intensite', value: 4 },
                    { label: 'Acidite', value: 7 },
                    { label: 'Corps', value: 5 },
                    { label: 'Douceur', value: 8 },
                  ].map((attr) => (
                    <div key={attr.label} className="flex items-center gap-3">
                      <span className="text-xs text-muted w-20 text-right">{attr.label}</span>
                      <div className="flex-1 h-2 bg-crema rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-caramel to-copper rounded-full transition-all duration-700"
                          style={{ width: `${attr.value * 10}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-espresso w-6">{attr.value}/10</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preparation */}
            {activeTab === 'preparation' && (
              <div className="animate-fade-in space-y-6">
                {product.preparations.map((prep) => (
                  <div key={prep.method} className="bg-white rounded-xl p-6 shadow-soft">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-crema flex items-center justify-center">
                        <i className={`${prep.icon} text-caramel`} />
                      </div>
                      <h3 className="font-display text-lg text-espresso">{prep.method}</h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      {[
                        { icon: 'fas fa-balance-scale', label: 'Dose', value: prep.dose },
                        { icon: 'fas fa-mortar-pestle', label: 'Mouture', value: prep.grind },
                        { icon: 'fas fa-thermometer-half', label: 'Temperature', value: prep.temp },
                        { icon: 'fas fa-clock', label: 'Temps', value: prep.time },
                      ].map((item) => (
                        <div key={item.label}>
                          <p className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-0.5">
                            <i className={`${item.icon} mr-1 text-caramel/60`} />
                            {item.label}
                          </p>
                          <p className="text-sm text-espresso">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="bg-crema rounded-lg px-4 py-3 flex items-start gap-2">
                      <i className="fas fa-lightbulb text-caramel text-sm mt-0.5" />
                      <p className="text-sm text-muted">{prep.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Avis */}
            {activeTab === 'avis' && (
              <div className="animate-fade-in space-y-6">
                {/* Summary */}
                <div className="bg-white rounded-xl p-6 shadow-soft flex items-center gap-6">
                  <div className="text-center">
                    <span className="price-tag text-4xl text-espresso">{product.rating}</span>
                    <div className="mt-1">
                      <StarRating rating={product.rating} />
                    </div>
                    <p className="text-xs text-muted mt-1">{product.reviewCount} avis</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const percentages: Record<number, number> = { 5: 72, 4: 20, 3: 5, 2: 2, 1: 1 };
                      return (
                        <div key={stars} className="flex items-center gap-2">
                          <span className="text-xs text-muted w-3 text-right">{stars}</span>
                          <i className="fas fa-star text-amber-400 text-[10px]" />
                          <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full"
                              style={{ width: `${percentages[stars]}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted w-8">{percentages[stars]}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Individual reviews */}
                {product.reviews.map((review, i) => (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-soft">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-crema flex items-center justify-center text-sm font-semibold text-caramel">
                          {review.author.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-espresso">{review.author}</p>
                          <p className="text-xs text-muted">{review.date}</p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size="text-xs" />
                    </div>
                    <p className="text-sm text-muted leading-relaxed">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ─── Vous aimerez aussi ─── */}
        <section className="mt-12 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl lg:text-2xl text-espresso">Vous aimerez aussi</h2>
            <a href="#" className="text-sm font-medium text-caramel hover:text-copper transition-colors">
              Voir tout <i className="fas fa-arrow-right ml-1 text-xs" />
            </a>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {relatedProducts.map((item) => (
              <div key={item.name} className="product-card group cursor-pointer">
                <div className="product-image-wrapper aspect-square">
                  <div className="w-full h-full bg-gradient-to-br from-crema to-border flex items-center justify-center product-image-scale">
                    <i className="fas fa-mug-hot text-3xl text-caramel/20 group-hover:text-caramel/35 transition-colors" />
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-wider text-muted font-semibold mb-1">{item.origin}</p>
                  <h3 className="font-display text-sm lg:text-base text-espresso mb-1 line-clamp-1">{item.name}</h3>
                  <div className="flex items-center gap-1.5 mb-2">
                    <StarRating rating={item.rating} size="text-[10px]" />
                    <span className="text-[10px] text-muted">({item.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="price-tag text-lg text-caramel">{item.price.toFixed(2).replace('.', ',')}€</span>
                    <button className="btn-add-cart !px-3 !py-1.5 !text-xs">
                      <i className="fas fa-plus" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
