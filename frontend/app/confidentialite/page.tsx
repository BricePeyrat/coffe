import Link from 'next/link';
import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

export const metadata: Metadata = {
  title: 'Politique de Confidentialité',
  description: 'Politique de confidentialité de La Brûlerie - Protection de vos données personnelles.',
  alternates: { canonical: `${SITE_URL}/confidentialite` },
};

export default function ConfidentialitePage() {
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
              Politique de Confidentialite
            </h1>
            <p className="text-muted mt-3">
              Derniere mise a jour : Fevrier 2026
            </p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-soft space-y-10">
            {/* Section 1 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                1. Collecte de donnees
              </h2>
              <p className="text-muted leading-relaxed">
                Nous collectons les donnees personnelles que
                vous nous fournissez volontairement lors de la creation de votre compte, de la
                passation de commande ou de l&apos;inscription a notre newsletter. Ces donnees
                incluent notamment : nom, prenom, adresse email, adresse postale, numero de
                telephone et informations de paiement.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                2. Utilisation des donnees
              </h2>
              <p className="text-muted leading-relaxed mb-4">
                Vos donnees personnelles sont utilisees pour :
              </p>
              <ul className="list-disc list-inside text-muted leading-relaxed space-y-2 ml-4">
                <li>Le traitement et le suivi de vos commandes</li>
                <li>La gestion de votre compte client</li>
                <li>L&apos;envoi de communications commerciales (avec votre consentement)</li>
                <li>L&apos;amelioration de nos services et de votre experience utilisateur</li>
                <li>Le respect de nos obligations legales et reglementaires</li>
              </ul>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                3. Cookies
              </h2>
              <p className="text-muted leading-relaxed">
                Notre site utilise des cookies pour ameliorer
                votre experience de navigation. Les cookies essentiels sont necessaires au
                fonctionnement du site (panier, session). Des cookies analytiques nous permettent
                de comprendre comment vous utilisez le site. Vous pouvez a tout moment modifier
                vos preferences en matiere de cookies via les parametres de votre navigateur.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                4. Vos droits
              </h2>
              <p className="text-muted leading-relaxed">
                Conformement au Reglement General sur la
                Protection des Donnees (RGPD), vous disposez des droits suivants concernant vos
                donnees personnelles : droit d&apos;acces, droit de rectification, droit a
                l&apos;effacement, droit a la limitation du traitement, droit a la portabilite
                des donnees et droit d&apos;opposition. Pour exercer ces droits, veuillez nous
                contacter a l&apos;adresse indiquee ci-dessous.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                5. Conservation des donnees
              </h2>
              <p className="text-muted leading-relaxed">
                Vos donnees personnelles sont conservees
                pendant la duree necessaire a la finalite pour laquelle elles ont ete collectees.
                Les donnees relatives a vos commandes sont conservees pendant une duree de 5 ans
                a compter de la derniere commande, conformement aux obligations legales en matiere
                de comptabilite et de fiscalite.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="font-display text-xl text-espresso mb-4">
                6. Contact
              </h2>
              <p className="text-muted leading-relaxed">
                Pour toute question relative a la protection
                de vos donnees personnelles ou pour exercer vos droits, vous pouvez nous contacter :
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
                <p className="flex items-start gap-3">
                  <i className="fas fa-map-marker-alt text-caramel w-5 text-center mt-0.5"></i>
                  La Brulerie - 12 Rue du Cafe, 75001 Paris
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
