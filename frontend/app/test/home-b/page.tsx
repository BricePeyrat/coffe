'use client';

import { useState } from 'react';

/* ============================================================
   PROPOSITION B — "Minimal Premium"
   Style Blue Bottle Coffee / Aesop
   Palette : blanc, espresso, crema, caramel (seul accent), muted, border
   ============================================================ */

const products = [
  { id: 1, name: 'Ethiopie Yirgacheffe', price: '28.90', category: 'cafe' },
  { id: 2, name: 'Colombie Huila', price: '24.90', category: 'cafe' },
  { id: 3, name: 'Guatemala Antigua', price: '26.90', category: 'cafe' },
  { id: 4, name: 'Bresil Santos', price: '22.90', category: 'cafe' },
  { id: 5, name: 'Matcha Uji Premium', price: '19.90', category: 'the' },
  { id: 6, name: 'The Vert Sencha', price: '14.90', category: 'the' },
  { id: 7, name: 'Oolong Taiwan', price: '18.90', category: 'the' },
  { id: 8, name: 'Darjeeling First Flush', price: '16.90', category: 'the' },
];

const filters = [
  { key: 'tout', label: 'Tout' },
  { key: 'cafe', label: 'Cafe' },
  { key: 'the', label: 'The' },
  { key: 'coffrets', label: 'Coffrets' },
];

export default function HomeBPage() {
  const [activeFilter, setActiveFilter] = useState('tout');

  const filtered =
    activeFilter === 'tout' || activeFilter === 'coffrets'
      ? products
      : products.filter((p) => p.category === activeFilter);

  return (
    <div className="min-h-screen bg-white">
      {/* ── BANDEAU IDENTIFICATION ── */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-orange-500 text-white text-center text-xs font-medium py-1.5 tracking-wide">
        PROPOSITION B — Minimal Premium (style Blue Bottle / Aesop)
      </div>

      {/* ── HEADER MINIMAL (52px) ── */}
      <header className="fixed top-[30px] left-0 right-0 z-40 bg-white border-b border-border">
        <div className="max-w-6xl mx-auto h-[52px] flex items-center justify-between px-6">
          {/* Nav gauche */}
          <nav className="flex items-center gap-6">
            <a href="#" className="text-sm text-muted hover:text-espresso transition-colors">
              Cafes
            </a>
            <a href="#" className="text-sm text-muted hover:text-espresso transition-colors">
              Thes
            </a>
          </nav>

          {/* Logo centre */}
          <a href="#" className="font-display text-xl text-espresso tracking-tight">
            La Brulerie
          </a>

          {/* Nav droite */}
          <nav className="flex items-center gap-6">
            <a href="#" className="text-sm text-muted hover:text-espresso transition-colors">
              Compte
            </a>
            <a href="#" className="text-sm text-muted hover:text-espresso transition-colors">
              Panier(2)
            </a>
          </nav>
        </div>
      </header>

      {/* Spacer pour le header fixe + bandeau */}
      <div className="h-[82px]" />

      {/* ── HERO TEXTUEL (pas d'image) ── */}
      <section className="bg-white">
        <div className="max-w-3xl mx-auto px-6 py-24 md:py-28 text-center">
          <h1 className="font-display text-4xl md:text-5xl text-espresso tracking-tight leading-tight">
            Cafes torrefies a la commande
          </h1>
          <p className="mt-5 text-lg font-light text-muted">
            Selectionnes avec passion, livres chez vous
          </p>

          {/* CTAs */}
          <div className="mt-10 flex items-center justify-center gap-4">
            <a
              href="#"
              className="bg-espresso text-white px-8 py-3 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Cafes
            </a>
            <a
              href="#"
              className="border border-espresso text-espresso px-8 py-3 rounded-lg text-sm font-medium hover:bg-espresso hover:text-white transition-all"
            >
              Thes
            </a>
          </div>

          {/* Trust */}
          <p className="mt-8 text-xs text-muted tracking-wide">
            Torrefie frais &middot; Livraison 24-48h &middot; Commerce equitable
          </p>
        </div>
      </section>

      {/* ── GRILLE PRODUITS ── */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-6 pb-24">
          {/* Filtres inline */}
          <div className="flex items-center justify-center gap-2 mb-12">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-5 py-2 rounded-full text-sm transition-all ${
                  activeFilter === f.key
                    ? 'bg-espresso text-white'
                    : 'text-muted hover:text-espresso'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Grille 4 colonnes */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {filtered.map((product) => (
              <a key={product.id} href="#" className="group block">
                {/* Image placeholder */}
                <div className="aspect-[3/4] bg-crema rounded-xl transition-all duration-300 group-hover:shadow-soft" />
                {/* Nom */}
                <p className="text-sm font-medium text-espresso mt-3">
                  {product.name}
                </p>
                {/* Prix */}
                <p className="text-sm text-muted mt-0.5">{product.price}&euro;</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISE EN AVANT — Produit vedette ── */}
      <section className="bg-crema">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            {/* Image grande */}
            <div className="aspect-square bg-white rounded-2xl shadow-soft" />

            {/* Texte minimal */}
            <div>
              <p className="text-xs uppercase tracking-widest text-muted mb-4">
                Notre selection
              </p>
              <h2 className="font-display text-3xl text-espresso">
                Ethiopie Yirgacheffe
              </h2>
              <p className="mt-4 text-muted leading-relaxed">
                Notes de jasmin et bergamote, acidite brillante
              </p>
              <p className="mt-6 text-2xl text-espresso font-medium">28.90&euro;</p>
              <button className="mt-8 bg-caramel text-white px-8 py-3 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
                Ajouter au panier
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── ENGAGEMENT ── */}
      <section className="bg-white">
        <div className="max-w-4xl mx-auto px-6 py-14">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <i className="fa-solid fa-hand-holding-heart text-lg text-muted" />
              <p className="mt-3 text-sm text-espresso">Source directe</p>
            </div>
            <div>
              <i className="fa-solid fa-fire text-lg text-muted" />
              <p className="mt-3 text-sm text-espresso">Torrefie frais</p>
            </div>
            <div>
              <i className="fa-solid fa-truck text-lg text-muted" />
              <p className="mt-3 text-sm text-espresso">Livraison rapide</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section className="bg-white border-t border-border">
        <div className="max-w-2xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <span className="text-sm text-espresso whitespace-nowrap">
              Recevez nos nouveautes
            </span>
            <input
              type="email"
              placeholder="votre@email.com"
              className="flex-1 min-w-0 border border-border rounded-lg px-4 py-2.5 text-sm text-espresso placeholder:text-muted focus:outline-none focus:border-espresso transition-colors"
            />
            <button className="bg-espresso text-white rounded-lg px-4 py-2.5 text-sm hover:opacity-90 transition-opacity flex-shrink-0">
              &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-espresso">
        <div className="max-w-6xl mx-auto px-6 py-10 text-center">
          <p className="font-display text-lg text-white mb-4">La Brulerie</p>
          <div className="flex items-center justify-center gap-4 text-sm text-white/50">
            <a href="#" className="hover:text-white/80 transition-colors">
              CGV
            </a>
            <span>&middot;</span>
            <a href="#" className="hover:text-white/80 transition-colors">
              Confidentialite
            </a>
            <span>&middot;</span>
            <a href="#" className="hover:text-white/80 transition-colors">
              Contact
            </a>
          </div>
          <p className="mt-6 text-xs text-white/30">
            &copy; 2026 La Brulerie. Tous droits reserves.
          </p>
        </div>
      </footer>
    </div>
  );
}
