import Link from 'next/link';
import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

export const metadata: Metadata = {
  title: 'Politique de Retour',
  description: 'Politique de retour et remboursement de La Brûlerie. 14 jours pour retourner vos produits.',
  alternates: { canonical: `${SITE_URL}/retours` },
};

export default function RetoursPage() {
  return (
    <div className="min-h-screen bg-crema">
      {/* Header */}
      <header className="bg-white shadow-soft">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </span>
              <span className="font-display text-2xl text-espresso">La Brulerie</span>
            </Link>
            <Link
              href="/"
              className="text-muted hover:text-caramel transition-colors text-sm flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i>
              Retour a l&apos;accueil
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Page title */}
          <div className="mb-12">
            <p className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase mb-3">
              Service client
            </p>
            <h1 className="font-display text-3xl md:text-4xl text-espresso">
              Politique de Retour
            </h1>
            <p className="text-muted mt-3">
              Derniere mise a jour : Fevrier 2026
            </p>
          </div>

          {/* Reassurance banner */}
          <div className="bg-white rounded-2xl p-6 shadow-soft mb-8 flex items-center gap-4">
            <div className="w-12 h-12 bg-caramel/10 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="fas fa-shield-alt text-caramel text-xl"></i>
            </div>
            <div>
              <p className="font-semibold text-espresso">Satisfait ou rembourse</p>
              <p className="text-muted text-sm">
                Vous disposez de 14 jours pour retourner un produit non ouvert.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-soft space-y-10">
            {/* Section 1 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                1. Conditions de retour
              </h2>
              <p className="text-muted leading-relaxed">
                Vous pouvez retourner tout produit achete
                sur notre site, sous reserve qu&apos;il soit dans son emballage d&apos;origine, non
                ouvert et en parfait etat. Les produits alimentaires ouverts ou dont le scelle a
                ete brise ne peuvent pas etre retournes pour des raisons d&apos;hygiene, sauf en
                cas de defaut de conformite.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                2. Delai de retractation
              </h2>
              <p className="text-muted leading-relaxed">
                Conformement a la legislation en vigueur,
                vous disposez d&apos;un delai de 14 jours calendaires a compter de la reception
                de votre commande pour exercer votre droit de retractation. Passe ce delai, aucun
                retour ne pourra etre accepte.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                3. Procedure de retour
              </h2>
              <p className="text-muted leading-relaxed mb-4">
                Pour effectuer un retour, veuillez suivre
                les etapes suivantes :
              </p>
              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 bg-caramel/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-caramel text-sm font-bold">1</span>
                  </div>
                  <p className="text-muted leading-relaxed">
                    Contactez notre service client par email a contact@labrulerie.fr en indiquant
                    votre numero de commande et le motif du retour.
                  </p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 bg-caramel/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-caramel text-sm font-bold">2</span>
                  </div>
                  <p className="text-muted leading-relaxed">
                    Vous recevrez un bon de retour par email avec les instructions d&apos;envoi.
                  </p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 bg-caramel/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-caramel text-sm font-bold">3</span>
                  </div>
                  <p className="text-muted leading-relaxed">
                    Emballez soigneusement le produit dans son emballage d&apos;origine et envoyez-le
                    a l&apos;adresse indiquee sur le bon de retour.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                4. Remboursement
              </h2>
              <p className="text-muted leading-relaxed">
                Le remboursement est effectue dans un delai
                de 14 jours suivant la reception du produit retourne, apres verification de son
                etat. Le remboursement est effectue par le meme moyen de paiement que celui utilise
                lors de la commande. Les frais de retour sont a la charge du client, sauf en cas
                de produit defectueux ou non conforme.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                5. Exceptions
              </h2>
              <p className="text-muted leading-relaxed mb-4">
                Les produits suivants ne peuvent pas faire
                l&apos;objet d&apos;un retour :
              </p>
              <ul className="list-disc list-inside text-muted leading-relaxed space-y-2 ml-4">
                <li>Produits alimentaires ouverts ou dont le scelle a ete brise</li>
                <li>Cafes et thes moulus sur mesure selon les specifications du client</li>
                <li>Coffrets cadeaux dont l&apos;emballage a ete ouvert</li>
                <li>Produits retournes apres le delai de 14 jours</li>
              </ul>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                6. Contact
              </h2>
              <p className="text-muted leading-relaxed">
                Pour toute question concernant notre politique
                de retour ou pour initier un retour, n&apos;hesitez pas a nous contacter :
              </p>
              <div className="mt-4 p-4 bg-crema rounded-xl text-muted text-sm space-y-2">
                <p className="flex items-center gap-3">
                  <i className="fas fa-envelope text-caramel w-5 text-center"></i>
                  contact@labrulerie.fr
                </p>
                <p className="flex items-center gap-3">
                  <i className="fas fa-phone text-caramel w-5 text-center"></i>
                  01 23 45 67 89
                </p>
                <p className="text-xs text-muted/70 mt-2">
                  Du lundi au vendredi, de 9h a 18h.
                </p>
              </div>
            </section>
          </div>

          {/* Back link */}
          <div className="mt-8 text-center">
            <Link
              href="/"
              className="text-muted hover:text-caramel transition-colors text-sm inline-flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i>
              Retour a l&apos;accueil
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
