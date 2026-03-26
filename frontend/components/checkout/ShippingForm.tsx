'use client';

import { useState, useEffect } from 'react';
import { useCheckoutStore, ShippingAddress } from '@/lib/checkout-store';
import { useAddressStore, SavedAddress } from '@/lib/address-store';
import { useAuthStore } from '@/lib/auth-store';

interface ShippingFormProps {
  onSubmit: () => void;
}

export default function ShippingForm({ onSubmit }: ShippingFormProps) {
  const { shippingAddress, setShippingAddress, shippingMethod, setShippingMethod } = useCheckoutStore();
  const { addresses, addAddress, getDefaultAddress } = useAddressStore();
  const { user } = useAuthStore();

  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new' | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [addressLabel, setAddressLabel] = useState('');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState<ShippingAddress>({
    firstname: user?.firstname || '',
    lastname: user?.lastname || '',
    email: user?.email || '',
    phone: '',
    address1: '',
    address2: '',
    postalCode: '',
    city: '',
    country: 'France',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddress, string>>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize with default address or existing shipping address
  useEffect(() => {
    if (!mounted) return;

    if (shippingAddress) {
      // If we already have a shipping address, use it
      setFormData(shippingAddress);
      // Try to find matching saved address
      const matchingAddress = addresses.find(
        (addr) =>
          addr.address1 === shippingAddress.address1 &&
          addr.postalCode === shippingAddress.postalCode
      );
      if (matchingAddress) {
        setSelectedAddressId(matchingAddress.id);
      } else {
        setSelectedAddressId('new');
        setShowAddressForm(true);
      }
    } else if (addresses.length > 0) {
      // Use default address
      const defaultAddr = getDefaultAddress();
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
        setFormData({
          firstname: defaultAddr.firstname,
          lastname: defaultAddr.lastname,
          email: defaultAddr.email,
          phone: defaultAddr.phone,
          address1: defaultAddr.address1,
          address2: defaultAddr.address2 || '',
          postalCode: defaultAddr.postalCode,
          city: defaultAddr.city,
          country: defaultAddr.country,
        });
      }
    } else {
      // No saved addresses, show form
      setSelectedAddressId('new');
      setShowAddressForm(true);
    }
  }, [mounted, addresses.length]);

  const handleSelectAddress = (addressId: string | 'new') => {
    setSelectedAddressId(addressId);

    if (addressId === 'new') {
      setShowAddressForm(true);
      setFormData({
        firstname: user?.firstname || '',
        lastname: user?.lastname || '',
        email: user?.email || '',
        phone: '',
        address1: '',
        address2: '',
        postalCode: '',
        city: '',
        country: 'France',
      });
    } else {
      setShowAddressForm(false);
      const address = addresses.find((a) => a.id === addressId);
      if (address) {
        setFormData({
          firstname: address.firstname,
          lastname: address.lastname,
          email: address.email,
          phone: address.phone,
          address1: address.address1,
          address2: address.address2 || '',
          postalCode: address.postalCode,
          city: address.city,
          country: address.country,
        });
      }
    }
    setErrors({});
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ShippingAddress, string>> = {};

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
      newErrors.phone = 'Le numéro de téléphone doit être au format français';
    }

    if (!formData.address1.trim()) newErrors.address1 = "L'adresse est requise";

    const postalCodeRegex = /^\d{5}$/;
    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Le code postal est requis';
    } else if (!postalCodeRegex.test(formData.postalCode)) {
      newErrors.postalCode = 'Le code postal doit contenir 5 chiffres';
    }

    if (!formData.city.trim()) newErrors.city = 'La ville est requise';
    if (!formData.country.trim()) newErrors.country = 'Le pays est requis';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      // Save address if requested and it's a new address
      if (selectedAddressId === 'new' && saveAddress) {
        addAddress({
          label: addressLabel || 'Mon adresse',
          firstname: formData.firstname,
          lastname: formData.lastname,
          email: formData.email,
          phone: formData.phone,
          address1: formData.address1,
          address2: formData.address2,
          postalCode: formData.postalCode,
          city: formData.city,
          country: formData.country,
          isDefault: addresses.length === 0, // First address is default
        });
      }

      setShippingAddress(formData);
      onSubmit();
    }
  };

  const handleChange = (field: keyof ShippingAddress, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  if (!mounted) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-soft">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-crema rounded w-1/3"></div>
          <div className="h-20 bg-crema rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Saved Addresses Selection */}
      {addresses.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-soft">
          <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
            <i className="fas fa-bookmark text-caramel"></i>
            Adresses enregistrées
          </h2>

          <div className="space-y-3">
            {addresses.map((address) => (
              <label
                key={address.id}
                className={`flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  selectedAddressId === address.id
                    ? 'border-caramel bg-caramel/5'
                    : 'border-border hover:border-caramel/50'
                }`}
              >
                <input
                  type="radio"
                  name="savedAddress"
                  value={address.id}
                  checked={selectedAddressId === address.id}
                  onChange={() => handleSelectAddress(address.id)}
                  className="w-5 h-5 mt-1 text-caramel focus:ring-caramel"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-espresso">{address.label}</span>
                    {address.isDefault && (
                      <span className="text-xs bg-caramel/10 text-caramel px-2 py-0.5 rounded-full font-medium">
                        Par défaut
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-espresso">
                    {address.firstname} {address.lastname}
                  </p>
                  <p className="text-sm text-muted">{address.address1}</p>
                  {address.address2 && (
                    <p className="text-sm text-muted">{address.address2}</p>
                  )}
                  <p className="text-sm text-muted">
                    {address.postalCode} {address.city}, {address.country}
                  </p>
                </div>
              </label>
            ))}

            {/* Add new address option */}
            <label
              className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                selectedAddressId === 'new'
                  ? 'border-caramel bg-caramel/5'
                  : 'border-border hover:border-caramel/50 border-dashed'
              }`}
            >
              <input
                type="radio"
                name="savedAddress"
                value="new"
                checked={selectedAddressId === 'new'}
                onChange={() => handleSelectAddress('new')}
                className="w-5 h-5 text-caramel focus:ring-caramel"
              />
              <div className="flex items-center gap-2">
                <i className="fas fa-plus-circle text-caramel"></i>
                <span className="font-medium text-espresso">Utiliser une nouvelle adresse</span>
              </div>
            </label>
          </div>
        </div>
      )}

      {/* Address Form (shown when "new" is selected or no saved addresses) */}
      {(showAddressForm || addresses.length === 0) && (
        <>
          {/* Personal Information */}
          <div className="bg-white rounded-2xl p-6 shadow-soft">
            <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
              <i className="fas fa-user text-caramel"></i>
              Informations personnelles
            </h2>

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
                  placeholder="Jean"
                />
                {errors.firstname && (
                  <p className="text-error text-sm mt-1">{errors.firstname}</p>
                )}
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
                  placeholder="Dupont"
                />
                {errors.lastname && (
                  <p className="text-error text-sm mt-1">{errors.lastname}</p>
                )}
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
                  placeholder="jean.dupont@example.com"
                />
                {errors.email && (
                  <p className="text-error text-sm mt-1">{errors.email}</p>
                )}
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
                {errors.phone && (
                  <p className="text-error text-sm mt-1">{errors.phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl p-6 shadow-soft">
            <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
              <i className="fas fa-map-marker-alt text-caramel"></i>
              Adresse de livraison
            </h2>

            <div className="space-y-4">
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
                {errors.address1 && (
                  <p className="text-error text-sm mt-1">{errors.address1}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-espresso mb-2">
                  Complément d&apos;adresse
                </label>
                <input
                  type="text"
                  value={formData.address2 || ''}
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
                    placeholder="75001"
                    maxLength={5}
                  />
                  {errors.postalCode && (
                    <p className="text-error text-sm mt-1">{errors.postalCode}</p>
                  )}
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
                    placeholder="Paris"
                  />
                  {errors.city && (
                    <p className="text-error text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Pays <span className="text-error">*</span>
                  </label>
                  <select
                    value={formData.country}
                    onChange={(e) => handleChange('country', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white ${
                      errors.country ? 'border-error' : 'border-border'
                    }`}
                  >
                    <option value="France">France</option>
                    <option value="Belgique">Belgique</option>
                    <option value="Suisse">Suisse</option>
                    <option value="Luxembourg">Luxembourg</option>
                  </select>
                  {errors.country && (
                    <p className="text-error text-sm mt-1">{errors.country}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Save Address Option */}
            {selectedAddressId === 'new' && (
              <div className="mt-6 pt-6 border-t border-border">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="w-5 h-5 text-caramel rounded focus:ring-caramel"
                  />
                  <span className="text-espresso font-medium">
                    Enregistrer cette adresse pour mes prochaines commandes
                  </span>
                </label>

                {saveAddress && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Nom de l&apos;adresse
                    </label>
                    <input
                      type="text"
                      value={addressLabel}
                      onChange={(e) => setAddressLabel(e.target.value)}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                      placeholder="Ex: Maison, Bureau, Parents..."
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Shipping Method */}
      <div className="bg-white rounded-2xl p-6 shadow-soft">
        <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
          <i className="fas fa-truck text-caramel"></i>
          Mode de livraison
        </h2>

        <div className="space-y-3">
          <label className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
            shippingMethod === 'standard'
              ? 'border-caramel bg-caramel/5'
              : 'border-border hover:border-caramel/50'
          }`}>
            <div className="flex items-center gap-4">
              <input
                type="radio"
                name="shippingMethod"
                value="standard"
                checked={shippingMethod === 'standard'}
                onChange={() => setShippingMethod('standard')}
                className="w-5 h-5 text-caramel focus:ring-caramel"
              />
              <div>
                <p className="font-semibold text-espresso">Livraison Standard</p>
                <p className="text-sm text-muted">Délai: 3-5 jours ouvrés</p>
              </div>
            </div>
            <span className="font-bold text-success">GRATUIT</span>
          </label>

          <label className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
            shippingMethod === 'express'
              ? 'border-caramel bg-caramel/5'
              : 'border-border hover:border-caramel/50'
          }`}>
            <div className="flex items-center gap-4">
              <input
                type="radio"
                name="shippingMethod"
                value="express"
                checked={shippingMethod === 'express'}
                onChange={() => setShippingMethod('express')}
                className="w-5 h-5 text-caramel focus:ring-caramel"
              />
              <div>
                <p className="font-semibold text-espresso">Livraison Express</p>
                <p className="text-sm text-muted">Délai: 24-48h</p>
              </div>
            </div>
            <span className="font-bold text-espresso">9,99€</span>
          </label>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-caramel text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-copper transition-all transform hover:scale-[1.02] shadow-soft"
      >
        Continuer vers le paiement
        <i className="fas fa-arrow-right ml-2"></i>
      </button>
    </form>
  );
}
