'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE K -- Magazine + Bandeau Dark Sticky sous le header
   Le bandeau sombre sticky affiche les specs produit en permanence,
   creant un contraste premium et liberant l'espace fiche produit.
   ================================================================ */

const PRODUCT = {
  name: 'Ethiopie Yirgacheffe',
  tagline: 'Cafe de specialite',
  description:
    'Cultive entre 1800 et 2200 metres d\'altitude dans les montagnes de Yirgacheffe, ce cafe d\'exception revele des notes florales de jasmin et de bergamote, portees par une acidite brillante et un corps soyeux.',
  price: 28.9,
  pricePer100g: 11.56,
  origin: 'Ethiopie',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  variety: 'Arabica Heirloom',
  score: 87,
  roast: 'Medium-Light',
  aromas: ['Jasmin', 'Bergamote', 'Miel', 'Agrumes', 'Cacao'],
  intensity: 6,
  acidity: 8,
  body: 5,
  sweetness: 7,
  formats: [
    { label: '250g', price: 28.9 },
    { label: '500g', price: 52.9 },
    { label: '1kg', price: 98.9 },
  ],
  reviews: {
    count: 127,
    average: 4.7,
  },
};

const SPEC_ITEMS = [
  { icon: 'fa-globe-africa', text: 'Ethiopie \u00b7 Yirgacheffe' },
  { icon: 'fa-mountain', text: '1800-2200m' },
  { icon: 'fa-tint', text: 'Lave' },
  { icon: 'fa-seedling', text: 'Arabica Heirloom' },
  { icon: 'fa-fire', text: 'Medium-Light' },
  { icon: 'fa-award', text: 'SCA 87' },
];

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'text-lg' : size === 'md' ? 'text-base' : 'text-sm';
  return (
    <span className={`inline-flex gap-0.5 ${sizeClass}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fas fa-star ${i <= Math.floor(rating) ? 'text-caramel' : i - 0.5 <= rating ? 'fas fa-star-half-alt text-caramel' : 'text-border'}`}
        />
      ))}
    </span>
  );
}

