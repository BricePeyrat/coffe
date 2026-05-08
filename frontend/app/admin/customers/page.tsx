'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface Customer {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  roles: string[];
  loyaltyPoints: number;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/customers');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) {
      loadCustomers();
    }
  }, [mounted, isAuthenticated, isAdmin]);

  useEffect(() => {
    filterCustomers();
  }, [customers, searchTerm, statusFilter]);

  const loadCustomers = async () => {
    try {
      setLoading(true);

      // If using demo token, load from localStorage
      if (token === 'demo-admin-token') {
        let customerList: Customer[] = [];
        const stored = localStorage.getItem('labrulerie-customers');

        if (stored) {
          customerList = JSON.parse(stored);
        }

        // Also extract customers from existing orders if not already in the list
        const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('order_'));
        const existingEmails = new Set(customerList.map(c => c.email));

        orderKeys.forEach(key => {
          try {
            const order = JSON.parse(localStorage.getItem(key) || '{}');
            if (order.shippingAddress?.email && !existingEmails.has(order.shippingAddress.email)) {
              customerList.push({
                id: Math.floor(Date.now() + Math.random() * 1000),
                email: order.shippingAddress.email,
                firstName: order.shippingAddress.firstname || '',
                lastName: order.shippingAddress.lastname || '',
                phone: order.shippingAddress.phone || null,
                roles: ['ROLE_USER'],
                loyaltyPoints: 0,
                isActive: true,
                isVerified: false,
                lastLoginAt: null,
                createdAt: order.date || new Date().toISOString(),
              });
              existingEmails.add(order.shippingAddress.email);
            }
          } catch (e) {
            console.error('Error parsing order:', key, e);
          }
        });

        // Save updated customer list
        if (customerList.length > 0) {
          localStorage.setItem('labrulerie-customers', JSON.stringify(customerList));
        }

        setCustomers(customerList);
        return;
      }

      const response = await fetch(`${API_URL}/users`, {
        headers: {
          'Accept': 'application/ld+json',
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        const users = data['hydra:member'] || data.member || data;
        // Filter out admin users for the customer list
        const customerList = users.filter((u: Customer) => !u.roles.includes('ROLE_ADMIN'));
        setCustomers(customerList);
      }
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCustomers = () => {
    let filtered = customers;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (customer) =>
          customer.email.toLowerCase().includes(term) ||
          customer.firstName.toLowerCase().includes(term) ||
          customer.lastName.toLowerCase().includes(term) ||
          customer.phone?.toLowerCase().includes(term)
      );
    }

    if (statusFilter === 'active') {
      filtered = filtered.filter((c) => c.isActive);
    } else if (statusFilter === 'inactive') {
      filtered = filtered.filter((c) => !c.isActive);
    } else if (statusFilter === 'verified') {
      filtered = filtered.filter((c) => c.isVerified);
    }

    setFilteredCustomers(filtered);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatLastLogin = (dateString: string | null) => {
    if (!dateString) return 'Jamais';
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'Hier';
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaine${Math.floor(diffDays / 7) > 1 ? 's' : ''}`;
    return formatDate(dateString);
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
    total: customers.length,
    active: customers.filter((c) => c.isActive).length,
    verified: customers.filter((c) => c.isVerified).length,
    totalPoints: customers.reduce((sum, c) => sum + (c.loyaltyPoints || 0), 0),
  };

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">Clients</h1>
          <p className="text-muted">Consultez et gérez les comptes clients</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => setStatusFilter('all')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'all' ? 'ring-2 ring-espresso' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                <i className="fas fa-users text-espresso"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso">{stats.total}</p>
            <p className="text-sm text-muted">Total clients</p>
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'active' ? 'ring-2 ring-success' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-user-check text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{stats.active}</p>
            <p className="text-sm text-muted">Actifs</p>
          </button>
          <button
            onClick={() => setStatusFilter('verified')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'verified' ? 'ring-2 ring-info' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-info"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-info">{stats.verified}</p>
            <p className="text-sm text-muted">Vérifiés</p>
          </button>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-caramel/10 flex items-center justify-center">
                <i className="fas fa-star text-caramel"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-caramel">{stats.totalPoints.toLocaleString()}</p>
            <p className="text-sm text-muted">Points fidélité</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-soft mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-espresso mb-2">
                Rechercher
              </label>
              <div className="relative">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted"></i>
                <input
                  type="text"
                  placeholder="Nom, email, téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Filtrer par statut
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white"
              >
                <option value="all">Tous les clients</option>
                <option value="active">Actifs</option>
                <option value="inactive">Inactifs</option>
                <option value="verified">Vérifiés</option>
              </select>
            </div>
          </div>
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted">Chargement des clients...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-users text-3xl text-muted"></i>
              </div>
              <p className="text-espresso font-medium mb-1">
                {searchTerm || statusFilter !== 'all'
                  ? 'Aucun client trouvé'
                  : 'Aucun client pour le moment'}
              </p>
              <p className="text-sm text-muted">
                {searchTerm || statusFilter !== 'all'
                  ? 'Essayez de modifier vos critères de recherche'
                  : 'Les nouveaux clients apparaîtront ici'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-crema border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">
                      Client
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Contact</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Inscription</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Dernière connexion</th>
                    <th className="text-center py-4 px-6 text-sm font-semibold text-espresso">Points</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="border-b border-border last:border-0 hover:bg-crema/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-caramel to-copper flex items-center justify-center text-white font-bold text-sm">
                            {customer.firstName?.[0]}{customer.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-espresso">
                              {customer.firstName} {customer.lastName}
                            </p>
                            <p className="text-xs text-muted">ID: {customer.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-espresso">{customer.email}</p>
                          <p className="text-sm text-muted">{customer.phone || '-'}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-espresso">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="py-4 px-6 text-muted">
                        {formatLastLogin(customer.lastLoginAt)}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-caramel/10 text-caramel font-semibold text-sm">
                          <i className="fas fa-star text-xs"></i>
                          {customer.loyaltyPoints || 0}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1 w-fit ${
                            customer.isActive
                              ? 'bg-success/10 text-success'
                              : 'bg-error/10 text-error'
                          }`}>
                            <i className={`fas ${customer.isActive ? 'fa-check' : 'fa-times'}`}></i>
                            {customer.isActive ? 'Actif' : 'Inactif'}
                          </span>
                          {customer.isVerified && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1 w-fit bg-info/10 text-info">
                              <i className="fas fa-check-circle"></i>
                              Vérifié
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
