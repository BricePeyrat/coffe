'use client';

import { useState } from 'react';
import Link from 'next/link';

/* ================================================================
   VARIANTE N - "Hero Immersif + Card Trois Zones"
   Meme concept que H (hero sombre + card flottante) MAIS la card
   est organisee en 3 ZONES distinctes au lieu de 2 colonnes.
   Zone 1 : Image (col-span-5)
   Zone 2 : Infos & Degustation (col-span-3)
   Zone 3 : Achat (col-span-4) avec fond distinct
   ================================================================ */

// ---------- MOCK DATA ----------
const product = {
  id: 42,
  name: 'Ethiopie Yirgacheffe',
  subtitle: 'Torrefaction artisanale de specialite',
  origin: 'Ethiopie',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  varietal: 'Arabica',
  roast: 'Medium-Light',
  score: 87,
  rating: 4.8,
  reviewCount: 127,
  description:
    'Un cafe d\'exception aux notes florales et fruitees, cultive en altitude dans la region mythique de Yirgacheffe. Chaque tasse revele une complexite aromatique rare.',
  longDescription:
    'Le Yirgacheffe est considere comme l\'un des plus grands cafes au monde. Cultive entre 1800 et 2200 metres d\'altitude par de petits producteurs, ce cafe beneficie d\'un terroir unique. Le processus de lavage revele une purete aromatique exceptionnelle.\n\nEn tasse, vous decouvrirez des notes florales delicates de jasmin et de fleur d\'oranger, accompagnees d\'une acidite vive rappelant la bergamote et les agrumes. La finale est longue, elegante, avec une douceur naturelle qui rappelle le miel d\'acacia.\n\nTorrefie en small batch dans notre atelier, ce cafe est ideal pour les methodes douces : V60, Chemex, AeroPress.',
  aromas: ['Jasmin', 'Bergamote', 'Fruits rouges', 'Miel'],
  intensity: 6,
  acidity: 8,
  body: 5,
  sweetness: 7,
  isBio: true,
  formats: [
    { label: '250g', price: 28.9, pricePerKg: 115.6 },
    { label: '500g', price: 52.9, pricePerKg: 105.8 },
    { label: '1kg', price: 98.9, pricePerKg: 98.9 },
  ],
  inStock: true,
  images: [null, null, null, null],
  reviews: [
    { author: 'Marie L.', rating: 5, date: '12 fev. 2026', text: 'Un cafe exceptionnel, les notes de jasmin sont incroyables. Je recommande en V60.' },
    { author: 'Thomas D.', rating: 5, date: '28 jan. 2026', text: 'Excellente torrefaction, on sent vraiment le terroir. Livraison rapide.' },
    { author: 'Sophie M.', rating: 4, date: '15 jan. 2026', text: 'Tres bon cafe, acidite agreable. Un peu cher mais la qualite est la.' },
  ],
};

const recommendations = [
  { id: 1, name: 'Kenya Nyeri AA', origin: 'Kenya', price: 26.9, rating: 4.7 },
  { id: 2, name: 'Guatemala Antigua', origin: 'Guatemala', price: 24.9, rating: 4.6 },
  { id: 3, name: 'Colombie Huila', origin: 'Colombie', price: 22.9, rating: 4.5 },
  { id: 4, name: 'Costa Rica Tarrazu', origin: 'Costa Rica', price: 27.9, rating: 4.8 },
];