export default function VarianteKPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentFormat = PRODUCT.formats[selectedFormat];
  const totalPrice = (currentFormat.price * quantity).toFixed(2);

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* -- Bandeau identification variante -- */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gray-800 text-white text-center py-2 text-sm font-semibold tracking-wide">
        <i className="fas fa-thumbtack mr-2" />
        VARIANTE K -- Magazine + Bandeau Dark Sticky
      </div>

      {/* -- Header compact -- */}
      <header className="sticky top-8 z-40 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-[52px]">
            {/* Logo */}
            <a href="#" className="font-display text-xl text-espresso tracking-tight">
              La Brulerie
            </a>

            {/* Nav centre */}
            <nav className="hidden md:flex items-center gap-8">
              {['Cafes', 'Thes', 'Accessoires', 'Coffrets', 'Notre histoire'].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="text-sm font-medium text-muted hover:text-espresso transition-colors relative group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-caramel transition-all group-hover:w-full" />
                </a>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-5">
              <button className="text-muted hover:text-espresso transition-colors">
                <i className="fas fa-search text-lg" />
              </button>
              <button className="text-muted hover:text-espresso transition-colors">
                <i className="fas fa-user text-lg" />
              </button>
              <button className="relative text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg" />
                <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-caramel text-white text-[10px] font-bold flex items-center justify-center">
                  2
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================================
           BANDEAU SPECS DARK STICKY
           Colle sous le header (top-8 + 52px header = ~84px)
           Reste toujours visible au scroll
         ================================================================ */}
      <div className="sticky z-30 bg-espresso text-white py-2" style={{ top: 'calc(2rem + 52px)' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 overflow-x-auto scrollbar-hide">
          <div className="flex items-center justify-center gap-6 lg:gap-8 whitespace-nowrap">
            {SPEC_ITEMS.map((spec, idx) => (
              <div key={spec.icon} className="flex items-center gap-6 lg:gap-8">
                {idx > 0 && (
                  <span className="text-white/20">|</span>
                )}
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <i className={`fas ${spec.icon} text-caramel`} />
                  <span className="text-white/80">{spec.text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* -- Breadcrumb compact -- */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-6 pb-2">
        <nav className="flex items-center gap-2 text-xs text-muted">
          <a href="#" className="hover:text-caramel transition-colors">Accueil</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-caramel transition-colors">Cafes</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <a href="#" className="hover:text-caramel transition-colors">Afrique</a>
          <i className="fas fa-chevron-right text-[8px]" />
          <span className="text-espresso font-medium">{PRODUCT.name}</span>
        </nav>
      </div>

      {/* ================================================================
           HERO : GRID 2 COLONNES -- Texte 60% gauche / Image 40% droite
           Pas de tableau de details (les specs sont dans le bandeau)
         ================================================================ */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">

          {/* ------------ GAUCHE : Contenu compact (60%) ------------ */}
          <div className="lg:col-span-3 space-y-5">

            {/* Section label + H1 */}
            <div>
              <div className="section-label mb-3">
                {PRODUCT.tagline}
              </div>
              <h1 className="font-display text-2xl lg:text-3xl text-espresso leading-tight">
                {PRODUCT.name}
              </h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <StarRating rating={PRODUCT.reviews.average} size="md" />
              <span className="text-sm text-muted">
                {PRODUCT.reviews.average}/5 -- {PRODUCT.reviews.count} avis
              </span>
              <span className="badge badge-forest text-xs">
                <i className="fas fa-award mr-1" />
                SCA {PRODUCT.score}
              </span>
            </div>

            {/* Notes aromatiques chips */}
            <div className="flex flex-wrap gap-2">
              {PRODUCT.aromas.map((aroma) => (
                <span
                  key={aroma}
                  className="px-3 py-1.5 rounded-full text-sm font-medium bg-lait border border-border/60 text-roast hover:border-caramel/40 transition-colors"
                >
                  {aroma}
                </span>
              ))}
            </div>

            {/* Description COURTE (2 lignes max) */}
            <p className="text-sm lg:text-base leading-relaxed text-roast/80 line-clamp-2 max-w-xl">
              {PRODUCT.description}
            </p>

            {/* Separateur fin */}
            <div className="w-12 h-px bg-caramel/30" />

            {/* Prix */}
            <div className="flex items-end gap-3">
              <span className="price-tag text-3xl text-caramel">
                {currentFormat.price.toFixed(2)}EUR
              </span>
              <span className="text-muted text-sm mb-0.5">
                / {currentFormat.label}
              </span>
              <span className="text-xs text-muted mb-1">
                ({PRODUCT.pricePer100g.toFixed(2)}EUR / 100g)
              </span>
            </div>

            {/* Format pills horizontaux */}
            <div className="flex flex-wrap gap-2">
              {PRODUCT.formats.map((format, idx) => (
                <button
                  key={format.label}
                  onClick={() => setSelectedFormat(idx)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    selectedFormat === idx
                      ? 'bg-espresso text-white shadow-md'
                      : 'bg-lait border border-border text-roast hover:border-espresso/30'
                  }`}
                >
                  {format.label}
                  <span className={`ml-1.5 ${selectedFormat === idx ? 'text-white/70' : 'text-muted'}`}>
                    {format.price.toFixed(2)}EUR
                  </span>
                </button>
              ))}
            </div>

            {/* Quantite + CTA + Favori */}
            <div className="flex items-center gap-3">
              {/* Selecteur quantite */}
              <div className="flex items-center border border-border rounded-full overflow-hidden bg-lait">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fas fa-minus text-xs" />
                </button>
                <span className="w-10 text-center font-semibold text-espresso text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-11 h-11 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                >
                  <i className="fas fa-plus text-xs" />
                </button>
              </div>

              {/* CTA */}
              <button
                onClick={handleAddToCart}
                className={`flex-1 btn-primary-lg text-sm py-3 ${addedToCart ? '!bg-forest !shadow-none' : ''}`}
                style={addedToCart ? { background: '#2D5A4A' } : {}}
              >
                {addedToCart ? (
                  <>
                    <i className="fas fa-check" />
                    Ajoute au panier
                  </>
                ) : (
                  <>
                    <i className="fas fa-shopping-bag" />
                    Ajouter au panier -- {totalPrice}EUR
                  </>
                )}
              </button>

              {/* Wishlist */}
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                  isWishlisted
                    ? 'bg-burgundy/10 border-burgundy/30 text-burgundy'
                    : 'border-border text-muted hover:text-burgundy hover:border-burgundy/30'
                }`}
              >
                <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart`} />
              </button>
            </div>

            {/* Reassurance */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="flex items-center gap-2.5 text-xs text-muted">
                <i className="fas fa-truck text-caramel/70" />
                <span>Livraison offerte des 50EUR</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-muted">
                <i className="fas fa-undo text-caramel/70" />
                <span>Retour gratuit sous 14 jours</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-muted">
                <i className="fas fa-shield-alt text-caramel/70" />
                <span>Paiement 100% securise</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-muted">
                <i className="fas fa-coffee text-caramel/70" />
                <span>Torrefie a la commande</span>
              </div>
            </div>
          </div>

          {/* ------------ DROITE : Image portrait sticky (40%) ------------ */}
          <div className="lg:col-span-2">
            <div className="lg:sticky" style={{ top: 'calc(2rem + 52px + 36px + 16px)' }}>
              {/* Image principale portrait */}
              <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-medium bg-gradient-to-b from-crema to-[#ebe3d9] flex flex-col items-center justify-center relative group">
                <i className="fas fa-mug-hot text-6xl text-caramel/20 mb-4 group-hover:scale-110 transition-transform duration-500" />
                <span className="text-sm text-caramel/30 font-medium">Photo du produit</span>

                {/* Badge SCA */}
                <div className="absolute top-4 left-4 bg-lait/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-semibold text-forest shadow-soft">
                  <i className="fas fa-leaf mr-1" />
                  SCA {PRODUCT.score}
                </div>

                {/* Badge wishlist mobile */}
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center lg:hidden transition-all ${
                    isWishlisted
                      ? 'bg-burgundy text-white'
                      : 'bg-lait/90 backdrop-blur-sm text-muted shadow-soft'
                  }`}
                >
                  <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart text-sm`} />
                </button>
              </div>

              {/* Miniatures grille 3 colonnes */}
              <div className="grid grid-cols-3 gap-3 mt-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      i === 1 ? 'border-caramel shadow-soft' : 'border-transparent hover:border-border'
                    }`}
                  >
                    <div className="w-full h-full bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center">
                      <i className={`fas ${i === 1 ? 'fa-mug-hot' : i === 2 ? 'fa-seedling' : 'fa-mortar-pestle'} text-lg text-caramel/25`} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Encart confiance editorial */}
              <div className="mt-5 p-4 bg-lait rounded-xl border border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-forest/10 flex items-center justify-center">
                    <i className="fas fa-certificate text-forest text-sm" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-espresso">Fraicheur garantie</div>
                    <div className="text-xs text-muted">Torrefie le 14 fev. 2026</div>
                  </div>
                </div>
                <p className="text-xs text-muted leading-relaxed">
                  Ce lot a ete torrefie il y a moins de 5 jours. Nous recommandons une degustation dans les 4 semaines suivant la reception.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* -- Footer minimal -- */}
      <footer className="bg-roast text-white/60 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center text-sm">
          <span className="font-display text-lg text-white/80">La Brulerie</span>
          <p className="mt-2">Page de test -- Variante K : Magazine + Bandeau Dark Sticky</p>
        </div>
      </footer>

      {/* -- Sticky mobile add-to-cart -- */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden bg-lait/95 backdrop-blur-md border-t border-border px-4 py-3 safe-area-bottom z-40">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-lg text-caramel">{currentFormat.price.toFixed(2)}EUR</div>
            <div className="text-xs text-muted">{currentFormat.label}</div>
          </div>
          <button
            onClick={handleAddToCart}
            className="flex-1 btn-primary-lg text-sm py-3"
            style={addedToCart ? { background: '#2D5A4A' } : {}}
          >
            {addedToCart ? (
              <>
                <i className="fas fa-check" />
                Ajoute
              </>
            ) : (
              <>
                <i className="fas fa-shopping-bag" />
                Ajouter au panier
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
