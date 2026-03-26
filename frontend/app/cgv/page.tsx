import Link from 'next/link';
import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

export const metadata: Metadata = {
  title: 'Conditions Générales de Vente',
  description: 'Conditions générales de vente de La Brûlerie - Cafés et thés d\'exception.',
  alternates: { canonical: `${SITE_URL}/cgv` },
};

export default function CGVPage() {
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
              Informations legales
            </p>
            <h1 className="font-display text-3xl md:text-4xl text-espresso">
              Conditions Generales de Vente
            </h1>
            <p className="text-muted mt-3">
              Derniere mise a jour : Fevrier 2026
            </p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-soft space-y-10">
            {/* Article 1 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 1 - Objet
              </h2>
              <p className="text-muted leading-relaxed">
                Les presentes conditions generales de vente
                regissent les relations contractuelles entre La Brulerie et ses clients dans le
                cadre de la vente en ligne de cafes, thes et accessoires via le site labrulerie.fr.
              </p>
            </section>

            {/* Article 2 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 2 - Prix
              </h2>
              <p className="text-muted leading-relaxed">
                Les prix sont indiques en euros toutes taxes
                comprises (TTC). La Brulerie se reserve le droit de modifier ses prix a tout moment,
                etant entendu que le prix figurant sur le site au jour de la commande sera le seul
                applicable a l&apos;acheteur.
              </p>
            </section>

            {/* Article 3 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 3 - Commande
              </h2>
              <p className="text-muted leading-relaxed">
                Le client passe commande sur le site
                labrulerie.fr. La validation de la commande implique l&apos;acceptation integrale
                des presentes conditions generales de vente. Un email de confirmation est envoye
                au client apres chaque commande validee.
              </p>
            </section>

            {/* Article 4 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 4 - Livraison
              </h2>
              <p className="text-muted leading-relaxed">
                Les produits sont livres a l&apos;adresse
                indiquee par le client lors de la commande. Les delais de livraison sont donnes
                a titre indicatif. La livraison standard est effectuee sous 3 a 5 jours ouvrables.
                Les frais de livraison sont de 2,90€ pour toute commande inferieure a 50€. La livraison est offerte a partir de 50€ d&apos;achat.
              </p>
            </section>

            {/* Article 5 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 5 - Retours et retractation
              </h2>
              <p className="text-muted leading-relaxed">
                Conformement a la legislation en vigueur,
                le client dispose d&apos;un delai de 14 jours a compter de la reception de sa
                commande pour exercer son droit de retractation. Les produits doivent etre retournes
                dans leur emballage d&apos;origine, non ouverts et en parfait etat.
              </p>
            </section>

            {/* Article 6 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 6 - Garanties
              </h2>
              <p className="text-muted leading-relaxed">
                Tous les produits vendus sur le site
                beneficient de la garantie legale de conformite et de la garantie des vices caches.
                En cas de produit non conforme ou defectueux, le client peut demander le
                remplacement ou le remboursement du produit.
              </p>
            </section>

            {/* Article 7 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 7 - Responsabilite
              </h2>
              <p className="text-muted leading-relaxed">
                La Brulerie ne saurait etre tenue responsable
                des dommages resultant d&apos;une mauvaise utilisation des produits achetes. La
                responsabilite de La Brulerie est limitee au montant de la commande concernee.
              </p>
            </section>

            {/* Article 8 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 8 - Donnees personnelles
              </h2>
              <p className="text-muted leading-relaxed">
                Les donnees personnelles collectees lors de
                la commande sont necessaires au traitement de celle-ci. Elles sont traitees
                conformement a notre{' '}
                <Link href="/confidentialite" className="text-caramel hover:underline">
                  politique de confidentialite
                </Link>
                . Le client dispose d&apos;un droit d&apos;acces, de rectification et de
                suppression de ses donnees.
              </p>
            </section>

            {/* Article 9 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                Article 9 - Droit applicable
              </h2>
              <p className="text-muted leading-relaxed">
                Les presentes conditions generales de vente
                sont soumises au droit francais. En cas de litige, les tribunaux francais seront
                seuls competents. Le client est informe qu&apos;il peut recourir a une mediation
                conventionnelle ou a tout autre mode alternatif de reglement des differends.
              </p>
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
