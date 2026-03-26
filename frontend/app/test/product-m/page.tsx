'use client';

import { useState } from 'react';
import Link from 'next/link';

/* ================================================================
   VARIANTE M - "Immersive Hero Epure + Card Minimaliste"
   Inspiration : Aesop, Apple - Ultra minimalisme
   Hero court + couleur unie, card verticale etroite, monochrome
   ================================================================ */

// ---------- MOCK DATA ----------
const product = {
  id: 42,
  name: 'Yirgacheffe',
  origin: 'ETHIOPIE',
  region: 'Yirgacheffe',
  altitude: '1800-2200m',
  process: 'Lave',
  varietal: 'Arabica',
  roast: 'Medium-Light',
  rating: 4.8,
  reviewCount: 127,
  description:
    'Un cafe d\'exception aux notes florales et fruitees, cultive en altitude dans la region mythique de Yirgacheffe. Chaque tasse revele une complexite aromatique rare, entre jasmin, bergamote et fruits rouges. La finale est longue, elegante, avec une douceur naturelle qui rappelle le miel d\'acacia.',
  longDescription:
    'Le Yirgacheffe est considere comme l\'un des plus grands cafes au monde. Cultive entre 1800 et 2200 metres d\'altitude par de petits producteurs, ce cafe beneficie d\'un terroir unique. Le processus de lavage revele une purete aromatique exceptionnelle.\n\nEn tasse, vous decouvrirez des notes florales delicates de jasmin et de fleur d\'oranger, accompagnees d\'une acidite vive rappelant la bergamote et les agrumes. La finale est longue, elegante, avec une douceur naturelle qui rappelle le miel d\'acacia.\n\nTorrefie en small batch dans notre atelier, ce cafe est ideal pour les methodes douces : V60, Chemex, AeroPress. Il se revele pleinement a une temperature d\'infusion de 92 a 94 degres, avec une mouture medium-fine.',
  aromas: 'Jasmin, bergamote, agrumes',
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
  details: [
    { label: 'Origine', value: 'Ethiopie' },
    { label: 'Region', value: 'Yirgacheffe' },
    { label: 'Altitude', value: '1800-2200m' },
    { label: 'Procede', value: 'Lave' },
    { label: 'Variete', value: 'Arabica Heirloom' },
    { label: 'Torrefaction', value: 'Medium-Light' },
  ],
  reviews: [
    { author: 'Marie L.', rating: 5, date: '12 fev. 2026', text: 'Un cafe exceptionnel, les notes de jasmin sont incroyables. Je recommande en V60.' },
    { author: 'Thomas D.', rating: 5, date: '28 jan. 2026', text: 'Excellente torrefaction, on sent vraiment le terroir. Livraison rapide.' },
    { author: 'Sophie M.', rating: 4, date: '15 jan. 2026', text: 'Tres bon cafe, acidite agreable. Un peu cher mais la qualite est la.' },
  ],
};

const recommendations = [
  { id: 1, name: 'Kenya Nyeri AA', price: 26.9 },
  { id: 2, name: 'Guatemala Antigua', price: 24.9 },
  { id: 3, name: 'Colombie Huila', price: 22.9 },
  { id: 4, name: 'Costa Rica Tarrazu', price: 27.9 },
];

// ---------- HELPERS ----------
function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${size}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`fa-star ${i <= Math.floor(rating) ? 'fas text-espresso' : i - 0.5 <= rating ? 'fas text-espresso' : 'far text-border'}`}
        />
      ))}
    </span>
  );
}

function TasteBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted w-20 shrink-0">{label}</span>
      <div className="flex-1 h-px bg-border overflow-hidden">
        <div
          className="h-full bg-espresso transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-xs text-muted w-6 text-right">{value}</span>
    </div>
  );
}

