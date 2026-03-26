'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { useStoreSettings, PromoCode } from '@/lib/store-settings';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminPromotionsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const storeSettings = useStoreSettings();
  const [mounted, setMounted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Promo code form states
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [newPromoCode, setNewPromoCode] = useState({ code: '', discount: 10, description: '', active: true });

  // Banner settings
  const [promoBannerEnabled, setPromoBannerEnabled] = useState(true);
  const [promoBannerLeftText, setPromoBannerLeftText] = useState('');
  const [promoBannerRightText, setPromoBannerRightText] = useState('');
  const [promoBannerHighlightCode, setPromoBannerHighlightCode] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      setPromoCodes(storeSettings.promoCodes || []);
      setPromoBannerEnabled(storeSettings.promoBannerEnabled);
      setPromoBannerLeftText(storeSettings.promoBannerLeftText);
      setPromoBannerRightText(storeSettings.promoBannerRightText);
      setPromoBannerHighlightCode(storeSettings.promoBannerHighlightCode);
    }
  }, [mounted, storeSettings]);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/promotions');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    storeSettings.updateSettings({
      promoCodes,
      promoBannerEnabled,
      promoBannerLeftText,
      promoBannerRightText,
      promoBannerHighlightCode,
    });
    setSaving(false);
    setToastMessage('Paramètres enregistrés avec succès');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddPromoCode = () => {
    if (!newPromoCode.code.trim()) return;
    setPromoCodes([...promoCodes, { ...newPromoCode, code: newPromoCode.code.toUpperCase() }]);
    setNewPromoCode({ code: '', discount: 10, description: '', active: true });
  };

  const handleDeletePromoCode = (index: number) => {
    setPromoCodes(promoCodes.filter((_, i) => i !== index));
  };

  const handleTogglePromoCode = (index: number) => {
    const updated = [...promoCodes];
    updated[index] = { ...updated[index], active: !updated[index].active };
    setPromoCodes(updated);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const stats = {
    total: promoCodes.length,
    active: promoCodes.filter((c) => c.active).length,
    inactive: promoCodes.filter((c) => !c.active).length,
  };

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-8 right-8 z-50 animate-slide-in">
            <div className="bg-forest text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3">
              <i className="fas fa-check-circle text-xl"></i>
              <span className="font-medium">{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-espresso mb-2">Promotions</h1>
            <p className="text-muted">Gérez vos codes promo et la bannière promotionnelle</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
              saving ? 'bg-caramel/70' : 'bg-caramel hover:bg-copper'
            } text-white`}
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                <i className="fas fa-tags text-espresso"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso">{stats.total}</p>
            <p className="text-sm text-muted">Total codes promo</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{stats.active}</p>
            <p className="text-sm text-muted">Actifs</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center">
                <i className="fas fa-pause-circle text-gray-500"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-500">{stats.inactive}</p>
            <p className="text-sm text-muted">Inactifs</p>
          </div>
        </div>

        {/* Promo Codes Section */}
        <div className="bg-white rounded-2xl shadow-soft p-6 mb-8">
          <h2 className="text-xl font-display text-espresso mb-4">Codes promotionnels</h2>
          <p className="text-muted mb-6">Gérez les codes promo disponibles pour vos clients</p>

          {/* Add new promo code */}
          <div className="p-6 bg-crema rounded-xl mb-6">
            <h3 className="font-medium text-espresso mb-4 flex items-center gap-2">
              <i className="fas fa-plus-circle text-caramel"></i>
              Ajouter un code promo
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-espresso mb-2">Code</label>
                <input
                  type="text"
                  value={newPromoCode.code}
                  onChange={(e) => setNewPromoCode({ ...newPromoCode, code: e.target.value.toUpperCase() })}
                  placeholder="BIENVENUE"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-espresso mb-2">Réduction (%)</label>
                <input
                  type="number"
                  value={newPromoCode.discount}
                  onChange={(e) => setNewPromoCode({ ...newPromoCode, discount: parseInt(e.target.value) || 0 })}
                  min="1"
                  max="100"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-espresso mb-2">Description</label>
                <input
                  type="text"
                  value={newPromoCode.description}
                  onChange={(e) => setNewPromoCode({ ...newPromoCode, description: e.target.value })}
                  placeholder="-10% sur votre commande"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleAddPromoCode}
                  disabled={!newPromoCode.code.trim()}
                  className="w-full px-6 py-3 bg-caramel text-white rounded-xl font-semibold hover:bg-copper transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Ajouter
                </button>
              </div>
            </div>
          </div>

          {/* Existing promo codes list */}
          <div className="space-y-3">
            {promoCodes.length === 0 ? (
              <div className="p-8 text-center bg-gray-50 rounded-xl">
                <i className="fas fa-tags text-4xl text-gray-300 mb-3"></i>
                <p className="text-muted">Aucun code promo configuré</p>
              </div>
            ) : (
              promoCodes.map((promo, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    promo.active ? 'bg-white border-success/30' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        promo.active ? 'bg-success/10' : 'bg-gray-200'
                      }`}>
                        <i className={`fas fa-tag text-xl ${promo.active ? 'text-success' : 'text-gray-400'}`}></i>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="font-bold text-espresso bg-crema px-2 py-1 rounded">{promo.code}</code>
                          <span className="font-semibold text-caramel">-{promo.discount}%</span>
                          {!promo.active && (
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">Inactif</span>
                          )}
                        </div>
                        <p className="text-sm text-muted mt-1">{promo.description || 'Pas de description'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePromoCode(index)}
                        className={`p-2 rounded-lg transition-colors ${
                          promo.active
                            ? 'bg-success/10 text-success hover:bg-success/20'
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                        title={promo.active ? 'Désactiver' : 'Activer'}
                      >
                        <i className={`fas ${promo.active ? 'fa-toggle-on' : 'fa-toggle-off'} text-xl`}></i>
                      </button>
                      <button
                        onClick={() => handleDeletePromoCode(index)}
                        className="p-2 rounded-lg bg-error/10 text-error hover:bg-error/20 transition-colors"
                        title="Supprimer"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Banner Settings Section */}
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <h2 className="text-xl font-display text-espresso mb-4">Bannière promotionnelle</h2>
          <p className="text-muted mb-6">Configurez la bannière affichée en haut du site</p>

          {/* Enable/Disable Banner */}
          <div className="p-6 bg-crema rounded-xl mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  promoBannerEnabled ? 'bg-success/10' : 'bg-gray-200'
                }`}>
                  <i className={`fas fa-bullhorn ${promoBannerEnabled ? 'text-success' : 'text-gray-400'}`}></i>
                </div>
                <div>
                  <h3 className="font-medium text-espresso">Afficher la bannière</h3>
                  <p className="text-sm text-muted">La bannière est visible sur toutes les pages</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoBannerEnabled}
                  onChange={(e) => setPromoBannerEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-caramel/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-caramel"></div>
              </label>
            </div>
          </div>

          {/* Banner Text Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Texte gauche
              </label>
              <input
                type="text"
                value={promoBannerLeftText}
                onChange={(e) => setPromoBannerLeftText(e.target.value)}
                placeholder="Livraison offerte dès {threshold}€ d'achat"
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
              />
              <p className="text-xs text-muted mt-2">
                Utilisez <code className="bg-crema px-1 rounded">{'{threshold}'}</code> pour le seuil de livraison gratuite
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Texte droite
              </label>
              <input
                type="text"
                value={promoBannerRightText}
                onChange={(e) => setPromoBannerRightText(e.target.value)}
                placeholder="Code {code} : {discount}% sur votre 1ère commande"
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
              />
              <p className="text-xs text-muted mt-2">
                Utilisez <code className="bg-crema px-1 rounded">{'{code}'}</code> et <code className="bg-crema px-1 rounded">{'{discount}'}</code>
              </p>
            </div>
          </div>

          {/* Highlight Code Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-espresso mb-2">
              Code mis en avant
            </label>
            <select
              value={promoBannerHighlightCode}
              onChange={(e) => setPromoBannerHighlightCode(e.target.value)}
              className="w-full md:w-auto px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
            >
              <option value="">Sélectionner un code</option>
              {promoCodes.filter(pc => pc.active).map((promo) => (
                <option key={promo.code} value={promo.code}>
                  {promo.code} (-{promo.discount}%)
                </option>
              ))}
            </select>
            <p className="text-xs text-muted mt-2">
              Ce code sera utilisé pour les variables {'{code}'} et {'{discount}'} dans le texte
            </p>
          </div>

          {/* Banner Preview */}
          <div className="p-6 bg-espresso rounded-xl">
            <h3 className="font-medium text-white mb-4 flex items-center gap-2">
              <i className="fas fa-eye"></i>
              Aperçu de la bannière
            </h3>
            <div className="bg-caramel text-white text-sm py-2 px-4 rounded-lg">
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-1">
                <span>
                  {promoBannerLeftText
                    .replace('{threshold}', storeSettings.freeShippingThreshold?.toString() || '50')
                  }
                </span>
                <span className="hidden md:inline">|</span>
                <span>
                  {(() => {
                    const highlightPromo = promoCodes.find(pc => pc.code === promoBannerHighlightCode);
                    return promoBannerRightText
                      .replace('{code}', promoBannerHighlightCode || 'CODE')
                      .replace('{discount}', (highlightPromo?.discount || 0).toString());
                  })()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
