'use client';

import { useState } from 'react';
import Link from 'next/link';

/* ================================================================
   VARIANTE H - "Immersive Hero + Card"
   Inspiration : Apple product pages, whisky premium sites
   Hero sombre avec specs, card blanche flottante pour la zone d'achat
   ================================================================ */

// ---------- MOCK DATA ----------
const product = {
  id: 42,
  name: 'Ethiopie Yirgacheffe',
  tagline: 'Cafe de specialite',
  origin: 'Ethiopie',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  varietal: 'Arabica Heirloom',
  roast: 'Medium-Light',
  rating: 4.8,
  reviewCount: 127,
  description:
    'Un cafe d\'exception aux notes florales et fruitees, cultive en altitude dans la region mythique de Yirgacheffe. Chaque tasse revele une complexite aromatique rare, entre jasmin, bergamote et fruits rouges.',
  longDescription:
    'Le Yirgacheffe est considere comme l\'un des plus grands cafes au monde. Cultive entre 1800 et 2200 metres d\'altitude par de petits producteurs, ce cafe beneficie d\'un terroir unique. Le processus de lavage revele une purete aromatique exceptionnelle.\n\nEn tasse, vous decouvrirez des notes florales delicates de jasmin et de fleur d\'oranger, accompagnees d\'une acidite vive rappelant la bergamote et les agrumes. La finale est longue, elegante, avec une douceur naturelle qui rappelle le miel d\'acacia.\n\nTorrefie en small batch dans notre atelier, ce cafe est ideal pour les methodes douces : V60, Chemex, AeroPress.',
  aromas: ['Jasmin', 'Bergamote', 'Fruits rouges', 'Miel'],
  intensity: 6,
  acidity: 8,
  body: 5,
  sweetness: 7,
  formats: [
    { label: '250g', price: 28.9, pricePerKg: 115.6 },
    { label: '500g', price: 52.9, pricePerKg: 105.8 },
    { label: '1kg', price: 98.9, pricePerKg: 98.9 },
  ],
  inStock: true,
  images: [
    null, // placeholder
    null,
    null,
  ],
  preparation: {
    v60: { dose: '15g', water: '250ml', temp: '92-94C', time: '2:30-3:00' },
    chemex: { dose: '25g', water: '400ml', temp: '93-95C', time: '3:30-4:00' },
    aeropress: { dose: '14g', water: '200ml', temp: '85-88C', time: '1:30-2:00' },
  },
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
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted w-20 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-border/50 rounded-full overflow-hidden">
        <div
          className="h-full bg-caramel rounded-full transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-xs font-medium text-espresso w-6 text-right">{value}/10</span>
    </div>
  );
}

