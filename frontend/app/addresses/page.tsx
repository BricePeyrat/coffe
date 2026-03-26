'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/auth-store';
import { useCartStore } from '@/lib/cart-store';
import { useFavoritesStore } from '@/lib/favorites-store';
import { useAddressStore, SavedAddress } from '@/lib/address-store';
import UserMenu from '@/components/UserMenu';

export default function AddressesPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { getItemCount } = useCartStore();
  const { getFavoritesCount } = useFavoritesStore();
  const { addresses, addAddress, updateAddress, removeAddress, setDefaultAddress } = useAddressStore();

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    label: '',
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    postalCode: '',
    city: '',
    country: 'France',
    isDefault: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push('/login?redirect=/addresses');
    }
  }, [isAuthenticated, router, mounted]);

  const resetForm = () => {
    setFormData({
      label: '',
      firstname: user?.firstname || '',
      lastname: user?.lastname || '',
      email: user?.email || '',
      phone: '',
      address1: '',
      address2: '',
      postalCode: '',
      city: '',
      country: 'France',
      isDefault: addresses.length === 0,
    });
    setErrors({});
    setEditingAddress(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (address: SavedAddress) => {
    setEditingAddress(address);
    setFormData({
      label: address.label,
      firstname: address.firstname,
      lastname: address.lastname,
      email: address.email,
      phone: address.phone,
      address1: address.address1,
      address2: address.address2 || '',
      postalCode: address.postalCode,
      city: address.city,
      country: address.country,
      isDefault: address.isDefault,
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.label.trim()) newErrors.label = 'Le nom est requis';
    if (!formData.firstname.trim()) newErrors.firstname = 'Le prénom est requis';
    if (!formData.lastname.trim()) newErrors.lastname = 'Le nom est requis';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "L'email n'est pas valide";
    }

    const phoneRegex = /^(\+33|0)[1-9](\d{2}){4}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone est requis';
    } else if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Format français requis';
    }

    if (!formData.address1.trim()) newErrors.address1 = "L'adresse est requise";

    const postalCodeRegex = /^\d{5}$/;
    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Le code postal est requis';
    } else if (!postalCodeRegex.test(formData.postalCode)) {
      newErrors.postalCode = '5 chiffres requis';
    }

    if (!formData.city.trim()) newErrors.city = 'La ville est requise';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (editingAddress) {
      updateAddress(editingAddress.id, formData);
    } else {
      addAddress(formData);
    }

    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    removeAddress(id);
    setShowDeleteConfirm(null);
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-soft' : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center group-hover:bg-roast transition-colors">
                <i className="fas fa-mug-hot text-white text-lg"></i>
              </div>
              <span className="font-display text-2xl text-espresso">La Brûlerie</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              <Link href="/products" className="text-muted hover:text-caramel transition-colors font-medium">Nos Cafés</Link>
              <Link href="/favorites" className="text-muted hover:text-caramel transition-colors font-medium">Favoris</Link>
            </nav>

            <div className="flex items-center gap-4">
              <UserMenu activePage="addresses" />

              <Link href="/favorites" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-burgundy transition-colors">
                <i className="fas fa-heart text-lg"></i>
                {getFavoritesCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-burgundy text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getFavoritesCount()}
                  </span>
                )}
              </Link>

              <Link href="/cart" className="relative w-10 h-10 flex items-center justify-center text-muted hover:text-espresso transition-colors">
                <i className="fas fa-shopping-bag text-lg"></i>
                {getItemCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-caramel text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {getItemCount()}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-crema min-h-screen">
        <div className="container mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <div className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-muted hover:text-caramel transition-colors">Accueil</Link>
              <i className="fas fa-chevron-right text-xs text-muted/50"></i>
              <span className="text-espresso font-medium">Mes Adresses</span>
            </div>
          </nav>

          {/* Page Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl md:text-4xl text-espresso flex items-center gap-3">
                <i className="fas fa-map-marker-alt text-caramel"></i>
                Mes Adresses
              </h1>
              {addresses.length > 0 && (
                <p className="text-muted mt-1">
                  {addresses.length} adresse{addresses.length > 1 ? 's' : ''} enregistrée{addresses.length > 1 ? 's' : ''}
                </p>
              )}
            </div>
            <button
              onClick={openAddModal}
              className="btn-primary flex items-center gap-2"
            >
              <i className="fas fa-plus"></i>
              Ajouter une adresse
            </button>
          </div>

          {addresses.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-white shadow-soft flex items-center justify-center">
                <i className="fas fa-map-marker-alt text-4xl text-muted/40"></i>
              </div>
              <h2 className="font-display text-2xl text-espresso mb-3">
                Aucune adresse enregistrée
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Ajoutez vos adresses de livraison pour commander plus rapidement
              </p>
              <button
                onClick={openAddModal}
                className="btn-primary text-lg px-8 py-4"
              >
                Ajouter ma première adresse
                <i className="fas fa-plus ml-2"></i>
              </button>
            </div>
          ) : (
            /* Addresses Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className={`bg-white rounded-2xl p-6 shadow-soft relative ${
                    address.isDefault ? 'ring-2 ring-caramel' : ''
                  }`}
                >
                  {/* Default Badge */}
                  {address.isDefault && (
                    <div className="absolute -top-3 left-4">
                      <span className="bg-caramel text-white text-xs px-3 py-1 rounded-full font-semibold">
                        Par défaut
                      </span>
                    </div>
                  )}

                  {/* Address Content */}
                  <div className="mb-4">
                    <h3 className="font-semibold text-espresso text-lg mb-2 flex items-center gap-2">
                      <i className="fas fa-bookmark text-caramel"></i>
                      {address.label}
                    </h3>
                    <p className="text-espresso">
                      {address.firstname} {address.lastname}
                    </p>
                    <p className="text-muted">{address.address1}</p>
                    {address.address2 && (
                      <p className="text-muted">{address.address2}</p>
                    )}
                    <p className="text-muted">
                      {address.postalCode} {address.city}
                    </p>
                    <p className="text-muted">{address.country}</p>
                    <p className="text-sm text-muted mt-2">
                      <i className="fas fa-phone mr-2"></i>{address.phone}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-border">
                    {!address.isDefault && (
                      <button
                        onClick={() => setDefaultAddress(address.id)}
                        className="flex-1 text-sm text-caramel hover:text-copper font-medium py-2 transition-colors"
                      >
                        <i className="fas fa-star mr-1"></i>
                        Définir par défaut
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(address)}
                      className="w-10 h-10 rounded-lg bg-crema text-muted hover:text-espresso hover:bg-caramel/10 transition-colors flex items-center justify-center"
                    >
                      <i className="fas fa-pen"></i>
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(address.id)}
                      className="w-10 h-10 rounded-lg bg-crema text-muted hover:text-error hover:bg-red-50 transition-colors flex items-center justify-center"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>

                  {/* Delete Confirmation */}
                  {showDeleteConfirm === address.id && (
                    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6">
                      <p className="text-espresso font-medium mb-4 text-center">
                        Supprimer cette adresse ?
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="px-4 py-2 text-muted hover:text-espresso transition-colors"
                        >
                          Annuler
                        </button>
                        <button
                          onClick={() => handleDelete(address.id)}
                          className="px-4 py-2 bg-error text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Add New Card */}
              <button
                onClick={openAddModal}
                className="bg-white/50 border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center min-h-[200px] hover:border-caramel hover:bg-caramel/5 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-crema flex items-center justify-center mb-4 group-hover:bg-caramel/10 transition-colors">
                  <i className="fas fa-plus text-2xl text-muted group-hover:text-caramel transition-colors"></i>
                </div>
                <span className="text-muted font-medium group-hover:text-espresso transition-colors">
                  Ajouter une adresse
                </span>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-espresso/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-border p-6 flex items-center justify-between">
              <h2 className="font-display text-2xl text-espresso">
                {editingAddress ? 'Modifier l\'adresse' : 'Nouvelle adresse'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-10 h-10 rounded-full bg-crema text-muted hover:text-espresso hover:bg-caramel/10 transition-colors flex items-center justify-center"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Label */}
              <div>
                <label className="block text-sm font-medium text-espresso mb-2">
                  Nom de l&apos;adresse <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={formData.label}
                  onChange={(e) => handleChange('label', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                    errors.label ? 'border-error' : 'border-border'
                  }`}
                  placeholder="Ex: Maison, Bureau, Parents..."
                />
                {errors.label && <p className="text-error text-sm mt-1">{errors.label}</p>}
              </div>

              {/* Personal Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Prénom <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.firstname}
                    onChange={(e) => handleChange('firstname', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.firstname ? 'border-error' : 'border-border'
                    }`}
                  />
                  {errors.firstname && <p className="text-error text-sm mt-1">{errors.firstname}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Nom <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastname}
                    onChange={(e) => handleChange('lastname', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.lastname ? 'border-error' : 'border-border'
                    }`}
                  />
                  {errors.lastname && <p className="text-error text-sm mt-1">{errors.lastname}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Email <span className="text-error">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.email ? 'border-error' : 'border-border'
                    }`}
                  />
                  {errors.email && <p className="text-error text-sm mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Téléphone <span className="text-error">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.phone ? 'border-error' : 'border-border'
                    }`}
                    placeholder="06 12 34 56 78"
                  />
                  {errors.phone && <p className="text-error text-sm mt-1">{errors.phone}</p>}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-espresso mb-2">
                  Adresse <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={formData.address1}
                  onChange={(e) => handleChange('address1', e.target.value)}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                    errors.address1 ? 'border-error' : 'border-border'
                  }`}
                  placeholder="123 Rue de la République"
                />
                {errors.address1 && <p className="text-error text-sm mt-1">{errors.address1}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-espresso mb-2">
                  Complément d&apos;adresse
                </label>
                <input
                  type="text"
                  value={formData.address2}
                  onChange={(e) => handleChange('address2', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  placeholder="Appartement, étage, etc."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Code postal <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => handleChange('postalCode', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.postalCode ? 'border-error' : 'border-border'
                    }`}
                    maxLength={5}
                  />
                  {errors.postalCode && <p className="text-error text-sm mt-1">{errors.postalCode}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Ville <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel ${
                      errors.city ? 'border-error' : 'border-border'
                    }`}
                  />
                  {errors.city && <p className="text-error text-sm mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Pays
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => handleChange('country', e.target.value)}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white"
                  >
                    <option value="France">France</option>
                    <option value="Belgique">Belgique</option>
                    <option value="Suisse">Suisse</option>
                    <option value="Luxembourg">Luxembourg</option>
                  </select>
                </div>
              </div>

              {/* Default checkbox */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={(e) => handleChange('isDefault', e.target.checked)}
                  className="w-5 h-5 text-caramel rounded focus:ring-caramel"
                />
                <span className="text-espresso font-medium">
                  Définir comme adresse par défaut
                </span>
              </label>

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 border border-border rounded-xl text-muted hover:text-espresso hover:bg-crema transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  {editingAddress ? 'Enregistrer' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-espresso text-white py-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-caramel rounded-full flex items-center justify-center">
                <i className="fas fa-mug-hot text-espresso text-lg"></i>
              </div>
              <span className="font-display text-xl">La Brûlerie</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/60">
              <Link href="/retours" className="hover:text-caramel transition-colors">Retours</Link>
              <a href="mailto:contact@labrulerie.fr" className="hover:text-caramel transition-colors">Contact</a>
              <Link href="/cgv" className="hover:text-caramel transition-colors">CGV</Link>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
            © 2024 La Brûlerie. Tous droits réservés.
          </div>
        </div>
      </footer>
    </>
  );
}
