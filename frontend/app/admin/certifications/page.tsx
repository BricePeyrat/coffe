'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import {
  Certification,
  CertificationCreateData,
  fetchCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
} from '@/lib/api';

// Liste d'icones FontAwesome disponibles pour les certifications
const AVAILABLE_ICONS = [
  { value: 'leaf', label: 'Feuille', preview: 'fa-leaf' },
  { value: 'seedling', label: 'Pousse', preview: 'fa-seedling' },
  { value: 'tree', label: 'Arbre', preview: 'fa-tree' },
  { value: 'frog', label: 'Grenouille', preview: 'fa-frog' },
  { value: 'handshake', label: 'Poignee de main', preview: 'fa-handshake' },
  { value: 'heart', label: 'Coeur', preview: 'fa-heart' },
  { value: 'check-circle', label: 'Coche', preview: 'fa-check-circle' },
  { value: 'certificate', label: 'Certificat', preview: 'fa-certificate' },
  { value: 'award', label: 'Recompense', preview: 'fa-award' },
  { value: 'star', label: 'Etoile', preview: 'fa-star' },
  { value: 'globe', label: 'Globe', preview: 'fa-globe' },
  { value: 'recycle', label: 'Recyclage', preview: 'fa-recycle' },
  { value: 'sun', label: 'Soleil', preview: 'fa-sun' },
  { value: 'water', label: 'Eau', preview: 'fa-water' },
  { value: 'mountain', label: 'Montagne', preview: 'fa-mountain' },
];

const APPLIES_TO_OPTIONS = [
  { value: 'both', label: 'Cafe et The' },
  { value: 'coffee', label: 'Cafe uniquement' },
  { value: 'tea', label: 'The uniquement' },
];

interface FormData {
  label: string;
  icon: string;
  isActive: boolean;
  appliesTo: 'coffee' | 'tea' | 'both';
  position: number;
}

const defaultFormData: FormData = {
  label: '',
  icon: 'leaf',
  isActive: true,
  appliesTo: 'both',
  position: 0,
};