// ---------- HELPERS ----------
function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fa-star ${i <= Math.floor(rating) ? 'fas text-caramel' : i - 0.5 <= rating ? 'fas text-caramel' : 'far text-border'}`}
        />
      ))}
    </span>
  );
}

function TasteBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{label}</span>
        <span className="text-xs font-medium text-espresso">{value}/10</span>
      </div>
      <div className="h-1.5 w-full bg-border/50 rounded-full overflow-hidden">
        <div
          className="h-full bg-caramel rounded-full transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
    </div>
  );
}

// ---------- MAIN COMPONENT ----------
export default function VarianteNProductPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  const currentFormat = product.formats[selectedFormat];

  // Header scroll effect
  if (typeof window !== 'undefined') {
    if (!isScrolled) {
      window.addEventListener('scroll', function handler() {
        if (window.scrollY > 60) {
          setIsScrolled(true);
        }
      }, { once: true });
    }
  }

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <div className="min-h-screen bg-crema">
      {/* ========== BANDEAU ID ========== */}
      <div className="bg-cyan-700 text-white text-center py-2 px-4 text-xs font-semibold tracking-wider relative z-50">
        VARIANTE N -- Hero + Card Trois Zones
      </div>

      {/* ========== HEADER COMPACT (52px) ========== */}
      <header
        className={`sticky top-0 z-40 h-[52px] flex items-center justify-between px-6 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-border/50'
            : 'bg-transparent'
        }`}
      >
        <Link href="/" className="font-display text-xl tracking-tight text-espresso">
          La Brulerie
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {['Cafes', 'Thes', 'Accessoires', 'Coffrets'].map((item) => (
            <a
              key={item}
              href="#"
              className={`text-sm font-medium transition-colors hover:text-caramel ${
                isScrolled ? 'text-espresso' : 'text-white/90 hover:text-white'
              }`}
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            className={`text-lg transition-colors ${isScrolled ? 'text-espresso hover:text-caramel' : 'text-white/90 hover:text-white'}`}
            aria-label="Rechercher"
          >
            <i className="fas fa-search" />
          </button>
          <button
            className={`text-lg transition-colors ${isScrolled ? 'text-espresso hover:text-caramel' : 'text-white/90 hover:text-white'}`}
            aria-label="Compte"
          >
            <i className="fas fa-user" />
          </button>
          <button
            className={`text-lg transition-colors relative ${isScrolled ? 'text-espresso hover:text-caramel' : 'text-white/90 hover:text-white'}`}
            aria-label="Panier"
          >
            <i className="fas fa-shopping-bag" />
            <span className="absolute -top-1.5 -right-2 bg-caramel text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              2
            </span>
          </button>
        </div>
      </header>

      {/* ========== HERO IMMERSIF (260px) ========== */}
      <section className="h-[260px] bg-gradient-to-br from-espresso via-roast to-espresso/80 relative overflow-hidden">
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'1\'/%3E%3C/g%3E%3C/svg%3E")',
        }} />

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          {/* H1 */}
          <h1 className="font-display text-4xl text-white mb-2 tracking-tight">
            {product.name}
          </h1>

          {/* Sous-titre */}
          <p className="text-white/60 text-sm mb-5">
            {product.subtitle}
          </p>

          {/* Specs en badges pills separes */}
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { icon: 'fa-globe-africa', text: product.origin },
              { icon: 'fa-mountain', text: product.altitude },
              { icon: 'fa-tint', text: product.process },
              { icon: 'fa-seedling', text: product.varietal },
              { icon: 'fa-fire', text: product.roast },
              { icon: 'fa-mug-hot', text: `Score ${product.score}` },
            ].map((spec) => (
              <span
                key={spec.text}
                className="flex items-center gap-1.5 bg-white/10 backdrop-blur border border-white/10 rounded-full px-3 py-1.5"
              >
                <i className={`fas ${spec.icon} text-caramel text-[10px]`} />
                <span className="text-white text-xs">{spec.text}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CARD FLOTTANTE TROIS ZONES ========== */}
      <div className="-mt-12 relative z-10 px-4 mb-12">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-strong overflow-hidden animate-fade-in">
          <div className="grid lg:grid-cols-12">

            {/* ═══ ZONE 1 — Image (col-span-5) ═══ */}
            <div className="lg:col-span-5 p-4">
              {/* Image principale */}
              <div className="relative aspect-square w-full rounded-2xl bg-crema flex items-center justify-center overflow-hidden">
                <div className="text-center text-muted">
                  <i className="fas fa-image text-4xl mb-2 opacity-30" />
                  <p className="text-sm opacity-50">Photo du produit</p>
                </div>

                {/* Badge Bio */}
                {product.isBio && (
                  <span className="absolute top-3 left-3 badge badge-forest text-[11px]">
                    <i className="fas fa-leaf mr-1 text-[9px]" />
                    BIO
                  </span>
                )}
              </div>

              {/* 4 Miniatures */}
              <div className="flex gap-2 mt-3">
                {product.images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedThumb(idx)}
                    className={`flex-1 aspect-square rounded-xl bg-crema flex items-center justify-center transition-all ${
                      selectedThumb === idx
                        ? 'ring-2 ring-caramel ring-offset-2'
                        : 'hover:ring-1 hover:ring-border'
                    }`}
                    aria-label={`Vue ${idx + 1}`}
                  >
                    <i className="fas fa-image text-muted/30 text-xs" />
                  </button>
                ))}
              </div>
            </div>

            {/* ═══ ZONE 2 — Infos & Degustation (col-span-3) ═══ */}
            <div className="lg:col-span-3 p-6 lg:border-x border-border">
              {/* A propos */}
              <h2 className="font-display text-lg text-espresso mb-3">A propos</h2>
              <p className="text-sm text-muted leading-relaxed line-clamp-4 mb-5">
                {product.description}
              </p>

              {/* Notes aromatiques en chips */}
              <div className="mb-5">
                <h3 className="text-xs font-semibold text-espresso uppercase tracking-wider mb-2.5">
                  Notes aromatiques
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {product.aromas.map((aroma) => (
                    <span
                      key={aroma}
                      className="bg-crema rounded-full px-2.5 py-1 text-xs font-medium text-espresso"
                    >
                      {aroma}
                    </span>
                  ))}
                </div>
              </div>

              {/* Barres de degustation */}
              <div className="mb-5">
                <h3 className="text-xs font-semibold text-espresso uppercase tracking-wider mb-2.5">
                  Profil gustatif
                </h3>
                <div className="space-y-2.5">
                  <TasteBar label="Intensite" value={product.intensity} />
                  <TasteBar label="Acidite" value={product.acidity} />
                  <TasteBar label="Corps" value={product.body} />
                  <TasteBar label="Douceur" value={product.sweetness} />
                </div>
              </div>

              {/* Preparation recommandee */}
              <div>
                <h3 className="text-xs font-semibold text-espresso uppercase tracking-wider mb-2.5">
                  Preparation recommandee
                </h3>
                <div className="flex gap-2">
                  {[
                    { icon: 'fa-flask', label: 'V60' },
                    { icon: 'fa-coffee', label: 'Espresso' },
                    { icon: 'fa-wine-glass-alt', label: 'Chemex' },
                  ].map((method) => (
                    <div
                      key={method.label}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="w-9 h-9 rounded-full bg-crema flex items-center justify-center">
                        <i className={`fas ${method.icon} text-caramel text-xs`} />
                      </div>
                      <span className="text-[10px] text-muted">{method.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ═══ ZONE 3 — Achat (col-span-4) ═══ */}
            <div className="lg:col-span-4 p-6 bg-crema/30 lg:rounded-r-3xl flex flex-col">
              {/* Prix */}
              <div className="mb-1">
                <div className="flex items-baseline gap-2">
                  <span className="price-tag text-3xl text-caramel">
                    {currentFormat.price.toFixed(2)}&euro;
                  </span>
                  <span className="text-sm text-muted">/{currentFormat.label}</span>
                </div>
                <span className="text-xs text-muted">
                  soit {currentFormat.pricePerKg.toFixed(2)}&euro;/kg
                </span>
              </div>

              {/* Rating compact */}
              <div className="flex items-center gap-2 mb-4 mt-2">
                <Stars rating={product.rating} size="text-xs" />
                <span className="text-xs font-medium text-espresso">{product.rating}</span>
                <span className="text-xs text-muted">({product.reviewCount} avis)</span>
              </div>

              {/* Format pills verticaux (empiles, w-full) */}
              <div className="space-y-2 mb-4">
                {product.formats.map((format, idx) => (
                  <button
                    key={format.label}
                    onClick={() => setSelectedFormat(idx)}
                    className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all text-center ${
                      selectedFormat === idx
                        ? 'bg-espresso text-white shadow-sm'
                        : 'bg-white text-espresso border border-border hover:border-caramel/30'
                    }`}
                  >
                    {format.label}
                    <span className={`ml-2 text-xs ${selectedFormat === idx ? 'text-white/70' : 'text-muted'}`}>
                      {format.price.toFixed(2)}&euro;
                    </span>
                  </button>
                ))}
              </div>

              {/* Stock */}
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 bg-success rounded-full" />
                <span className="text-xs text-success font-medium">En stock</span>
              </div>

              {/* Quantite + CTA */}
              <div className="flex gap-3 mb-3">
                <div className="flex items-center border border-border rounded-full overflow-hidden shrink-0 bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-11 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                    aria-label="Diminuer la quantite"
                  >
                    <i className="fas fa-minus text-xs" />
                  </button>
                  <span className="w-8 text-center font-semibold text-sm text-espresso">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-11 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                    aria-label="Augmenter la quantite"
                  >
                    <i className="fas fa-plus text-xs" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className={`btn-primary w-full !py-3.5 text-sm ${addedToCart ? '!bg-success !shadow-none' : ''}`}
                  style={addedToCart ? { background: '#059669', boxShadow: 'none' } : undefined}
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
              </div>

              {/* Favoris */}
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="btn-secondary w-full text-sm"
              >
                <i className={`${isFavorite ? 'fas' : 'far'} fa-heart ${isFavorite ? 'text-burgundy' : ''}`} />
                {isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
              </button>

              {/* Separateur */}
              <div className="border-t border-border my-4" />

              {/* Reassurance empilee */}
              <div className="space-y-3 mb-4">
                {[
                  { icon: 'fa-truck', text: 'Livraison offerte des 50\u20ac' },
                  { icon: 'fa-shield-alt', text: 'Paiement 100% securise' },
                  { icon: 'fa-undo', text: 'Retour gratuit sous 14j' },
                ].map((item) => (
                  <div key={item.icon} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
                      <i className={`fas ${item.icon} text-caramel text-xs`} />
                    </div>
                    <span className="text-xs text-muted">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* Icones paiement */}
              <div className="flex items-center gap-2 mt-auto">
                <span className="text-[10px] text-muted mr-1">Paiements :</span>
                {['cc-visa', 'cc-mastercard', 'cc-amex'].map((icon) => (
                  <i key={icon} className={`fab fa-${icon} text-muted/50 text-lg`} />
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ========== ONGLETS SOUS LE FOLD ========== */}
      <section className="max-w-6xl mx-auto px-4 mb-16">
        {/* Tab headers */}
        <div className="flex border-b border-border mb-8">
          {([
            { key: 'description', label: 'Description complete' },
            { key: 'reviews', label: `Avis (${product.reviewCount})` },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 text-sm font-medium transition-colors relative ${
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
          {/* --- Description --- */}
          {activeTab === 'description' && (
            <div className="grid lg:grid-cols-5 gap-8">
              <div className="lg:col-span-3">
                <h3 className="font-display text-2xl text-espresso mb-4">A propos de ce cafe</h3>
                {product.longDescription.split('\n\n').map((p, i) => (
                  <p key={i} className="text-muted text-sm leading-relaxed mb-4">{p}</p>
                ))}
              </div>
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl p-6 border border-border/50">
                  <h4 className="font-semibold text-espresso text-sm mb-4 uppercase tracking-wider">
                    Fiche technique
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {[
                      ['Origine', product.origin],
                      ['Region', product.region],
                      ['Altitude', product.altitude],
                      ['Procede', product.process],
                      ['Variete', product.varietal],
                      ['Torrefaction', product.roast],
                      ['Score', `${product.score}/100`],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <span className="text-muted text-xs">{label}</span>
                        <p className="font-medium text-espresso">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- Avis --- */}
          {activeTab === 'reviews' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-display text-2xl text-espresso">Avis clients</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Stars rating={product.rating} size="text-base" />
                    <span className="text-lg font-semibold text-espresso">{product.rating}/5</span>
                    <span className="text-sm text-muted">sur {product.reviewCount} avis</span>
                  </div>
                </div>
                <button className="btn-secondary text-sm">
                  <i className="fas fa-pen" />
                  Donner mon avis
                </button>
              </div>

              <div className="space-y-4">
                {product.reviews.map((review, idx) => (
                  <div key={idx} className="bg-white rounded-2xl p-5 border border-border/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-caramel/10 flex items-center justify-center">
                          <span className="text-xs font-semibold text-caramel">
                            {review.author.split(' ').map(w => w[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-espresso">{review.author}</span>
                          <Stars rating={review.rating} size="text-xs" />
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
      </section>

      {/* ========== RECOMMANDATIONS ========== */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl text-espresso">Vous aimerez aussi</h2>
          <a href="#" className="text-sm font-medium text-caramel hover:text-copper transition-colors">
            Voir tout <i className="fas fa-arrow-right text-xs ml-1" />
          </a>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.map((rec) => (
            <div key={rec.id} className="product-card group cursor-pointer">
              <div className="product-image-wrapper aspect-square flex items-center justify-center">
                <div className="text-center text-muted product-image-scale">
                  <i className="fas fa-image text-2xl opacity-20" />
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-muted mb-1">{rec.origin}</p>
                <h3 className="font-semibold text-sm text-espresso mb-1 group-hover:text-caramel transition-colors">
                  {rec.name}
                </h3>
                <div className="flex items-center gap-1 mb-2">
                  <Stars rating={rec.rating} size="text-[10px]" />
                  <span className="text-[10px] text-muted">{rec.rating}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="price-tag text-lg text-caramel">{rec.price.toFixed(2)}&euro;</span>
                  <button className="btn-add-cart !px-3 !py-1.5 !text-xs" aria-label="Ajouter au panier">
                    <i className="fas fa-plus" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
