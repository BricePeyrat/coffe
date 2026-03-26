import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-crema flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-soft">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="flex items-center gap-3 group w-fit">
            <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
              <i className="fas fa-mug-hot text-white text-lg"></i>
            </span>
            <span className="font-display text-2xl text-espresso">La Brulerie</span>
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-lg text-center">
          {/* Coffee cup icon */}
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-soft">
            <i className="fas fa-mug-hot text-caramel text-4xl"></i>
          </div>

          {/* Error code */}
          <p className="text-caramel text-sm font-semibold tracking-[0.2em] uppercase mb-4">
            Erreur 404
          </p>

          {/* Title */}
          <h1 className="font-display text-4xl md:text-5xl text-espresso mb-4">
            Page introuvable
          </h1>

          {/* Description */}
          <p className="text-muted text-lg leading-relaxed mb-10">
            Il semble que cette page se soit evaporee comme un bon espresso.
            Pas d&apos;inquietude, retrouvez votre chemin ci-dessous.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-espresso text-white px-8 py-3.5 rounded-full font-semibold hover:bg-roast transition-colors"
            >
              <i className="fas fa-home text-sm"></i>
              Retour a l&apos;accueil
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-white text-espresso px-8 py-3.5 rounded-full font-semibold border border-border hover:border-caramel hover:text-caramel transition-colors"
            >
              Voir nos produits
              <i className="fas fa-arrow-right text-sm"></i>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-muted text-sm">
          &copy; 2024 La Brulerie. Tous droits reserves.
        </p>
      </footer>
    </div>
  );
}