export default function AdminCertificationsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/certifications');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const loadCertifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCertifications();
      setCertifications(data.sort((a, b) => (a.position || 0) - (b.position || 0)));
    } catch (error) {
      console.error('Error loading certifications:', error);
      showToastMessage('Erreur lors du chargement des certifications', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) {
      loadCertifications();
    }
  }, [mounted, isAuthenticated, isAdmin, loadCertifications]);

  const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const openAddModal = () => {
    setFormData({
      ...defaultFormData,
      position: certifications.length + 1,
    });
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (cert: Certification) => {
    setFormData({
      label: cert.label,
      icon: cert.icon,
      isActive: cert.isActive,
      appliesTo: cert.appliesTo,
      position: cert.position || 0,
    });
    setEditingId(cert.id);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.label.trim()) {
      showToastMessage('Le libelle est obligatoire', 'error');
      return;
    }

    setSaving(true);

    try {
      const data: CertificationCreateData = {
        label: formData.label.trim(),
        icon: formData.icon,
        isActive: formData.isActive,
        appliesTo: formData.appliesTo,
        position: formData.position,
      };

      if (editingId) {
        await updateCertification(editingId, data);
        showToastMessage('Certification mise a jour avec succes');
      } else {
        await createCertification(data);
        showToastMessage('Certification creee avec succes');
      }

      closeModal();
      await loadCertifications();
    } catch (error) {
      console.error('Error saving certification:', error);
      showToastMessage(error instanceof Error ? error.message : 'Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await deleteCertification(id);
      showToastMessage('Certification supprimee avec succes');
      await loadCertifications();
    } catch (error) {
      console.error('Error deleting certification:', error);
      showToastMessage('Erreur lors de la suppression', 'error');
    } finally {
      setDeleting(null);
      setShowDeleteConfirm(null);
    }
  };

  const handleToggleActive = async (cert: Certification) => {
    try {
      await updateCertification(cert.id, { isActive: !cert.isActive });
      showToastMessage(
        cert.isActive
          ? `"${cert.label}" desactivee`
          : `"${cert.label}" activee`
      );
      await loadCertifications();
    } catch (error) {
      console.error('Error toggling certification:', error);
      showToastMessage('Erreur lors de la modification', 'error');
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#c9a86c]/20 border-t-[#c9a86c] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  const stats = {
    total: certifications.length,
    active: certifications.filter((c) => c.isActive).length,
    coffee: certifications.filter((c) => c.appliesTo === 'coffee' || c.appliesTo === 'both').length,
    tea: certifications.filter((c) => c.appliesTo === 'tea' || c.appliesTo === 'both').length,
  };

  return (
    <div className="flex min-h-screen bg-[#f5f0eb]">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-8 right-8 z-50 animate-slide-in">
            <div
              className={`${
                toastType === 'success' ? 'bg-emerald-600' : 'bg-red-600'
              } text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3`}
            >
              <i
                className={`fas ${
                  toastType === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'
                } text-xl`}
              ></i>
              <span className="font-medium">{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-[#2d1810] mb-2">Certifications</h1>
            <p className="text-[#6b5344]">
              Gerez les labels et certifications de vos produits
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-5 py-3 bg-[#2d1810] text-white rounded-xl font-semibold hover:bg-[#4a3428] transition-colors"
          >
            <i className="fas fa-plus"></i>
            Ajouter une certification
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#2d1810]/10 flex items-center justify-center">
                <i className="fas fa-certificate text-[#2d1810]"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#2d1810]">{stats.total}</p>
            <p className="text-sm text-[#6b5344]">Total certifications</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <i className="fas fa-check-circle text-emerald-600"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
            <p className="text-sm text-[#6b5344]">Actives</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <i className="fas fa-mug-hot text-amber-600"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-amber-600">{stats.coffee}</p>
            <p className="text-sm text-[#6b5344]">Pour cafe</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
                <i className="fas fa-leaf text-teal-600"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-teal-600">{stats.tea}</p>
            <p className="text-sm text-[#6b5344]">Pour the</p>
          </div>
        </div>

        {/* Certifications List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#ebe3d9]">
            <h2 className="font-semibold text-[#2d1810]">Liste des certifications</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-10 h-10 border-3 border-[#c9a86c]/20 border-t-[#c9a86c] rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[#6b5344]">Chargement...</p>
            </div>
          ) : certifications.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-[#ebe3d9] rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-certificate text-2xl text-[#6b5344]"></i>
              </div>
              <p className="text-[#6b5344] mb-4">Aucune certification pour le moment</p>
              <button
                onClick={openAddModal}
                className="text-[#c9a86c] hover:text-[#2d1810] font-medium"
              >
                <i className="fas fa-plus mr-2"></i>Ajouter la premiere certification
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#ebe3d9]">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className={`p-6 flex items-center justify-between transition-all ${
                    !cert.isActive ? 'bg-gray-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                        !cert.isActive
                          ? 'bg-gray-200 text-gray-400'
                          : 'bg-[#ebe3d9] text-[#2d1810]'
                      }`}
                    >
                      <i className={`fas fa-${cert.icon} text-2xl`}></i>
                    </div>

                    {/* Info */}
                    <div>
                      <h3
                        className={`font-semibold text-lg ${
                          !cert.isActive ? 'text-gray-400' : 'text-[#2d1810]'
                        }`}
                      >
                        {cert.label}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                            cert.appliesTo === 'both'
                              ? 'bg-purple-100 text-purple-700'
                              : cert.appliesTo === 'coffee'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-teal-100 text-teal-700'
                          }`}
                        >
                          {cert.appliesTo === 'both' ? (
                            <>
                              <i className="fas fa-mug-hot"></i>
                              <i className="fas fa-leaf"></i>
                              Cafe & The
                            </>
                          ) : cert.appliesTo === 'coffee' ? (
                            <>
                              <i className="fas fa-mug-hot"></i>
                              Cafe
                            </>
                          ) : (
                            <>
                              <i className="fas fa-leaf"></i>
                              The
                            </>
                          )}
                        </span>
                        <span className="text-xs text-[#6b5344]">
                          Position: {cert.position}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Badge */}
                    {cert.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                        <i className="fas fa-eye"></i>
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-200 text-gray-600">
                        <i className="fas fa-eye-slash"></i>
                        Inactive
                      </span>
                    )}

                    {/* Toggle */}
                    <button
                      onClick={() => handleToggleActive(cert)}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        cert.isActive
                          ? 'bg-emerald-500 focus:ring-emerald-400'
                          : 'bg-gray-300 focus:ring-gray-400'
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
                          cert.isActive ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => openEditModal(cert)}
                      className="w-10 h-10 rounded-xl bg-[#ebe3d9] text-[#6b5344] hover:bg-[#c9a86c] hover:text-white transition-colors flex items-center justify-center"
                    >
                      <i className="fas fa-pen"></i>
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => setShowDeleteConfirm(cert.id)}
                      disabled={deleting === cert.id}
                      className="w-10 h-10 rounded-xl bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center disabled:opacity-50"
                    >
                      {deleting === cert.id ? (
                        <i className="fas fa-spinner fa-spin"></i>
                      ) : (
                        <i className="fas fa-trash"></i>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Add/Edit */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-xl">
              <div className="p-6 border-b border-[#ebe3d9]">
                <h3 className="font-display text-xl text-[#2d1810]">
                  {editingId ? 'Modifier la certification' : 'Nouvelle certification'}
                </h3>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-5">
                  {/* Label */}
                  <div>
                    <label className="block text-sm font-semibold text-[#6b5344] mb-2">
                      Libelle *
                    </label>
                    <input
                      type="text"
                      value={formData.label}
                      onChange={(e) =>
                        setFormData({ ...formData, label: e.target.value })
                      }
                      placeholder="Ex: Agriculture Biologique"
                      className="w-full px-4 py-3 border border-[#ebe3d9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a86c] focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Icon */}
                  <div>
                    <label className="block text-sm font-semibold text-[#6b5344] mb-2">
                      Icone *
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {AVAILABLE_ICONS.map((icon) => (
                        <button
                          key={icon.value}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, icon: icon.value })
                          }
                          className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                            formData.icon === icon.value
                              ? 'border-[#c9a86c] bg-[#c9a86c]/10'
                              : 'border-[#ebe3d9] hover:border-[#c9a86c]/50'
                          }`}
                          title={icon.label}
                        >
                          <i className={`fas ${icon.preview} text-lg text-[#2d1810]`}></i>
                          <span className="text-[10px] text-[#6b5344] truncate w-full text-center">
                            {icon.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Applies To */}
                  <div>
                    <label className="block text-sm font-semibold text-[#6b5344] mb-2">
                      S&apos;applique a *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {APPLIES_TO_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              appliesTo: option.value as 'coffee' | 'tea' | 'both',
                            })
                          }
                          className={`py-3 px-4 rounded-xl border-2 transition-all text-sm font-medium ${
                            formData.appliesTo === option.value
                              ? 'border-[#c9a86c] bg-[#c9a86c]/10 text-[#2d1810]'
                              : 'border-[#ebe3d9] text-[#6b5344] hover:border-[#c9a86c]/50'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Position */}
                  <div>
                    <label className="block text-sm font-semibold text-[#6b5344] mb-2">
                      Position (ordre d&apos;affichage)
                    </label>
                    <input
                      type="number"
                      value={formData.position}
                      onChange={(e) =>
                        setFormData({ ...formData, position: parseInt(e.target.value) || 0 })
                      }
                      min="0"
                      className="w-24 px-4 py-3 border border-[#ebe3d9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#c9a86c] focus:border-transparent"
                    />
                  </div>

                  {/* Active Toggle */}
                  <div className="flex items-center justify-between p-4 bg-[#f5f0eb] rounded-xl">
                    <div>
                      <p className="font-semibold text-[#2d1810]">Certification active</p>
                      <p className="text-sm text-[#6b5344]">
                        Visible sur les produits concernes
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, isActive: !formData.isActive })
                      }
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                        formData.isActive
                          ? 'bg-emerald-500'
                          : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
                          formData.isActive ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="p-6 border-t border-[#ebe3d9] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-5 py-3 border border-[#ebe3d9] rounded-xl text-[#6b5344] hover:bg-[#ebe3d9] transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-3 bg-[#2d1810] text-white rounded-xl font-semibold hover:bg-[#4a3428] transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {saving ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check"></i>
                        {editingId ? 'Mettre a jour' : 'Creer'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Delete Confirmation */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-xl">
              <div className="p-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-exclamation-triangle text-red-600 text-2xl"></i>
                </div>
                <h3 className="font-display text-xl text-[#2d1810] text-center mb-2">
                  Supprimer cette certification ?
                </h3>
                <p className="text-[#6b5344] text-center mb-6">
                  Cette action est irreversible. La certification sera definitivement supprimee.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 px-5 py-3 border border-[#ebe3d9] rounded-xl text-[#6b5344] hover:bg-[#ebe3d9] transition-colors font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => handleDelete(showDeleteConfirm)}
                    disabled={deleting === showDeleteConfirm}
                    className="flex-1 px-5 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {deleting === showDeleteConfirm ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Suppression...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-trash"></i>
                        Supprimer
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
