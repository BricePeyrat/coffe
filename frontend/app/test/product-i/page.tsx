'use client';

import { useState } from 'react';

/* ================================================================
   VARIANTE I -- Magazine / Editorial + Bandeau Pleine Largeur
   Base : layout product-c (texte gauche 60%, image portrait droite 40%)
   Ajout : bandeau specs pleine largeur entre header et contenu
   Objectif : CTA visible sans scroller sur 1440x900
   ================================================================ */

const PRODUCT = {
  name: 'Ethiopie Yirgacheffe',
  tagline: 'Cafe de specialite',
  description:
    'Un cafe d\'exception aux notes florales de jasmin et bergamote, porte par une acidite brillante et un corps soyeux.',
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

const RECOMMENDATIONS = [
  { name: 'Kenya Nyeri AA', origin: 'Kenya', price: 26.9, score: 86 },
  { name: 'Guatemala Antigua', origin: 'Guatemala', price: 24.9, score: 85 },
  { name: 'Colombie Huila', origin: 'Colombie', price: 22.9, score: 84 },
  { name: 'Costa Rica Tarrazu', origin: 'Costa Rica', price: 27.9, score: 88 },
];

const PREP_METHODS = [
  { method: 'Espresso', dose: '18g', water: '36ml', time: '25-30s', temp: '93C' },
  { method: 'V60 / Filtre', dose: '15g', water: '250ml', time: '2min30', temp: '92C' },
  { method: 'Chemex', dose: '30g', water: '500ml', time: '4min', temp: '92C' },
  { method: 'French Press', dose: '30g', water: '500ml', time: '4min', temp: '95C' },
];

const MOCK_REVIEWS = [
  { author: 'Marie L.', date: '12 fev. 2026', rating: 5, text: 'Un cafe exceptionnel, les notes de jasmin sont incroyables. Je recommande vivement pour les amateurs de cafes floraux.' },
  { author: 'Thomas R.', date: '8 fev. 2026', rating: 5, text: 'Ma decouverte de l\'annee. Complexe, elegant, avec une longueur en bouche remarquable. Parfait en V60.' },
  { author: 'Sophie D.', date: '3 fev. 2026', rating: 4, text: 'Tres bon cafe, belles notes d\'agrumes. Un peu leger a mon gout pour l\'espresso, mais magnifique en filtre.' },
  { author: 'Pierre M.', date: '28 jan. 2026', rating: 5, text: 'Qualite irreprochable. La torrefaction est parfaite, on sent tout le terroir. Livraison rapide en plus.' },
];

const SPEC_ITEMS = [
  { icon: 'fa-globe-africa', label: 'Ethiopie \u00b7 Yirgacheffe' },
  { icon: 'fa-mountain', label: '1800-2200m' },
  { icon: 'fa-tint', label: 'Lave' },
  { icon: 'fa-seedling', label: 'Arabica Heirloom' },
  { icon: 'fa-fire', label: 'Medium-Light' },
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

function TasteBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs uppercase tracking-wider text-muted w-20 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-crema rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-caramel to-copper transition-all duration-700"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-xs font-medium text-espresso w-6 text-right">{value}/10</span>
    </div>
  );
}

