'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import UserMenu from '@/components/UserMenu';

export default function NotreHistoirePage() {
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
      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft' : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </span>
              <span className="font-display text-2xl text-espresso">La Br&ucirc;lerie</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products?type=coffee" className="text-espresso hover:text-caramel transition-colors font-medium">Caf&eacute;s</Link>
              <Link href="/products?type=tea" className="text-espresso hover:text-tea transition-colors font-medium">Th&eacute;s</Link>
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
          {/* Image de fond */}
          <div className="absolute inset-0">
            <Image
              src="/images/hero-notre-histoire.png"
              alt="Notre atelier de torr&eacute;faction"
              fill
              className="object-cover"
              priority
            />
          </div>
          {/* Overlay directionnel */}
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/95 via-espresso/80 to-espresso/60"></div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl md:text-5xl text-white mb-8 leading-tight">
                On m&apos;a dit que c&apos;&eacute;tait impossible.
              </h1>
              <p className="text-white/80 text-xl md:text-2xl leading-relaxed font-light italic">
                &laquo; Tu quittes ton CDI pour torr&eacute;fier du caf&eacute; ? Tu es fou. &raquo;
              </p>
            </div>
          </div>

          {/* Fl&egrave;che anim&eacute;e vers le bas */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
            <i className="fas fa-chevron-down text-white/50 text-2xl animate-bounce"></i>
          </div>
        </section>

        {/* ================================================================
            SECTION 2 -- CHAPITRE 1 : LE D&Eacute;CLIC (fond crema)
            ================================================================ */}
        <section className="bg-crema py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-5 gap-12 md:gap-16 items-start">
              {/* Texte -- 60% (3 cols sur 5) */}
              <div className="md:col-span-3 order-2 md:order-1">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-14 h-14 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-2xl">1</span>
                  <span className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase">Le D&eacute;clic</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  C&apos;&eacute;tait un mardi matin, 7h42. Je buvais mon troisi&egrave;me caf&eacute; de la journ&eacute;e dans l&apos;open space.
                  Un caf&eacute; insipide, ti&egrave;de, sans &acirc;me. Le m&ecirc;me que la veille. Le m&ecirc;me que depuis 5 ans.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Et l&agrave;, j&apos;ai eu cette pens&eacute;e qui m&apos;a glac&eacute; : <em>&laquo; Est-ce que c&apos;est &ccedil;a, ma vie ?
                  Boire du mauvais caf&eacute; en attendant le week-end ? &raquo;</em>
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  J&apos;avais 32 ans. Un bon salaire. Un appartement. Une &laquo; belle situation &raquo; comme
                  disait ma m&egrave;re. Mais chaque matin, je me r&eacute;veillais avec cette boule au ventre.
                  Ce sentiment qu&apos;il me manquait quelque chose d&apos;essentiel.
                </p>

                {/* Citation avec barre caramel */}
                <div className="border-l-4 border-caramel bg-espresso/5 p-6 rounded-r-xl">
                  <p className="text-espresso text-lg italic">
                    &laquo; Le probl&egrave;me, ce n&apos;est pas de rater sa vie. C&apos;est de ne jamais essayer de la r&eacute;ussir. &raquo;
                  </p>
                </div>
              </div>

              {/* Image -- 40% (2 cols sur 5) */}
              <div className="md:col-span-2 order-1 md:order-2">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden relative">
                  <Image
                    src="/images/ambiance-cafe-latte-art.png"
                    alt="Le d&eacute;clic - un caf&eacute; qui change tout"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 3 -- TRANSITION VISUELLE (pleine largeur, 50vh)
            Paysage &Eacute;thiopien
            ================================================================ */}
        <section className="relative h-[50vh] min-h-[350px] flex items-end overflow-hidden">
          {/* Image de fond */}
          <div className="absolute inset-0">
            <Image
              src="/images/plantations-ethiopie.png"
              alt="Les plantations d'&Eacute;thiopie"
              fill
              className="object-cover"
            />
          </div>
          {/* Overlay gradient du bas */}
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent"></div>

          <div className="container mx-auto px-6 relative z-10 pb-12">
            <p className="text-white/80 text-sm uppercase tracking-[0.2em] mb-2">Yirgacheffe, &Eacute;thiopie</p>
            <p className="font-display text-3xl md:text-4xl text-white">L&agrave; o&ugrave; tout a commenc&eacute;</p>
          </div>
        </section>

        {/* ================================================================
            SECTION 4 -- CHAPITRE 2 : LA R&Eacute;V&Eacute;LATION (fond blanc)
            Grid INVERS&Eacute; : image &agrave; gauche, texte &agrave; droite
            ================================================================ */}
        <section className="bg-white py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-5 gap-12 md:gap-16 items-start">
              {/* Image -- 40% (2 cols sur 5) */}
              <div className="md:col-span-2">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                  <Image
                    src="/images/ambiance-the-tetsubin.png"
                    alt="La r&eacute;v&eacute;lation - c&eacute;r&eacute;monie du caf&eacute; en &Eacute;thiopie"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Texte -- 60% (3 cols sur 5) */}
              <div className="md:col-span-3">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-14 h-14 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-2xl">2</span>
                  <span className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase">La R&eacute;v&eacute;lation</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  Trois mois plus tard, j&apos;&eacute;tais en &Eacute;thiopie. Seul. Avec un sac &agrave; dos et z&eacute;ro plan.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Je me souviens de ce moment comme si c&apos;&eacute;tait hier. J&apos;&eacute;tais dans les montagnes de Yirgacheffe,
                  &agrave; 2000 m&egrave;tres d&apos;altitude. Une femme m&apos;a tendu une tasse. Un caf&eacute; pr&eacute;par&eacute; selon la tradition,
                  avec une c&eacute;r&eacute;monie qui dure une heure.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  La premi&egrave;re gorg&eacute;e a chang&eacute; ma vie.
                </p>

                <p className="text-espresso text-xl leading-relaxed">
                  Ce n&apos;&eacute;tait pas juste du caf&eacute;. C&apos;&eacute;tait une explosion. Des notes de jasmin, de bergamote,
                  une acidit&eacute; brillante comme un rayon de soleil. J&apos;ai compris que tout ce que je buvais
                  depuis 32 ans n&apos;&eacute;tait qu&apos;une p&acirc;le imitation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 5 -- CHAPITRE 3 : L'&Eacute;PREUVE (fond espresso, texte blanc)
            ================================================================ */}
        <section className="bg-espresso text-white py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              {/* Titre chapitre */}
              <div className="flex items-center gap-4 mb-12">
                <span className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-burgundy font-display text-2xl">3</span>
                <span className="text-burgundy text-sm font-semibold tracking-[0.2em] uppercase">L&apos;&Eacute;preuve</span>
              </div>

              <p className="text-white text-xl md:text-2xl leading-relaxed mb-8 font-light">
                De retour en France, j&apos;ai d&eacute;missionn&eacute;. Tout le monde pensait que j&apos;&eacute;tais devenu fou.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-8">
                &laquo; Et tu vas vivre de quoi ? &raquo; me demandait mon p&egrave;re.
                &laquo; Le caf&eacute;, c&apos;est un march&eacute; satur&eacute; &raquo; m&apos;expliquaient les &laquo; experts &raquo;.
                &laquo; Tu as pens&eacute; &agrave; tes cr&eacute;dits ? &raquo; s&apos;inqui&eacute;tait ma banqui&egrave;re.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-12">
                Ils n&apos;avaient pas tort. Les premiers mois ont &eacute;t&eacute; terrifiants.
                J&apos;ai appris &agrave; torr&eacute;fier dans un garage, avec un vieux torr&eacute;facteur achet&eacute; sur Le Bon Coin.
                J&apos;ai rat&eacute; des dizaines de lots. J&apos;ai dout&eacute;. Beaucoup dout&eacute;.
              </p>

              {/* Stats en grand */}
              <div className="grid grid-cols-3 gap-4 md:gap-6 my-12">
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">247</div>
                  <div className="text-white/50 text-sm">Lots rat&eacute;s avant de r&eacute;ussir</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">18</div>
                  <div className="text-white/50 text-sm">Mois sans salaire</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-6 md:p-8 text-center">
                  <div className="text-5xl md:text-6xl font-display text-burgundy mb-2">1</div>
                  <div className="text-white/50 text-sm">R&ecirc;ve qui valait le coup</div>
                </div>
              </div>

              {/* Image + texte final */}
              <div className="grid md:grid-cols-2 gap-12 items-center mt-12">
                <div className="aspect-video rounded-2xl overflow-hidden relative">
                  <Image
                    src="/images/texture-grains-cafe.png"
                    alt="L'&eacute;preuve - les premiers pas de la torr&eacute;faction"
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="text-white/70 text-lg leading-relaxed">
                  Mais chaque matin, je me levais avec une certitude : je faisais enfin quelque chose qui avait du sens.
                  Je ne vendais pas du caf&eacute;. Je partageais une exp&eacute;rience. Une &eacute;motion. Un morceau de ce que j&apos;avais
                  ressenti ce jour-l&agrave; en &Eacute;thiopie.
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
              {/* Barre verticale */}
              <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 bg-border"></div>

              {/* Node 1 -- 2019 */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2019</span>
                  <h3 className="text-espresso font-semibold mt-1">Le d&eacute;clic</h3>
                  <p className="text-muted text-sm mt-1">Un caf&eacute; insipide de trop</p>
                </div>
              </div>

              {/* Node 2 -- 2020 */}
              <div className="relative flex mb-12 pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2020</span>
                  <h3 className="text-espresso font-semibold mt-1">L&apos;&Eacute;thiopie</h3>
                  <p className="text-muted text-sm mt-1">Premier voyage, premi&egrave;re r&eacute;v&eacute;lation</p>
                </div>
              </div>

              {/* Node 3 -- 2021 */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2021</span>
                  <h3 className="text-espresso font-semibold mt-1">Le garage</h3>
                  <p className="text-muted text-sm mt-1">247 lots rat&eacute;s, 1 r&eacute;ussi</p>
                </div>
              </div>

              {/* Node 4 -- 2022 */}
              <div className="relative flex mb-12 pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2022</span>
                  <h3 className="text-espresso font-semibold mt-1">L&apos;atelier</h3>
                  <p className="text-muted text-sm mt-1">Notre torr&eacute;facteur &agrave; Paris</p>
                </div>
              </div>

              {/* Node 5 -- 2023 */}
              <div className="relative flex md:justify-end mb-12 pl-12 md:pl-0 md:pr-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2023</span>
                  <h3 className="text-espresso font-semibold mt-1">En ligne</h3>
                  <p className="text-muted text-sm mt-1">La Br&ucirc;lerie ouvre son site</p>
                </div>
              </div>

              {/* Node 6 -- 2024 */}
              <div className="relative flex pl-12 md:pl-[calc(50%+2rem)]">
                <div className="absolute left-[0.6875rem] md:left-1/2 md:-translate-x-1/2 top-1 w-3 h-3 rounded-full bg-caramel border-2 border-crema"></div>
                <div>
                  <span className="font-display text-lg text-caramel">2024</span>
                  <h3 className="text-espresso font-semibold mt-1">La communaut&eacute;</h3>
                  <p className="text-muted text-sm mt-1">3000+ rebelles du caf&eacute;</p>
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
                Aujourd&apos;hui, La Br&ucirc;lerie, ce n&apos;est pas juste une boutique de caf&eacute;.
                C&apos;est une r&eacute;bellion.
              </p>

              <p className="text-white/70 text-lg leading-relaxed mb-12">
                Une r&eacute;bellion contre la m&eacute;diocrit&eacute;. Contre l&apos;id&eacute;e qu&apos;on devrait se contenter du &laquo; pas mal &raquo;.
                Contre ces caf&eacute;s industriels qui ont vol&eacute; le go&ucirc;t du vrai caf&eacute; &agrave; des g&eacute;n&eacute;rations enti&egrave;res.
              </p>

              <h3 className="font-display text-2xl md:text-3xl text-white text-center mb-10">
                Ce qu&apos;on d&eacute;fend. Vraiment.
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Card 1 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-hand-holding-heart text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Des producteurs, pas des fournisseurs</h4>
                    <p className="text-white/60 text-sm leading-relaxed">On conna&icirc;t le pr&eacute;nom de chaque fermier avec qui on travaille. On paie 40% au-dessus du prix du march&eacute;. Parce que le vrai luxe, c&apos;est la justice.</p>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-fire text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Torr&eacute;fi&eacute; hier, pas il y a 6 mois</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Votre caf&eacute; est torr&eacute;fi&eacute; apr&egrave;s votre commande. Jamais avant. Parce qu&apos;un caf&eacute;, c&apos;est comme du pain frais : &ccedil;a se d&eacute;guste, &ccedil;a ne se stocke pas.</p>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-seedling text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Z&eacute;ro bullshit</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Pas de &laquo; notes de terroir complexes &raquo; si on n&apos;y croit pas. Pas de labels marketing. Juste du caf&eacute; d&apos;exception, point.</p>
                  </div>
                </div>

                {/* Card 4 */}
                <div className="bg-white/5 rounded-2xl p-8 flex gap-5">
                  <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-users text-caramel"></i>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Une communaut&eacute;, pas des clients</h4>
                    <p className="text-white/60 text-sm leading-relaxed">Vous n&apos;achetez pas du caf&eacute;. Vous rejoignez des gens qui refusent de se contenter du m&eacute;diocre. Dans leur tasse comme dans leur vie.</p>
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
                Et vous dans tout &ccedil;a ?
              </p>

              <p className="text-muted text-lg leading-relaxed mb-8">
                Si vous lisez ces lignes, c&apos;est que vous aussi, quelque part, vous cherchez plus.
                Plus de sens. Plus de go&ucirc;t. Plus d&apos;authenticit&eacute;.
              </p>

              <p className="text-muted text-lg leading-relaxed mb-8">
                Je ne vais pas vous dire que notre caf&eacute; va changer votre vie.
                Ce serait mentir. Et on ne fait pas &ccedil;a ici.
              </p>

              <p className="text-espresso text-xl leading-relaxed mb-12">
                Mais je peux vous promettre une chose : chaque tasse que vous boirez racontera une histoire.
                Celle d&apos;un fermier &eacute;thiopien qui se l&egrave;ve &agrave; 5h pour cueillir les cerises &agrave; la main.
                Celle d&apos;un mec qui a tout plaqu&eacute; pour suivre sa passion.
                Et maintenant, la v&ocirc;tre.
              </p>

              <h2 className="font-display text-3xl md:text-4xl text-espresso mb-6">
                Pr&ecirc;t &agrave; go&ucirc;ter la diff&eacute;rence ?
              </h2>
              <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
                Le premier pas, c&apos;est toujours le plus dur. Mais croyez-moi :
                une fois que vous aurez go&ucirc;t&eacute;, vous ne pourrez plus revenir en arri&egrave;re.
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/products?type=coffee"
                  className="inline-flex items-center gap-3 bg-caramel text-white px-10 py-5 rounded-full font-semibold text-lg hover:bg-copper transition-all hover:scale-105 shadow-medium"
                >
                  <i className="fas fa-mug-hot"></i>
                  D&eacute;couvrir nos caf&eacute;s
                </Link>
                <Link
                  href="/products?type=tea"
                  className="inline-flex items-center gap-3 bg-tea text-white px-10 py-5 rounded-full font-semibold text-lg hover:bg-tea-dark transition-all hover:scale-105 shadow-medium"
                >
                  <i className="fas fa-leaf"></i>
                  Explorer nos th&eacute;s
                </Link>
              </div>

              <p className="text-muted text-sm mt-10 italic">
                P.S. : Si notre histoire vous a parl&eacute;, partagez-la. Les r&eacute;volutions commencent toujours par une conversation.
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 9 -- STATS (fond crema, card flottante)
            ================================================================ */}
        <section className="bg-crema pb-20 md:pb-28">
          <div className="container mx-auto px-6">
            <div className="bg-white rounded-3xl shadow-soft p-8 md:p-12 max-w-3xl mx-auto">
              <h3 className="font-display text-2xl text-espresso text-center mb-8">
                Ce que &ccedil;a donne, concr&egrave;tement
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-4xl font-display text-caramel mb-2">3,247</div>
                  <div className="text-muted text-sm">Rebelles du caf&eacute;</div>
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

      {/* Footer */}
      <footer className="bg-espresso text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-10 mb-12">
            {/* Logo + baseline */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                  <i className="fas fa-mug-hot text-espresso text-lg"></i>
                </div>
                <span className="font-display text-xl">La Br&ucirc;lerie</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                Pas juste du caf&eacute;. Une r&eacute;volution dans votre tasse.
              </p>
            </div>

            {/* Boutique */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">Boutique</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/products?type=coffee" className="hover:text-caramel transition-colors">Nos caf&eacute;s</Link></li>
                <li><Link href="/products?type=tea" className="hover:text-caramel transition-colors">Nos th&eacute;s</Link></li>
                <li><Link href="/products" className="hover:text-caramel transition-colors">Tous les produits</Link></li>
              </ul>
            </div>

            {/* &Agrave; propos */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">&Agrave; propos</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/notre-histoire" className="hover:text-caramel transition-colors">Notre histoire</Link></li>
                <li><Link href="#" className="hover:text-caramel transition-colors">FAQ</Link></li>
                <li><Link href="#" className="hover:text-caramel transition-colors">Contact</Link></li>
              </ul>
            </div>

            {/* L&eacute;gal */}
            <div>
              <h4 className="text-white/80 font-semibold text-sm uppercase tracking-wider mb-4">L&eacute;gal</h4>
              <ul className="space-y-2 text-sm text-white/50">
                <li><Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link></li>
                <li><Link href="/confidentialite" className="hover:text-caramel transition-colors">Confidentialit&eacute;</Link></li>
                <li><Link href="/retours" className="hover:text-caramel transition-colors">Retours &amp; remboursements</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-white/40 text-sm">
            &copy; 2025 La Br&ucirc;lerie. Pas juste du caf&eacute;. Une r&eacute;volution.
          </div>
        </div>
      </footer>
    </>
  );
}
