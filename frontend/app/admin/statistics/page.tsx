'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';

// Dynamic import for recharts to avoid SSR issues
const AreaChart = dynamic(() => import('recharts').then(mod => mod.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then(mod => mod.Area), { ssr: false });
const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(mod => mod.Cell), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });

interface Order {
  orderId: string;
  date: string;
  total: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  discountAmount: number;
  status?: string;
  items: {
    product: { id: number; name: string; category?: string };
    quantity: number;
  }[];
  shippingAddress: {
    email: string;
    firstname: string;
    lastname: string;
  };
}

interface DailyStats {
  date: string;
  displayDate: string;
  orders: number;
  revenue: number;
}

interface ProductStats {
  name: string;
  quantity: number;
  revenue: number;
}

// Status colors for pie chart
const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  paid: '#10b981',
  processing: '#3b82f6',
  shipped: '#6366f1',
  delivered: '#059669',
  cancelled: '#ef4444',
  refunded: '#8b5cf6',
  partial_refunded: '#a78bfa',
};

export default function AdminStatisticsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/statistics');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (mounted && isAuthenticated && isAdmin) {
      loadOrders();
    }
  }, [mounted, isAuthenticated, isAdmin]);

  const loadOrders = () => {
    setLoading(true);
    const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('order_'));
    const loadedOrders: Order[] = [];

    orderKeys.forEach(key => {
      try {
        const order = JSON.parse(localStorage.getItem(key) || '{}');
        if (order.orderId) {
          loadedOrders.push(order);
        }
      } catch (e) {
        console.error('Error parsing order:', key, e);
      }
    });

    loadedOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setOrders(loadedOrders);
    setLoading(false);
  };

  const filteredOrders = useMemo(() => {
    const now = new Date();
    let cutoffDate: Date;

    switch (selectedPeriod) {
      case '7d':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
      default:
        return orders;
    }

    return orders.filter(order => new Date(order.date) >= cutoffDate);
  }, [orders, selectedPeriod]);

  const stats = useMemo(() => {
    const validOrders = filteredOrders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');

    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = validOrders.length;
    const averageCart = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const totalProducts = validOrders.reduce((sum, o) =>
      sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );
    const totalDiscount = validOrders.reduce((sum, o) => sum + (o.discountAmount || 0), 0);
    const totalShipping = validOrders.reduce((sum, o) => sum + (o.shippingCost || 0), 0);

    const uniqueEmails = new Set(validOrders.map(o => o.shippingAddress?.email).filter(Boolean));
    const uniqueCustomers = uniqueEmails.size;

    const emailCounts: Record<string, number> = {};
    validOrders.forEach(o => {
      const email = o.shippingAddress?.email;
      if (email) {
        emailCounts[email] = (emailCounts[email] || 0) + 1;
      }
    });
    const repeatCustomers = Object.values(emailCounts).filter(c => c > 1).length;

    return {
      totalRevenue,
      totalOrders,
      averageCart,
      totalProducts,
      totalDiscount,
      totalShipping,
      uniqueCustomers,
      repeatCustomers,
      repeatRate: uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0,
    };
  }, [filteredOrders]);

  const dailyStats = useMemo(() => {
    const validOrders = filteredOrders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');
    const dailyMap: Record<string, DailyStats> = {};

    validOrders.forEach(order => {
      const date = new Date(order.date).toISOString().split('T')[0];
      const displayDate = new Date(order.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
      if (!dailyMap[date]) {
        dailyMap[date] = { date, displayDate, orders: 0, revenue: 0 };
      }
      dailyMap[date].orders += 1;
      dailyMap[date].revenue += order.total || 0;
    });

    return Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredOrders]);

  const monthlyStats = useMemo(() => {
    const validOrders = filteredOrders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');
    const monthlyMap: Record<string, { month: string; monthKey: string; orders: number; revenue: number }> = {};

    validOrders.forEach(order => {
      const date = new Date(order.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthName, monthKey, orders: 0, revenue: 0 };
      }
      monthlyMap[monthKey].orders += 1;
      monthlyMap[monthKey].revenue += order.total || 0;
    });

    return Object.entries(monthlyMap)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([, stats]) => stats);
  }, [filteredOrders]);

  const topProducts = useMemo(() => {
    const validOrders = filteredOrders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');
    const productMap: Record<string, ProductStats> = {};

    validOrders.forEach(order => {
      order.items.forEach(item => {
        const name = item.product?.name || 'Produit inconnu';
        if (!productMap[name]) {
          productMap[name] = { name, quantity: 0, revenue: 0 };
        }
        productMap[name].quantity += item.quantity;
      });
    });

    return Object.values(productMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [filteredOrders]);

  const statusDistribution = useMemo(() => {
    const statusMap: Record<string, number> = {};
    filteredOrders.forEach(order => {
      const status = order.status || 'paid';
      statusMap[status] = (statusMap[status] || 0) + 1;
    });
    return statusMap;
  }, [filteredOrders]);

  const pieData = useMemo(() => {
    return Object.entries(statusDistribution).map(([status, value]) => ({
      name: getStatusLabel(status),
      value,
      color: STATUS_COLORS[status] || '#6b7280',
    }));
  }, [statusDistribution]);

  function getStatusLabel(status: string) {
    const labels: Record<string, string> = {
      pending: 'En attente',
      paid: 'Payée',
      processing: 'En préparation',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
      refunded: 'Remboursée',
      partial_refunded: 'Remb. partiel',
    };
    return labels[status] || status;
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-warning/20 text-warning',
      paid: 'bg-success/20 text-success',
      processing: 'bg-info/20 text-info',
      shipped: 'bg-info/20 text-info',
      delivered: 'bg-forest/20 text-forest',
      cancelled: 'bg-error/20 text-error',
      refunded: 'bg-purple-100 text-purple-600',
      partial_refunded: 'bg-purple-100 text-purple-600',
    };
    return colors[status] || 'bg-gray-100 text-gray-600';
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
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl text-espresso mb-2">Statistiques</h1>
            <p className="text-muted">Analysez les performances de votre boutique</p>
          </div>

          <div className="flex gap-2">
            {[
              { value: '7d', label: '7 jours' },
              { value: '30d', label: '30 jours' },
              { value: '90d', label: '90 jours' },
              { value: 'all', label: 'Tout' },
            ].map((period) => (
              <button
                key={period.value}
                onClick={() => setSelectedPeriod(period.value as typeof selectedPeriod)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedPeriod === period.value
                    ? 'bg-espresso text-white'
                    : 'bg-white text-espresso hover:bg-espresso/10'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted">Chargement des statistiques...</p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                    <i className="fas fa-euro-sign text-success text-xl"></i>
                  </div>
                  <span className="text-xs text-muted bg-crema px-2 py-1 rounded-full">CA Total</span>
                </div>
                <p className="text-3xl font-bold text-espresso">{stats.totalRevenue.toFixed(2)}€</p>
                <p className="text-sm text-muted mt-1">Chiffre d'affaires</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
                    <i className="fas fa-shopping-cart text-caramel text-xl"></i>
                  </div>
                  <span className="text-xs text-muted bg-crema px-2 py-1 rounded-full">Panier moyen</span>
                </div>
                <p className="text-3xl font-bold text-espresso">{stats.averageCart.toFixed(2)}€</p>
                <p className="text-sm text-muted mt-1">par commande</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                    <i className="fas fa-receipt text-info text-xl"></i>
                  </div>
                  <span className="text-xs text-muted bg-crema px-2 py-1 rounded-full">Commandes</span>
                </div>
                <p className="text-3xl font-bold text-espresso">{stats.totalOrders}</p>
                <p className="text-sm text-muted mt-1">{stats.totalProducts} produits vendus</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-burgundy/10 flex items-center justify-center">
                    <i className="fas fa-users text-burgundy text-xl"></i>
                  </div>
                  <span className="text-xs text-muted bg-crema px-2 py-1 rounded-full">Clients</span>
                </div>
                <p className="text-3xl font-bold text-espresso">{stats.uniqueCustomers}</p>
                <p className="text-sm text-muted mt-1">{stats.repeatRate.toFixed(1)}% fidèles</p>
              </div>
            </div>

            {/* Secondary Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-2xl p-5 shadow-soft flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
                  <i className="fas fa-percent text-error"></i>
                </div>
                <div>
                  <p className="text-lg font-bold text-espresso">{stats.totalDiscount.toFixed(2)}€</p>
                  <p className="text-sm text-muted">Remises accordées</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-soft flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-copper/10 flex items-center justify-center">
                  <i className="fas fa-truck text-copper"></i>
                </div>
                <div>
                  <p className="text-lg font-bold text-espresso">{stats.totalShipping.toFixed(2)}€</p>
                  <p className="text-sm text-muted">Frais de livraison</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-soft flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-forest/10 flex items-center justify-center">
                  <i className="fas fa-redo text-forest"></i>
                </div>
                <div>
                  <p className="text-lg font-bold text-espresso">{stats.repeatCustomers}</p>
                  <p className="text-sm text-muted">Clients fidèles</p>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Revenue Area Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                  <i className="fas fa-chart-area text-caramel"></i>
                  Évolution du CA
                </h2>
                {dailyStats.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailyStats.slice(-14)}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#c9a86c" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#c9a86c" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                        <XAxis
                          dataKey="displayDate"
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={false}
                          axisLine={{ stroke: '#e5e5e5' }}
                        />
                        <YAxis
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={false}
                          axisLine={{ stroke: '#e5e5e5' }}
                          tickFormatter={(value) => `${value}€`}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                          }}
                          formatter={(value) => [`${Number(value).toFixed(2)}€`, 'CA']}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#c9a86c"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted">
                    <div className="text-center">
                      <i className="fas fa-chart-area text-4xl mb-2 opacity-50"></i>
                      <p>Aucune donnée pour cette période</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Orders Bar Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                  <i className="fas fa-chart-bar text-caramel"></i>
                  Commandes par jour
                </h2>
                {dailyStats.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dailyStats.slice(-14)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                        <XAxis
                          dataKey="displayDate"
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={false}
                          axisLine={{ stroke: '#e5e5e5' }}
                        />
                        <YAxis
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={false}
                          axisLine={{ stroke: '#e5e5e5' }}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                          }}
                          formatter={(value) => [value, 'Commandes']}
                        />
                        <Bar
                          dataKey="orders"
                          fill="#3d2c1f"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted">
                    <div className="text-center">
                      <i className="fas fa-chart-bar text-4xl mb-2 opacity-50"></i>
                      <p>Aucune donnée pour cette période</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pie Chart and Top Products */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Status Pie Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                  <i className="fas fa-chart-pie text-caramel"></i>
                  Répartition des statuts
                </h2>
                {pieData.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                          labelLine={{ stroke: '#6b7280', strokeWidth: 1 }}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: 'none',
                            borderRadius: '12px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted">
                    <div className="text-center">
                      <i className="fas fa-chart-pie text-4xl mb-2 opacity-50"></i>
                      <p>Aucune commande pour cette période</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Top Products */}
              <div className="bg-white rounded-2xl p-6 shadow-soft">
                <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                  <i className="fas fa-trophy text-caramel"></i>
                  Produits les plus vendus
                </h2>
                {topProducts.length > 0 ? (
                  <div className="space-y-4">
                    {topProducts.map((product, index) => (
                      <div key={product.name} className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-espresso/40'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-espresso truncate">{product.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-2 bg-crema rounded-full overflow-hidden">
                              <div
                                className="h-full bg-caramel rounded-full"
                                style={{ width: `${(product.quantity / topProducts[0].quantity) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-muted">{product.quantity} vendus</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted">
                    <div className="text-center">
                      <i className="fas fa-box text-4xl mb-2 opacity-50"></i>
                      <p>Aucune vente pour cette période</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Monthly Summary */}
            <div className="bg-white rounded-2xl p-6 shadow-soft">
              <h2 className="font-display text-xl text-espresso mb-6 flex items-center gap-2">
                <i className="fas fa-calendar-alt text-caramel"></i>
                Résumé mensuel
              </h2>
              {monthlyStats.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {monthlyStats.slice(0, 6).map((month) => (
                    <div key={month.monthKey} className="p-4 bg-crema rounded-xl">
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-medium text-espresso capitalize">{month.month}</p>
                        <span className="text-xs text-muted bg-white px-2 py-1 rounded-full">
                          {month.orders} cmd
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-caramel">{month.revenue.toFixed(2)}€</p>
                      <p className="text-sm text-muted mt-1">
                        Panier moyen: {month.orders > 0 ? (month.revenue / month.orders).toFixed(2) : 0}€
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted">
                  <i className="fas fa-calendar text-3xl mb-2 opacity-50"></i>
                  <p>Aucune donnée mensuelle</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