export default function PropositionIPage() {
  const [selectedFormat, setSelectedFormat] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'story' | 'preparation' | 'reviews'>('story');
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
      {/* -- Bandeau identification proposition -- */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-violet-600 text-white text-center py-2 text-sm font-semibold tracking-wide">
        <i className="fas fa-book-open mr-2" />
        VARIANTE I -- Magazine + Bandeau Pleine Largeur
      </div>

      {/* -- Header compact -- */}
      <header className="sticky top-8 z-40 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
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
           BANDEAU SPECS PLEINE LARGEUR
           Positionne entre header et contenu principal
         ================================================================ */}
      <div className="bg-crema border-y border-border py-2.5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-center gap-6 overflow-x-auto scrollbar-hide">
            {SPEC_ITEMS.map((spec, idx) => (
              <div key={spec.label} className="flex items-center gap-2 shrink-0">
                {idx > 0 && (
                  <span className="text-border mr-4 hidden sm:inline">|</span>
                )}
                <i className={`fas ${spec.icon} text-caramel text-xs`} />
                <span className="text-xs text-muted whitespace-nowrap">{spec.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* -- Breadcrumb compact -- */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-4 pb-1">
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
           HERO : GRID 2 COLONNES -- Texte gauche / Image droite
           Condense pour que le CTA rentre dans le viewport 1440x900
         ================================================================ */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">

          {/* ------------ GAUCHE : Texte editorial (60%) ------------ */}
          <div className="lg:col-span-3 space-y-5">

            {/* Section label */}
            <div className="section-label">
              {PRODUCT.tagline}
            </div>

            {/* Titre H1 reduit + rating inline */}
            <div className="space-y-2">
              <h1 className="font-display text-2xl lg:text-3xl text-espresso leading-tight">
                {PRODUCT.name}
              </h1>
              <div className="flex items-center gap-4">
                <StarRating rating={PRODUCT.reviews.average} size="md" />
                <span className="text-sm text-muted">
                  {PRODUCT.reviews.average}/5 -- {PRODUCT.reviews.count} avis
                </span>
                <span className="badge badge-forest text-xs">
                  <i className="fas fa-award mr-1" />
                  SCA {PRODUCT.score}
                </span>
              </div>
            </div>

            {/* Description condensee (1-2 lignes) */}
            <p className="text-sm lg:text-base leading-relaxed text-roast/80 max-w-2xl">
              {PRODUCT.description}
            </p>

            {/* Separateur editorial */}
            <div className="w-12 h-px bg-caramel/40" />

            {/* Notes aromatiques compact */}
            <div className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider text-muted font-semibold">
                Profil aromatique
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT.aromas.map((aroma) => (
                  <span
                    key={aroma}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-lait border border-border/60 text-roast hover:border-caramel/40 transition-colors"
                  >
                    {aroma}
                  </span>
                ))}
              </div>
            </div>

            {/* Barres de degustation compact */}
            <div className="space-y-2 max-w-md">
              <h3 className="text-xs uppercase tracking-wider text-muted font-semibold">
                Notes de degustation
              </h3>
              <div className="space-y-1.5">
                <TasteBar label="Intensite" value={PRODUCT.intensity} />
                <TasteBar label="Acidite" value={PRODUCT.acidity} />
                <TasteBar label="Corps" value={PRODUCT.body} />
                <TasteBar label="Douceur" value={PRODUCT.sweetness} />
              </div>
            </div>

            {/* Separateur */}
            <div className="w-full h-px bg-border" />

            {/* Format selector compact */}
            <div className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider text-muted font-semibold">
                Choisir un format
              </h3>
              <div className="flex flex-wrap gap-2">
                {PRODUCT.formats.map((format, idx) => (
                  <button
                    key={format.label}
                    onClick={() => setSelectedFormat(idx)}
                    className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                      selectedFormat === idx
                        ? 'bg-espresso text-white shadow-md'
                        : 'bg-lait border border-border text-roast hover:border-espresso/30'
                    }`}
                  >
                    {format.label}
                    <span className={`ml-2 ${selectedFormat === idx ? 'text-white/70' : 'text-muted'}`}>
                      {format.price.toFixed(2)}EUR
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Prix + Quantite + CTA en ligne */}
            <div className="space-y-3">
              {/* Prix */}
              <div className="flex items-end gap-3">
                <span className="price-tag text-2xl lg:text-3xl text-caramel">
                  {currentFormat.price.toFixed(2)}EUR
                </span>
                <span className="text-muted text-sm mb-0.5">
                  / {currentFormat.label}
                </span>
                <span className="text-xs text-muted mb-1">
                  ({PRODUCT.pricePer100g.toFixed(2)}EUR / 100g)
                </span>
              </div>

              {/* Quantite + Wishlist + CTA sur une ligne */}
              <div className="flex items-center gap-3">
                {/* Selecteur quantite */}
                <div className="flex items-center border border-border rounded-full overflow-hidden bg-lait">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                  >
                    <i className="fas fa-minus text-xs" />
                  </button>
                  <span className="w-10 text-center font-semibold text-espresso text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso hover:bg-crema transition-colors"
                  >
                    <i className="fas fa-plus text-xs" />
                  </button>
                </div>

                {/* Wishlist */}
                <button
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                    isWishlisted
                      ? 'bg-burgundy/10 border-burgundy/30 text-burgundy'
                      : 'border-border text-muted hover:text-burgundy hover:border-burgundy/30'
                  }`}
                >
                  <i className={`${isWishlisted ? 'fas' : 'far'} fa-heart text-sm`} />
                </button>

                {/* CTA principal */}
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
              </div>

              {/* Reassurance compact 1 ligne */}
              <div className="flex items-center gap-4 pt-1 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <i className="fas fa-truck text-caramel/70 text-[10px]" />
                  <span>Livraison offerte des 50EUR</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <i className="fas fa-undo text-caramel/70 text-[10px]" />
                  <span>Retour 14 jours</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <i className="fas fa-shield-alt text-caramel/70 text-[10px]" />
                  <span>Paiement securise</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <i className="fas fa-coffee text-caramel/70 text-[10px]" />
                  <span>Torrefie a la commande</span>
                </div>
              </div>
            </div>
          </div>

          {/* ------------ DROITE : Image portrait sticky (40%) ------------ */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-28">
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
              <div className="mt-6 p-5 bg-lait rounded-xl border border-border/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center">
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

        {/* ================================================================
             SOUS LE FOLD : Onglets editoriaux
           ================================================================ */}
        <section className="mt-20 lg:mt-28">
          {/* Separateur decoratif */}
          <div className="divider-coffee">
            <i className="fas fa-coffee text-caramel/30" />
          </div>

          {/* Onglets */}
          <div className="border-b border-border mt-8">
            <div className="flex gap-0">
              {[
                { key: 'story' as const, label: "L'histoire de ce cafe", icon: 'fa-book-open' },
                { key: 'preparation' as const, label: 'Conseils de preparation', icon: 'fa-flask' },
                { key: 'reviews' as const, label: `Avis clients (${PRODUCT.reviews.count})`, icon: 'fa-star' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-4 text-sm font-medium transition-all relative ${
                    activeTab === tab.key
                      ? 'text-espresso'
                      : 'text-muted hover:text-espresso'
                  }`}
                >
                  <i className={`fas ${tab.icon} mr-2 text-xs`} />
                  {tab.label}
                  {activeTab === tab.key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Contenu des onglets */}
          <div className="py-10 lg:py-14 max-w-4xl">
            {/* -- Onglet : Histoire -- */}
            {activeTab === 'story' && (
              <div className="animate-fade-in space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-6">
                    <h2 className="font-display text-2xl lg:text-3xl text-espresso">
                      Du terroir a la tasse
                    </h2>
                    <div className="space-y-4 text-roast/80 leading-relaxed lg:leading-8">
                      <p>
                        L&apos;Ethiopie est le berceau du cafe. La legende raconte qu&apos;un berger nomme Kaldi decouvrit les vertus energisantes du cafeier en observant ses chevres, plus vives apres avoir consomme les baies rouges d&apos;un arbuste inconnu. Aujourd&apos;hui, la region de Yirgacheffe est reconnue comme l&apos;un des terroirs les plus prestigieux au monde. Nos lots proviennent de la cooperative Konga, situee a 1950m d&apos;altitude, ou 300 familles cultivent le cafe selon des methodes ancestrales. Le processus lave, minutieusement controle, revele toute la complexite aromatique de ce cru d&apos;exception.
                      </p>
                      <p>
                        La recolte se fait exclusivement a la main, cerise par cerise, entre octobre et janvier.
                        Seules les cerises parfaitement mures sont selectionnees, garantissant une qualite homogene
                        et une complexite aromatique remarquable. Le sechage sur lits africains sureleves permet une
                        ventilation optimale et un controle precis du taux d&apos;humidite.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="aspect-[4/3] rounded-xl bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center">
                      <i className="fas fa-mountain text-3xl text-caramel/20" />
                    </div>
                    <p className="text-xs text-muted italic text-center">
                      Les montagnes de Yirgacheffe, berceau de notre cafe
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* -- Onglet : Preparation -- */}
            {activeTab === 'preparation' && (
              <div className="animate-fade-in space-y-8">
                <h2 className="font-display text-2xl lg:text-3xl text-espresso">
                  Sublimez chaque tasse
                </h2>
                <p className="text-roast/80 leading-relaxed max-w-2xl">
                  Ce cafe revele le meilleur de lui-meme en methode douce. Nous recommandons particulierement
                  le V60 pour exprimer toute sa finesse florale, ou le Chemex pour un corps plus ample.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PREP_METHODS.map((m) => (
                    <div
                      key={m.method}
                      className="card p-5 hover:shadow-medium transition-shadow"
                    >
                      <h3 className="font-semibold text-espresso mb-3 text-sm">{m.method}</h3>
                      <div className="space-y-2">
                        {[
                          { label: 'Dose', value: m.dose, icon: 'fa-balance-scale' },
                          { label: 'Eau', value: m.water, icon: 'fa-tint' },
                          { label: 'Temps', value: m.time, icon: 'fa-clock' },
                          { label: 'Temperature', value: m.temp, icon: 'fa-thermometer-half' },
                        ].map((param) => (
                          <div key={param.label} className="flex items-center justify-between text-xs">
                            <span className="text-muted flex items-center gap-1.5">
                              <i className={`fas ${param.icon} text-caramel/50 w-3 text-center`} />
                              {param.label}
                            </span>
                            <span className="font-medium text-espresso">{param.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* -- Onglet : Avis clients -- */}
            {activeTab === 'reviews' && (
              <div className="animate-fade-in space-y-8">
                {/* Resume */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="text-center sm:text-left">
                    <div className="price-tag text-5xl text-espresso">{PRODUCT.reviews.average}</div>
                    <div className="text-sm text-muted mt-1">sur 5</div>
                  </div>
                  <div className="space-y-2">
                    <StarRating rating={PRODUCT.reviews.average} size="lg" />
                    <p className="text-sm text-muted">Base sur {PRODUCT.reviews.count} avis verifies</p>
                  </div>
                </div>

                <div className="w-full h-px bg-border" />

                {/* Liste des avis */}
                <div className="space-y-6">
                  {MOCK_REVIEWS.map((review, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-crema flex items-center justify-center text-sm font-semibold text-caramel">
                            {review.author.charAt(0)}
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-espresso">{review.author}</span>
                            <div className="flex items-center gap-2">
                              <StarRating rating={review.rating} size="sm" />
                              <span className="text-xs text-muted">{review.date}</span>
                            </div>
                          </div>
                        </div>
                        <span className="badge badge-forest text-[10px]">
                          <i className="fas fa-check mr-1" />
                          Achat verifie
                        </span>
                      </div>
                      <p className="text-sm text-roast/80 leading-relaxed pl-12">{review.text}</p>
                      {idx < MOCK_REVIEWS.length - 1 && <div className="h-px bg-border/50 mt-4" />}
                    </div>
                  ))}
                </div>

                {/* Voir plus */}
                <div className="text-center pt-4">
                  <button className="btn-secondary text-sm">
                    Voir tous les avis
                    <i className="fas fa-arrow-right text-xs" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ================================================================
             RECOMMANDATIONS
           ================================================================ */}
        <section className="mt-12 lg:mt-20 pb-16 lg:pb-24">
          <div className="divider-coffee">
            <i className="fas fa-coffee text-caramel/30" />
          </div>

          <div className="mt-10 space-y-8">
            <div className="flex items-end justify-between">
              <div>
                <div className="section-label mb-3">Selection</div>
                <h2 className="font-display text-2xl lg:text-3xl text-espresso">
                  Vous aimerez aussi
                </h2>
              </div>
              <a href="#" className="hidden sm:flex items-center gap-2 text-sm font-medium text-caramel hover:text-copper transition-colors">
                Voir tout
                <i className="fas fa-arrow-right text-xs" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {RECOMMENDATIONS.map((reco) => (
                <div key={reco.name} className="product-card group cursor-pointer">
                  <div className="product-image-wrapper aspect-[3/4]">
                    <div className="w-full h-full bg-gradient-to-b from-crema to-[#ebe3d9] flex items-center justify-center product-image-scale">
                      <i className="fas fa-mug-hot text-3xl text-caramel/15 group-hover:text-caramel/25 transition-colors" />
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="text-xs text-muted uppercase tracking-wider">{reco.origin}</div>
                    <h3 className="font-display text-base text-espresso group-hover:text-caramel transition-colors">
                      {reco.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="price-tag text-lg text-caramel">{reco.price.toFixed(2)}EUR</span>
                      <span className="text-xs text-forest font-medium">SCA {reco.score}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Lien mobile */}
            <div className="sm:hidden text-center">
              <a href="#" className="text-sm font-medium text-caramel hover:text-copper transition-colors inline-flex items-center gap-2">
                Voir toute la selection
                <i className="fas fa-arrow-right text-xs" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* -- Footer minimal -- */}
      <footer className="bg-roast text-white/60 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center text-sm">
          <span className="font-display text-lg text-white/80">La Brulerie</span>
          <p className="mt-2">Page de test -- Variante I : Magazine + Bandeau Pleine Largeur</p>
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
            className={`flex-1 btn-primary-lg text-sm py-3`}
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