// ---------- MAIN COMPONENT ----------
export default function VarianteHProductPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'preparation' | 'reviews'>('description');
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
      <div className="bg-indigo-600 text-white text-center py-2 px-4 text-xs font-semibold tracking-wider relative z-50">
        VARIANTE H -- Immersive Hero + Card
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

      {/* ========== HERO IMMERSIF ========== */}
      <section className="h-[280px] bg-gradient-to-r from-espresso via-roast to-espresso relative overflow-hidden">
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'1\'/%3E%3C/g%3E%3C/svg%3E")',
        }} />

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          {/* Section label */}
          <div className="section-label text-caramel mb-3">
            <span>{product.tagline} &middot; {product.origin}</span>
          </div>

          {/* H1 */}
          <h1 className="font-display text-4xl md:text-5xl text-white mb-4 tracking-tight">
            {product.name}
          </h1>

          {/* Specs inline */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-1">
            {[
              { icon: 'fa-map-marker-alt', text: product.region },
              { icon: 'fa-mountain', text: product.altitude },
              { icon: 'fa-tint', text: product.process },
              { icon: 'fa-seedling', text: product.varietal },
              { icon: 'fa-fire', text: product.roast },
            ].map((spec) => (
              <span key={spec.text} className="flex items-center gap-1.5 text-sm text-white/80">
                <i className={`fas ${spec.icon} text-caramel text-xs`} />
                {spec.text}
              </span>
            ))}
          </div>

          {/* Aroma chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            {product.aromas.map((aroma) => (
              <span
                key={aroma}
                className="px-3 py-1 text-xs font-medium text-white bg-white/10 border border-white/20 rounded-full"
              >
                {aroma}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CARD FLOTTANTE ========== */}
      <div className="-mt-12 relative z-10 px-4 mb-12">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-strong p-6 lg:p-8 animate-fade-in">
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
            {/* --- GAUCHE : Image --- */}
            <div>
              {/* Image principale */}
              <div className="aspect-square max-h-[320px] w-full rounded-2xl bg-crema flex items-center justify-center overflow-hidden">
                <div className="text-center text-muted">
                  <i className="fas fa-image text-4xl mb-2 opacity-30" />
                  <p className="text-sm opacity-50">Photo du produit</p>
                </div>
              </div>

              {/* Miniatures */}
              <div className="flex gap-2 mt-3">
                {product.images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedThumb(idx)}
                    className={`w-16 h-16 rounded-xl bg-crema flex items-center justify-center transition-all ${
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

            {/* --- DROITE : Zone d'achat --- */}
            <div className="flex flex-col">
              {/* Rating */}
              <div className="flex items-center gap-2 mb-2">
                <Stars rating={product.rating} />
                <span className="text-sm font-medium text-espresso">{product.rating}</span>
                <span className="text-sm text-muted">({product.reviewCount} avis)</span>
              </div>

              {/* Description courte */}
              <p className="text-muted text-sm leading-relaxed line-clamp-2 mb-4">
                {product.description}
              </p>

              {/* Separateur */}
              <div className="border-t border-border mb-4" />

              {/* Prix */}
              <div className="flex items-baseline gap-2 mb-4">
                <span className="price-tag text-3xl text-caramel">
                  {currentFormat.price.toFixed(2)}&euro;
                </span>
                <span className="text-sm text-muted">/{currentFormat.label}</span>
                <span className="text-xs text-muted ml-1">
                  ({currentFormat.pricePerKg.toFixed(2)}&euro;/kg)
                </span>
              </div>

              {/* Format pills */}
              <div className="flex gap-2 mb-4">
                {product.formats.map((format, idx) => (
                  <button
                    key={format.label}
                    onClick={() => setSelectedFormat(idx)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedFormat === idx
                        ? 'bg-espresso text-white shadow-sm'
                        : 'bg-crema text-espresso hover:bg-border/50'
                    }`}
                  >
                    {format.label}
                  </button>
                ))}
              </div>

              {/* Stock */}
              <div className="flex items-center gap-2 mb-5">
                <span className="w-2 h-2 bg-success rounded-full" />
                <span className="text-sm text-success font-medium">En stock</span>
              </div>

              {/* Quantite + CTA */}
              <div className="flex gap-3 mb-3">
                <div className="flex items-center border border-border rounded-full overflow-hidden shrink-0">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-11 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                    aria-label="Diminuer la quantite"
                  >
                    <i className="fas fa-minus text-xs" />
                  </button>
                  <span className="w-10 text-center font-semibold text-sm text-espresso">{quantity}</span>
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
                  className={`btn-primary w-full !py-3.5 text-base ${addedToCart ? '!bg-success !shadow-none' : ''}`}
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
                className="btn-secondary w-full"
              >
                <i className={`${isFavorite ? 'fas' : 'far'} fa-heart ${isFavorite ? 'text-burgundy' : ''}`} />
                {isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
              </button>

              {/* Reassurance */}
              <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-border">
                {[
                  { icon: 'fa-truck', label: 'Livraison offerte des 50\u20ac' },
                  { icon: 'fa-lock', label: 'Paiement securise' },
                  { icon: 'fa-undo', label: 'Retour sous 14j' },
                ].map((item) => (
                  <div key={item.icon} className="text-center">
                    <i className={`fas ${item.icon} text-caramel text-sm mb-1 block`} />
                    <span className="text-[11px] text-muted leading-tight block">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== ONGLETS ========== */}
      <section className="max-w-5xl mx-auto px-4 mb-16">
        {/* Tab headers */}
        <div className="flex border-b border-border mb-8">
          {([
            { key: 'description', label: 'Description' },
            { key: 'preparation', label: 'Preparation' },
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
                <div className="bg-crema rounded-2xl p-6">
                  <h4 className="font-semibold text-espresso text-sm mb-4 uppercase tracking-wider">
                    Profil aromatique
                  </h4>
                  <div className="space-y-3">
                    <TasteBar label="Intensite" value={product.intensity} />
                    <TasteBar label="Acidite" value={product.acidity} />
                    <TasteBar label="Corps" value={product.body} />
                    <TasteBar label="Douceur" value={product.sweetness} />
                  </div>
                  <div className="mt-5 pt-4 border-t border-border">
                    <h4 className="font-semibold text-espresso text-sm mb-3 uppercase tracking-wider">
                      Fiche technique
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {[
                        ['Origine', product.origin],
                        ['Region', product.region],
                        ['Altitude', product.altitude],
                        ['Procede', product.process],
                        ['Variete', product.varietal],
                        ['Torrefaction', product.roast],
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
            </div>
          )}

          {/* --- Preparation --- */}
          {activeTab === 'preparation' && (
            <div>
              <h3 className="font-display text-2xl text-espresso mb-6">Conseils de preparation</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {([
                  { key: 'v60', name: 'V60', icon: 'fa-flask' },
                  { key: 'chemex', name: 'Chemex', icon: 'fa-wine-glass-alt' },
                  { key: 'aeropress', name: 'AeroPress', icon: 'fa-syringe' },
                ] as const).map((method) => {
                  const prep = product.preparation[method.key];
                  return (
                    <div key={method.key} className="bg-white rounded-2xl p-6 border border-border/50 hover:border-caramel/30 transition-colors">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-caramel/10 flex items-center justify-center">
                          <i className={`fas ${method.icon} text-caramel text-sm`} />
                        </div>
                        <h4 className="font-semibold text-espresso">{method.name}</h4>
                      </div>
                      <div className="space-y-2.5">
                        {[
                          { label: 'Dose', value: prep.dose, icon: 'fa-balance-scale' },
                          { label: 'Eau', value: prep.water, icon: 'fa-tint' },
                          { label: 'Temperature', value: prep.temp, icon: 'fa-thermometer-half' },
                          { label: 'Temps', value: prep.time, icon: 'fa-clock' },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-muted">
                              <i className={`fas ${item.icon} w-4 text-center text-xs`} />
                              {item.label}
                            </span>
                            <span className="font-medium text-espresso">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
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
      <section className="max-w-5xl mx-auto px-4 pb-20">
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