// ---------- MAIN COMPONENT ----------
export default function VarianteMProductPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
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
      <div className="bg-gray-900 text-white text-center py-2 px-4 text-xs font-semibold tracking-wider relative z-50">
        VARIANTE M -- Hero Epure + Card Minimaliste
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
            <span className="absolute -top-1.5 -right-2 bg-espresso text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              2
            </span>
          </button>
        </div>
      </header>

      {/* ========== HERO EPURE (220px, couleur unie) ========== */}
      <section className="h-[220px] bg-espresso relative overflow-hidden">
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          {/* Origine en caramel -- seul accent de couleur */}
          <span className="text-caramel text-xs tracking-[0.3em] uppercase font-medium mb-3">
            {product.origin}
          </span>

          {/* Nom du produit */}
          <h1 className="font-display text-4xl md:text-5xl text-white tracking-tight">
            {product.name}
          </h1>

          {/* Specs en une seule ligne discrete */}
          <p className="text-white/40 text-xs tracking-wider mt-3">
            {product.altitude} &middot; {product.process} &middot; {product.varietal} &middot; {product.roast}
          </p>
        </div>
      </section>

      {/* ========== CARD FLOTTANTE VERTICALE ========== */}
      <div className="-mt-10 relative z-10 px-4 mb-16">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-medium overflow-hidden animate-fade-in">
          {/* Image panoramique 16/9 */}
          <div className="aspect-[16/9] w-full bg-gradient-to-br from-crema via-border/30 to-crema flex items-center justify-center">
            <div className="text-center text-muted/30">
              <i className="fas fa-image text-4xl" />
            </div>
          </div>

          {/* Contenu sous l'image */}
          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
              {/* Gauche : infos */}
              <div className="flex-1 min-w-0">
                {/* Rating */}
                <div className="flex items-center gap-2 mb-2">
                  <Stars rating={product.rating} size="text-xs" />
                  <span className="text-xs text-muted">({product.reviewCount})</span>
                </div>

                {/* Aromes en texte italique */}
                <p className="text-muted italic text-sm">
                  {product.aromas}
                </p>
              </div>

              {/* Droite : achat */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
                {/* Prix */}
                <span className="text-2xl font-display text-espresso tracking-tight">
                  {currentFormat.price.toFixed(2)}&euro;
                </span>

                {/* Format select discret */}
                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(Number(e.target.value))}
                  className="text-sm text-muted border border-border rounded-lg px-3 py-2.5 bg-transparent focus:outline-none focus:border-espresso transition-colors cursor-pointer"
                >
                  {product.formats.map((format, idx) => (
                    <option key={format.label} value={idx}>
                      {format.label}
                    </option>
                  ))}
                </select>

                {/* Bouton ajouter -- espresso, pas caramel */}
                <button
                  onClick={handleAddToCart}
                  className={`px-8 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    addedToCart
                      ? 'bg-success text-white'
                      : 'bg-espresso text-white hover:bg-roast'
                  }`}
                >
                  {addedToCart ? 'Ajoute' : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========== DESCRIPTION AEREE ========== */}
      <section className="max-w-2xl mx-auto px-6 mb-20">
        <div className="text-center mb-10">
          <span className="text-xs tracking-[0.2em] uppercase text-muted">A propos</span>
        </div>
        {product.longDescription.split('\n\n').map((p, i) => (
          <p key={i} className="font-light text-lg leading-loose text-muted mb-6 last:mb-0">
            {p}
          </p>
        ))}
      </section>

      {/* ========== DETAILS EN GRILLE 2x3 ========== */}
      <section className="max-w-3xl mx-auto px-6 mb-20">
        <div className="border-t border-border pt-10">
          <div className="text-center mb-8">
            <span className="text-xs tracking-[0.2em] uppercase text-muted">Details</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
            {product.details.map((detail) => (
              <div key={detail.label}>
                <span className="text-xs text-muted uppercase tracking-wider">{detail.label}</span>
                <p className="text-sm text-espresso mt-1 font-medium">{detail.value}</p>
              </div>
            ))}
          </div>

          {/* Profil aromatique minimaliste */}
          <div className="mt-10 pt-8 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-xs tracking-[0.2em] uppercase text-muted">Profil</span>
            </div>
            <div className="max-w-md mx-auto space-y-4">
              <TasteBar label="Intensite" value={product.intensity} />
              <TasteBar label="Acidite" value={product.acidity} />
              <TasteBar label="Corps" value={product.body} />
              <TasteBar label="Douceur" value={product.sweetness} />
            </div>
          </div>
        </div>
      </section>

      {/* ========== AVIS CLIENTS ========== */}
      <section className="max-w-3xl mx-auto px-6 mb-20">
        <div className="border-t border-border pt-10">
          <div className="text-center mb-8">
            <span className="text-xs tracking-[0.2em] uppercase text-muted">
              Avis ({product.reviewCount})
            </span>
          </div>

          <div className="space-y-6">
            {product.reviews.map((review, idx) => (
              <div key={idx} className="pb-6 border-b border-border/50 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-espresso">{review.author}</span>
                    <Stars rating={review.rating} size="text-[10px]" />
                  </div>
                  <span className="text-xs text-muted">{review.date}</span>
                </div>
                <p className="text-sm text-muted leading-relaxed">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== RECOMMANDATIONS MINIMALES ========== */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <div className="border-t border-border pt-10">
          <div className="text-center mb-8">
            <span className="text-xs tracking-[0.2em] uppercase text-muted">Vous aimerez aussi</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((rec) => (
              <div key={rec.id} className="group cursor-pointer text-center">
                {/* Image placeholder */}
                <div className="aspect-square rounded-xl bg-crema flex items-center justify-center mb-3 transition-all duration-300 group-hover:bg-border/40">
                  <i className="fas fa-image text-muted/20 text-xl" />
                </div>
                {/* Nom + prix, rien d'autre */}
                <h3 className="text-sm text-espresso font-medium group-hover:text-muted transition-colors">
                  {rec.name}
                </h3>
                <span className="text-sm text-muted mt-0.5 block">
                  {rec.price.toFixed(2)}&euro;
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
