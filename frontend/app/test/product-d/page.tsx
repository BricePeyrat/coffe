'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE D — "Magazine Compact"
   Layout editorial compact : texte 60% a gauche, image portrait 40%
   a droite. Tout le CTA visible sans scroller sur 1440x900.
   ================================================================ */

const PRODUCT = {
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Cafe de specialite',
  tagline: 'Un cafe floral d\'exception, cultive en altitude dans le berceau du cafe.',
  price: 28.90,
  baseWeight: 250,
  origin: 'Ethiopie',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  variety: 'Arabica Heirloom',
  roast: 'Medium-Light',
  notes: ['Jasmin', 'Bergamote', 'Agrumes'],
  rating: 4.5,
  reviewCount: 127,
  formats: [
    { weight: '250g', price: 28.90, priceKg: '115.60' },
    { weight: '500g', price: 52.90, priceKg: '105.80' },
    { weight: '1kg', price: 98.90, priceKg: '98.90' },
  ],
  description: `L'Ethiopie Yirgacheffe est l'un des cafes les plus recherches au monde. Cultive entre 1800 et 2200 metres d'altitude dans la region de Yirgacheffe, berceau historique de l'arabica, ce cafe offre une complexite aromatique rare. Le traitement lave revele des notes florales de jasmin, des nuances d'agrumes et une touche de bergamote qui en font un cafe delicat et elegant.`,
  preparation: {
    espresso: { dose: '18g', eau: '36ml', temps: '25-30s', temperature: '93C' },
    filtre: { dose: '15g', eau: '250ml', temps: '3-4min', temperature: '92-96C' },
    piston: { dose: '30g', eau: '500ml', temps: '4min', temperature: '93C' },
  },
};

