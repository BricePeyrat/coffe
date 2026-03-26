'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE G -- Editorial + Floating CTA
   Layout magazine (texte 60% / image 40%) avec barre d'achat
   sticky en bas, toujours visible quel que soit le scroll.
   ================================================================ */

// --------------- DATA ---------------

const product = {
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Cafe de specialite',
  origin: 'Ethiopie',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  variety: 'Arabica Heirloom',
  roast: 'Medium-Light',
  score: 87,
  rating: 4.6,
  reviewCount: 127,
  price: { '250g': 14.9, '500g': 26.9, '1kg': 49.9 } as Record<string, number>,
  notes: ['Jasmin', 'Bergamote', 'Peche blanche', 'Miel', 'Acidite vive'],
  tasting: [
    { label: 'Intensite', value: 4, max: 6 },
    { label: 'Acidite', value: 5, max: 6 },
    { label: 'Corps', value: 3, max: 6 },
    { label: 'Douceur', value: 4, max: 6 },
  ],
  description: [
    "Ne dans les hautes terres luxuriantes de la region de Yirgacheffe, ce cafe d'exception incarne l'essence meme du terroir ethiopien. Cultive entre 1800 et 2200 metres d'altitude par des cooperatives familiales, chaque cerise est cueillie a la main a parfaite maturite, puis lavee selon des methodes ancestrales qui revelent une complexite aromatique incomparable.",
    "En tasse, c'est une explosion florale qui vous accueille : des notes de jasmin et de bergamote dansent avec une peche blanche juteuse, tandis qu'un voile de miel dore vient adoucir une acidite vive et cristalline. La finale, longue et elegante, laisse un souvenir persistant de fleurs blanches et d'agrumes delicats.",
    "Ce lot, issu de la derniere recolte, a ete torrefie en micro-lot dans notre atelier parisien. Une torrefaction medium-light qui preserve toute la subtilite du terroir et offre un profil ideal aussi bien en methode douce (V60, Chemex) qu'en espresso pour les amateurs de shots fruites.",
  ],
  preparation: {
    v60: { dose: '15g', eau: '250ml', temperature: '92-94 C', temps: '2:30 - 3:00 min', mouture: 'Moyenne-fine' },
    espresso: { dose: '18g', eau: '36ml', temperature: '93 C', temps: '25-30s', mouture: 'Fine' },
  },
  reviews: [
    { author: 'Marie L.', rating: 5, date: '12 jan. 2026', text: "Un cafe exceptionnel, les notes florales sont incroyables. Je le prepare en V60 chaque matin et c'est un pur bonheur." },
    { author: 'Thomas D.', rating: 4, date: '8 jan. 2026', text: "Tres bon cafe, la torrefaction est parfaite. Peut-etre un poil trop acide pour mon gout en espresso, mais sublime en filtre." },
    { author: 'Sophie M.', rating: 5, date: '3 jan. 2026', text: "Mon cafe prefere de La Brulerie. Le profil aromatique est d'une finesse rare, on sent vraiment le terroir ethiopien." },
  ],
};

const formats = ['250g', '500g', '1kg'];
const thumbnails = [0, 1, 2];

