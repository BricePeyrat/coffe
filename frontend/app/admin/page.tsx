'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Link from 'next/link';

interface Stats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalCustomers: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalCustomers: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (!mounted) return;

    // Simulate loading stats from localStorage
    const loadStats = () => {
      const allOrders: any[] = [];

      // Load from localStorage (in production, this would be an API call)
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('order_')) {
          try {
            const order = JSON.parse(localStorage.getItem(key) || '');
            allOrders.push(order);
          } catch (e) {}
        }
      }

      const totalRevenue = allOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const pendingOrders = allOrders.filter(order => order.status === 'pending').length;

      setStats({
        totalOrders: allOrders.length,
        totalRevenue,
        pendingOrders,
        totalCustomers: new Set(allOrders.map(o => o.shippingAddress?.email)).size,
      });

      setRecentOrders(allOrders.slice(-5).reverse());
    };

    loadStats();
  }, [mounted]);

  // Loading state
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

  const statCards = [
    {
      icon: 'fa-shopping-cart',
      label: 'Total Commandes',
      value: stats.totalOrders,
      iconBg: 'bg-info/10',
      iconColor: 'text-info',
    },
    {
      icon: 'fa-euro-sign',
      label: 'Chiffre d\'affaires',
      value: `${stats.totalRevenue.toFixed(2)}€`,
      iconBg: 'bg-success/10',
      iconColor: 'text-success',
    },
    {
      icon: 'fa-clock',
      label: 'Commandes en attente',
      value: stats.pendingOrders,
      iconBg: 'bg-warning/10',
      iconColor: 'text-warning',
    },
    {
      icon: 'fa-users',
      label: 'Clients',
      value: stats.totalCustomers,
      iconBg: 'bg-forest/10',
      iconColor: 'text-forest',
    },
  ];

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">
            Dashboard
          </h1>
          <p className="text-muted">
            Bienvenue {user?.firstname}, voici un aperçu de votre activité
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-medium transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                  <i className={`fas ${card.icon} text-xl ${card.iconColor}`}></i>
                </div>
              </div>
              <p className="text-muted text-sm mb-1">{card.label}</p>
              <p className="text-3xl font-bold text-espresso">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            href="/admin/orders"
            className="bg-caramel rounded-2xl shadow-soft p-6 hover:bg-copper transition-all transform hover:scale-[1.02]"
          >
            <i className="fas fa-shopping-cart text-3xl text-white mb-3"></i>
            <h3 className="text-lg font-bold text-white mb-2">Voir les commandes</h3>
            <p className="text-white/80 text-sm">Gérer toutes les commandes</p>
          </Link>

          <Link
            href="/admin/products"
            className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-medium transition-all"
          >
            <i className="fas fa-box text-3xl text-caramel mb-3"></i>
            <h3 className="text-lg font-bold text-espresso mb-2">Gérer les produits</h3>
            <p className="text-muted text-sm">Ajouter ou modifier des produits</p>
          </Link>

          <Link
            href="/admin/customers"
            className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-medium transition-all"
          >
            <i className="fas fa-users text-3xl text-caramel mb-3"></i>
            <h3 className="text-lg font-bold text-espresso mb-2">Voir les clients</h3>
            <p className="text-muted text-sm">Liste de tous les clients</p>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-display text-xl text-espresso">
              Commandes récentes
            </h2>
            <Link
              href="/admin/orders"
              className="text-caramel hover:text-copper font-medium text-sm"
            >
              Voir tout <i className="fas fa-arrow-right ml-1"></i>
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-inbox text-3xl text-muted"></i>
              </div>
              <p className="text-muted">Aucune commande pour le moment</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-crema border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">N° Commande</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Client</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Date</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Montant</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Statut</th>
                    <th className="text-right py-4 px-6 text-sm font-semibold text-espresso">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.orderId} className="border-b border-border last:border-0 hover:bg-crema/50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm text-espresso">#{order.orderId}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-espresso">
                            {order.shippingAddress?.firstname} {order.shippingAddress?.lastname}
                          </p>
                          <p className="text-sm text-muted">{order.shippingAddress?.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-muted">
                        {new Date(order.date).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-caramel">{order.total.toFixed(2)}€</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-success/10 text-success">
                          Payée
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/admin/orders/${order.orderId}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-caramel text-white rounded-xl hover:bg-copper transition-colors font-medium text-sm"
                        >
                          <i className="fas fa-eye"></i>
                          Détails
                        </Link>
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
