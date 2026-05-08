'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { useStoreSettings } from '@/lib/store-settings';
import { useThemeStore, themes, ThemeName } from '@/lib/theme-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminSettingsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, user } = useAuthStore();
  const storeSettings = useStoreSettings();
  const { currentTheme, setTheme } = useThemeStore();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'store' | 'shipping' | 'loyalty' | 'theme' | 'notifications' | 'maintenance'>('store');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    storeName: '',
    storeEmail: '',
    storePhone: '',
    storeAddress: '',
    storeCity: '',
    storePostalCode: '',
    freeShippingThreshold: 0,
    standardShippingCost: 0,
    expressShippingCost: 0,
    loyaltyPointsPerEuro: 0,
    loyaltyPointsRedemptionRate: 0,
    orderNotificationEmail: '',
    sendOrderConfirmation: true,
    sendShippingNotification: true,
    maintenanceMode: false,
    maintenanceMessage: '',
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      setFormData({
        storeName: storeSettings.storeName,
        storeEmail: storeSettings.storeEmail,
        storePhone: storeSettings.storePhone,
        storeAddress: storeSettings.storeAddress,
        storeCity: storeSettings.storeCity,
        storePostalCode: storeSettings.storePostalCode,
        freeShippingThreshold: storeSettings.freeShippingThreshold,
        standardShippingCost: storeSettings.standardShippingCost,
        expressShippingCost: storeSettings.expressShippingCost,
        loyaltyPointsPerEuro: storeSettings.loyaltyPointsPerEuro,
        loyaltyPointsRedemptionRate: storeSettings.loyaltyPointsRedemptionRate,
        orderNotificationEmail: storeSettings.orderNotificationEmail,
        sendOrderConfirmation: storeSettings.sendOrderConfirmation,
        sendShippingNotification: storeSettings.sendShippingNotification,
        maintenanceMode: storeSettings.maintenanceMode,
        maintenanceMessage: storeSettings.maintenanceMessage,
      });
    }
  }, [mounted, storeSettings]);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/settings');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    // Simulate save delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    storeSettings.updateSettings(formData);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleThemeChange = (themeName: ThemeName) => {
    setTheme(themeName);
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

  const tabs = [
    { id: 'store', label: 'Boutique', icon: 'fa-store' },
    { id: 'shipping', label: 'Livraison', icon: 'fa-truck' },
    { id: 'loyalty', label: 'Fidélité', icon: 'fa-star' },
    { id: 'theme', label: 'Apparence', icon: 'fa-palette' },
    { id: 'notifications', label: 'Notifications', icon: 'fa-bell' },
    { id: 'maintenance', label: 'Maintenance', icon: 'fa-tools' },
  ];

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-espresso mb-2">Paramètres</h1>
            <p className="text-muted">Configurez votre boutique en ligne</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
              saved
                ? 'bg-success text-white'
                : 'bg-caramel text-white hover:bg-copper'
            }`}
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Enregistrement...
              </>
            ) : saved ? (
              <>
                <i className="fas fa-check"></i>
                Enregistré
              </>
            ) : (
              <>
                <i className="fas fa-save"></i>
                Enregistrer
              </>
            )}
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-soft mb-6">
          <div className="flex border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-caramel'
                    : 'text-muted hover:text-espresso'
                }`}
              >
                <i className={`fas ${tab.icon}`}></i>
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-caramel"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl shadow-soft p-8">
          {/* Store Settings */}
          {activeTab === 'store' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Informations de la boutique</h2>
                <p className="text-muted mb-6">Ces informations sont affichées sur le site et dans les emails</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Nom de la boutique
                  </label>
                  <input
                    type="text"
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Email de contact
                  </label>
                  <input
                    type="email"
                    name="storeEmail"
                    value={formData.storeEmail}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    name="storePhone"
                    value={formData.storePhone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Adresse
                  </label>
                  <input
                    type="text"
                    name="storeAddress"
                    value={formData.storeAddress}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Code postal
                  </label>
                  <input
                    type="text"
                    name="storePostalCode"
                    value={formData.storePostalCode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Ville
                  </label>
                  <input
                    type="text"
                    name="storeCity"
                    value={formData.storeCity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
              </div>

              {/* Admin Info */}
              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="text-lg font-display text-espresso mb-4">Compte administrateur</h3>
                <div className="flex items-center gap-4 p-4 bg-crema rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-caramel to-copper flex items-center justify-center text-white font-bold">
                    {user?.firstname?.[0]}{user?.lastname?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-espresso">{user?.firstname} {user?.lastname}</p>
                    <p className="text-sm text-muted">{user?.email}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Shipping Settings */}
          {activeTab === 'shipping' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Options de livraison</h2>
                <p className="text-muted mb-6">Configurez les tarifs et seuils de livraison</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                      <i className="fas fa-gift text-success"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-espresso">Livraison gratuite</h3>
                      <p className="text-sm text-muted">Seuil minimum de commande</p>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      name="freeShippingThreshold"
                      value={formData.freeShippingThreshold}
                      onChange={handleInputChange}
                      min="0"
                      step="1"
                      className="w-full px-4 py-3 pr-8 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">€</span>
                  </div>
                  <p className="text-xs text-muted mt-2">Mettre 0 pour désactiver la livraison gratuite</p>
                </div>

                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                      <i className="fas fa-box text-info"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-espresso">Livraison standard</h3>
                      <p className="text-sm text-muted">Tarif de base</p>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      name="standardShippingCost"
                      value={formData.standardShippingCost}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 pr-8 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">€</span>
                  </div>
                </div>

                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                      <i className="fas fa-bolt text-warning"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-espresso">Livraison express</h3>
                      <p className="text-sm text-muted">Tarif express</p>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      name="expressShippingCost"
                      value={formData.expressShippingCost}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 pr-8 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">€</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loyalty Settings */}
          {activeTab === 'loyalty' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Programme de fidélité</h2>
                <p className="text-muted mb-6">Configurez les règles d&apos;accumulation et d&apos;utilisation des points</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-caramel/10 flex items-center justify-center">
                      <i className="fas fa-coins text-caramel"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-espresso">Points par euro</h3>
                      <p className="text-sm text-muted">Points gagnés pour chaque euro dépensé</p>
                    </div>
                  </div>
                  <input
                    type="number"
                    name="loyaltyPointsPerEuro"
                    value={formData.loyaltyPointsPerEuro}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                  <p className="text-xs text-muted mt-2">
                    Exemple: 1 point = 1€ dépensé
                  </p>
                </div>

                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                      <i className="fas fa-hand-holding-usd text-success"></i>
                    </div>
                    <div>
                      <h3 className="font-medium text-espresso">Conversion des points</h3>
                      <p className="text-sm text-muted">Points nécessaires pour 1€ de réduction</p>
                    </div>
                  </div>
                  <input
                    type="number"
                    name="loyaltyPointsRedemptionRate"
                    value={formData.loyaltyPointsRedemptionRate}
                    onChange={handleInputChange}
                    min="1"
                    step="1"
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                  <p className="text-xs text-muted mt-2">
                    Exemple: 100 points = 1€ de réduction
                  </p>
                </div>
              </div>

              {/* Loyalty Preview */}
              <div className="mt-6 p-6 bg-gradient-to-r from-caramel/10 to-copper/10 rounded-xl border border-caramel/20">
                <h3 className="font-medium text-espresso mb-3 flex items-center gap-2">
                  <i className="fas fa-calculator text-caramel"></i>
                  Aperçu du programme
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted">Pour 50€ d&apos;achat</p>
                    <p className="font-bold text-espresso">
                      {50 * formData.loyaltyPointsPerEuro} points gagnés
                    </p>
                  </div>
                  <div>
                    <p className="text-muted">Pour 1€ de réduction</p>
                    <p className="font-bold text-espresso">
                      {formData.loyaltyPointsRedemptionRate} points nécessaires
                    </p>
                  </div>
                  <div>
                    <p className="text-muted">Valeur d&apos;un point</p>
                    <p className="font-bold text-espresso">
                      {(1 / formData.loyaltyPointsRedemptionRate * 100).toFixed(1)} centimes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Theme Settings */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Thème de la boutique</h2>
                <p className="text-muted mb-6">Choisissez la palette de couleurs de votre site</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(Object.keys(themes) as ThemeName[]).map((themeName) => {
                  const theme = themes[themeName];
                  const isActive = currentTheme === themeName;

                  return (
                    <button
                      key={themeName}
                      onClick={() => handleThemeChange(themeName)}
                      className={`p-6 rounded-xl border-2 transition-all text-left ${
                        isActive
                          ? 'border-caramel bg-caramel/5'
                          : 'border-border hover:border-caramel/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-espresso">{theme.displayName}</h3>
                        {isActive && (
                          <span className="px-2 py-1 bg-caramel text-white text-xs font-semibold rounded-lg">
                            Actif
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {Object.entries(theme.colors).slice(0, 5).map(([key, color]) => (
                          <div
                            key={key}
                            className="w-8 h-8 rounded-lg shadow-sm border border-white/20"
                            style={{ backgroundColor: color }}
                            title={key}
                          ></div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 p-4 bg-info/10 rounded-xl text-info text-sm flex items-start gap-3">
                <i className="fas fa-info-circle mt-0.5"></i>
                <p>
                  Le changement de thème est appliqué en temps réel sur tout le site.
                  Les visiteurs verront les nouvelles couleurs immédiatement.
                </p>
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Notifications email</h2>
                <p className="text-muted mb-6">Configurez les emails automatiques envoyés aux clients et à l&apos;équipe</p>
              </div>

              <div className="space-y-4">
                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                        <i className="fas fa-envelope text-espresso"></i>
                      </div>
                      <div>
                        <h3 className="font-medium text-espresso">Email des notifications admin</h3>
                        <p className="text-sm text-muted">Recevez les notifications de nouvelles commandes</p>
                      </div>
                    </div>
                  </div>
                  <input
                    type="email"
                    name="orderNotificationEmail"
                    value={formData.orderNotificationEmail}
                    onChange={handleInputChange}
                    className="w-full mt-4 px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    placeholder="commandes@votreboutique.com"
                  />
                </div>

                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                        <i className="fas fa-check-circle text-success"></i>
                      </div>
                      <div>
                        <h3 className="font-medium text-espresso">Confirmation de commande</h3>
                        <p className="text-sm text-muted">Envoyer un email de confirmation après chaque commande</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="sendOrderConfirmation"
                        checked={formData.sendOrderConfirmation}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-caramel/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-caramel"></div>
                    </label>
                  </div>
                </div>

                <div className="p-6 bg-crema rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                        <i className="fas fa-shipping-fast text-info"></i>
                      </div>
                      <div>
                        <h3 className="font-medium text-espresso">Notification d&apos;expédition</h3>
                        <p className="text-sm text-muted">Envoyer un email quand la commande est expédiée</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="sendShippingNotification"
                        checked={formData.sendShippingNotification}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-caramel/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-caramel"></div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-warning/10 rounded-xl text-warning text-sm flex items-start gap-3">
                <i className="fas fa-exclamation-triangle mt-0.5"></i>
                <p>
                  Note: L&apos;envoi d&apos;emails nécessite une configuration SMTP sur le serveur backend.
                  Ces options seront effectives une fois le service email configuré.
                </p>
              </div>
            </div>
          )}

          {/* Maintenance Settings */}
          {activeTab === 'maintenance' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-display text-espresso mb-4">Mode maintenance</h2>
                <p className="text-muted mb-6">Activez le mode maintenance pour empêcher l&apos;accès au site pendant les mises à jour</p>
              </div>

              {/* Quick Toggle */}
              <div className={`p-6 rounded-xl border-2 transition-all ${
                formData.maintenanceMode
                  ? 'bg-error/5 border-error'
                  : 'bg-crema border-border'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                      formData.maintenanceMode ? 'bg-error/10' : 'bg-espresso/10'
                    }`}>
                      <i className={`fas ${formData.maintenanceMode ? 'fa-lock' : 'fa-lock-open'} text-2xl ${
                        formData.maintenanceMode ? 'text-error' : 'text-espresso'
                      }`}></i>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-espresso">
                        {formData.maintenanceMode ? 'Site en maintenance' : 'Site en ligne'}
                      </h3>
                      <p className="text-sm text-muted">
                        {formData.maintenanceMode
                          ? 'Les visiteurs voient la page de maintenance'
                          : 'Les visiteurs ont accès au site normalement'
                        }
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setFormData(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }));
                    }}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                      formData.maintenanceMode
                        ? 'bg-success text-white hover:bg-success/90'
                        : 'bg-error text-white hover:bg-error/90'
                    }`}
                  >
                    <i className={`fas ${formData.maintenanceMode ? 'fa-check' : 'fa-power-off'}`}></i>
                    {formData.maintenanceMode ? 'Remettre en ligne' : 'Activer maintenance'}
                  </button>
                </div>
              </div>

              {/* Warning when active */}
              {formData.maintenanceMode && (
                <div className="p-4 bg-error/10 rounded-xl text-error text-sm flex items-start gap-3">
                  <i className="fas fa-exclamation-circle mt-0.5"></i>
                  <div>
                    <p className="font-medium">Mode maintenance actif</p>
                    <p>Les visiteurs non-administrateurs voient la page de maintenance. N&apos;oubliez pas de cliquer sur &quot;Enregistrer&quot; pour appliquer les changements.</p>
                  </div>
                </div>
              )}

              {/* Custom Message */}
              <div className="p-6 bg-crema rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                    <i className="fas fa-comment-alt text-info"></i>
                  </div>
                  <div>
                    <h3 className="font-medium text-espresso">Message personnalisé</h3>
                    <p className="text-sm text-muted">Ce message sera affiché aux visiteurs</p>
                  </div>
                </div>
                <textarea
                  name="maintenanceMessage"
                  value={formData.maintenanceMessage}
                  onChange={(e) => setFormData(prev => ({ ...prev, maintenanceMessage: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel resize-none"
                  placeholder="Notre site est actuellement en maintenance..."
                />
              </div>

              {/* Preview */}
              <div className="p-6 bg-espresso rounded-xl">
                <h3 className="font-medium text-white mb-4 flex items-center gap-2">
                  <i className="fas fa-eye"></i>
                  Aperçu de la page de maintenance
                </h3>
                <div className="bg-gradient-to-br from-espresso via-coffee to-espresso rounded-xl p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-caramel rounded-full flex items-center justify-center">
                    <i className="fas fa-tools text-2xl text-white"></i>
                  </div>
                  <h4 className="text-2xl font-display text-white mb-2">En préparation...</h4>
                  <p className="text-caramel font-medium mb-4">{formData.storeName}</p>
                  <div className="bg-white/10 rounded-xl p-4 max-w-md mx-auto">
                    <p className="text-white/90 text-sm">
                      {formData.maintenanceMessage || 'Message de maintenance...'}
                    </p>
                  </div>
                </div>
              </div>

              {/* View Preview Button */}
              <div className="flex justify-center">
                <a
                  href="/maintenance-preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-espresso text-white rounded-xl font-semibold hover:bg-coffee transition-colors flex items-center gap-2"
                >
                  <i className="fas fa-external-link-alt"></i>
                  Voir l&apos;aperçu en plein écran
                </a>
              </div>

              {/* Info */}
              <div className="p-4 bg-info/10 rounded-xl text-info text-sm flex items-start gap-3">
                <i className="fas fa-info-circle mt-0.5"></i>
                <div>
                  <p className="font-medium">Accès administrateur</p>
                  <p>Les administrateurs connectés peuvent toujours accéder au site et à l&apos;interface d&apos;administration, même en mode maintenance.</p>
                </div>
              </div>

              {/* Important Note about localStorage */}
              <div className="p-4 bg-warning/10 rounded-xl text-warning text-sm flex items-start gap-3">
                <i className="fas fa-exclamation-triangle mt-0.5"></i>
                <div>
                  <p className="font-medium">Limitation actuelle</p>
                  <p>Le mode maintenance utilise le stockage local du navigateur. Pour un mode maintenance global visible par tous les visiteurs, une configuration côté serveur serait nécessaire.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
