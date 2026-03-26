'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE F - "Three Columns"
   3 colonnes : Specs gauche | Image centre | Achat droite
   Tout est visible sans scroller sur 1440x900
   ================================================================ */

// --- Mock Data ---
const product = {
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Cafe de specialite',
  tagline: 'Floral, delicat et complexe. Un cafe d\'exception des hauts plateaux ethiopiens.',
  price: 28.9,
  pricePerKg: '115.60',
  rating: 4.8,
  reviewCount: 127,
  inStock: true,
  stockCount: 18,
  isBio: true,
  specs: {
    origine: 'Ethiopie',
    region: 'Yirgacheffe',
    altitude: '1800 - 2200m',
    process: 'Lave',
    variete: 'Arabica Heirloom',
    torrefaction: 'Medium-Light',
  },
  tasting: {
    intensite: 7,
    acidite: 8,
    corps: 6,
    douceur: 9,
  },
  aromaticNotes: ['Jasmin', 'Bergamote', 'Peche', 'Miel'],
  formats: [
    { label: '250g', price: 28.9 },
    { label: '500g', price: 52.9 },
    { label: '1kg', price: 99.9 },
  ],
  description: `L'Ethiopie Yirgacheffe est considere comme l'un des cafes les plus fins au monde. Cultive entre 1800 et 2200 metres d'altitude dans la region de Yirgacheffe, ce cafe beneficie d'un terroir unique. Les sols volcaniques riches et le climat tropical d'altitude conferent a ces grains une complexite aromatique exceptionnelle.

Notre selection provient de petits producteurs qui cultivent leurs cafeiers sous ombrage, au milieu de jardins de bananiers et de faux-bananiers. Le processus de lavage revele la purete des aromes floraux et fruitees qui font la renommee de cette origine.`,
  preparation: `Pour reveler tout le potentiel aromatique de cet Yirgacheffe, nous recommandons :

- **V60/Filtre** : Mouture moyenne-fine, ratio 1:16, eau a 93 degres C. Temps d'infusion : 3min30.
- **Chemex** : Mouture moyenne, ratio 1:15, eau a 92 degres C. Profitez de la clarte en tasse.
- **Aeropress** : Mouture fine, methode inversee, 2 minutes d'infusion a 90 degres C.

Eviter l'espresso classique : ce cafe donne le meilleur de lui-meme en methodes douces.`,
  reviews: [
    { author: 'Marie L.', rating: 5, date: '12 fev. 2026', text: 'Un cafe absolument sublime. Les notes de jasmin sont incroyables, on dirait presque un the de qualite. Je recommande vivement en V60.' },
    { author: 'Thomas D.', rating: 5, date: '8 fev. 2026', text: 'Ma meilleure decouverte de l\'annee. Tres floral, delicat, parfait le matin pour commencer la journee en douceur.' },
    { author: 'Camille R.', rating: 4, date: '3 fev. 2026', text: 'Tres bon cafe, agreable en bouche. Peut-etre un peu trop acide pour mon gout mais la qualite est indeniable.' },
  ],
  related: [
    { id: 1, name: 'Kenya AA Nyeri', origin: 'Kenya', price: 31.9, rating: 4.7 },
    { id: 2, name: 'Colombie Huila', origin: 'Colombie', price: 24.9, rating: 4.6 },
    { id: 3, name: 'Guatemala Antigua', origin: 'Guatemala', price: 26.9, rating: 4.5 },
    { id: 4, name: 'Costa Rica Tarrazu', origin: 'Costa Rica', price: 29.9, rating: 4.7 },
  ],
};

// --- Stars ---
function Stars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'md' ? 'text-base' : 'text-xs';
  return (
    <span className={`inline-flex gap-0.5 ${sizeClass}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fa-star ${i <= Math.round(rating) ? 'fas text-caramel' : 'far text-border'}`}
        />
      ))}
    </span>
  );
}

// --- Tasting Bar ---
function TastingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted w-16 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-caramel to-copper transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-[11px] text-espresso font-medium w-4 text-right">{value}</span>
    </div>
  );
}

