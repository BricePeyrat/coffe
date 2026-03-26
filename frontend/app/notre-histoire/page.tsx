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
        {/* Hero Section - The Hook */}
        <section className="relative h-[60vh] min-h-[500px] flex items-center overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="https://storage.googleapis.com/uxpilot-auth.appspot.com/a5eb8ffbd0-91a7bbad48d529fe8de0.png"
              alt="Notre atelier de torrefaction"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-espresso/95 via-espresso/80 to-espresso/60"></div>
          </div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-3xl">
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white mb-8 leading-tight">
                On m&apos;a dit que c&apos;etait impossible.
              </h1>
              <p className="text-white/80 text-xl md:text-2xl leading-relaxed font-light">
                &laquo; Tu quittes ton CDI pour torrefier du cafe ? Tu es fou. &raquo;
              </p>
            </div>
          </div>
        </section>

        {/* Story Content */}
        <section className="py-20">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">

              {/* Chapter 1: The Breaking Point */}
              <div className="mb-20">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-xl">1</span>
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

                <div className="bg-espresso/5 border-l-4 border-caramel p-6 rounded-r-xl my-12">
                  <p className="text-espresso text-lg italic">
                    &laquo; Le probleme, ce n&apos;est pas de rater sa vie. C&apos;est de ne jamais essayer de la reussir. &raquo;
                  </p>
                </div>
              </div>

              {/* Chapter 2: The Discovery */}
              <div className="mb-20">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-xl">2</span>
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

                <p className="text-espresso text-xl leading-relaxed mb-8">
                  Ce n&apos;etait pas juste du cafe. C&apos;etait une explosion. Des notes de jasmin, de bergamote,
                  une acidite brillante comme un rayon de soleil. J&apos;ai compris que tout ce que je buvais
                  depuis 32 ans n&apos;etait qu&apos;une pale imitation.
                </p>
              </div>

              {/* Visual Break - The Journey */}
              <div className="relative rounded-3xl overflow-hidden mb-20 aspect-[16/9]">
                <Image
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/a5eb8ffbd0-91a7bbad48d529fe8de0.png"
                  alt="Les plantations d'Ethiopie"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <p className="text-white/80 text-sm uppercase tracking-wider mb-2">Yirgacheffe, Ethiopie</p>
                  <p className="text-white text-2xl font-display">La ou tout a commence</p>
                </div>
              </div>

              {/* Chapter 3: The Struggle */}
              <div className="mb-20">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-12 h-12 rounded-full bg-burgundy/10 flex items-center justify-center text-burgundy font-display text-xl">3</span>
                  <span className="text-burgundy text-sm font-semibold tracking-[0.2em] uppercase">L&apos;Epreuve</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  De retour en France, j&apos;ai demissionne. Tout le monde pensait que j&apos;etais devenu fou.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  &laquo; Et tu vas vivre de quoi ? &raquo; me demandait mon pere.
                  &laquo; Le cafe, c&apos;est un marche sature &raquo; m&apos;expliquaient les &laquo; experts &raquo;.
                  &laquo; Tu as pense a tes credits ? &raquo; s&apos;inquietait ma banquiere.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Ils n&apos;avaient pas tort. Les premiers mois ont ete terrifiants.
                  J&apos;ai appris a torrefier dans un garage, avec un vieux torrefacteur achete sur Le Bon Coin.
                  J&apos;ai rate des dizaines de lots. J&apos;ai doute. Beaucoup doute.
                </p>

                <div className="grid md:grid-cols-3 gap-6 my-12">
                  <div className="bg-white rounded-2xl p-6 text-center shadow-soft">
                    <div className="text-4xl font-display text-burgundy mb-2">247</div>
                    <div className="text-muted text-sm">Lots rates avant de reussir</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 text-center shadow-soft">
                    <div className="text-4xl font-display text-burgundy mb-2">18</div>
                    <div className="text-muted text-sm">Mois sans salaire</div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 text-center shadow-soft">
                    <div className="text-4xl font-display text-burgundy mb-2">1</div>
                    <div className="text-muted text-sm">Reve qui valait le coup</div>
                  </div>
                </div>

                <p className="text-muted text-lg leading-relaxed">
                  Mais chaque matin, je me levais avec une certitude : je faisais enfin quelque chose qui avait du sens.
                  Je ne vendais pas du cafe. Je partageais une experience. Une emotion. Un morceau de ce que j&apos;avais
                  ressenti ce jour-la en Ethiopie.
                </p>
              </div>

              {/* Chapter 4: The Mission */}
              <div className="mb-20">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-12 h-12 rounded-full bg-forest/10 flex items-center justify-center text-forest font-display text-xl">4</span>
                  <span className="text-forest text-sm font-semibold tracking-[0.2em] uppercase">La Mission</span>
                </div>

                <p className="text-espresso text-xl md:text-2xl leading-relaxed mb-8 font-light">
                  Aujourd&apos;hui, La Brulerie, ce n&apos;est pas juste une boutique de cafe.
                  C&apos;est une rebellion.
                </p>

                <p className="text-muted text-lg leading-relaxed mb-8">
                  Une rebellion contre la mediocrite. Contre l&apos;idee qu&apos;on devrait se contenter du &laquo; pas mal &raquo;.
                  Contre ces cafes industriels qui ont vole le gout du vrai cafe a des generations entieres.
                </p>

                <div className="bg-espresso rounded-3xl p-8 md:p-12 text-white my-12">
                  <h3 className="font-display text-2xl md:text-3xl mb-8 text-center">
                    Ce qu&apos;on defend. Vraiment.
                  </h3>
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-hand-holding-heart text-caramel"></i>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Des producteurs, pas des fournisseurs</h4>
                        <p className="text-white/70 text-sm">On connait le prenom de chaque fermier avec qui on travaille. On paie 40% au-dessus du prix du marche. Parce que le vrai luxe, c&apos;est la justice.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-fire text-caramel"></i>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Torrefie hier, pas il y a 6 mois</h4>
                        <p className="text-white/70 text-sm">Votre cafe est torrefie apres votre commande. Jamais avant. Parce qu&apos;un cafe, c&apos;est comme du pain frais : ca se deguste, ca ne se stocke pas.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-seedling text-caramel"></i>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Zero bullshit</h4>
                        <p className="text-white/70 text-sm">Pas de &laquo; notes de terroir complexes &raquo; si on n&apos;y croit pas. Pas de labels marketing. Juste du cafe d&apos;exception, point.</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-caramel/20 flex items-center justify-center flex-shrink-0">
                        <i className="fas fa-users text-caramel"></i>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Une communaute, pas des clients</h4>
                        <p className="text-white/70 text-sm">Vous n&apos;achetez pas du cafe. Vous rejoignez des gens qui refusent de se contenter du mediocre. Dans leur tasse comme dans leur vie.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chapter 5: The Invitation */}
              <div className="mb-20">
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-12 h-12 rounded-full bg-caramel/10 flex items-center justify-center text-caramel font-display text-xl">5</span>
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

                <p className="text-espresso text-xl leading-relaxed mb-8">
                  Mais je peux vous promettre une chose : chaque tasse que vous boirez racontera une histoire.
                  Celle d&apos;un fermier ethiopien qui se leve a 5h pour cueillir les cerises a la main.
                  Celle d&apos;un mec qui a tout plaque pour suivre sa passion.
                  Et maintenant, la votre.
                </p>
              </div>

              {/* The Numbers - Proof */}
              <div className="bg-white rounded-3xl p-8 md:p-12 shadow-soft mb-20">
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
                    <div className="text-muted text-sm">Compromis sur la qualite</div>
                  </div>
                  <div>
                    <div className="text-4xl font-display text-caramel mb-2">100%</div>
                    <div className="text-muted text-sm">De passion (vraiment)</div>
                  </div>
                </div>
              </div>

              {/* Final CTA */}
              <div className="text-center">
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
                    className="inline-flex items-center gap-3 bg-tea text-white px-10 py-5 rounded-full font-semibold text-lg hover:bg-tea/90 transition-all hover:scale-105 shadow-medium"
                  >
                    <i className="fas fa-leaf"></i>
                    Explorer nos thes
                  </Link>
                </div>

                <p className="text-muted text-sm mt-8">
                  P.S. : Si notre histoire vous a parle, partagez-la. Les revolutions commencent toujours par une conversation.
                </p>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-espresso text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brulerie</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/60">
              <Link href="/products" className="hover:text-caramel transition-colors">Nos Produits</Link>
              <Link href="/notre-histoire" className="hover:text-caramel transition-colors">Notre Histoire</Link>
              <a href="mailto:contact@labrulerie.fr" className="hover:text-caramel transition-colors">Contact</a>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
            © 2024 La Brulerie. Pas juste du cafe. Une revolution.
          </div>
        </div>
      </footer>
    </>
  );
}
