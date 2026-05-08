'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Email invalide');
      return;
    }

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
      const res = await fetch(`${apiUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Une erreur est survenue');
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-soft p-8">
        <Link href="/" className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center">
            <i className="fas fa-mug-hot text-white text-lg"></i>
          </div>
          <span className="font-display text-2xl text-espresso">La Brûlerie</span>
        </Link>

        <h1 className="text-3xl font-display text-espresso mb-2">Mot de passe oublié ?</h1>
        <p className="text-muted mb-8">
          Saisissez votre email, nous vous enverrons un lien pour définir un nouveau mot de passe.
        </p>

        {submitted ? (
          <div className="bg-cream/60 border border-caramel/30 rounded-xl p-6 text-center">
            <i className="fas fa-envelope-open-text text-caramel text-3xl mb-3"></i>
            <p className="text-espresso font-medium mb-2">Email envoyé</p>
            <p className="text-muted text-sm">
              Si un compte existe avec cet email, vous recevrez un lien de réinitialisation dans quelques instants.
            </p>
            <Link href="/login" className="inline-block mt-6 text-caramel hover:text-copper font-semibold">
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-espresso mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="vous@exemple.com"
                required
              />
              {error && (
                <p className="text-error text-sm mt-2 flex items-center gap-1">
                  <i className="fas fa-exclamation-circle text-xs"></i>
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Envoi en cours...
                </>
              ) : (
                <>
                  Envoyer le lien
                  <i className="fas fa-arrow-right ml-2"></i>
                </>
              )}
            </button>

            <p className="text-center text-muted text-sm">
              <Link href="/login" className="text-caramel hover:text-copper">
                Retour à la connexion
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
