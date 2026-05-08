'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();

  const [formData, setFormData] = useState({
    firstname: '',
    email: '',
    password: '',
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleGoogleRegister = () => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api').replace(/\/api$/, '');
    window.location.href = `${apiBase}/api/connect/google`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};

    if (!formData.firstname) newErrors.firstname = 'Le prenom est requis';

    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caracteres';
    }

    if (!formData.acceptTerms) {
      newErrors.terms = 'Vous devez accepter les conditions';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        firstname: formData.firstname,
        lastname: '',
      });

      setShowSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (error: any) {
      setErrors({ general: error.message || 'Erreur lors de l\'inscription' });
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white shadow-soft">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-espresso">La Brulerie</span>
            </Link>

            <Link href="/" className="text-muted hover:text-caramel transition-colors font-medium flex items-center gap-2">
              <i className="fas fa-arrow-left"></i>
              Retour a la boutique
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="min-h-screen bg-crema py-16 px-6">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-white shadow-soft flex items-center justify-center">
              <i className="fas fa-mug-hot text-2xl text-caramel"></i>
            </div>
            <h1 className="font-display text-4xl text-espresso mb-3">
              Inscrivez-vous en 30 secondes
            </h1>
            <p className="text-muted">Rejoignez La Brulerie et profitez d&apos;avantages exclusifs</p>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-soft p-8">
            {errors.general && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-error flex items-center gap-3">
                <i className="fas fa-exclamation-circle"></i>
                <span>{errors.general}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Prenom */}
              <div>
                <label htmlFor="firstname" className="block text-sm font-medium text-espresso mb-2">
                  Prenom
                </label>
                <input
                  type="text"
                  id="firstname"
                  value={formData.firstname}
                  onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                  className={`input ${errors.firstname ? 'border-error focus:border-error focus:ring-error/30' : ''}`}
                  placeholder="Jean"
                />
                {errors.firstname && (
                  <p className="text-error text-sm mt-2 flex items-center gap-1">
                    <i className="fas fa-exclamation-circle text-xs"></i>
                    {errors.firstname}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-espresso mb-2">
                  Adresse email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                    <i className="fas fa-envelope"></i>
                  </span>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`input pl-12 ${errors.email ? 'border-error focus:border-error focus:ring-error/30' : ''}`}
                    placeholder="jean@exemple.fr"
                  />
                </div>
                {errors.email && (
                  <p className="text-error text-sm mt-2 flex items-center gap-1">
                    <i className="fas fa-exclamation-circle text-xs"></i>
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-espresso mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`input pr-12 ${errors.password ? 'border-error focus:border-error focus:ring-error/30' : ''}`}
                    placeholder="8 caracteres minimum"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-espresso transition-colors"
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                  </button>
                </div>
                {errors.password && (
                  <p className="text-error text-sm mt-2 flex items-center gap-1">
                    <i className="fas fa-exclamation-circle text-xs"></i>
                    {errors.password}
                  </p>
                )}
                {formData.password.length > 0 && formData.password.length < 8 && !errors.password && (
                  <p className="text-muted text-xs mt-2">
                    Minimum 8 caracteres
                  </p>
                )}
              </div>

              {/* CGV */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.acceptTerms}
                    onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-caramel focus:ring-caramel/30 mt-0.5"
                  />
                  <span className="text-sm text-muted">
                    J&apos;accepte les{' '}
                    <Link href="/cgv" className="text-caramel hover:text-copper font-medium">
                      Conditions Generales
                    </Link>{' '}
                    et la{' '}
                    <Link href="/confidentialite" className="text-caramel hover:text-copper font-medium">
                      Politique de Confidentialite
                    </Link>
                  </span>
                </label>
                {errors.terms && (
                  <p className="text-error text-sm mt-2 ml-7 flex items-center gap-1">
                    <i className="fas fa-exclamation-circle text-xs"></i>
                    {errors.terms}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Creation en cours...
                  </>
                ) : (
                  <>
                    Creer mon compte
                    <i className="fas fa-arrow-right ml-2"></i>
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-border"></div>
                <span className="text-sm text-muted">ou</span>
                <div className="flex-1 h-px bg-border"></div>
              </div>

              {/* Google */}
              <button
                type="button"
                onClick={handleGoogleRegister}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 border border-border rounded-xl hover:border-muted hover:shadow-soft transition-all font-medium text-espresso"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continuer avec Google
              </button>

              {/* Login Link */}
              <p className="text-center text-muted mt-6">
                Deja un compte ?{' '}
                <Link href="/login" className="text-caramel hover:text-copper font-semibold transition-colors">
                  Se connecter
                </Link>
              </p>
            </form>
          </div>

          {/* Security Badge */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 text-muted text-sm">
              <i className="fas fa-shield-alt text-forest"></i>
              <span>Vos donnees sont protegees</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-espresso text-white py-8">
        <div className="container mx-auto px-6">
          <div className="text-center text-white/40 text-sm">
            &copy; 2024 La Brulerie. Tous droits reserves.
          </div>
        </div>
      </footer>

      {/* Success Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 bg-espresso/95 flex items-center justify-center z-[9999] animate-fade-in">
          <div className="text-center">
            <div className="w-20 h-20 bg-caramel rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fas fa-check text-white text-4xl"></i>
            </div>
            <h3 className="font-display text-3xl text-white mb-2">Compte cree avec succes !</h3>
            <p className="text-white/60">Redirection en cours...</p>
          </div>
        </div>
      )}
    </>
  );
}
