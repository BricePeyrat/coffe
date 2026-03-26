'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);

  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    const requirements = {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[@$!%*?&]/.test(password),
    };

    Object.values(requirements).forEach((met) => {
      if (met) strength++;
    });

    return { strength, requirements };
  };

  const { strength, requirements } = calculatePasswordStrength(formData.password);

  const getStrengthColor = () => {
    if (strength === 0) return 'bg-gray-200';
    if (strength <= 2) return 'bg-red-500';
    if (strength === 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthText = () => {
    if (strength === 0) return '';
    if (strength <= 2) return 'Faible';
    if (strength === 3) return 'Moyen';
    return 'Fort';
  };

  const handleGoogleRegister = () => {
    window.location.href = 'http://localhost:8080/api/connect/google';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validation
    const newErrors: Record<string, string> = {};

    if (!formData.firstname) newErrors.firstname = 'Le prénom est requis';
    if (!formData.lastname) newErrors.lastname = 'Le nom est requis';

    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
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
        lastname: formData.lastname,
        phone: formData.phone || undefined,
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
      {/* Snowflakes */}
      {[...Array(10)].map((_, i) => (
        <div
          key={i}
          className="snowflake"
          style={{
            left: `${(i + 1) * 10}%`,
            animationDelay: `${i * 0.5}s`,
            fontSize: `${14 + Math.random() * 8}px`,
          }}
        >
          {i % 2 === 0 ? '❄' : '✨'}
        </div>
      ))}

      <header className="bg-cream/95 backdrop-blur-sm shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-warm-brown rounded-full flex items-center justify-center">
                <i className="fas fa-coffee text-cream text-lg"></i>
              </div>
              <h1 className="font-serif text-2xl font-bold text-charcoal">CaféNoël</h1>
            </Link>

            <Link href="/" className="flex items-center space-x-2 text-warm-brown hover:text-gold transition-colors font-medium">
              <i className="fas fa-arrow-left"></i>
              <span>Retour à la boutique</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="py-12 px-6">
        <div className="container mx-auto max-w-2xl">
          <section className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <i className="fas fa-coffee text-gold text-3xl"></i>
            </div>
            <h2 className="font-serif text-5xl font-bold text-charcoal mb-4">
              Créer mon compte
            </h2>
            <div className="w-24 h-1 bg-deep-red mx-auto mb-6"></div>
            <p className="text-lg text-warm-brown">
              Rejoignez notre communauté et profitez d&apos;avantages exclusifs
            </p>
          </section>

          <section className="mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white organic-card shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-gift text-gold text-2xl"></i>
                </div>
                <h3 className="font-semibold text-charcoal mb-2">Cadeaux exclusifs</h3>
                <p className="text-sm text-gray-600">Offres spéciales réservées aux membres</p>
              </div>

              <div className="bg-white organic-card shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-shipping-fast text-gold text-2xl"></i>
                </div>
                <h3 className="font-semibold text-charcoal mb-2">Livraison prioritaire</h3>
                <p className="text-sm text-gray-600">Recevez vos commandes en priorité</p>
              </div>

              <div className="bg-white organic-card shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-star text-gold text-2xl"></i>
                </div>
                <h3 className="font-semibold text-charcoal mb-2">Offres VIP</h3>
                <p className="text-sm text-gray-600">Accès anticipé aux nouveautés</p>
              </div>
            </div>
          </section>

          <section>
            <div className="bg-white organic-card shadow-xl p-8">
              {errors.general && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
                  <i className="fas fa-exclamation-triangle mr-2"></i>
                  {errors.general}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-8">
                  <h3 className="font-serif text-2xl font-semibold text-charcoal mb-6">Informations personnelles</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstname" className="block text-sm font-medium text-charcoal mb-2">
                        Prénom <span className="text-deep-red">*</span>
                      </label>
                      <input
                        type="text"
                        id="firstname"
                        value={formData.firstname}
                        onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                        className={`w-full px-4 py-3 border-2 ${errors.firstname ? 'border-red-500' : 'border-gray-300'} rounded-lg transition-all focus:border-gold focus:outline-none`}
                        placeholder="Jean"
                      />
                      {errors.firstname && (
                        <p className="text-red-600 text-sm mt-1">
                          <i className="fas fa-exclamation-triangle"></i> {errors.firstname}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lastname" className="block text-sm font-medium text-charcoal mb-2">
                        Nom <span className="text-deep-red">*</span>
                      </label>
                      <input
                        type="text"
                        id="lastname"
                        value={formData.lastname}
                        onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                        className={`w-full px-4 py-3 border-2 ${errors.lastname ? 'border-red-500' : 'border-gray-300'} rounded-lg transition-all focus:border-gold focus:outline-none`}
                        placeholder="Dupont"
                      />
                      {errors.lastname && (
                        <p className="text-red-600 text-sm mt-1">
                          <i className="fas fa-exclamation-triangle"></i> {errors.lastname}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="font-serif text-2xl font-semibold text-charcoal mb-6">Informations de compte</h3>

                  <div className="mb-4">
                    <label htmlFor="email" className="block text-sm font-medium text-charcoal mb-2">
                      Adresse email <span className="text-deep-red">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <i className="fas fa-envelope"></i>
                      </span>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`w-full pl-12 pr-4 py-3 border-2 ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg transition-all focus:border-gold focus:outline-none`}
                        placeholder="jean.dupont@exemple.fr"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-600 text-sm mt-1">
                        <i className="fas fa-exclamation-triangle"></i> {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password" className="block text-sm font-medium text-charcoal mb-2">
                      Mot de passe <span className="text-deep-red">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className={`w-full pr-12 px-4 py-3 border-2 ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg transition-all focus:border-gold focus:outline-none`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal"
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>

                    <div className="mt-2">
                      <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                          style={{ width: `${(strength / 4) * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{getStrengthText()}</p>
                    </div>

                    {errors.password && (
                      <p className="text-red-600 text-sm mt-1">
                        <i className="fas fa-exclamation-triangle"></i> {errors.password}
                      </p>
                    )}

                    {formData.password && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm">
                        <p className="font-medium text-charcoal mb-2">Votre mot de passe doit contenir :</p>
                        <ul className="space-y-1">
                          <li className={requirements.length ? 'text-green-600' : 'text-gray-500'}>
                            <i className={`fas ${requirements.length ? 'fa-check-circle' : 'fa-circle'} text-xs mr-2`}></i>
                            Au moins 8 caractères
                          </li>
                          <li className={requirements.upper ? 'text-green-600' : 'text-gray-500'}>
                            <i className={`fas ${requirements.upper ? 'fa-check-circle' : 'fa-circle'} text-xs mr-2`}></i>
                            Une lettre majuscule
                          </li>
                          <li className={requirements.number ? 'text-green-600' : 'text-gray-500'}>
                            <i className={`fas ${requirements.number ? 'fa-check-circle' : 'fa-circle'} text-xs mr-2`}></i>
                            Un chiffre
                          </li>
                          <li className={requirements.special ? 'text-green-600' : 'text-gray-500'}>
                            <i className={`fas ${requirements.special ? 'fa-check-circle' : 'fa-circle'} text-xs mr-2`}></i>
                            Un caractère spécial (@$!%*?&)
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-charcoal mb-2">
                      Confirmer le mot de passe <span className="text-deep-red">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className={`w-full pr-12 px-4 py-3 border-2 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} rounded-lg transition-all focus:border-gold focus:outline-none`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-charcoal"
                      >
                        <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-600 text-sm mt-1">
                        <i className="fas fa-exclamation-triangle"></i> {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.acceptTerms}
                      onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                      className="w-5 h-5 text-gold border-gray-300 rounded focus:ring-gold mt-1"
                    />
                    <span className="text-sm text-charcoal">
                      J&apos;accepte les{' '}
                      <a href="#" className="text-gold hover:underline font-medium">
                        Conditions Générales
                      </a>{' '}
                      et la{' '}
                      <a href="#" className="text-gold hover:underline font-medium">
                        Politique de Confidentialité
                      </a>
                      <span className="text-deep-red">*</span>
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="text-red-600 text-sm mt-1 ml-8">
                      <i className="fas fa-exclamation-triangle"></i> {errors.terms}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gold hover:bg-gold/90 text-charcoal font-bold py-4 rounded-full transition-all transform hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {isSubmitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Création en cours...
                    </>
                  ) : (
                    <>
                      Créer mon compte
                      <i className="fas fa-arrow-right ml-2"></i>
                    </>
                  )}
                </button>

                <div className="my-6 flex items-center">
                  <div className="flex-1 h-px bg-gray-300"></div>
                  <span className="px-4 text-gray-500 text-sm">ou</span>
                  <div className="flex-1 h-px bg-gray-300"></div>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-6">
                  <button
                    type="button"
                    onClick={handleGoogleRegister}
                    className="flex items-center justify-center space-x-3 px-6 py-3 border-2 border-gray-300 rounded-full hover:border-gray-400 hover:shadow-md transition-all"
                  >
                    <i className="fab fa-google text-red-500 text-xl"></i>
                    <span className="font-medium text-charcoal">Continuer avec Google</span>
                  </button>
                </div>

                <p className="text-center text-charcoal">
                  Vous avez déjà un compte ?{' '}
                  <Link href="/login" className="text-gold hover:underline font-semibold">
                    Se connecter
                  </Link>
                </p>
              </form>
            </div>
          </section>

          <section className="mt-12 text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <i className="fas fa-shield-alt text-green-600 text-xl"></i>
                <span className="font-medium">Vos données sont protégées</span>
              </div>
              <div className="flex items-center space-x-6 text-gray-400">
                <i className="fas fa-lock text-2xl"></i>
                <i className="fab fa-cc-visa text-3xl"></i>
                <i className="fab fa-cc-mastercard text-3xl"></i>
                <i className="fab fa-cc-paypal text-3xl"></i>
                <i className="fas fa-shield-check text-2xl"></i>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-charcoal text-cream mt-20 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-6 text-sm">
              <a href="#" className="hover:text-gold transition-colors">
                Aide
              </a>
              <span className="text-cream/30">|</span>
              <a href="#" className="hover:text-gold transition-colors">
                Contact
              </a>
              <span className="text-cream/30">|</span>
              <a href="#" className="hover:text-gold transition-colors">
                Politique de confidentialité
              </a>
            </div>
          </div>

          <div className="text-center mt-6 text-sm text-cream/60">© 2024 CaféNoël. Tous droits réservés.</div>
        </div>
      </footer>

      {/* Success Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 bg-charcoal/95 flex items-center justify-center z-[9999] animate-fade-in">
          <div className="text-center">
            <div className="w-24 h-24 bg-gold rounded-full flex items-center justify-center mx-auto mb-6 animate-scale">
              <i className="fas fa-check text-charcoal text-5xl"></i>
            </div>
            <h3 className="font-serif text-3xl font-bold text-cream mb-2">Compte créé avec succès !</h3>
            <p className="text-cream/80">Redirection vers votre espace membre...</p>
          </div>
        </div>
      )}
    </>
  );
}
