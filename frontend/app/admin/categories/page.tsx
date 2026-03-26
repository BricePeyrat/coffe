'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import {
  useDisabledCategoriesStore,
  CATEGORIES,
  ProductType,
} from '@/lib/disabled-categories-store';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const { disabledTypes, isTypeDisabled, toggleType } = useDisabledCategoriesStore();
  const [mounted, setMounted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/categories');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const handleToggleCategory = (type: ProductType, label: string) => {
    const wasDisabled = isTypeDisabled(type);
    toggleType(type);
    setToastMessage(
      wasDisabled
        ? `La catégorie "${label}" a été activée`
        : `La catégorie "${label}" a été désactivée`
    );
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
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
    total: CATEGORIES.length,
    active: CATEGORIES.filter((c) => !isTypeDisabled(c.type)).length,
    disabled: disabledTypes.length,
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
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">Catégories</h1>
          <p className="text-muted">
            Gérez la visibilité des catégories de produits sur votre boutique
          </p>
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
            <p className="text-sm text-muted">Total catégories</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{stats.active}</p>
            <p className="text-sm text-muted">Actives</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
                <i className="fas fa-eye-slash text-error"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-error">{stats.disabled}</p>
            <p className="text-sm text-muted">Désactivées</p>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
              <i className="fas fa-exclamation-triangle text-amber-600"></i>
            </div>
            <div>
              <h3 className="font-semibold text-amber-800 mb-1">
                Attention : Impact des catégories désactivées
              </h3>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>
                  <i className="fas fa-times-circle mr-2"></i>
                  Les catégories désactivées ne sont plus visibles dans la navigation
                </li>
                <li>
                  <i className="fas fa-times-circle mr-2"></i>
                  Les produits de ces catégories ne sont plus accessibles
                </li>
                <li>
                  <i className="fas fa-times-circle mr-2"></i>
                  L&apos;ajout au panier est bloqué pour ces produits
                </li>
                <li>
                  <i className="fas fa-times-circle mr-2"></i>
                  La fonction &quot;Commander à nouveau&quot; est désactivée si la commande contient des produits de catégories désactivées
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Categories List */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="font-semibold text-espresso">Liste des catégories</h2>
          </div>
          <div className="divide-y divide-border">
            {CATEGORIES.map((category) => {
              const disabled = isTypeDisabled(category.type);
              return (
                <div
                  key={category.type}
                  className={`p-6 flex items-center justify-between transition-all ${
                    disabled ? 'bg-gray-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                        disabled
                          ? 'bg-gray-200 text-gray-400'
                          : `bg-crema ${category.color}`
                      }`}
                    >
                      <i className={`fas ${category.icon} text-2xl`}></i>
                    </div>
                    <div>
                      <h3
                        className={`font-semibold text-lg ${
                          disabled ? 'text-gray-400' : 'text-espresso'
                        }`}
                      >
                        {category.label}
                      </h3>
                      <p className="text-sm text-muted">
                        Type: <code className="bg-crema px-2 py-0.5 rounded text-xs">{category.type}</code>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Status Badge */}
                    {disabled ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-error/10 text-error">
                        <i className="fas fa-eye-slash"></i>
                        Désactivée
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-success/10 text-success">
                        <i className="fas fa-eye"></i>
                        Active
                      </span>
                    )}

                    {/* Toggle Button */}
                    <button
                      onClick={() => handleToggleCategory(category.type, category.label)}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        disabled
                          ? 'bg-gray-300 focus:ring-gray-400'
                          : 'bg-success focus:ring-success'
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
                          disabled ? 'translate-x-1' : 'translate-x-7'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
