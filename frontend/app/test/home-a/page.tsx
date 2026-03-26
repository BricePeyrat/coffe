'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

/* ================================================================
   PROPOSITION A -- "Editorial Premium"
   Style Counter Culture / Stumptown
   ================================================================ */

// --------------- Mock data ---------------

const bestsellers = [
  { id: 1, name: 'Ethiopie Yirgacheffe',  price: '28,90', cat: 'Cafe',  origin: 'Ethiopie' },
  { id: 2, name: 'Colombie Huila',         price: '24,90', cat: 'Cafe',  origin: 'Colombie' },
  { id: 3, name: 'The Matcha Uji',         price: '19,90', cat: 'The',   origin: 'Japon' },
  { id: 4, name: 'Guatemala Antigua',      price: '26,90', cat: 'Cafe',  origin: 'Guatemala' },
];

const notesOrigin = ['Jasmin', 'Bergamote', 'Fruits rouges'];

const stats = [
  { value: '20+',   label: 'Origines' },
  { value: '98%',   label: 'Satisfaits' },
  { value: '48h',   label: 'Livraison' },
  { value: '3000+', label: 'Clients' },
];

// --------------- Component ---------------

export default function HomePropositionA() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-crema text-espresso">
      {/* ============================================================
          IDENTIFICATION BANNER
          ============================================================ */}
      <div className="fixed top-0 inset-x-0 z-[60] bg-info text-white text-center text-xs font-semibold py-1.5 tracking-wide">
        PROPOSITION A -- Editorial Premium (style Counter Culture)
      </div>

      {/* ============================================================
          HEADER  (56 px)
          ============================================================ */}
      <header
        className={`fixed top-[30px] inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-soft'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link href="/test/home-a" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-full bg-espresso flex items-center justify-center group-hover:bg-roast transition-colors">
              <i className="fa-solid fa-mug-hot text-white text-sm" />
            </span>
            <span className="font-display text-xl tracking-tight">La Brulerie</span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#categories" className="hover:text-caramel transition-colors">Cafes</a>
            <a href="#categories" className="hover:text-caramel transition-colors">Thes</a>
            <a href="#bestsellers" className="hover:text-caramel transition-colors">Tous les produits</a>
            <a href="#storytelling" className="hover:text-caramel transition-colors">Notre Histoire</a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button aria-label="Rechercher" className="btn-icon w-9 h-9 flex items-center justify-center rounded-full hover:bg-espresso/5 transition-colors">
              <i className="fa-solid fa-magnifying-glass text-sm" />
            </button>
            <button aria-label="Mon compte" className="btn-icon w-9 h-9 hidden sm:flex items-center justify-center rounded-full hover:bg-espresso/5 transition-colors">
              <i className="fa-regular fa-user text-sm" />
            </button>
            <button aria-label="Panier" className="btn-icon relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-espresso/5 transition-colors">
              <i className="fa-solid fa-bag-shopping text-sm" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-caramel text-white text-[10px] font-bold flex items-center justify-center">3</span>
            </button>
            {/* Mobile burger */}
            <button
              aria-label="Menu"
              className="md:hidden btn-icon w-9 h-9 flex items-center justify-center rounded-full hover:bg-espresso/5 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'} text-base`} />
            </button>
          </div>
        </div>

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-border animate-slide-down">
            <nav className="flex flex-col px-6 py-4 gap-3 text-sm font-medium">
              <a href="#categories" onClick={() => setMobileOpen(false)} className="py-2 hover:text-caramel transition-colors">Cafes</a>
              <a href="#categories" onClick={() => setMobileOpen(false)} className="py-2 hover:text-caramel transition-colors">Thes</a>
              <a href="#bestsellers" onClick={() => setMobileOpen(false)} className="py-2 hover:text-caramel transition-colors">Tous les produits</a>
              <a href="#storytelling" onClick={() => setMobileOpen(false)} className="py-2 hover:text-caramel transition-colors">Notre Histoire</a>
            </nav>
          </div>
        )}
      </header>

      {/* ============================================================
          HERO EDITORIAL
          ============================================================ */}
      <section className="relative pt-[86px]">
        <div className="bg-gradient-to-r from-espresso via-roast to-espresso/80 min-h-[380px] max-h-[480px] h-[60vh] flex flex-col justify-center relative overflow-hidden">
          {/* Subtle pattern overlay */}
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #C4956A 1px, transparent 1px), radial-gradient(circle at 80% 20%, #C4956A 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              {/* Decorative line */}
              <div className="w-12 h-[2px] bg-caramel mb-6" />

              <p className="uppercase tracking-[0.2em] text-caramel text-xs font-semibold mb-4">
                Torrefaction artisanale
              </p>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-white leading-[1.1] mb-5">
                L&apos;excellence dans{' '}
                <br className="hidden sm:block" />
                chaque <span className="text-caramel">tasse</span>
              </h1>

              <p className="text-white/70 text-base sm:text-lg max-w-lg mb-8 leading-relaxed">
                Des cafes de specialite et des thes d&apos;exception, torrefies et
                selectionnes avec passion depuis notre atelier.
              </p>

              <div className="flex flex-wrap gap-4">
                <a href="#bestsellers" className="btn-primary-lg">
                  Decouvrir la selection
                  <i className="fa-solid fa-arrow-right text-sm" />
                </a>
                <a
                  href="#storytelling"
                  className="inline-flex items-center gap-2 text-white/80 border border-white/30 rounded-full px-6 py-3 font-medium text-sm hover:bg-white/10 hover:border-white/50 transition-all"
                >
                  Notre histoire
                </a>
              </div>
            </div>
          </div>

          {/* Trust badges bar */}
          <div className="absolute bottom-0 inset-x-0 bg-black/20 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs sm:text-sm text-white/80">
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-fire text-caramel" />
                Torrefie a la commande
              </span>
              <span className="hidden sm:inline text-white/30">|</span>
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-truck-fast text-caramel" />
                Livraison 24-48h
              </span>
              <span className="hidden sm:inline text-white/30">|</span>
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-handshake text-caramel" />
                Commerce equitable
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CATEGORIES + PRODUITS
          ============================================================ */}
      <section id="categories" className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section title */}
          <div className="text-center mb-12">
            <span className="section-label justify-center mb-3">Explorer</span>
            <h2 className="font-display text-3xl sm:text-display-sm mt-2">Notre selection</h2>
          </div>

          {/* 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* --- Cafes --- */}
            <div className="space-y-5">
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-crema to-[#e8ddd1] flex items-center justify-center relative overflow-hidden group cursor-pointer">
                <i className="fa-solid fa-mug-hot text-4xl text-caramel/60 group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute bottom-4 left-4 font-display text-xl text-espresso">Cafes</span>
                <span className="absolute bottom-4 right-4 text-xs text-muted font-medium">12 produits</span>
              </div>
              {/* Mini product cards */}
              {[
                { name: 'Blend Maison Signature', price: '22,90' },
                { name: 'Moka Sidamo Bio', price: '25,50' },
              ].map((p, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-crema/60 hover:bg-crema transition-colors group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-crema to-[#e8ddd1] flex items-center justify-center flex-shrink-0">
                    <i className="fa-solid fa-mug-hot text-caramel/50 text-sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-caramel text-sm price-tag">{p.price}&euro;</p>
                  </div>
                  <span className="text-xs text-muted font-medium opacity-0 group-hover:opacity-100 transition-opacity">Voir</span>
                </div>
              ))}
            </div>

            {/* --- Thes --- */}
            <div className="space-y-5">
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-[#f2f7f5] to-[#e0ede6] flex items-center justify-center relative overflow-hidden group cursor-pointer">
                <i className="fa-solid fa-leaf text-4xl text-forest/50 group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute bottom-4 left-4 font-display text-xl text-espresso">Thes</span>
                <span className="absolute bottom-4 right-4 text-xs text-muted font-medium">18 produits</span>
              </div>
              {[
                { name: 'Sencha Imperial', price: '18,90' },
                { name: 'Earl Grey Bergamote', price: '16,50' },
              ].map((p, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-[#f2f7f5]/50 hover:bg-[#f2f7f5] transition-colors group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#f2f7f5] to-[#e0ede6] flex items-center justify-center flex-shrink-0">
                    <i className="fa-solid fa-leaf text-forest/50 text-sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-forest text-sm price-tag">{p.price}&euro;</p>
                  </div>
                  <span className="text-xs text-muted font-medium opacity-0 group-hover:opacity-100 transition-opacity">Voir</span>
                </div>
              ))}
            </div>

            {/* --- Coffrets --- */}
            <div className="space-y-5">
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-burgundy/10 to-burgundy/5 flex items-center justify-center relative overflow-hidden group cursor-pointer">
                <i className="fa-solid fa-gift text-4xl text-burgundy/50 group-hover:scale-110 transition-transform duration-500" />
                <span className="absolute bottom-4 left-4 font-display text-xl text-espresso">Coffrets</span>
                <span className="absolute bottom-4 right-4 text-xs text-muted font-medium">6 produits</span>
              </div>
              {[
                { name: 'Coffret Decouverte Cafe', price: '39,90' },
                { name: 'Coffret The & Infusions', price: '34,90' },
              ].map((p, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-burgundy/[0.03] hover:bg-burgundy/[0.06] transition-colors group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-burgundy/10 to-burgundy/5 flex items-center justify-center flex-shrink-0">
                    <i className="fa-solid fa-gift text-burgundy/50 text-sm" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-burgundy text-sm price-tag">{p.price}&euro;</p>
                  </div>
                  <span className="text-xs text-muted font-medium opacity-0 group-hover:opacity-100 transition-opacity">Voir</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          ORIGINE DU MOIS
          ============================================================ */}
      <section className="bg-crema py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Image placeholder */}
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-forest/20 to-tea/20 flex items-center justify-center relative overflow-hidden">
              <i className="fa-solid fa-globe-africa text-6xl text-forest/30" />
              <span className="absolute top-5 left-5 badge badge-forest">
                <i className="fa-solid fa-star mr-1.5 text-[10px]" />
                Origine du mois
              </span>
            </div>

            {/* Text */}
            <div>
              <span className="section-label mb-3">Origine du mois</span>
              <h2 className="font-display text-3xl sm:text-display-sm mt-2 mb-4">
                Ethiopie Yirgacheffe
              </h2>
              <p className="text-muted leading-relaxed mb-6">
                Ne dans les hauts plateaux ethiopiens, berceau legendaire du cafe,
                ce Yirgacheffe revele un profil aromatique d&apos;une finesse
                exceptionnelle. Notes florales delicates, acidite vive et
                longueur en bouche remarquable.
              </p>

              {/* Tasting notes */}
              <div className="flex flex-wrap gap-2 mb-6">
                {notesOrigin.map((note) => (
                  <span
                    key={note}
                    className="px-3 py-1.5 rounded-full bg-forest/10 text-forest text-xs font-semibold"
                  >
                    {note}
                  </span>
                ))}
              </div>

              {/* Score */}
              <div className="inline-flex items-center gap-3 bg-white rounded-full px-5 py-2.5 shadow-soft mb-8">
                <i className="fa-solid fa-award text-caramel" />
                <span className="text-sm font-semibold">Note&nbsp;: 87/100</span>
                <span className="text-xs text-muted">SCA Score</span>
              </div>

              <div className="block">
                <button className="btn-dark">
                  Decouvrir
                  <i className="fa-solid fa-arrow-right text-sm ml-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          BESTSELLERS
          ============================================================ */}
      <section id="bestsellers" className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header row */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="section-label mb-2">Les plus aimes</span>
              <h2 className="font-display text-3xl sm:text-display-sm mt-2">Bestsellers</h2>
            </div>
            <a href="#" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-caramel hover:text-copper transition-colors">
              Voir tout
              <i className="fa-solid fa-arrow-right text-xs" />
            </a>
          </div>

          {/* Product grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {bestsellers.map((product) => (
              <div key={product.id} className="product-card group cursor-pointer">
                {/* Image placeholder */}
                <div className="product-image-wrapper aspect-[3/4] flex items-center justify-center relative">
                  <div className="product-image-scale flex items-center justify-center w-full h-full">
                    <i className={`fa-solid ${product.cat === 'The' ? 'fa-leaf' : 'fa-mug-hot'} text-3xl ${product.cat === 'The' ? 'text-forest/30' : 'text-caramel/30'}`} />
                  </div>
                  {/* Hover add-to-cart */}
                  <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <button className="btn-add-cart w-full text-xs sm:text-sm">
                      <i className="fa-solid fa-plus" />
                      Ajouter
                    </button>
                  </div>
                  {/* Origin badge */}
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 text-[10px] font-semibold text-muted">
                    {product.origin}
                  </span>
                </div>

                {/* Info */}
                <div className="p-3 sm:p-4">
                  <p className="font-medium text-sm line-clamp-2 leading-snug mb-1.5">
                    {product.name}
                  </p>
                  <p className="price-tag text-caramel text-base">
                    {product.price}&euro;
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile "Voir tout" */}
          <div className="sm:hidden mt-8 text-center">
            <a href="#" className="inline-flex items-center gap-1.5 text-sm font-semibold text-caramel">
              Voir tous les produits
              <i className="fa-solid fa-arrow-right text-xs" />
            </a>
          </div>
        </div>
      </section>

      {/* ============================================================
          STORYTELLING
          ============================================================ */}
      <section id="storytelling" className="bg-roast text-white py-16 sm:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Text */}
            <div>
              <blockquote className="font-display italic text-2xl sm:text-3xl leading-snug text-white/90 mb-10">
                &laquo;&nbsp;Chaque grain raconte une histoire. Notre metier,
                c&apos;est de la reveler dans votre tasse.&nbsp;&raquo;
              </blockquote>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-6 mb-10">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="font-display text-3xl sm:text-4xl text-caramel">{s.value}</p>
                    <p className="text-white/60 text-sm mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              <a
                href="#"
                className="inline-flex items-center gap-2 text-white/80 border border-white/30 rounded-full px-6 py-3 font-medium text-sm hover:bg-white/10 hover:border-white/50 transition-all"
              >
                Decouvrir notre histoire
                <i className="fa-solid fa-arrow-right text-xs" />
              </a>
            </div>

            {/* Image placeholder */}
            <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
              <i className="fa-solid fa-store text-5xl text-white/20" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          NEWSLETTER
          ============================================================ */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <div className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center mx-auto mb-4">
            <i className="fa-regular fa-envelope text-caramel text-lg" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl mb-2">Newsletter</h2>
          <p className="text-muted text-sm sm:text-base mb-6">
            Recevez nos nouveautes et <span className="font-semibold text-espresso">-10%</span> sur votre premiere commande.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="Votre adresse email"
              className="input flex-1"
            />
            <button type="submit" className="btn-primary whitespace-nowrap">
              S&apos;inscrire
            </button>
          </form>
        </div>
      </section>

      {/* ============================================================
          FOOTER
          ============================================================ */}
      <footer className="bg-espresso text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                  <i className="fa-solid fa-mug-hot text-caramel text-sm" />
                </span>
                <span className="font-display text-xl">La Brulerie</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                Torrefacteur artisanal depuis 2018.
                Des cafes et thes d&apos;exception selectionnes
                avec passion.
              </p>
            </div>

            {/* Aide */}
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-white/70 mb-4">Aide</h4>
              <ul className="space-y-2.5 text-sm text-white/50">
                <li><a href="#" className="hover:text-caramel transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-caramel transition-colors">CGV</a></li>
                <li><a href="#" className="hover:text-caramel transition-colors">Confidentialite</a></li>
                <li><a href="#" className="hover:text-caramel transition-colors">Retours & Echanges</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-white/70 mb-4">Contact</h4>
              <ul className="space-y-2.5 text-sm text-white/50">
                <li className="flex items-center gap-2">
                  <i className="fa-regular fa-envelope text-caramel text-xs" />
                  contact@labrulerie.fr
                </li>
                <li className="flex items-center gap-2">
                  <i className="fa-solid fa-phone text-caramel text-xs" />
                  01 23 45 67 89
                </li>
                <li className="flex items-start gap-2">
                  <i className="fa-solid fa-location-dot text-caramel text-xs mt-0.5" />
                  12 Rue du Cafe<br />75011 Paris
                </li>
              </ul>
            </div>

            {/* Reseaux */}
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wider text-white/70 mb-4">Suivez-nous</h4>
              <div className="flex gap-3">
                {['instagram', 'facebook-f', 'twitter'].map((icon) => (
                  <a
                    key={icon}
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-caramel/20 hover:text-caramel transition-all"
                  >
                    <i className={`fa-brands fa-${icon} text-sm`} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-white/40 text-xs">
              &copy; 2025 La Brulerie. Tous droits reserves.
            </p>
            <div className="flex items-center gap-4 text-white/40 text-xs">
              <span className="flex items-center gap-1.5">
                <i className="fa-brands fa-cc-visa text-base" />
                Visa
              </span>
              <span className="flex items-center gap-1.5">
                <i className="fa-brands fa-cc-mastercard text-base" />
                Mastercard
              </span>
              <span className="flex items-center gap-1.5">
                <i className="fa-brands fa-cc-stripe text-base" />
                Stripe
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