// --------------- HELPERS ---------------

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fa-star text-sm ${i <= Math.round(rating) ? 'fas text-caramel' : 'far text-border'}`}
        />
      ))}
    </span>
  );
}

function TastingBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = (value / max) * 100;
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-xs text-muted shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-border/50 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, var(--caramel), var(--copper))',
          }}
        />
      </div>
      <span className="text-xs font-semibold text-espresso w-8 text-right">
        {value}/{max}
      </span>
    </div>
  );
}

// --------------- PAGE ---------------

export default function VarianteG() {
  const [selectedFormat, setSelectedFormat] = useState('250g');
  const [quantity, setQuantity] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [activeTab, setActiveTab] = useState<'preparation' | 'avis'>('preparation');
  const [activeThumb, setActiveThumb] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentPrice = product.price[selectedFormat];

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* ──────── BANDEAU ID ──────── */}
      <div className="bg-rose-600 text-white text-center text-xs font-semibold py-1.5 tracking-wide">
        <i className="fas fa-shopping-cart mr-1.5" />
        VARIANTE G — Editorial + Floating CTA
      </div>

      {/* ──────── HEADER COMPACT (52px) ──────── */}
      <header className="h-[52px] bg-white/90 backdrop-blur-md border-b border-border sticky top-0 z-40 flex items-center px-4 lg:px-8">
        <a href="#" className="font-display text-lg text-espresso tracking-tight">
          La Brulerie
        </a>
        <nav className="hidden md:flex items-center gap-6 ml-8 text-sm text-muted">
          <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
          <a href="#" className="hover:text-espresso transition-colors">Thes</a>
          <a href="#" className="hover:text-espresso transition-colors">Accessoires</a>
        </nav>
        <div className="ml-auto flex items-center gap-4 text-muted">
          <button className="hover:text-espresso transition-colors">
            <i className="fas fa-search" />
          </button>
          <button className="hover:text-espresso transition-colors">
            <i className="fas fa-user" />
          </button>
          <button className="hover:text-espresso transition-colors relative">
            <i className="fas fa-shopping-bag" />
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-caramel text-white text-[10px] flex items-center justify-center font-bold">
              2
            </span>
          </button>
        </div>
      </header>

      {/* ──────── BANDEAU DETAILS ──────── */}
      <div className="w-full bg-crema border-y border-border py-2.5">
        <div className="flex items-center justify-center gap-4 md:gap-6 text-xs text-muted flex-wrap px-4">
          <span><span className="text-caramel mr-1">&#127758;</span>Ethiopie &middot; Yirgacheffe</span>
          <span className="hidden sm:inline text-border">|</span>
          <span><span className="text-caramel mr-1">&#9968;&#65039;</span>1800-2200m</span>
          <span className="hidden sm:inline text-border">|</span>
          <span><span className="text-caramel mr-1">&#128167;</span>Lave</span>
          <span className="hidden sm:inline text-border">|</span>
          <span><span className="text-caramel mr-1">&#129467;</span>Arabica Heirloom</span>
          <span className="hidden sm:inline text-border">|</span>
          <span><span className="text-caramel mr-1">&#128293;</span>Medium-Light</span>
        </div>
      </div>

      {/* ──────── BREADCRUMB ──────── */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-4 pb-1">
        <nav className="flex items-center gap-1.5 text-xs text-muted">
          <a href="#" className="hover:text-espresso transition-colors">Accueil</a>
          <i className="fas fa-chevron-right text-[9px]" />
          <a href="#" className="hover:text-espresso transition-colors">Cafes</a>
          <i className="fas fa-chevron-right text-[9px]" />
          <span className="text-espresso font-medium">Ethiopie Yirgacheffe</span>
        </nav>
      </div>

      {/* ──────── CONTENU EDITORIAL ──────── */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 pb-28">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">

          {/* ── GAUCHE : editorial aere (col-span-3) ── */}
          <div className="lg:col-span-3 space-y-8">
            {/* Label + titre */}
            <div className="space-y-3">
              <span className="section-label">{product.subtitle}</span>
              <h1 className="font-display text-3xl lg:text-4xl text-espresso leading-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-3">
                <Stars rating={product.rating} />
                <span className="text-sm text-muted">
                  {product.rating} ({product.reviewCount} avis)
                </span>
              </div>
            </div>

            {/* Description storytelling */}
            <div className="space-y-5">
              {product.description.map((p, i) => (
                <p key={i} className="text-lg leading-relaxed text-muted">
                  {p}
                </p>
              ))}
            </div>

            {/* Notes aromatiques */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-espresso uppercase tracking-wider">
                Notes aromatiques
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.notes.map((note) => (
                  <span
                    key={note}
                    className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-white border border-border text-espresso hover:border-caramel hover:text-caramel transition-colors cursor-default"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            {/* Barres de degustation */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-espresso uppercase tracking-wider">
                Profil de degustation
              </h3>
              <div className="space-y-3 max-w-md">
                {product.tasting.map((t) => (
                  <TastingBar key={t.label} {...t} />
                ))}
              </div>
            </div>

            {/* Onglets inline */}
            <div>
              <div className="flex items-center gap-1 border-b border-border">
                <button
                  onClick={() => setActiveTab('preparation')}
                  className={`px-5 py-3 text-sm font-semibold transition-colors relative ${
                    activeTab === 'preparation'
                      ? 'text-espresso'
                      : 'text-muted hover:text-espresso'
                  }`}
                >
                  Preparation
                  {activeTab === 'preparation' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel rounded-full" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('avis')}
                  className={`px-5 py-3 text-sm font-semibold transition-colors relative ${
                    activeTab === 'avis'
                      ? 'text-espresso'
                      : 'text-muted hover:text-espresso'
                  }`}
                >
                  Avis ({product.reviewCount})
                  {activeTab === 'avis' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel rounded-full" />
                  )}
                </button>
              </div>

              {/* Contenu onglets */}
              <div className="pt-6">
                {activeTab === 'preparation' && (
                  <div className="grid sm:grid-cols-2 gap-6 animate-fade-in">
                    {/* V60 */}
                    <div className="bg-white rounded-2xl p-5 border border-border">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="w-8 h-8 rounded-full bg-crema flex items-center justify-center text-caramel text-sm">
                          <i className="fas fa-filter" />
                        </span>
                        <h4 className="font-semibold text-espresso">V60 / Filtre</h4>
                      </div>
                      <div className="space-y-2.5 text-sm">
                        {Object.entries(product.preparation.v60).map(([k, v]) => (
                          <div key={k} className="flex justify-between">
                            <span className="text-muted capitalize">{k}</span>
                            <span className="font-medium text-espresso">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Espresso */}
                    <div className="bg-white rounded-2xl p-5 border border-border">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="w-8 h-8 rounded-full bg-crema flex items-center justify-center text-caramel text-sm">
                          <i className="fas fa-coffee" />
                        </span>
                        <h4 className="font-semibold text-espresso">Espresso</h4>
                      </div>
                      <div className="space-y-2.5 text-sm">
                        {Object.entries(product.preparation.espresso).map(([k, v]) => (
                          <div key={k} className="flex justify-between">
                            <span className="text-muted capitalize">{k}</span>
                            <span className="font-medium text-espresso">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'avis' && (
                  <div className="space-y-5 animate-fade-in">
                    {product.reviews.map((r, i) => (
                      <div key={i} className="bg-white rounded-2xl p-5 border border-border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-crema flex items-center justify-center text-sm font-semibold text-caramel">
                              {r.author.charAt(0)}
                            </span>
                            <span className="font-semibold text-sm text-espresso">{r.author}</span>
                          </div>
                          <span className="text-xs text-muted">{r.date}</span>
                        </div>
                        <Stars rating={r.rating} />
                        <p className="mt-2 text-sm text-muted leading-relaxed">{r.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── DROITE : image sticky (col-span-2) ── */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-[120px] space-y-4">
              {/* Image principale */}
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-medium">
                <div className="absolute inset-0 bg-gradient-to-br from-crema to-[#ebe3d9] flex items-center justify-center">
                  <i className="fas fa-seedling text-6xl text-caramel/30" />
                </div>
                {/* Badges overlay */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <span className="badge badge-forest text-xs">
                    <i className="fas fa-leaf mr-1" />
                    Bio
                  </span>
                  <span className="badge bg-white/90 backdrop-blur text-espresso text-xs shadow-sm">
                    <i className="fas fa-award mr-1 text-caramel" />
                    Score {product.score}
                  </span>
                </div>
                {/* Favoris */}
                <button
                  onClick={() => setIsFav(!isFav)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                >
                  <i className={`${isFav ? 'fas' : 'far'} fa-heart text-sm ${isFav ? 'text-red-500' : 'text-muted'}`} />
                </button>
              </div>

              {/* Miniatures */}
              <div className="flex gap-2">
                {thumbnails.map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveThumb(t)}
                    className={`flex-1 aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      activeThumb === t
                        ? 'border-caramel shadow-sm'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-crema to-[#ebe3d9] flex items-center justify-center">
                      <i className="fas fa-image text-caramel/25 text-sm" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ══════════════════════════════════════════════════════════
         BARRE STICKY EN BAS - Toujours visible
         ══════════════════════════════════════════════════════════ */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] safe-area-bottom">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3">

          {/* ── DESKTOP ── */}
          <div className="hidden md:flex items-center justify-between gap-6">
            {/* Gauche : nom + format */}
            <div className="shrink-0">
              <span className="font-display text-lg text-espresso">{product.name}</span>
              <span className="ml-2 text-xs text-muted">{selectedFormat}</span>
            </div>

            {/* Centre : format pills */}
            <div className="hidden lg:flex items-center gap-2">
              {formats.map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFormat(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedFormat === f
                      ? 'bg-espresso text-white shadow-sm'
                      : 'bg-crema text-muted hover:text-espresso hover:bg-white border border-border'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Droite : prix + quantite + CTA + fav */}
            <div className="flex items-center gap-4 shrink-0">
              <span className="price-tag text-2xl text-caramel">
                {currentPrice.toFixed(2)}&euro;
              </span>

              {/* Quantite */}
              <div className="flex items-center border border-border rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fas fa-minus text-xs" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-espresso">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fas fa-plus text-xs" />
                </button>
              </div>

              {/* CTA */}
              <button
                onClick={handleAddToCart}
                className={`btn-primary !py-2.5 px-6 whitespace-nowrap ${
                  addedToCart ? '!bg-forest !shadow-none' : ''
                }`}
                style={addedToCart ? { background: 'var(--forest)', boxShadow: 'none' } : {}}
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
                onClick={() => setIsFav(!isFav)}
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:border-caramel transition-colors"
              >
                <i className={`${isFav ? 'fas' : 'far'} fa-heart text-sm ${isFav ? 'text-red-500' : 'text-muted'}`} />
              </button>
            </div>
          </div>

          {/* ── MOBILE ── */}
          <div className="flex md:hidden items-center justify-between gap-3">
            {/* Prix */}
            <div className="shrink-0">
              <span className="price-tag text-xl text-caramel">
                {currentPrice.toFixed(2)}&euro;
              </span>
              <span className="block text-[10px] text-muted -mt-0.5">{selectedFormat}</span>
            </div>

            {/* Format mobile select */}
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="h-10 px-3 rounded-full border border-border text-sm text-espresso bg-white focus:border-caramel focus:outline-none"
            >
              {formats.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>

            {/* CTA mobile */}
            <button
              onClick={handleAddToCart}
              className={`btn-primary !py-2.5 px-5 whitespace-nowrap text-sm flex-1 max-w-[200px] ${
                addedToCart ? '!bg-forest !shadow-none' : ''
              }`}
              style={addedToCart ? { background: 'var(--forest)', boxShadow: 'none' } : {}}
            >
              {addedToCart ? (
                <>
                  <i className="fas fa-check" />
                  Ajoute
                </>
              ) : (
                <>
                  <i className="fas fa-shopping-bag" />
                  Ajouter
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
