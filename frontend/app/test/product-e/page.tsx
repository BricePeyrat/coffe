'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE E — Bandeau Specs + Split
   Fiche produit cafe/the avec bandeau technique pleine largeur
   puis split classique image/CTA en dessous.
   ================================================================ */

// -----------------------------------------------------------------
// Donnees mockees
// -----------------------------------------------------------------
const PRODUCT = {
  name: 'Ethiopie Yirgacheffe',
  tagline: 'Floral, lumineux, complexe',
  price: 28.9,
  category: 'Cafe de specialite',
  rating: 4.8,
  reviewCount: 127,
  stock: 14,
  sku: 'ETH-YRG-250',
  specs: {
    origin: 'Ethiopie',
    region: 'Yirgacheffe',
    altitude: '1800-2200m',
    process: 'Lave',
    varietal: 'Arabica Heirloom',
    roast: 'Medium-Light',
  },
  aromas: ['Jasmin', 'Bergamote', 'Agrumes'],
  formats: [
    { label: '250g', price: 28.9 },
    { label: '500g', price: 52.9 },
    { label: '1kg', price: 98.9 },
  ],
  tasting: {
    intensity: 7,
    acidity: 8,
    body: 6,
    sweetness: 7,
  },
  description: `Ce cafe d'exception provient des hauts plateaux de Yirgacheffe, dans le sud de l'Ethiopie, berceau originel du cafe. Cultive entre 1800 et 2200 metres d'altitude par de petits producteurs, il est traite par voie lavee pour reveler un profil aromatique d'une elegance rare. En tasse, il devoile des notes florales de jasmin, une vivacite d'agrumes et une longueur en bouche remarquable sur la bergamote. Un cafe lumineux, complexe, profondement attachant.`,
  preparation: [
    {
      method: 'V60 / Pour Over',
      grind: 'Mouture moyenne-fine',
      ratio: '15g pour 250ml',
      temp: '92-94 C',
      time: '2:30 - 3:00 min',
    },
    {
      method: 'Chemex',
      grind: 'Mouture moyenne',
      ratio: '30g pour 500ml',
      temp: '93 C',
      time: '4:00 min',
    },
    {
      method: 'Aeropress',
      grind: 'Mouture fine',
      ratio: '14g pour 200ml',
      temp: '85 C',
      time: '1:30 min',
    },
  ],
  reviews: [
    {
      author: 'Marie L.',
      rating: 5,
      date: '12 fevrier 2026',
      text: 'Un cafe absolument sublime. Les notes de jasmin sont incroyables, on se croirait dans un jardin. Je recommande chaudement en V60.',
    },
    {
      author: 'Thomas D.',
      rating: 5,
      date: '8 fevrier 2026',
      text: 'Mon cafe prefere depuis 2 ans. La qualite est constante et le profil aromatique est unique. Bravo a La Brulerie.',
    },
    {
      author: 'Sophie M.',
      rating: 4,
      date: '1er fevrier 2026',
      text: 'Tres bon cafe, tres floral. Peut-etre un peu leger pour ceux qui aiment le corps. Parfait en filtre.',
    },
  ],
  recommendations: [
    { name: 'Kenya AA Nyeri', price: 26.9, origin: 'Kenya' },
    { name: 'Guatemala Huehuetenango', price: 24.9, origin: 'Guatemala' },
    { name: 'Colombie Narino', price: 22.9, origin: 'Colombie' },
    { name: 'Costa Rica Tarrazu', price: 25.9, origin: 'Costa Rica' },
  ],
};

const SPEC_ITEMS = [
  { icon: 'fa-location-dot', label: 'Origine', value: PRODUCT.specs.origin },
  { icon: 'fa-mountain', label: 'Region', value: PRODUCT.specs.region },
  { icon: 'fa-arrow-up', label: 'Altitude', value: PRODUCT.specs.altitude },
  { icon: 'fa-droplet', label: 'Process', value: PRODUCT.specs.process },
  { icon: 'fa-seedling', label: 'Variete', value: PRODUCT.specs.varietal },
  { icon: 'fa-fire', label: 'Torrefaction', value: PRODUCT.specs.roast },
];

// -----------------------------------------------------------------
// Composants utilitaires
// -----------------------------------------------------------------

function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.3;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <span className={`inline-flex items-center gap-0.5 text-caramel ${size}`}>
      {Array.from({ length: full }, (_, i) => (
        <i key={`f${i}`} className="fa-solid fa-star" />
      ))}
      {half && <i className="fa-solid fa-star-half-stroke" />}
      {Array.from({ length: empty }, (_, i) => (
        <i key={`e${i}`} className="fa-regular fa-star" />
      ))}
    </span>
  );
}

function TastingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-caramel to-copper transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-espresso w-8 text-right">{value}/10</span>
    </div>
  );
}

// -----------------------------------------------------------------
// Page principale
// -----------------------------------------------------------------

export default function VarianteEPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'avis'>('description');
  const [isFav, setIsFav] = useState(false);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentPrice = PRODUCT.formats[selectedFormat].price;
  const pricePerKg =
    selectedFormat === 0
      ? (currentPrice * 4).toFixed(2)
      : selectedFormat === 1
        ? (currentPrice * 2).toFixed(2)
        : currentPrice.toFixed(2);

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* ============================================================
          BANDEAU ID VARIANTE
          ============================================================ */}
      <div className="bg-teal-600 text-white text-center text-xs font-semibold tracking-wider py-2 px-4">
        VARIANTE E — Bandeau Specs + Split
      </div>

      {/* ============================================================
          HEADER COMPACT (52px)
          ============================================================ */}
      <header className="bg-white/90 backdrop-blur-md border-b border-border sticky top-0 z-50" style={{ height: '52px' }}>
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <a href="/" className="font-display text-xl text-espresso tracking-tight">
            La Brulerie
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
            <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
            <a href="#" className="hover:text-espresso transition-colors">Thes</a>
            <a href="#" className="hover:text-espresso transition-colors">Accessoires</a>
          </nav>
          <div className="flex items-center gap-4 text-espresso">
            <button className="btn-icon hover:text-caramel transition-colors" aria-label="Rechercher">
              <i className="fa-solid fa-magnifying-glass" />
            </button>
            <button className="btn-icon hover:text-caramel transition-colors relative" aria-label="Panier">
              <i className="fa-solid fa-bag-shopping" />
              <span className="absolute -top-1.5 -right-2 bg-caramel text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                2
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
          BREADCRUMB
          ============================================================ */}
      <div className="max-w-7xl mx-auto px-4 py-2">
        <nav className="flex items-center gap-1.5 text-xs text-muted">
          <a href="#" className="hover:text-espresso transition-colors">Accueil</a>
          <i className="fa-solid fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
          <i className="fa-solid fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-espresso transition-colors">Afrique</a>
          <i className="fa-solid fa-chevron-right text-[8px]" />
          <span className="text-espresso font-medium">{PRODUCT.name}</span>
        </nav>
      </div>

      {/* ============================================================
          BANDEAU SPECS — pleine largeur, bg-espresso
          ============================================================ */}
      <section className="bg-espresso text-white py-3">
        <div className="max-w-7xl mx-auto px-4">
          {/* Desktop : 6 items en ligne */}
          <div className="hidden md:flex items-center justify-center gap-8 lg:gap-12">
            {SPEC_ITEMS.map((spec) => (
              <div key={spec.label} className="flex items-center gap-2">
                <i className={`fa-solid ${spec.icon} text-caramel text-sm`} />
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] uppercase tracking-wider text-white/50 font-medium">{spec.label}</span>
                  <span className="text-sm text-white/90 font-medium">{spec.value}</span>
                </div>
              </div>
            ))}
          </div>
          {/* Mobile : scroll horizontal */}
          <div className="md:hidden flex items-center gap-6 overflow-x-auto scrollbar-hide pb-1">
            {SPEC_ITEMS.map((spec) => (
              <div key={spec.label} className="flex items-center gap-2 shrink-0">
                <i className={`fa-solid ${spec.icon} text-caramel text-sm`} />
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] uppercase tracking-wider text-white/50 font-medium">{spec.label}</span>
                  <span className="text-sm text-white/90 font-medium whitespace-nowrap">{spec.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION PRODUIT — Split Image / CTA
          ============================================================ */}
      <section className="bg-crema py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 items-start">

            {/* ----- GAUCHE : Image ----- */}
            <div className="flex flex-col gap-3">
              <div className="bg-white rounded-2xl shadow-soft flex items-center justify-center overflow-hidden" style={{ maxHeight: '350px' }}>
                <div className="aspect-square w-full max-h-[350px] relative">
                  <div
                    className="w-full h-full"
                    style={{
                      background: selectedThumb === 0
                        ? 'linear-gradient(135deg, #D4B896 0%, #A67C52 50%, #8B6914 100%)'
                        : selectedThumb === 1
                          ? 'linear-gradient(135deg, #C4956A 0%, #8B6914 50%, #5C4033 100%)'
                          : 'linear-gradient(135deg, #E8D5B7 0%, #C4956A 50%, #A67C52 100%)',
                    }}
                  />
                  {/* Badge specialite */}
                  <span className="absolute top-3 left-3 bg-forest text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    Specialite
                  </span>
                </div>
              </div>
              {/* Miniatures */}
              <div className="flex gap-2 justify-center">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedThumb(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedThumb === i ? 'border-caramel shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        background: i === 0
                          ? 'linear-gradient(135deg, #D4B896, #A67C52)'
                          : i === 1
                            ? 'linear-gradient(135deg, #C4956A, #5C4033)'
                            : 'linear-gradient(135deg, #E8D5B7, #A67C52)',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* ----- DROITE : Infos + CTA ----- */}
            <div className="flex flex-col gap-4">
              {/* Categorie */}
              <span className="section-label">{PRODUCT.category}</span>

              {/* Titre */}
              <h1 className="font-display text-2xl lg:text-3xl text-espresso leading-tight">
                {PRODUCT.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <Stars rating={PRODUCT.rating} />
                <span className="text-sm font-semibold text-espresso">{PRODUCT.rating}</span>
                <span className="text-sm text-muted">({PRODUCT.reviewCount} avis)</span>
              </div>

              {/* Chips aromatiques */}
              <div className="flex flex-wrap gap-2">
                {PRODUCT.aromas.map((aroma) => (
                  <span
                    key={aroma}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white border border-border text-espresso"
                  >
                    <i className="fa-solid fa-leaf text-caramel text-[10px]" />
                    {aroma}
                  </span>
                ))}
              </div>

              {/* Prix */}
              <div className="flex items-baseline gap-3">
                <span className="price-tag text-3xl text-caramel">{currentPrice.toFixed(2)}&euro;</span>
                <span className="text-sm text-muted">{pricePerKg}&euro;/kg</span>
              </div>

              {/* Format pills */}
              <div className="flex flex-wrap gap-2">
                {PRODUCT.formats.map((fmt, i) => (
                  <button
                    key={fmt.label}
                    onClick={() => setSelectedFormat(i)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      selectedFormat === i
                        ? 'bg-espresso text-white border-espresso shadow-md'
                        : 'bg-white text-espresso border-border hover:border-caramel'
                    }`}
                  >
                    {fmt.label} &mdash; {fmt.price.toFixed(2)}&euro;
                  </button>
                ))}
              </div>

              {/* Stock */}
              <div className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-success font-medium">En stock</span>
                <span className="text-muted">({PRODUCT.stock} restants)</span>
              </div>

              {/* CTA : Quantite + Ajouter au panier + Favori */}
              <div className="flex items-center gap-3">
                {/* Selecteur quantite */}
                <div className="flex items-center border border-border rounded-full bg-white overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-espresso hover:bg-crema transition-colors"
                    aria-label="Diminuer la quantite"
                  >
                    <i className="fa-solid fa-minus text-xs" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-espresso select-none">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(PRODUCT.stock, quantity + 1))}
                    className="w-10 h-10 flex items-center justify-center text-espresso hover:bg-crema transition-colors"
                    aria-label="Augmenter la quantite"
                  >
                    <i className="fa-solid fa-plus text-xs" />
                  </button>
                </div>

                {/* Bouton Ajouter au panier */}
                <button
                  onClick={handleAddToCart}
                  className={`btn-primary flex-1 !py-3 text-sm ${addedToCart ? 'animate-added !bg-forest' : ''}`}
                >
                  {addedToCart ? (
                    <>
                      <i className="fa-solid fa-check" />
                      Ajoute !
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-bag-shopping" />
                      Ajouter au panier
                    </>
                  )}
                </button>

                {/* Favori */}
                <button
                  onClick={() => setIsFav(!isFav)}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                    isFav
                      ? 'bg-burgundy/10 border-burgundy text-burgundy'
                      : 'bg-white border-border text-muted hover:border-burgundy hover:text-burgundy'
                  }`}
                  aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                >
                  <i className={`${isFav ? 'fa-solid' : 'fa-regular'} fa-heart text-sm`} />
                </button>
              </div>

              {/* Reassurance */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted pt-1">
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-truck text-caramel" />
                  Livraison gratuite des 50&euro;
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-clock text-caramel" />
                  Expedition 24-48h
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-shield-check text-caramel" />
                  Paiement securise
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SOUS LE FOLD — Onglets
          ============================================================ */}
      <section className="bg-white border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          {/* Tabs */}
          <div className="flex gap-0 border-b border-border">
            {[
              { key: 'description' as const, label: 'Description', icon: 'fa-align-left' },
              { key: 'preparation' as const, label: 'Preparation', icon: 'fa-mug-hot' },
              { key: 'avis' as const, label: `Avis (${PRODUCT.reviewCount})`, icon: 'fa-star' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-all ${
                  activeTab === tab.key
                    ? 'border-caramel text-espresso'
                    : 'border-transparent text-muted hover:text-espresso hover:border-border'
                }`}
              >
                <i className={`fa-solid ${tab.icon} text-xs`} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="py-8">
            {/* --- Description --- */}
            {activeTab === 'description' && (
              <div className="animate-fade-in grid lg:grid-cols-2 gap-10">
                <div>
                  <h2 className="font-display text-xl text-espresso mb-4">A propos de ce cafe</h2>
                  <p className="text-sm text-muted leading-relaxed mb-6">{PRODUCT.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT.aromas.map((a) => (
                      <span key={a} className="badge badge-caramel">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-display text-lg text-espresso mb-4">Notes de degustation</h3>
                  <div className="flex flex-col gap-3">
                    <TastingBar label="Intensite" value={PRODUCT.tasting.intensity} />
                    <TastingBar label="Acidite" value={PRODUCT.tasting.acidity} />
                    <TastingBar label="Corps" value={PRODUCT.tasting.body} />
                    <TastingBar label="Douceur" value={PRODUCT.tasting.sweetness} />
                  </div>
                </div>
              </div>
            )}

            {/* --- Preparation --- */}
            {activeTab === 'preparation' && (
              <div className="animate-fade-in">
                <h2 className="font-display text-xl text-espresso mb-6">Conseils de preparation</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {PRODUCT.preparation.map((prep) => (
                    <div key={prep.method} className="bg-crema rounded-xl p-5 border border-border">
                      <h3 className="font-display text-base text-espresso mb-3 flex items-center gap-2">
                        <i className="fa-solid fa-mug-hot text-caramel text-sm" />
                        {prep.method}
                      </h3>
                      <div className="flex flex-col gap-2 text-sm text-muted">
                        <div className="flex justify-between">
                          <span>Mouture</span>
                          <span className="text-espresso font-medium">{prep.grind}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dosage</span>
                          <span className="text-espresso font-medium">{prep.ratio}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Temperature</span>
                          <span className="text-espresso font-medium">{prep.temp}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Duree</span>
                          <span className="text-espresso font-medium">{prep.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- Avis --- */}
            {activeTab === 'avis' && (
              <div className="animate-fade-in">
                {/* Resume global */}
                <div className="flex items-center gap-6 mb-8 pb-6 border-b border-border">
                  <div className="text-center">
                    <div className="price-tag text-4xl text-espresso">{PRODUCT.rating}</div>
                    <Stars rating={PRODUCT.rating} size="text-base" />
                    <p className="text-xs text-muted mt-1">{PRODUCT.reviewCount} avis</p>
                  </div>
                  <div className="flex-1 max-w-xs">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const pct = star === 5 ? 72 : star === 4 ? 20 : star === 3 ? 6 : star === 2 ? 2 : 0;
                      return (
                        <div key={star} className="flex items-center gap-2 text-xs">
                          <span className="w-3 text-muted">{star}</span>
                          <i className="fa-solid fa-star text-caramel text-[10px]" />
                          <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                            <div
                              className="h-full bg-caramel rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-muted">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Liste avis */}
                <div className="flex flex-col gap-6">
                  {PRODUCT.reviews.map((review, idx) => (
                    <div key={idx} className="pb-6 border-b border-border last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-espresso text-white flex items-center justify-center text-xs font-semibold">
                          {review.author.charAt(0)}
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-espresso">{review.author}</span>
                          <div className="flex items-center gap-2">
                            <Stars rating={review.rating} size="text-[10px]" />
                            <span className="text-xs text-muted">{review.date}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted leading-relaxed pl-11">{review.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          RECOMMANDATIONS
          ============================================================ */}
      <section className="bg-crema py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <span className="section-label justify-center mb-2">Vous aimerez aussi</span>
            <h2 className="font-display text-2xl text-espresso">Nos recommandations</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {PRODUCT.recommendations.map((rec) => (
              <div key={rec.name} className="product-card group cursor-pointer">
                <div className="product-image-wrapper aspect-square">
                  <div
                    className="w-full h-full product-image-scale"
                    style={{
                      background: 'linear-gradient(135deg, #D4B896 0%, #A67C52 50%, #7A5C3E 100%)',
                    }}
                  />
                </div>
                <div className="p-4">
                  <span className="text-[11px] text-muted uppercase tracking-wider">{rec.origin}</span>
                  <h3 className="font-display text-sm text-espresso mt-0.5 line-clamp-1">{rec.name}</h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="price-tag text-lg text-caramel">{rec.price.toFixed(2)}&euro;</span>
                    <button className="btn-add-cart !px-3 !py-1.5 !text-xs">
                      <i className="fa-solid fa-plus" />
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
      <footer className="bg-espresso text-white/60 py-8 text-center text-xs">
        <p>&copy; 2026 La Brulerie. Tous droits reserves.</p>
      </footer>
    </div>
  );
}
