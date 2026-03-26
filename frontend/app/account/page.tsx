'use client';

import { useAuthStore } from '@/lib/auth-store';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const { isAuthenticated, user, logout, updateProfile, changePassword } = useAuthStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'preferences'>('profile');

  // Profile form
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Preferences
  const [newsletter, setNewsletter] = useState(true);
  const [promotions, setPromotions] = useState(true);
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [preferencesSuccess, setPreferencesSuccess] = useState(false);


  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push('/login');
    }
  }, [mounted, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setFirstname(user.firstname || '');
      setLastname(user.lastname || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);

    try {
      updateProfile({ firstname, lastname, email });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);

    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }

    setPasswordSaving(true);

    try {
      await changePassword(currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Erreur lors du changement de mot de passe');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPreferencesSaving(true);
    setPreferencesSuccess(false);

    // Simulation de sauvegarde
    await new Promise(resolve => setTimeout(resolve, 500));

    setPreferencesSuccess(true);
    setPreferencesSaving(false);
    setTimeout(() => setPreferencesSuccess(false), 3000);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-caramel"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-crema">
      {/* Header */}
      <header className="bg-white shadow-soft sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </span>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>

            <nav className="flex items-center gap-6">
              <Link href="/products" className="text-muted hover:text-espresso transition-colors">
                Boutique
              </Link>
              <Link href="/orders" className="text-muted hover:text-espresso transition-colors">
                Mes commandes
              </Link>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-caramel to-copper flex items-center justify-center text-white font-semibold text-sm">
                {user?.firstname?.[0]}{user?.lastname?.[0]}
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-muted hover:text-espresso transition-colors mb-4">
              <i className="fas fa-arrow-left"></i>
              Retour à l'accueil
            </Link>
            <h1 className="font-display text-3xl text-espresso">Mon compte</h1>
            <p className="text-muted mt-2">Gérez vos informations personnelles et vos préférences</p>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <nav className="bg-white rounded-2xl shadow-soft p-2 space-y-1">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                    activeTab === 'profile'
                      ? 'bg-caramel text-white'
                      : 'text-espresso hover:bg-crema'
                  }`}
                >
                  <i className="fas fa-user w-5"></i>
                  Profil
                </button>
                <button
                  onClick={() => setActiveTab('password')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                    activeTab === 'password'
                      ? 'bg-caramel text-white'
                      : 'text-espresso hover:bg-crema'
                  }`}
                >
                  <i className="fas fa-lock w-5"></i>
                  Mot de passe
                </button>
                <button
                  onClick={() => setActiveTab('preferences')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                    activeTab === 'preferences'
                      ? 'bg-caramel text-white'
                      : 'text-espresso hover:bg-crema'
                  }`}
                >
                  <i className="fas fa-bell w-5"></i>
                  Notifications
                </button>
              </nav>

              {/* Quick Links */}
              <div className="mt-6 bg-white rounded-2xl shadow-soft p-4">
                <h3 className="font-semibold text-espresso mb-3 text-sm">Raccourcis</h3>
                <div className="space-y-2">
                  <Link href="/orders" className="flex items-center gap-2 text-sm text-muted hover:text-caramel transition-colors">
                    <i className="fas fa-box w-4"></i>
                    Mes commandes
                  </Link>
                  <Link href="/addresses" className="flex items-center gap-2 text-sm text-muted hover:text-caramel transition-colors">
                    <i className="fas fa-map-marker-alt w-4"></i>
                    Mes adresses
                  </Link>
                  <Link href="/products" className="flex items-center gap-2 text-sm text-muted hover:text-caramel transition-colors">
                    <i className="fas fa-heart w-4"></i>
                    Mes favoris
                  </Link>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="bg-white rounded-2xl shadow-soft p-6 md:p-8">
                  <h2 className="font-display text-xl text-espresso mb-6">Informations personnelles</h2>

                  <form onSubmit={handleProfileSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-espresso mb-2">Prénom</label>
                        <input
                          type="text"
                          value={firstname}
                          onChange={(e) => setFirstname(e.target.value)}
                          className="input w-full"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-espresso mb-2">Nom</label>
                        <input
                          type="text"
                          value={lastname}
                          onChange={(e) => setLastname(e.target.value)}
                          className="input w-full"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input w-full"
                        required
                      />
                    </div>

                    {profileSuccess && (
                      <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                        <i className="fas fa-check-circle"></i>
                        Profil mis à jour avec succès
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={profileSaving}
                        className="btn-primary flex items-center gap-2"
                      >
                        {profileSaving ? (
                          <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-save"></i>
                            Enregistrer
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div className="bg-white rounded-2xl shadow-soft p-6 md:p-8">
                  <h2 className="font-display text-xl text-espresso mb-6">Changer le mot de passe</h2>

                  <form onSubmit={handlePasswordSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">Mot de passe actuel</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="input w-full"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">Nouveau mot de passe</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="input w-full"
                        required
                        minLength={6}
                      />
                      <p className="text-xs text-muted mt-1">Minimum 6 caractères</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">Confirmer le nouveau mot de passe</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="input w-full"
                        required
                      />
                    </div>

                    {passwordError && (
                      <div className="bg-red-50 text-error px-4 py-3 rounded-lg flex items-center gap-2">
                        <i className="fas fa-exclamation-circle"></i>
                        {passwordError}
                      </div>
                    )}

                    {passwordSuccess && (
                      <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                        <i className="fas fa-check-circle"></i>
                        Mot de passe modifié avec succès
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={passwordSaving}
                        className="btn-primary flex items-center gap-2"
                      >
                        {passwordSaving ? (
                          <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Modification...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-key"></i>
                            Modifier le mot de passe
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div className="bg-white rounded-2xl shadow-soft p-6 md:p-8">
                  <h2 className="font-display text-xl text-espresso mb-6">Préférences de notification</h2>

                  <form onSubmit={handlePreferencesSubmit} className="space-y-6">
                    <div className="space-y-4">
                      <label className="flex items-center justify-between p-4 bg-crema rounded-xl cursor-pointer hover:bg-crema/80 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-caramel/10 flex items-center justify-center">
                            <i className="fas fa-envelope text-caramel"></i>
                          </div>
                          <div>
                            <p className="font-medium text-espresso">Newsletter</p>
                            <p className="text-sm text-muted">Recevez nos actualités et conseils café</p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={newsletter}
                          onChange={(e) => setNewsletter(e.target.checked)}
                          className="w-5 h-5 rounded text-caramel focus:ring-caramel"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-crema rounded-xl cursor-pointer hover:bg-crema/80 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-caramel/10 flex items-center justify-center">
                            <i className="fas fa-tag text-caramel"></i>
                          </div>
                          <div>
                            <p className="font-medium text-espresso">Promotions</p>
                            <p className="text-sm text-muted">Offres exclusives et codes promo</p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={promotions}
                          onChange={(e) => setPromotions(e.target.checked)}
                          className="w-5 h-5 rounded text-caramel focus:ring-caramel"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-crema rounded-xl cursor-pointer hover:bg-crema/80 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-caramel/10 flex items-center justify-center">
                            <i className="fas fa-box text-caramel"></i>
                          </div>
                          <div>
                            <p className="font-medium text-espresso">Suivi de commande</p>
                            <p className="text-sm text-muted">Mises à jour sur vos commandes</p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={orderUpdates}
                          onChange={(e) => setOrderUpdates(e.target.checked)}
                          className="w-5 h-5 rounded text-caramel focus:ring-caramel"
                        />
                      </label>
                    </div>

                    {preferencesSuccess && (
                      <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                        <i className="fas fa-check-circle"></i>
                        Préférences enregistrées
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={preferencesSaving}
                        className="btn-primary flex items-center gap-2"
                      >
                        {preferencesSaving ? (
                          <>
                            <i className="fas fa-spinner fa-spin"></i>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-save"></i>
                            Enregistrer
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
