'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import {
  fetchWeightOptions,
  createWeightOption,
  updateWeightOption,
  deleteWeightOption,
  WeightOptionFull,
} from '@/lib/api';

interface EditingWeight {
  id?: number;
  label: string;
  weightInGrams: number;
  sortOrder: number;
  isActive: boolean;
}

export default function AdminWeightsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [weights, setWeights] = useState<WeightOptionFull[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingWeight, setEditingWeight] = useState<EditingWeight | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/weights');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (mounted) {
      loadWeights();
    }
  }, [mounted]);

  const loadWeights = async () => {
    try {
      const data = await fetchWeightOptions(true);
      setWeights(data);
    } catch (error) {
      console.error('Error loading weights:', error);
    } finally {
      setLoading(false);
    }
  };

  const showToastMessage = (message: string, type: 'success' | 'error') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openCreateModal = () => {
    setEditingWeight({
      label: '',
      weightInGrams: 0,
      sortOrder: weights.length + 1,
      isActive: true,
    });
    setShowModal(true);
  };

  const openEditModal = (weight: WeightOptionFull) => {
    setEditingWeight({
      id: weight.id,
      label: weight.label,
      weightInGrams: weight.weightInGrams,
      sortOrder: weight.sortOrder,
      isActive: weight.isActive,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingWeight(null);
  };

  const handleSave = async () => {
    if (!editingWeight) return;

    if (!editingWeight.label.trim()) {
      showToastMessage('Le libelle est requis', 'error');
      return;
    }

    if (editingWeight.weightInGrams <= 0) {
      showToastMessage('Le poids en grammes doit etre positif', 'error');
      return;
    }

    setSaving(true);

    try {
      if (editingWeight.id) {
        // Update existing
        const result = await updateWeightOption(editingWeight.id, {
          label: editingWeight.label,
          weightInGrams: editingWeight.weightInGrams,
          sortOrder: editingWeight.sortOrder,
          isActive: editingWeight.isActive,
        });

        if (result.success) {
          showToastMessage('Grammage mis a jour', 'success');
          closeModal();
          loadWeights();
        } else {
          showToastMessage(result.error || 'Erreur', 'error');
        }
      } else {
        // Create new
        const result = await createWeightOption({
          label: editingWeight.label,
          weightInGrams: editingWeight.weightInGrams,
          sortOrder: editingWeight.sortOrder,
          isActive: editingWeight.isActive,
        });

        if (result.success) {
          showToastMessage('Grammage cree', 'success');
          closeModal();
          loadWeights();
        } else {
          showToastMessage(result.error || 'Erreur', 'error');
        }
      }
    } catch (error) {
      showToastMessage('Erreur de connexion', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (weight: WeightOptionFull) => {
    if (!confirm(`Supprimer le grammage "${weight.label}" ?`)) return;

    setDeleting(weight.id);

    try {
      const result = await deleteWeightOption(weight.id);

      if (result.success) {
        showToastMessage('Grammage supprime', 'success');
        loadWeights();
      } else {
        showToastMessage(result.error || 'Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      showToastMessage('Erreur de connexion', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleActive = async (weight: WeightOptionFull) => {
    try {
      const result = await updateWeightOption(weight.id, {
        label: weight.label,
        weightInGrams: weight.weightInGrams,
        sortOrder: weight.sortOrder,
        isActive: !weight.isActive,
      });

      if (result.success) {
        showToastMessage(
          weight.isActive ? 'Grammage desactive' : 'Grammage active',
          'success'
        );
        loadWeights();
      } else {
        showToastMessage(result.error || 'Erreur', 'error');
      }
    } catch (error) {
      showToastMessage('Erreur de connexion', 'error');
    }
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

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-8 right-8 z-50 animate-slide-in">
            <div className={`${
              toastType === 'success' ? 'bg-forest' : 'bg-error'
            } text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3`}>
              <i className={`fas ${toastType === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} text-xl`}></i>
              <span className="font-medium">{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-espresso mb-2">Grammages</h1>
            <p className="text-muted">Gerez les options de poids pour vos produits</p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-caramel text-white rounded-xl font-medium hover:bg-copper transition-all shadow-soft"
          >
            <i className="fas fa-plus"></i>
            Ajouter un grammage
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                <i className="fas fa-weight-hanging text-espresso"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso">{weights.length}</p>
            <p className="text-sm text-muted">Total grammages</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{weights.filter(w => w.isActive).length}</p>
            <p className="text-sm text-muted">Actifs</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
                <i className="fas fa-eye-slash text-error"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-error">{weights.filter(w => !w.isActive).length}</p>
            <p className="text-sm text-muted">Inactifs</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <div className="w-12 h-12 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted">Chargement des grammages...</p>
            </div>
          ) : weights.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-weight-hanging text-3xl text-muted/30"></i>
              </div>
              <p className="text-espresso font-medium mb-1">Aucun grammage</p>
              <p className="text-sm text-muted mb-4">Commencez par ajouter un grammage</p>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-caramel text-white rounded-xl font-medium hover:bg-copper transition-all"
              >
                <i className="fas fa-plus"></i>
                Ajouter un grammage
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-crema border-b border-border">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Ordre</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Libelle</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Poids (g)</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Statut</th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-espresso">Actions</th>
                </tr>
              </thead>
              <tbody>
                {weights.map((weight) => (
                  <tr
                    key={weight.id}
                    className={`border-b border-border last:border-0 hover:bg-crema/50 transition-colors ${
                      !weight.isActive ? 'opacity-60' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-crema text-espresso font-medium">
                        {weight.sortOrder}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-medium text-espresso">{weight.label}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-muted">{weight.weightInGrams} g</span>
                    </td>
                    <td className="py-4 px-6">
                      {weight.isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-success/10 text-success">
                          <i className="fas fa-check-circle"></i>
                          Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-error/10 text-error">
                          <i className="fas fa-eye-slash"></i>
                          Inactif
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(weight)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-caramel text-white rounded-xl font-medium text-sm hover:bg-copper transition-all"
                        >
                          <i className="fas fa-edit"></i>
                          Modifier
                        </button>
                        <button
                          onClick={() => handleToggleActive(weight)}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl font-medium text-sm transition-all ${
                            weight.isActive
                              ? 'bg-error/10 text-error hover:bg-error hover:text-white'
                              : 'bg-success/10 text-success hover:bg-success hover:text-white'
                          }`}
                        >
                          <i className={`fas ${weight.isActive ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                        <button
                          onClick={() => handleDelete(weight)}
                          disabled={deleting === weight.id}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-error/10 text-error rounded-xl hover:bg-error hover:text-white transition-all text-sm disabled:opacity-50"
                        >
                          {deleting === weight.id ? (
                            <i className="fas fa-spinner fa-spin"></i>
                          ) : (
                            <i className="fas fa-trash"></i>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Modal */}
        {showModal && editingWeight && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-espresso/50" onClick={closeModal}></div>
            <div className="relative bg-white rounded-2xl shadow-strong p-8 w-full max-w-md">
              <h2 className="font-display text-2xl text-espresso mb-6">
                {editingWeight.id ? 'Modifier le grammage' : 'Nouveau grammage'}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Libelle <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={editingWeight.label}
                    onChange={(e) => setEditingWeight({ ...editingWeight, label: e.target.value })}
                    placeholder="Ex: 250g, 500g, 1kg..."
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Poids en grammes <span className="text-error">*</span>
                  </label>
                  <input
                    type="number"
                    value={editingWeight.weightInGrams || ''}
                    onChange={(e) => setEditingWeight({ ...editingWeight, weightInGrams: parseInt(e.target.value) || 0 })}
                    placeholder="Ex: 250, 500, 1000..."
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Ordre d'affichage
                  </label>
                  <input
                    type="number"
                    value={editingWeight.sortOrder}
                    onChange={(e) => setEditingWeight({ ...editingWeight, sortOrder: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editingWeight.isActive}
                    onChange={(e) => setEditingWeight({ ...editingWeight, isActive: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-caramel focus:ring-caramel"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-espresso">
                    Actif (visible dans la boutique)
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-8">
                <button
                  onClick={closeModal}
                  className="px-6 py-3 text-espresso font-medium hover:bg-crema rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-caramel text-white rounded-xl font-medium hover:bg-copper transition-all disabled:opacity-50"
                >
                  {saving ? (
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
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
