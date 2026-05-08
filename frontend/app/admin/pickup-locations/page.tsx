'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface PickupLocation {
  id?: number;
  name: string;
  address: string;
  zipCode: string;
  city: string;
  phone: string;
  email: string;
  isOwnShop: boolean;
  openingHours: { day: string; hours: string }[];
  isActive: boolean;
  sortOrder: number;
  googleMapsUrl: string;
}

const EMPTY_LOCATION: PickupLocation = {
  name: '',
  address: '',
  zipCode: '',
  city: '',
  phone: '',
  email: '',
  isOwnShop: false,
  openingHours: [],
  isActive: true,
  sortOrder: 0,
  googleMapsUrl: '',
};

export default function AdminPickupLocationsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [locations, setLocations] = useState<PickupLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PickupLocation | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/pickup-locations');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  const loadLocations = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/pickup_locations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLocations(data['hydra:member'] || data || []);
      }
    } catch {}
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) {
      loadLocations();
    }
  }, [mounted, isAuthenticated, isAdmin, loadLocations]);

  const handleSave = async () => {
    if (!editing || !token) return;
    setSaving(true);

    const isNew = !editing.id;
    const url = isNew
      ? `${API_URL}/pickup_locations`
      : `${API_URL}/pickup_locations/${editing.id}`;

    try {
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/ld+json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editing),
      });

      if (res.ok) {
        setEditing(null);
        loadLocations();
      }
    } catch {}
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!token || !confirm('Supprimer ce point de retrait ?')) return;

    await fetch(`${API_URL}/pickup_locations/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadLocations();
  };

  if (!mounted || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema">
      <AdminSidebar />
      <main className="ml-0 md:ml-64 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-espresso">Points de retrait</h1>
              <p className="text-espresso/60">Gerez vos boutiques et points de retrait</p>
            </div>
            <button
              onClick={() => setEditing({ ...EMPTY_LOCATION })}
              className="px-4 py-2 bg-caramel text-white rounded-xl hover:bg-caramel/90 transition-colors"
            >
              <i className="fas fa-plus mr-2"></i>Ajouter
            </button>
          </div>

          {/* Edit modal */}
          {editing && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-lg font-bold text-espresso mb-4">
                  {editing.id ? 'Modifier' : 'Ajouter'} un point de retrait
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-1">Nom</label>
                    <input
                      type="text"
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                      className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-1">Adresse</label>
                    <input
                      type="text"
                      value={editing.address}
                      onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                      className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-1">Code postal</label>
                      <input
                        type="text"
                        value={editing.zipCode}
                        onChange={(e) => setEditing({ ...editing, zipCode: e.target.value })}
                        className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-1">Ville</label>
                      <input
                        type="text"
                        value={editing.city}
                        onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                        className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-1">Telephone</label>
                      <input
                        type="text"
                        value={editing.phone}
                        onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-1">Email</label>
                      <input
                        type="email"
                        value={editing.email}
                        onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                        className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-1">Lien Google Maps</label>
                    <input
                      type="url"
                      value={editing.googleMapsUrl}
                      onChange={(e) => setEditing({ ...editing, googleMapsUrl: e.target.value })}
                      className="w-full px-3 py-2 border border-espresso/20 rounded-lg focus:border-caramel outline-none"
                    />
                  </div>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.isOwnShop}
                        onChange={(e) => setEditing({ ...editing, isOwnShop: e.target.checked })}
                        className="w-4 h-4 rounded text-caramel focus:ring-caramel"
                      />
                      <span className="text-sm text-espresso">Boutique propre</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.isActive}
                        onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                        className="w-4 h-4 rounded text-caramel focus:ring-caramel"
                      />
                      <span className="text-sm text-espresso">Actif</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleSave}
                    disabled={saving || !editing.name || !editing.address}
                    className="flex-1 py-2 bg-caramel text-white rounded-xl hover:bg-caramel/90 disabled:opacity-50 transition-colors"
                  >
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                  <button
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 border border-espresso/20 rounded-xl hover:bg-espresso/5 transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="text-center py-12 text-espresso/40">Chargement...</div>
          ) : locations.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-espresso/10">
              <i className="fas fa-store text-4xl text-espresso/20 mb-4"></i>
              <p className="text-espresso/60">Aucun point de retrait configure</p>
            </div>
          ) : (
            <div className="space-y-4">
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  className="bg-white rounded-xl border border-espresso/10 p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      loc.isOwnShop ? 'bg-caramel/10 text-caramel' : 'bg-espresso/5 text-espresso/40'
                    }`}>
                      <i className={`fas ${loc.isOwnShop ? 'fa-store' : 'fa-map-pin'}`}></i>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-espresso">{loc.name}</span>
                        {loc.isOwnShop && (
                          <span className="text-xs bg-caramel/10 text-caramel px-2 py-0.5 rounded-full">Boutique</span>
                        )}
                        {!loc.isActive && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Inactif</span>
                        )}
                      </div>
                      <p className="text-sm text-espresso/60">
                        {loc.address}, {loc.zipCode} {loc.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditing(loc)}
                      className="p-2 text-espresso/40 hover:text-caramel transition-colors"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      onClick={() => loc.id && handleDelete(loc.id)}
                      className="p-2 text-espresso/40 hover:text-red-500 transition-colors"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