export default function VarianteFPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'avis'>('description');
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentPrice = product.formats[selectedFormat].price;

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const tabs = [
    { key: 'description' as const, label: 'Description' },
    { key: 'preparation' as const, label: 'Preparation' },
    { key: 'avis' as const, label: `Avis (${product.reviewCount})` },
  ];

  return (
    <div className="min-h-screen bg-crema">
      {/* ── Bandeau ID ── */}
      <div className="bg-amber-600 text-white text-center py-1.5 text-xs font-semibold tracking-wider">
        VARIANTE F — Three Columns
      </div>

      {/* ── Header compact 52px ── */}
      <header className="h-[52px] bg-white/90 backdrop-blur-md border-b border-border sticky top-0 z-50 flex items-center px-6">
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between">
          <a href="#" className="font-display text-xl text-espresso">La Brulerie</a>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted">
            <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
            <a href="#" className="hover:text-espresso transition-colors">Thes</a>
            <a href="#" className="hover:text-espresso transition-colors">Accessoires</a>
          </nav>
          <div className="flex items-center gap-4 text-espresso">
            <button className="btn-icon w-9 h-9 flex items-center justify-center hover:bg-crema rounded-full transition-colors">
              <i className="far fa-user text-sm" />
            </button>
            <button className="btn-icon w-9 h-9 flex items-center justify-center hover:bg-crema rounded-full transition-colors relative">
              <i className="far fa-shopping-bag text-sm" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-caramel text-white text-[10px] flex items-center justify-center font-bold">2</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Breadcrumb ── */}
      <div className="max-w-[1400px] mx-auto px-6 py-2">
        <nav className="flex items-center gap-1.5 text-xs text-muted">
          <a href="#" className="hover:text-espresso transition-colors">Accueil</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-espresso transition-colors">Afrique</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <span className="text-espresso font-medium">{product.name}</span>
        </nav>
      </div>

      {/* ══════════════════════════════════════════════════════
          GRID 3 COLONNES - Above the fold
          ══════════════════════════════════════════════════════ */}
      <main className="max-w-[1400px] mx-auto px-6 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* ── GAUCHE : Sidebar Specs (col-span-3) ── */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-2xl p-5 shadow-soft sticky top-[72px]">
              <h2 className="font-display text-lg text-espresso mb-4">Caracteristiques</h2>

              {/* Specs List */}
              <div className="divide-y divide-border">
                {Object.entries(product.specs).map(([key, value]) => {
                  const labels: Record<string, string> = {
                    origine: 'Origine',
                    region: 'Region',
                    altitude: 'Altitude',
                    process: 'Process',
                    variete: 'Variete',
                    torrefaction: 'Torrefaction',
                  };
                  const icons: Record<string, string> = {
                    origine: 'fa-globe-africa',
                    region: 'fa-map-marker-alt',
                    altitude: 'fa-mountain',
                    process: 'fa-tint',
                    variete: 'fa-seedling',
                    torrefaction: 'fa-fire',
                  };
                  return (
                    <div key={key} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <i className={`fas ${icons[key]} text-[10px] text-caramel`} />
                        <span className="text-[10px] text-muted uppercase tracking-wider font-medium">{labels[key]}</span>
                      </div>
                      <span className="text-sm text-espresso font-medium">{value}</span>
                    </div>
                  );
                })}
              </div>

              {/* Tasting Bars */}
              <div className="mt-5 pt-4 border-t border-border">
                <h3 className="text-[10px] text-muted uppercase tracking-wider font-semibold mb-3">
                  Profil de degustation
                </h3>
                <div className="space-y-2.5">
                  <TastingBar label="Intensite" value={product.tasting.intensite} />
                  <TastingBar label="Acidite" value={product.tasting.acidite} />
                  <TastingBar label="Corps" value={product.tasting.corps} />
                  <TastingBar label="Douceur" value={product.tasting.douceur} />
                </div>
              </div>

              {/* Aromatic Notes */}
              <div className="mt-5 pt-4 border-t border-border">
                <h3 className="text-[10px] text-muted uppercase tracking-wider font-semibold mb-3">
                  Notes aromatiques
                </h3>
                <div className="flex flex-col gap-1.5">
                  {product.aromaticNotes.map((note) => (
                    <span
                      key={note}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-crema rounded-lg text-xs text-espresso font-medium"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-caramel to-copper" />
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* ── CENTRE : Image (col-span-5) ── */}
          <div className="lg:col-span-5">
            {/* Image principale */}
            <div className="relative">
              <div className="aspect-[3/4] rounded-2xl shadow-soft bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center overflow-hidden">
                <i className="fas fa-mug-hot text-6xl text-caramel/30" />
              </div>

              {/* Badge Bio */}
              {product.isBio && (
                <div className="absolute top-3 left-3 bg-forest text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1.5">
                  <i className="fas fa-leaf text-[9px]" />
                  Bio
                </div>
              )}

              {/* Navigation fleches */}
              <button className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-soft flex items-center justify-center hover:bg-white transition-colors">
                <i className="fas fa-chevron-left text-xs text-espresso" />
              </button>
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-soft flex items-center justify-center hover:bg-white transition-colors">
                <i className="fas fa-chevron-right text-xs text-espresso" />
              </button>
            </div>

            {/* Miniatures */}
            <div className="flex gap-2 mt-3 justify-center">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-14 h-14 rounded-lg bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center transition-all ${
                    selectedImage === i
                      ? 'ring-2 ring-caramel ring-offset-1'
                      : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <i className="fas fa-mug-hot text-sm text-caramel/40" />
                </button>
              ))}
            </div>
          </div>

          {/* ── DROITE : Zone d'achat (col-span-4) ── */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-[72px]">
              {/* Section label */}
              <div className="section-label mb-2">
                {product.subtitle}
              </div>

              {/* H1 */}
              <h1 className="font-display text-xl lg:text-2xl text-espresso leading-tight">
                {product.name}
              </h1>

              {/* Tagline */}
              <p className="text-sm text-muted mt-1 leading-relaxed">
                {product.tagline}
              </p>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-3">
                <Stars rating={product.rating} />
                <span className="text-sm font-semibold text-espresso">{product.rating}</span>
                <span className="text-xs text-muted">({product.reviewCount} avis)</span>
              </div>

              {/* Prix */}
              <div className="mt-3">
                <span className="price-tag text-3xl text-caramel">
                  {currentPrice.toFixed(2).replace('.', ',')}&#8364;
                </span>
                <span className="text-xs text-muted ml-2">
                  {product.pricePerKg}&#8364;/kg
                </span>
              </div>

              {/* Separator */}
              <div className="border-t border-border my-4" />

              {/* Format */}
              <div>
                <span className="text-xs text-muted uppercase tracking-wider font-medium block mb-2">Format</span>
                <div className="flex gap-2">
                  {product.formats.map((fmt, i) => (
                    <button
                      key={fmt.label}
                      onClick={() => setSelectedFormat(i)}
                      className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                        selectedFormat === i
                          ? 'bg-espresso text-white shadow-md'
                          : 'bg-crema text-espresso hover:bg-border/50'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stock */}
              <div className="flex items-center gap-1.5 mt-3">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs text-success font-medium">En stock</span>
                <span className="text-xs text-muted">- {product.stockCount} unites disponibles</span>
              </div>

              {/* Quantite + CTA */}
              <div className="mt-4 space-y-3">
                {/* Quantite */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted uppercase tracking-wider font-medium">Qte</span>
                  <div className="flex items-center bg-crema rounded-full">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-border/50 transition-colors text-espresso"
                    >
                      <i className="fas fa-minus text-xs" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-espresso">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-border/50 transition-colors text-espresso"
                    >
                      <i className="fas fa-plus text-xs" />
                    </button>
                  </div>
                </div>

                {/* Add to cart */}
                <button
                  onClick={handleAddToCart}
                  className={`btn-primary w-full !py-3 text-sm ${addedToCart ? 'animate-added !bg-forest' : ''}`}
                >
                  {addedToCart ? (
                    <>
                      <i className="fas fa-check" />
                      Ajoute au panier
                    </>
                  ) : (
                    <>
                      <i className="fas fa-shopping-bag" />
                      Ajouter au panier - {(currentPrice * quantity).toFixed(2).replace('.', ',')}&#8364;
                    </>
                  )}
                </button>

                {/* Favoris */}
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="btn-secondary w-full !py-2.5 text-sm"
                >
                  <i className={`${isFavorite ? 'fas' : 'far'} fa-heart ${isFavorite ? 'text-burgundy' : ''}`} />
                  {isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
                </button>
              </div>

              {/* Separator */}
              <div className="border-t border-border my-4" />

              {/* Reassurance */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-crema flex items-center justify-center shrink-0">
                    <i className="fas fa-truck text-xs text-caramel" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-espresso">Livraison offerte des 50&#8364;</p>
                    <p className="text-[10px] text-muted">Expedition sous 24-48h</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-crema flex items-center justify-center shrink-0">
                    <i className="fas fa-shield-alt text-xs text-caramel" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-espresso">Paiement 100% securise</p>
                    <p className="text-[10px] text-muted">SSL, Stripe</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-crema flex items-center justify-center shrink-0">
                    <i className="fas fa-undo text-xs text-caramel" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-espresso">Satisfait ou rembourse</p>
                    <p className="text-[10px] text-muted">Retours sous 14 jours</p>
                  </div>
                </div>
              </div>

              {/* Moyens de paiement */}
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-center gap-3">
                <span className="text-[10px] text-muted">Paiement par</span>
                <div className="flex items-center gap-2">
                  <i className="fab fa-cc-visa text-xl text-muted/60" />
                  <i className="fab fa-cc-mastercard text-xl text-muted/60" />
                  <i className="fab fa-cc-amex text-xl text-muted/60" />
                  <i className="fab fa-cc-apple-pay text-xl text-muted/60" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ══════════════════════════════════════════════════════
          SOUS LE FOLD - Onglets + Recommandations
          ══════════════════════════════════════════════════════ */}
      <section className="bg-white border-t border-border mt-8">
        <div className="max-w-[1400px] mx-auto px-6">
          {/* Tabs */}
          <div className="flex gap-0 border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-4 px-6 text-sm font-medium transition-colors relative ${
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

          {/* Tab Content */}
          <div className="py-8 max-w-3xl">
            {activeTab === 'description' && (
              <div className="animate-fade-in">
                <h2 className="font-display text-2xl text-espresso mb-4">Un cafe d'exception</h2>
                {product.description.split('\n\n').map((para, i) => (
                  <p key={i} className="text-sm text-muted leading-relaxed mb-4">{para}</p>
                ))}
              </div>
            )}

            {activeTab === 'preparation' && (
              <div className="animate-fade-in">
                <h2 className="font-display text-2xl text-espresso mb-4">Conseils de preparation</h2>
                <div className="text-sm text-muted leading-relaxed space-y-3">
                  {product.preparation.split('\n\n').map((para, i) => (
                    <div key={i}>
                      {para.split('\n').map((line, j) => {
                        const cleaned = line.replace(/\*\*/g, '');
                        if (line.startsWith('- ')) {
                          return (
                            <div key={j} className="flex items-start gap-2 ml-2 mb-2">
                              <i className="fas fa-circle text-[4px] text-caramel mt-2 shrink-0" />
                              <span>{cleaned.slice(2)}</span>
                            </div>
                          );
                        }
                        return <p key={j} className="mb-2">{cleaned}</p>;
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'avis' && (
              <div className="animate-fade-in">
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-center">
                    <div className="price-tag text-4xl text-espresso">{product.rating}</div>
                    <Stars rating={product.rating} size="md" />
                    <p className="text-xs text-muted mt-1">{product.reviewCount} avis</p>
                  </div>
                  <div className="h-16 w-px bg-border" />
                  <div className="flex-1 space-y-1">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const pct = star === 5 ? 72 : star === 4 ? 20 : star === 3 ? 6 : star === 2 ? 2 : 0;
                      return (
                        <div key={star} className="flex items-center gap-2">
                          <span className="text-xs text-muted w-3">{star}</span>
                          <i className="fas fa-star text-[9px] text-caramel" />
                          <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
                            <div className="h-full bg-caramel rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[10px] text-muted w-6 text-right">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {product.reviews.map((review, i) => (
                    <div key={i} className="border-b border-border pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-crema flex items-center justify-center">
                            <span className="text-xs font-semibold text-caramel">{review.author[0]}</span>
                          </div>
                          <span className="text-sm font-medium text-espresso">{review.author}</span>
                        </div>
                        <span className="text-xs text-muted">{review.date}</span>
                      </div>
                      <Stars rating={review.rating} />
                      <p className="text-sm text-muted leading-relaxed mt-2">{review.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Recommandations ── */}
      <section className="py-10 px-6">
        <div className="max-w-[1400px] mx-auto">
          <div className="section-label mb-3">Vous aimerez aussi</div>
          <h2 className="font-display text-2xl text-espresso mb-6">Nos recommandations</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {product.related.map((item) => (
              <div key={item.id} className="product-card group cursor-pointer">
                <div className="product-image-wrapper aspect-[3/4] flex items-center justify-center">
                  <i className="fas fa-mug-hot text-3xl text-caramel/20 product-image-scale" />
                </div>
                <div className="p-4">
                  <p className="text-[10px] text-muted uppercase tracking-wider">{item.origin}</p>
                  <h3 className="font-display text-sm text-espresso mt-0.5">{item.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Stars rating={item.rating} />
                    <span className="text-[10px] text-muted">{item.rating}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="price-tag text-lg text-caramel">{item.price.toFixed(2).replace('.', ',')}&#8364;</span>
                    <button className="btn-add-cart !py-1.5 !px-3 !text-xs">
                      <i className="fas fa-plus text-[10px]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer minimal ── */}
      <footer className="bg-roast text-white/60 py-8 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <span className="font-display text-lg text-white/90">La Brulerie</span>
          <nav className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">CGV</a>
            <a href="#" className="hover:text-white transition-colors">Confidentialite</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
            <a href="#" className="hover:text-white transition-colors">FAQ</a>
          </nav>
          <span>&copy; 2026 La Brulerie. Tous droits reserves.</span>
        </div>
      </footer>
    </div>
  );
}