const RECOMMENDATIONS = [
  { name: 'Colombie Supremo', origin: 'Colombie', price: 24.90, rating: 4.3, reviews: 89 },
  { name: 'Kenya AA Nyeri', origin: 'Kenya', price: 31.90, rating: 4.7, reviews: 64 },
  { name: 'Guatemala Antigua', origin: 'Guatemala', price: 26.90, rating: 4.4, reviews: 112 },
  { name: 'Costa Rica Tarrazu', origin: 'Costa Rica', price: 27.90, rating: 4.2, reviews: 76 },
];

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`fa-star text-xs ${
              star <= Math.floor(rating)
                ? 'fa-solid text-caramel'
                : star - 0.5 <= rating
                ? 'fa-solid text-caramel opacity-50'
                : 'fa-regular text-border'
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-muted">({count} avis)</span>
    </div>
  );
}

export default function VarianteDPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'avis'>('description');
  const [addedToCart, setAddedToCart] = useState(false);

  const currentFormat = PRODUCT.formats[selectedFormat];

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* ── Bandeau variante ── */}
      <div className="bg-purple-600 text-white text-center py-1.5 text-xs font-semibold tracking-widest uppercase">
        <i className="fa-solid fa-book-open mr-2" />
        Variante D — Magazine Compact
      </div>

      {/* ── Header compact 52px ── */}
      <header className="bg-lait/90 backdrop-blur-md border-b border-border/60 sticky top-0 z-50" style={{ height: '52px' }}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-full flex items-center justify-between">
          <a href="/" className="font-display text-lg text-espresso tracking-tight">
            La Brulerie
          </a>
          <nav className="hidden md:flex items-center gap-6">
            <a href="/products" className="text-sm text-muted hover:text-espresso transition-colors">Cafes</a>
            <a href="/products" className="text-sm text-muted hover:text-espresso transition-colors">Thes</a>
            <a href="/products" className="text-sm text-muted hover:text-espresso transition-colors">Accessoires</a>
          </nav>
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-all">
              <i className="fa-solid fa-magnifying-glass text-sm" />
            </button>
            <button className="w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-all">
              <i className="fa-solid fa-user text-sm" />
            </button>
            <button className="w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-all relative">
              <i className="fa-solid fa-bag-shopping text-sm" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-caramel text-white text-[10px] font-bold rounded-full flex items-center justify-center">2</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── MAIN ABOVE THE FOLD ── */}
      <main className="max-w-7xl mx-auto px-4 lg:px-6 pt-5 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">

          {/* ── GAUCHE : Contenu editorial (3/5) ── */}
          <div className="lg:col-span-3 flex flex-col">

            {/* Section label */}
            <div className="section-label mb-2">
              {PRODUCT.subtitle}
            </div>

            {/* H1 */}
            <h1 className="font-display text-2xl lg:text-3xl text-espresso leading-tight mb-2">
              {PRODUCT.name}
            </h1>

            {/* Rating inline */}
            <div className="mb-3">
              <StarRating rating={PRODUCT.rating} count={PRODUCT.reviewCount} />
            </div>

            {/* ── BANDEAU DETAILS HORIZONTAL ── */}
            <div className="bg-crema border border-border/60 rounded-xl px-4 py-2.5 mb-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-earth-americas text-caramel" />
                  <span className="font-medium text-espresso">{PRODUCT.origin}</span>
                  <span className="text-border">·</span>
                  <span>{PRODUCT.region}</span>
                </span>
                <span className="text-border hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-mountain text-caramel" />
                  <span>{PRODUCT.altitude}</span>
                </span>
                <span className="text-border hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-droplet text-caramel" />
                  <span>{PRODUCT.process}</span>
                </span>
                <span className="text-border hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-seedling text-caramel" />
                  <span>{PRODUCT.variety}</span>
                </span>
                <span className="text-border hidden sm:inline">|</span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-fire text-caramel" />
                  <span>{PRODUCT.roast}</span>
                </span>
              </div>
            </div>

            {/* Notes aromatiques */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-muted font-medium">Notes :</span>
              {PRODUCT.notes.map((note) => (
                <span
                  key={note}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-espresso text-white"
                >
                  {note}
                </span>
              ))}
            </div>

            {/* Prix */}
            <div className="flex items-baseline gap-2 mb-3">
              <span className="price-tag text-3xl text-caramel">
                {currentFormat.price.toFixed(2)}&euro;
              </span>
              <span className="text-sm text-muted">
                pour {currentFormat.weight}
              </span>
              <span className="text-xs text-muted bg-surface px-2 py-0.5 rounded-full">
                {currentFormat.priceKg}&euro;/kg
              </span>
            </div>

            {/* Format pills */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-muted font-medium mr-1">Format :</span>
              {PRODUCT.formats.map((format, index) => (
                <button
                  key={format.weight}
                  onClick={() => setSelectedFormat(index)}
                  className={`py-1.5 px-3 rounded-full text-sm font-medium transition-all ${
                    selectedFormat === index
                      ? 'bg-espresso text-white shadow-sm'
                      : 'bg-lait text-espresso border border-border hover:border-caramel'
                  }`}
                >
                  {format.weight}
                </button>
              ))}
            </div>

            {/* ── LIGNE CTA ── */}
            <div className="flex items-center gap-3 mb-3">
              {/* Selecteur quantite */}
              <div className="flex items-center border border-border rounded-full bg-lait overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fa-solid fa-minus text-xs" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-espresso tabular-nums">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fa-solid fa-plus text-xs" />
                </button>
              </div>

              {/* Bouton Ajouter au panier */}
              <button
                onClick={handleAddToCart}
                className={`btn-primary flex-1 !py-3 text-sm ${addedToCart ? 'animate-added !bg-forest' : ''}`}
              >
                <i className={`fa-solid ${addedToCart ? 'fa-check' : 'fa-bag-shopping'} text-sm`} />
                {addedToCart ? 'Ajoute !' : 'Ajouter au panier'}
              </button>

              {/* Favoris */}
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                  isFavorite
                    ? 'bg-burgundy/10 border-burgundy/30 text-burgundy'
                    : 'bg-lait border-border text-muted hover:border-burgundy/40 hover:text-burgundy'
                }`}
              >
                <i className={`${isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart text-sm`} />
              </button>
            </div>

            {/* Reassurance */}
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <i className="fa-solid fa-check text-forest text-[10px]" />
              <span>Livraison gratuite des 50&euro;</span>
              <span className="text-border mx-1">·</span>
              <i className="fa-solid fa-truck-fast text-forest text-[10px]" />
              <span>Expedition 24-48h</span>
              <span className="text-border mx-1">·</span>
              <i className="fa-solid fa-rotate-left text-forest text-[10px]" />
              <span>Retour 14 jours</span>
            </div>
          </div>

          {/* ── DROITE : Image portrait (2/5) ── */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-[72px]">
              {/* Image principale */}
              <div className="aspect-[3/4] rounded-2xl shadow-medium overflow-hidden bg-gradient-to-b from-crema to-[#ebe3d9] flex flex-col items-center justify-center relative">
                <i className="fa-solid fa-mug-hot text-5xl text-caramel/30 mb-3" />
                <span className="text-sm text-muted/60 font-medium">Photo produit</span>
                {/* Badge */}
                <div className="absolute top-3 left-3">
                  <span className="badge badge-forest">
                    <i className="fa-solid fa-leaf mr-1 text-[10px]" />
                    Bio
                  </span>
                </div>
              </div>

              {/* Miniatures */}
              <div className="flex gap-2 mt-2">
                {[1, 2, 3].map((i) => (
                  <button
                    key={i}
                    className={`flex-1 aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      i === 1
                        ? 'border-caramel shadow-sm'
                        : 'border-transparent hover:border-border'
                    }`}
                  >
                    <div className="w-full h-full bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center">
                      <i className="fa-solid fa-image text-lg text-muted/30" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ══════════════════════════════════════════════════════════
         SOUS LE FOLD
         ══════════════════════════════════════════════════════════ */}

      {/* ── Onglets editoriaux ── */}
      <section className="bg-lait border-t border-border/60 mt-2">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          {/* Tab bar */}
          <div className="flex gap-0 border-b border-border/60">
            {[
              { key: 'description' as const, label: 'Description' },
              { key: 'preparation' as const, label: 'Preparation' },
              { key: 'avis' as const, label: `Avis (${PRODUCT.reviewCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-4 px-6 text-sm font-medium transition-all border-b-2 -mb-[1px] ${
                  activeTab === tab.key
                    ? 'text-espresso border-caramel'
                    : 'text-muted border-transparent hover:text-espresso hover:border-border'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="py-8 lg:py-10 max-w-3xl">
            {activeTab === 'description' && (
              <div className="animate-fade-in">
                <h2 className="font-display text-xl text-espresso mb-4">Un terroir d&apos;exception</h2>
                <p className="text-muted leading-relaxed mb-6">
                  {PRODUCT.description}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Intensite', value: 7, max: 10 },
                    { label: 'Acidite', value: 6, max: 10 },
                    { label: 'Corps', value: 5, max: 10 },
                    { label: 'Douceur', value: 8, max: 10 },
                  ].map((attr) => (
                    <div key={attr.label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-espresso">{attr.label}</span>
                        <span className="text-xs text-muted">{attr.value}/{attr.max}</span>
                      </div>
                      <div className="h-1.5 bg-crema rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-caramel to-copper rounded-full transition-all"
                          style={{ width: `${(attr.value / attr.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'preparation' && (
              <div className="animate-fade-in">
                <h2 className="font-display text-xl text-espresso mb-4">Conseils de preparation</h2>
                <p className="text-muted text-sm mb-6">
                  Ce cafe revele ses meilleures qualites en extraction douce. Nous recommandons la methode filtre V60 ou Chemex pour sublimer ses notes florales.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {Object.entries(PRODUCT.preparation).map(([method, params]) => (
                    <div key={method} className="card p-5">
                      <h3 className="font-display text-base text-espresso capitalize mb-3">
                        <i className={`fa-solid ${
                          method === 'espresso' ? 'fa-mug-saucer' : method === 'filtre' ? 'fa-filter' : 'fa-flask'
                        } text-caramel mr-2 text-sm`} />
                        {method}
                      </h3>
                      <ul className="space-y-2">
                        {Object.entries(params).map(([key, value]) => (
                          <li key={key} className="flex items-center justify-between text-sm">
                            <span className="text-muted capitalize">{key}</span>
                            <span className="font-medium text-espresso">{value}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'avis' && (
              <div className="animate-fade-in">
                <div className="flex items-center gap-6 mb-6">
                  <div className="text-center">
                    <div className="price-tag text-4xl text-espresso">{PRODUCT.rating}</div>
                    <StarRating rating={PRODUCT.rating} count={PRODUCT.reviewCount} />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const pct = star === 5 ? 62 : star === 4 ? 24 : star === 3 ? 9 : star === 2 ? 3 : 2;
                      return (
                        <div key={star} className="flex items-center gap-2">
                          <span className="text-xs text-muted w-3">{star}</span>
                          <i className="fa-solid fa-star text-[10px] text-caramel" />
                          <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
                            <div
                              className="h-full bg-caramel rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted w-8 text-right">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sample reviews */}
                <div className="space-y-4">
                  {[
                    { author: 'Marie L.', date: '12 fev. 2026', rating: 5, text: 'Un cafe exceptionnel ! Les notes de jasmin sont sublimes. Je recommande en methode filtre.' },
                    { author: 'Thomas D.', date: '8 fev. 2026', rating: 4, text: 'Tres bon cafe, complexe et elegant. Le prix est justifie par la qualite. Petit bemol sur le packaging.' },
                    { author: 'Camille R.', date: '1 fev. 2026', rating: 5, text: 'Mon prefere chez La Brulerie. Commande regulierement le format 500g. Torrefaction parfaite.' },
                  ].map((review, i) => (
                    <div key={i} className="border-b border-border/60 pb-4">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-espresso">{review.author}</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <i key={s} className={`fa-solid fa-star text-[10px] ${s <= review.rating ? 'text-caramel' : 'text-border'}`} />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs text-muted">{review.date}</span>
                      </div>
                      <p className="text-sm text-muted leading-relaxed">{review.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Recommandations ── */}
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="section-label mb-3">Vous aimerez aussi</div>
          <h2 className="font-display text-xl lg:text-2xl text-espresso mb-6">Nos recommandations</h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {RECOMMENDATIONS.map((rec) => (
              <div key={rec.name} className="product-card group cursor-pointer">
                <div className="product-image-wrapper aspect-[3/4]">
                  <div className="w-full h-full bg-gradient-to-b from-crema to-[#ebe3d9] flex flex-col items-center justify-center product-image-scale">
                    <i className="fa-solid fa-mug-hot text-3xl text-caramel/20 mb-2" />
                    <span className="text-xs text-muted/40">Photo</span>
                  </div>
                </div>
                <div className="p-3 lg:p-4">
                  <div className="text-[11px] text-muted uppercase tracking-wider mb-0.5">{rec.origin}</div>
                  <h3 className="font-display text-sm lg:text-base text-espresso mb-1 line-clamp-1">{rec.name}</h3>
                  <div className="flex items-center gap-1 mb-2">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <i key={s} className={`fa-star text-[9px] ${s <= Math.floor(rec.rating) ? 'fa-solid text-caramel' : 'fa-regular text-border'}`} />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted">({rec.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="price-tag text-base text-caramel">{rec.price.toFixed(2)}&euro;</span>
                    <button className="btn-add-cart !py-1.5 !px-3 !text-xs">
                      <i className="fa-solid fa-plus text-[10px]" />
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer minimal ── */}
      <footer className="bg-roast text-white/60 py-8">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="font-display text-lg text-white/90">La Brulerie</span>
            <div className="flex items-center gap-6 text-xs">
              <a href="/cgv" className="hover:text-white transition-colors">CGV</a>
              <a href="/confidentialite" className="hover:text-white transition-colors">Confidentialite</a>
              <a href="/retours" className="hover:text-white transition-colors">Retours</a>
              <a href="/notre-histoire" className="hover:text-white transition-colors">Notre histoire</a>
            </div>
            <span className="text-xs">&copy; 2026 La Brulerie. Tous droits reserves.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
