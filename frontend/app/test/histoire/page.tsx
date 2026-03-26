'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import UserMenu from '@/components/UserMenu';

export default function TestHistoireImmersivePage() {
  const { isAuthenticated } = useAuthStore();
  const { getItemCount } = useCartStore();
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* ================================================================
          BANDEAU PROPOSITION
          ================================================================ */}
      <div className="fixed top-0 left-0 right-0 z-[60] bg-teal-600 text-white text-center py-2 text-sm font-semibold tracking-wide">
        PROPOSITION -- Notre Histoire Immersive (Scroll Cinematique)
      </div>

      {/* ================================================================
          HEADER COMPACT
          ================================================================ */}
      <header className={`sticky top-8 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft' : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </span>
              <span className="font-display text-2xl text-espresso">La Brulerie</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products?type=coffee" className="text-espresso hover:text-caramel transition-colors font-medium">Cafes</Link>
              <Link href="/products?type=tea" className="text-espresso hover:text-tea transition-colors font-medium">Thes</Link>
              <Link href="/products" className="text-muted hover:text-caramel transition-colors font-medium">Tous les produits</Link>
              <Link href="/notre-histoire" className="text-caramel font-medium">Notre Histoire</Link>
            </nav>

            <div className="flex items-center gap-4">
              {mounted && isAuthenticated ? (
                <UserMenu />
              ) : (
                <Link href="/login" className="w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                  <i className="fas fa-user text-lg"></i>
                </Link>
              )}

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg"></i>
                {mounted && getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="bg-crema min-h-screen">

        {/* ================================================================
            SECTION 1 -- HERO IMMERSIF (70vh mobile, 60vh desktop)
            ================================================================ */}
        <section className="relative h-[70vh] md:h-[60vh] min-h-[450px] flex items-center overflow-hidden">
          {/* Fond simule par gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-espresso to-roast"></div>
          {/* Overlay directionnel */}
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/95 via-espresso/80 to-espresso/60"></div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl md:text-5xl text-white mb-8 leading-tight">
                On m&apos;a dit que c&apos;etait impossible.
              </h1>
              <p className="text-white/80 text-xl md:text-2xl leading-relaxed font-light italic">
                &laquo; Tu quittes ton CDI pour torrefier du cafe ? Tu es fou. &raquo;
              </p>
            </div>
          </div>

          {/* Fleche animee vers le bas */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
            <i className="fas fa-chevron-down text-white/50 text-2xl animate-bounce"></i>
          </div>
        </section>

        {/* ================================================================
            SECTION 2 -- CHAPITRE 1 : LE DECLIC (fond crema)
            ================================================================ */}
        <section className="bg-crema py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-5 gap-12 md:gap-16 items-start">
              {/* Texte -- 60% (3 cols sur 5) */}
              <div className="md:col-span-3 order-2 md:order-1">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-14 h-14 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-2xl">1</span>
                  <span className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase">Le Declic</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  C&apos;etait un mardi matin, 7h42. Je buvais mon troisieme cafe de la journee dans l&apos;open space.
                  Un cafe insipide, tiede, sans ame. Le meme que la veille. Le meme que depuis 5 ans.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Et la, j&apos;ai eu cette pensee qui m&apos;a glace : <em>&laquo; Est-ce que c&apos;est ca, ma vie ?
                  Boire du mauvais cafe en attendant le week-end ? &raquo;</em>
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  J&apos;avais 32 ans. Un bon salaire. Un appartement. Une &laquo; belle situation &raquo; comme
                  disait ma mere. Mais chaque matin, je me reveillais avec cette boule au ventre.
                  Ce sentiment qu&apos;il me manquait quelque chose d&apos;essentiel.
                </p>

                {/* Citation avec barre caramel */}
                <div className="border-l-4 border-caramel bg-espresso/5 p-6 rounded-r-xl">
                  <p className="text-espresso text-lg italic">
                    &laquo; Le probleme, ce n&apos;est pas de rater sa vie. C&apos;est de ne jamais essayer de la reussir. &raquo;
                  </p>
                </div>
              </div>

              {/* Image placeholder -- 40% (2 cols sur 5) */}
              <div className="md:col-span-2 order-1 md:order-2">
                <div className="aspect-[3/4] rounded-2xl bg-gradient-to-b from-muted/10 to-muted/20 flex items-center justify-center">
                  <i className="fas fa-briefcase text-muted/30 text-6xl"></i>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 3 -- TRANSITION VISUELLE (pleine largeur, 50vh)
            Simule le paysage Ethiopien
            ================================================================ */}
        <section className="relative h-[50vh] min-h-[350px] flex items-end overflow-hidden">
          {/* Fond simule */}
          <div className="absolute inset-0 bg-gradient-to-br from-forest to-tea"></div>
          {/* Overlay gradient du bas */}
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent"></div>

          <div className="container mx-auto px-6 relative z-10 pb-12">
            <p className="text-white/80 text-sm uppercase tracking-[0.2em] mb-2">Yirgacheffe, Ethiopie</p>
            <p className="font-display text-3xl md:text-4xl text-white">La ou tout a commence</p>
          </div>
        </section>

        {/* ================================================================
            SECTION 4 -- CHAPITRE 2 : LA REVELATION (fond blanc)
            Grid INVERSE : image a gauche, texte a droite
            ================================================================ */}
        <section className="bg-white py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-5 gap-12 md:gap-16 items-start">
              {/* Image placeholder -- 40% (2 cols sur 5) */}
              <div className="md:col-span-2">
                <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-caramel/10 to-copper/10 flex items-center justify-center">
                  <i className="fas fa-globe-africa text-caramel/30 text-6xl"></i>
                </div>
              </div>

              {/* Texte -- 60% (3 cols sur 5) */}
              <div className="md:col-span-3">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-14 h-14 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-2xl">2</span>
                  <span className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase">La Revelation</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  Trois mois plus tard, j&apos;etais en Ethiopie. Seul. Avec un sac a dos et zero plan.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Je me souviens de ce moment comme si c&apos;etait hier. J&apos;etais dans les montagnes de Yirgacheffe,
                  a 2000 metres d&apos;altitude. Une femme m&apos;a tendu une tasse. Un cafe prepare selon la tradition,
                  avec une ceremonie qui dure une heure.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  La premiere gorgee a change ma vie.
                </p>

                <p className="text-espresso text-xl leading-relaxed">
                  Ce n&apos;etait pas juste du cafe. C&apos;etait une explosion. Des notes de jasmin, de bergamote,
                  une acidite brillante comme un rayon de soleil. J&apos;ai compris que tout ce que je buvais
                  depuis 32 ans n&apos;etait qu&apos;une pale imitation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 5 -- CHAPITRE 3 : L'EPREUVE (fond espresso, texte blanc)
            ================================================================ */}
        <section className="bg-espresso text-white py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              {/* Titre chapitre */}
              <div className="flex items-center gap-4 mb-12">
                <span className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-burgundy font-display text-2xl">3</span>
                <span className="text-burgundy text-sm font-semibold tracking-[0.2em] uppercase">L&apos;Epreuve</span>
              </div>

              <p className="text-white text-xl md:text-2xl leading-relaxed mb-8 font-light">
                De retour en France, j&apos;ai demissionne. Tout le monde pensait que j&apos;etais devenu fou.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-8">
                &laquo; Et tu vas vivre de quoi ? &raquo; me demandait mon pere.
                &laquo; Le cafe, c&apos;est un marche sature &raquo; m&apos;expliquaient les &laquo; experts &raquo;.
                &laquo; Tu as pense a tes credits ? &raquo; s&apos;inquietait ma banquiere.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-12">
                Ils n&apos;avaient pas tort. Les premiers mois ont ete terrifiants.
                J&apos;ai appris a torrefier dans un garage, avec un vieux torrefacteur achete sur Le Bon Coin.
                J&apos;ai rate des dizaines de lots. J&apos;ai doute. Beaucoup doute.
              </p>

              {/* Stats en grand */}
              <div className="grid grid-cols-3 gap-4 md:gap-6 my-12">
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">247</div>
                  <div className="text-white/50 text-sm">Lots rates avant de reussir</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">18</div>
                  <div className="text-white/50 text-sm">Mois sans salaire</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">1</div>
                  <div className="text-white/50 text-sm">Reve qui valait le coup</div>
                </div>
              </div>

              {/* Image placeholder + texte final */}
              <div className="grid md:grid-cols-2 gap-12 items-center mt-12">
                <div className="aspect-video rounded-2xl bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center">
                  <i className="fas fa-wrench text-white/20 text-5xl"></i>
                </div>
                <p className="text-white/70 text-lg leading-relaxed">
                  Mais chaque matin, je me levais avec une certitude : je faisais enfin quelque chose qui avait du sens.
                  Je ne vendais pas du cafe. Je partageais une experience. Une emotion. Un morceau de ce que j&apos;avais
                  ressenti ce jour-la en Ethiopie.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 6 -- TIMELINE VISUELLE (fond crema)
            ================================================================ */}
        <section className="bg-crema py-16 md:py-24">
          <div className="container mx-auto px-6">
            <h2 className="font-display text-3xl text-espresso text-center mb-16">Notre parcours</h2>

            <div className="max-w-3xl mx-auto relative">
              {/* Barre verticale -- a gauche sur mobile, au centre sur desktop */}
              <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-border"></div>

              {/* Node 1 -- 2019 (gauche sur desktop) */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2019</span>
                  <h3 className="text-espresso font-semibold mt-1">Le declic</h3>
                  <p className="text-muted text-sm mt-1">Un cafe insipide de trop</p>
                </div>
              </div>

              {/* Node 2 -- 2020 (droite sur desktop) */}
              <div className="relative flex mb-12 pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2020</span>
                  <h3 className="text-espresso font-semibold mt-1">L&apos;Ethiopie</h3>
                  <p className="text-muted text-sm mt-1">Premier voyage, premiere revelation</p>
                </div>
              </div>

              {/* Node 3 -- 2021 (gauche sur desktop) */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2021</span>
                  <h3 className="text-espresso font-semibold mt-1">Le garage</h3>
                  <p className="text-muted text-sm mt-1">247 lots rates, 1 reussi</p>
                </div>
              </div>

              {/* Node 4 -- 2022 (droite sur desktop) */}
              <div className="relative flex mb-12 pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2022</span>
                  <h3 className="text-espresso font-semibold mt-1">L&apos;atelier</h3>
                  <p className="text-muted text-sm mt-1">Notre torrefacteur a Paris</p>
                </div>
              </div>

              {/* Node 5 -- 2023 (gauche sur desktop) */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2023</span>
                  <h3 className="text-espresso font-semibold mt-1">En ligne</h3>
                  <p className="text-muted text-sm mt-1">La Brulerie ouvre son site</p>
                </div>
              </div>

              {/* Node 6 -- 2024 (droite sur desktop) */}
              <div className="relative flex pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2024</span>
                  <h3 className="text-espresso font-semibold mt-1">La communaute</h3>
                  <p className="text-muted text-sm mt-1">3000+ rebelles du cafe</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 7 -- CHAPITRE 4 : LA MISSION (fond espresso)
            4 cards valeurs en grid 2x2
            ================================================================ */}
        <section className="bg-espresso py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              {/* Titre chapitre */}
              <div className="flex items-center gap-4 mb-6">
                <span className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-forest font-display text-2xl">4</span>
                <span className="text-forest text-sm font-semibold tracking-[0.2em] uppercase">La Mission</span>
              </div>

              <p className="text-white text-xl md:text-2xl leading-relaxed mb-6 font-light">
                Aujourd&apos;hui, La Brulerie, ce n&apos;est pas juste une boutique de cafe.
                C&apos;est une rebellion.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-12">
                Une rebellion contre la mediocrite. Contre l&apos;idee qu&apos;on devrait se contenter du &laquo; pas mal &raquo;.
                Contre ces cafes industriels qui ont vole le gout du vrai cafe a des generations entieres.
              </p>

              <h3 className="font-display text-2xl md:text-3xl text-white text-center mb-10">
                Ce qu&apos;on defend. Vraiment.
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Card 1 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-hand-holding-heart text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Des producteurs, pas des fournisseurs</h4>
                    <p className="text-white/60 text-sm leading-relaxed">On connait le prenom de chaque fermier avec qui on travaille. On paie 40% au-dessus du prix du marche. Parce que le vrai luxe, c&apos;est la justice.</p>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-fire text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Torrefie hier, pas il y a 6 mois</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Votre cafe est torrefie apres votre commande. Jamais avant. Parce qu&apos;un cafe, c&apos;est comme du pain frais : ca se deguste, ca ne se stocke pas.</p>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-seedling text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Zero bullshit</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Pas de &laquo; notes de terroir complexes &raquo; si on n&apos;y croit pas. Pas de labels marketing. Juste du cafe d&apos;exception, point.</p>
                  </div>
                </div>

                {/* Card 4 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-users text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Une communaute, pas des clients</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Vous n&apos;achetez pas du cafe. Vous rejoignez des gens qui refusent de se contenter du mediocre. Dans leur tasse comme dans leur vie.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 8 -- CHAPITRE 5 + CTA (fond crema)
            ================================================================ */}
        <section className="bg-crema py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center">
              <div className="flex items-center justify-center gap-4 mb-8">
                <span className="w-14 h-14 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-2xl">5</span>
                <span className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase">L&apos;Invitation</span>
              </div>

              <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                Et vous dans tout ca ?
              </p>

              <p className="text-muted text-lg leading-relaxed mb-8">
                Si vous lisez ces lignes, c&apos;est que vous aussi, quelque part, vous cherchez plus.
                Plus de sens. Plus de gout. Plus d&apos;authenticite.
              </p>

              <p className="text-muted text-lg leading-relaxed mb-8">
                Je ne vais pas vous dire que notre cafe va changer votre vie.
                Ce serait mentir. Et on ne fait pas ca ici.
              </p>

              <p className="text-espresso text-xl leading-relaxed mb-12">
                Mais je peux vous promettre une chose : chaque tasse que vous boirez racontera une histoire.
                Celle d&apos;un fermier ethiopien qui se leve a 5h pour cueillir les cerises a la main.
                Celle d&apos;un mec qui a tout plaque pour suivre sa passion.
                Et maintenant, la votre.
              </p>

              <h2 className="font-display text-3xl md:text-4xl text-espresso mb-6">
                Pret a gouter la difference ?
              </h2>
              <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
                Le premier pas, c&apos;est toujours le plus dur. Mais croyez-moi :
                une fois que vous aurez goute, vous ne pourrez plus revenir en arriere.
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/products?type=coffee"
                  className="inline-flex items-center gap-3 bg-caramel text-white px-10 py-5 rounded-full font-semibold text-lg hover:bg-copper transition-all hover:scale-105 shadow-medium"
                >
                  <i className="fas fa-mug-hot"></i>
                  Decouvrir nos cafes
                </Link>
                <Link
                  href="/products?type=tea"
                  className="inline-flex items-center gap-3 bg-tea text-white px-10 py-5 rounded-full font-semibold text-lg hover:bg-tea-dark transition-all hover:scale-105 shadow-medium"
                >
                  <i className="fas fa-leaf"></i>
                  Explorer nos thes
                </Link>
              </div>

              <p className="text-muted text-sm mt-10 italic">
                P.S. : Si notre histoire vous a parle, partagez-la. Les revolutions commencent toujours par une conversation.
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 9 -- STATS (fond blanc, card flottante)
            ================================================================ */}
        <section className="bg-crema pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <div className="bg-white rounded-3xl shadow-soft p-8 md:p-12 max-w-3xl mx-auto">
              <h3 className="font-display text-2xl text-espresso text-center mb-8">
                Ce que ca donne, concretement
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-4xl font-display text-caramel mb-2">3,247</div>
                  <div className="text-muted text-sm">Rebelles du cafe</div>
                </div>
                <div>
                  <div className="text-4xl font-display text-caramel mb-2">12</div>
                  <div className="text-muted text-sm">Fermes partenaires</div>
                </div>
                <div>
                  <div className="text-4xl font-display text-caramel mb-2">0</div>
                  <div className="text-muted text-sm">Compromis</div>
                </div>
                <div>
                  <div className="text-4xl font-display text-caramel mb-2">100%</div>
                  <div className="text-muted text-sm">De passion</div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* ================================================================
          FOOTER COMPLET (fond espresso)
          ================================================================ */}
      <footer className="bg-espresso text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            {/* Logo + baseline */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                  <i className="fas fa-mug-hot text-espresso text-lg"></i>
                </div>
                <span className="font-display text-xl">La Brulerie</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                Pas juste du cafe. Une revolution dans votre tasse.
              </p>
            </div>

            {/* Boutique */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">Boutique</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/products?type=coffee" className="hover:text-caramel transition-colors">Nos cafes</Link></li>
                <li><Link href="/products?type=tea" className="hover:text-caramel transition-colors">Nos thes</Link></li>
                <li><Link href="/products" className="hover:text-caramel transition-colors">Tous les produits</Link></li>
              </ul>
            </div>

            {/* A propos */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">A propos</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/notre-histoire" className="hover:text-caramel transition-colors">Notre histoire</Link></li>
                <li><Link href="#" className="hover:text-caramel transition-colors">FAQ</Link></li>
                <li><Link href="#" className="hover:text-caramel transition-colors">Contact</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link></li>
                <li><Link href="/confidentialite" className="hover:text-caramel transition-colors">Confidentialite</Link></li>
                <li><Link href="/retours" className="hover:text-caramel transition-colors">Retours &amp; remboursements</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-white/40 text-sm">
            &copy; 2024 La Brulerie. Pas juste du cafe. Une revolution.
          </div>
        </div>
      </footer>
    </>
  );
}
