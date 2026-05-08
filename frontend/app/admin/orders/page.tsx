'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Link from 'next/link';

interface Order {
  orderId: string;
  paymentIntentId: string;
  items: any[];
  shippingAddress: any;
  shippingMethod: string;
  subtotal: number;
  discount: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  date: string;
  status?: string;
  trackingNumber?: string;
  carrier?: string;
  shippedAt?: string;
}

const ORDER_STATUSES = [
  { value: 'pending', label: 'En attente', icon: 'fa-clock', color: 'warning' },
  { value: 'paid', label: 'Payée', icon: 'fa-check-circle', color: 'success' },
  { value: 'processing', label: 'En préparation', icon: 'fa-box', color: 'info' },
  { value: 'shipped', label: 'Expédiée', icon: 'fa-truck', color: 'info' },
  { value: 'delivered', label: 'Livrée', icon: 'fa-check-double', color: 'forest' },
  { value: 'cancelled', label: 'Annulée', icon: 'fa-times-circle', color: 'error' },
  { value: 'refunded', label: 'Remboursée', icon: 'fa-undo', color: 'purple' },
  { value: 'partial_refunded', label: 'Remb. partiel', icon: 'fa-undo', color: 'purple' },
];

const REFUND_REASONS = [
  { value: 'requested_by_customer', label: 'Demandé par le client' },
  { value: 'duplicate', label: 'Commande en double' },
  { value: 'fraudulent', label: 'Fraude suspectée' },
];

const CARRIERS = [
  { value: 'colissimo', label: 'Colissimo', icon: 'fa-box', trackingUrl: 'https://www.laposte.fr/outils/suivre-vos-envois?code=' },
  { value: 'chronopost', label: 'Chronopost', icon: 'fa-shipping-fast', trackingUrl: 'https://www.chronopost.fr/tracking-no-cms/suivi-page?liession=' },
  { value: 'mondialrelay', label: 'Mondial Relay', icon: 'fa-store', trackingUrl: 'https://www.mondialrelay.fr/suivi-de-colis?numeroExpedition=' },
  { value: 'ups', label: 'UPS', icon: 'fa-truck', trackingUrl: 'https://www.ups.com/track?tracknum=' },
  { value: 'dhl', label: 'DHL', icon: 'fa-globe', trackingUrl: 'https://www.dhl.fr/fr/express/suivi_expedition.html?AWB=' },
  { value: 'other', label: 'Autre', icon: 'fa-question-circle', trackingUrl: '' },
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mounted, setMounted] = useState(false);

  // Refund modal state
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('requested_by_customer');
  const [isFullRefund, setIsFullRefund] = useState(true);
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState('');

  // Shipping modal state
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [shippingOrder, setShippingOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [selectedCarrier, setSelectedCarrier] = useState('colissimo');

  // Cancel modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/orders');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (mounted) {
      loadOrders();
    }
  }, [mounted]);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const loadOrders = () => {
    const allOrders: Order[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('order_')) {
        try {
          const order = JSON.parse(localStorage.getItem(key) || '');
          allOrders.push({
            ...order,
            status: order.status || 'paid',
          });
        } catch (e) {}
      }
    }

    allOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setOrders(allOrders);
  };

  const filterOrders = () => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter(
        (order) =>
          order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.shippingAddress?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          `${order.shippingAddress?.firstname} ${order.shippingAddress?.lastname}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  };

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    const orderKey = `order_${orderId}`;
    const orderData = localStorage.getItem(orderKey);
    if (orderData) {
      const order = JSON.parse(orderData);
      order.status = newStatus;
      localStorage.setItem(orderKey, JSON.stringify(order));
      loadOrders();
    }
  };

  const getStatusConfig = (status: string) => {
    return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[1];
  };

  const getStatusBadge = (status: string) => {
    const config = getStatusConfig(status);
    const colorClasses: Record<string, string> = {
      success: 'bg-success/10 text-success',
      warning: 'bg-warning/10 text-warning',
      info: 'bg-info/10 text-info',
      forest: 'bg-forest/10 text-forest',
      error: 'bg-error/10 text-error',
      purple: 'bg-purple-100 text-purple-700',
    };

    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${colorClasses[config.color]}`}>
        <i className={`fas ${config.icon}`}></i>
        {config.label}
      </span>
    );
  };

  const openRefundModal = (order: Order) => {
    setSelectedOrder(order);
    setRefundAmount(order.total.toFixed(2));
    setIsFullRefund(true);
    setRefundReason('requested_by_customer');
    setRefundError('');
    setRefundModalOpen(true);
  };

  const closeRefundModal = () => {
    setRefundModalOpen(false);
    setSelectedOrder(null);
    setRefundAmount('');
    setRefundError('');
  };

  const handleRefund = async () => {
    if (!selectedOrder) return;

    setRefundLoading(true);
    setRefundError('');

    try {
      const response = await fetch('/api/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIntentId: selectedOrder.paymentIntentId,
          amount: isFullRefund ? null : parseFloat(refundAmount),
          reason: refundReason,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors du remboursement');
      }

      // Update order status
      const newStatus = isFullRefund ? 'refunded' : 'partial_refunded';
      const orderKey = `order_${selectedOrder.orderId}`;
      const orderData = localStorage.getItem(orderKey);
      if (orderData) {
        const order = JSON.parse(orderData);
        order.status = newStatus;
        order.refundAmount = isFullRefund ? selectedOrder.total : parseFloat(refundAmount);
        order.refundDate = new Date().toISOString();
        order.refundReason = refundReason;
        localStorage.setItem(orderKey, JSON.stringify(order));
      }

      closeRefundModal();
      loadOrders();
    } catch (error: any) {
      setRefundError(error.message);
    } finally {
      setRefundLoading(false);
    }
  };

  const canRefund = (order: Order) => {
    return (
      order.paymentIntentId &&
      !['refunded', 'cancelled', 'pending'].includes(order.status || '')
    );
  };

  const openShippingModal = (order: Order) => {
    setShippingOrder(order);
    setTrackingNumber(order.trackingNumber || '');
    setSelectedCarrier(order.carrier || 'colissimo');
    setShippingModalOpen(true);
  };

  const closeShippingModal = () => {
    setShippingModalOpen(false);
    setShippingOrder(null);
    setTrackingNumber('');
    setSelectedCarrier('colissimo');
  };

  const handleShipping = () => {
    if (!shippingOrder || !trackingNumber.trim()) return;

    const orderKey = `order_${shippingOrder.orderId}`;
    const orderData = localStorage.getItem(orderKey);
    if (orderData) {
      const order = JSON.parse(orderData);
      order.status = 'shipped';
      order.trackingNumber = trackingNumber.trim();
      order.carrier = selectedCarrier;
      order.shippedAt = new Date().toISOString();
      localStorage.setItem(orderKey, JSON.stringify(order));
    }

    closeShippingModal();
    loadOrders();
  };

  const getCarrierInfo = (carrierValue: string) => {
    return CARRIERS.find(c => c.value === carrierValue) || CARRIERS[CARRIERS.length - 1];
  };

  const openCancelModal = (order: Order) => {
    setCancelOrder(order);
    setCancelError('');
    setCancelModalOpen(true);
  };

  const closeCancelModal = () => {
    setCancelModalOpen(false);
    setCancelOrder(null);
    setCancelError('');
  };

  const handleCancel = async () => {
    if (!cancelOrder) return;

    setCancelLoading(true);
    setCancelError('');

    try {
      // Process full refund via Stripe
      const response = await fetch('/api/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIntentId: cancelOrder.paymentIntentId,
          amount: null, // Full refund
          reason: 'requested_by_customer',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors du remboursement');
      }

      // Update order status to cancelled
      const orderKey = `order_${cancelOrder.orderId}`;
      const orderData = localStorage.getItem(orderKey);
      if (orderData) {
        const order = JSON.parse(orderData);
        order.status = 'cancelled';
        order.refundAmount = cancelOrder.total;
        order.refundDate = new Date().toISOString();
        order.cancelledAt = new Date().toISOString();
        localStorage.setItem(orderKey, JSON.stringify(order));
      }

      closeCancelModal();
      loadOrders();
    } catch (error: any) {
      setCancelError(error.message);
    } finally {
      setCancelLoading(false);
    }
  };

  const canCancel = (order: Order) => {
    return (
      order.paymentIntentId &&
      ['paid', 'processing'].includes(order.status || '')
    );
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
    total: orders.length,
    paid: orders.filter(o => o.status === 'paid').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    revenue: orders.reduce((sum, o) => sum + o.total, 0),
  };

  return (
    <div className="flex min-h-screen bg-crema overflow-x-hidden">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8 min-w-0">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl text-espresso mb-2">Commandes</h1>
          <p className="text-muted">Gérez et suivez toutes les commandes de la boutique</p>
        </div>

        {/* Alert for orders to prepare */}
        {(stats.paid + stats.processing) > 0 && (
          <div className="bg-gradient-to-r from-caramel to-copper rounded-2xl p-6 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
                  <i className="fas fa-bell text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold">
                    {stats.paid + stats.processing} commande{stats.paid + stats.processing > 1 ? 's' : ''} à traiter
                  </h3>
                  <p className="text-white/80">
                    {stats.paid} en attente de préparation, {stats.processing} en cours de préparation
                  </p>
                </div>
              </div>
              <button
                onClick={() => setStatusFilter('paid')}
                className="px-6 py-3 bg-white text-caramel rounded-xl font-semibold hover:bg-white/90 transition-colors"
              >
                Voir les commandes à préparer
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <button
            onClick={() => setStatusFilter('all')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'all' ? 'ring-2 ring-espresso' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                <i className="fas fa-receipt text-espresso"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso">{stats.total}</p>
            <p className="text-sm text-muted">Total commandes</p>
          </button>
          <button
            onClick={() => setStatusFilter('paid')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'paid' ? 'ring-2 ring-success' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{stats.paid}</p>
            <p className="text-sm text-muted">À préparer</p>
          </button>
          <button
            onClick={() => setStatusFilter('processing')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'processing' ? 'ring-2 ring-warning' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <i className="fas fa-box text-warning"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-warning">{stats.processing}</p>
            <p className="text-sm text-muted">En préparation</p>
          </button>
          <button
            onClick={() => setStatusFilter('shipped')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${statusFilter === 'shipped' ? 'ring-2 ring-info' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <i className="fas fa-truck text-info"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-info">{stats.shipped}</p>
            <p className="text-sm text-muted">Expédiées</p>
          </button>
          <div className="bg-white rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-caramel/10 flex items-center justify-center">
                <i className="fas fa-euro-sign text-caramel"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-caramel">{stats.revenue.toFixed(2)}€</p>
            <p className="text-sm text-muted">Chiffre d&apos;affaires</p>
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
                  placeholder="N° commande, email, nom du client..."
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
                <option value="all">Tous les statuts</option>
                {ORDER_STATUSES.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden max-w-full">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-inbox text-3xl text-muted"></i>
              </div>
              <p className="text-espresso font-medium mb-1">
                {searchTerm || statusFilter !== 'all'
                  ? 'Aucune commande trouvée'
                  : 'Aucune commande pour le moment'}
              </p>
              <p className="text-sm text-muted">
                {searchTerm || statusFilter !== 'all'
                  ? 'Essayez de modifier vos critères de recherche'
                  : 'Les nouvelles commandes apparaîtront ici'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-crema border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">
                      Commande
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Client</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Date</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Articles</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Montant</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Statut</th>
                    <th className="text-right py-4 px-6 text-sm font-semibold text-espresso">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.orderId} className="border-b border-border last:border-0 hover:bg-crema/50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm text-espresso font-medium">
                          #{order.orderId}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-espresso">
                            {order.shippingAddress?.firstname} {order.shippingAddress?.lastname}
                          </p>
                          <p className="text-sm text-muted">{order.shippingAddress?.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-espresso">
                            {new Date(order.date).toLocaleDateString('fr-FR')}
                          </p>
                          <p className="text-sm text-muted">
                            {new Date(order.date).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-espresso">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} article{order.items.reduce((sum, item) => sum + item.quantity, 0) > 1 ? 's' : ''}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-caramel text-lg">
                          {order.total.toFixed(2)}€
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {getStatusBadge(order.status || 'paid')}
                          {order.trackingNumber && (
                            <div className="flex items-center gap-2">
                              <a
                                href={`${getCarrierInfo(order.carrier || 'other').trackingUrl}${order.trackingNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-info hover:underline flex items-center gap-1"
                                title="Suivre le colis"
                              >
                                <i className="fas fa-external-link-alt"></i>
                                {order.trackingNumber}
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Quick action buttons based on status */}
                          {order.status === 'paid' && (
                            <button
                              onClick={() => updateOrderStatus(order.orderId, 'processing')}
                              className="inline-flex items-center gap-2 px-3 py-2 bg-warning/10 text-warning rounded-lg hover:bg-warning hover:text-white transition-all font-medium text-sm"
                              title="Commencer la préparation"
                            >
                              <i className="fas fa-box"></i>
                              <span className="hidden xl:inline">Préparer</span>
                            </button>
                          )}
                          {order.status === 'processing' && (
                            <button
                              onClick={() => openShippingModal(order)}
                              className="inline-flex items-center gap-2 px-3 py-2 bg-info/10 text-info rounded-lg hover:bg-info hover:text-white transition-all font-medium text-sm"
                              title="Marquer comme expédiée"
                            >
                              <i className="fas fa-truck"></i>
                              <span className="hidden xl:inline">Expédier</span>
                            </button>
                          )}
                          {order.status === 'shipped' && (
                            <button
                              onClick={() => updateOrderStatus(order.orderId, 'delivered')}
                              className="inline-flex items-center gap-2 px-3 py-2 bg-forest/10 text-forest rounded-lg hover:bg-forest hover:text-white transition-all font-medium text-sm"
                              title="Marquer comme livrée"
                            >
                              <i className="fas fa-check-double"></i>
                              <span className="hidden xl:inline">Livrée</span>
                            </button>
                          )}
                          {canRefund(order) && (
                            <button
                              onClick={() => openRefundModal(order)}
                              className="inline-flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-600 hover:text-white transition-all font-medium text-sm"
                              title="Rembourser"
                            >
                              <i className="fas fa-undo"></i>
                              <span className="hidden xl:inline">Rembourser</span>
                            </button>
                          )}
                          {canCancel(order) && (
                            <button
                              onClick={() => openCancelModal(order)}
                              className="inline-flex items-center gap-2 px-3 py-2 bg-error/10 text-error rounded-lg hover:bg-error hover:text-white transition-all font-medium text-sm"
                              title="Annuler la commande"
                            >
                              <i className="fas fa-times-circle"></i>
                              <span className="hidden xl:inline">Annuler</span>
                            </button>
                          )}
                          <Link
                            href={`/admin/orders/${order.orderId}`}
                            className="inline-flex items-center gap-2 px-3 py-2 bg-caramel text-white rounded-lg hover:bg-copper transition-colors font-medium text-sm"
                          >
                            <i className="fas fa-eye"></i>
                            <span className="hidden xl:inline">Détails</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Refund Modal */}
        {refundModalOpen && selectedOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
              {/* Modal Header */}
              <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <i className="fas fa-undo text-purple-600 text-xl"></i>
                  </div>
                  <div>
                    <h2 className="text-xl font-display text-espresso">Rembourser la commande</h2>
                    <p className="text-sm text-muted">#{selectedOrder.orderId}</p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                {/* Order Summary */}
                <div className="p-4 bg-crema rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted">Client</span>
                    <span className="font-medium text-espresso">
                      {selectedOrder.shippingAddress?.firstname} {selectedOrder.shippingAddress?.lastname}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Montant total</span>
                    <span className="font-bold text-caramel text-lg">{selectedOrder.total.toFixed(2)}€</span>
                  </div>
                </div>

                {/* Refund Type */}
                <div>
                  <label className="block text-sm font-medium text-espresso mb-3">
                    Type de remboursement
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setIsFullRefund(true);
                        setRefundAmount(selectedOrder.total.toFixed(2));
                      }}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        isFullRefund
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-border hover:border-purple-300'
                      }`}
                    >
                      <i className={`fas fa-circle-check mb-2 text-xl ${isFullRefund ? 'text-purple-600' : 'text-muted'}`}></i>
                      <p className="font-medium text-espresso">Remboursement total</p>
                      <p className="text-sm text-muted">{selectedOrder.total.toFixed(2)}€</p>
                    </button>
                    <button
                      onClick={() => setIsFullRefund(false)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        !isFullRefund
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-border hover:border-purple-300'
                      }`}
                    >
                      <i className={`fas fa-sliders mb-2 text-xl ${!isFullRefund ? 'text-purple-600' : 'text-muted'}`}></i>
                      <p className="font-medium text-espresso">Remboursement partiel</p>
                      <p className="text-sm text-muted">Montant personnalisé</p>
                    </button>
                  </div>
                </div>

                {/* Partial Amount Input */}
                {!isFullRefund && (
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Montant à rembourser
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(e.target.value)}
                        max={selectedOrder.total}
                        min="0.01"
                        step="0.01"
                        className="w-full px-4 py-3 pr-8 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-500"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted">€</span>
                    </div>
                    <p className="text-xs text-muted mt-2">
                      Maximum: {selectedOrder.total.toFixed(2)}€
                    </p>
                  </div>
                )}

                {/* Reason */}
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Motif du remboursement
                  </label>
                  <select
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-500 bg-white"
                  >
                    {REFUND_REASONS.map((reason) => (
                      <option key={reason.value} value={reason.value}>
                        {reason.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Error Message */}
                {refundError && (
                  <div className="p-4 bg-error/10 rounded-xl text-error text-sm flex items-start gap-3">
                    <i className="fas fa-exclamation-circle mt-0.5"></i>
                    <span>{refundError}</span>
                  </div>
                )}

                {/* Warning */}
                <div className="p-4 bg-warning/10 rounded-xl text-warning text-sm flex items-start gap-3">
                  <i className="fas fa-exclamation-triangle mt-0.5"></i>
                  <div>
                    <p className="font-medium">Action irréversible</p>
                    <p>Le remboursement sera traité via Stripe et crédité sur le moyen de paiement du client.</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-border flex gap-3">
                <button
                  onClick={closeRefundModal}
                  disabled={refundLoading}
                  className="flex-1 px-6 py-3 border border-border rounded-xl font-medium text-espresso hover:bg-crema transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleRefund}
                  disabled={refundLoading || (parseFloat(refundAmount) <= 0) || (parseFloat(refundAmount) > selectedOrder.total)}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {refundLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Remboursement...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-undo"></i>
                      Rembourser {isFullRefund ? selectedOrder.total.toFixed(2) : refundAmount}€
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Shipping Modal */}
        {shippingModalOpen && shippingOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
              {/* Modal Header */}
              <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                    <i className="fas fa-truck text-info text-xl"></i>
                  </div>
                  <div>
                    <h2 className="text-xl font-display text-espresso">Expédier la commande</h2>
                    <p className="text-sm text-muted">#{shippingOrder.orderId}</p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                {/* Shipping Address Summary */}
                <div className="p-4 bg-crema rounded-xl">
                  <div className="flex items-start gap-3">
                    <i className="fas fa-map-marker-alt text-caramel mt-1"></i>
                    <div className="text-sm">
                      <p className="font-medium text-espresso">
                        {shippingOrder.shippingAddress?.firstname} {shippingOrder.shippingAddress?.lastname}
                      </p>
                      <p className="text-muted">{shippingOrder.shippingAddress?.address1}</p>
                      {shippingOrder.shippingAddress?.address2 && (
                        <p className="text-muted">{shippingOrder.shippingAddress?.address2}</p>
                      )}
                      <p className="text-muted">
                        {shippingOrder.shippingAddress?.postalCode} {shippingOrder.shippingAddress?.city}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Carrier Selection */}
                <div>
                  <label className="block text-sm font-medium text-espresso mb-3">
                    Transporteur
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {CARRIERS.map((carrier) => (
                      <button
                        key={carrier.value}
                        onClick={() => setSelectedCarrier(carrier.value)}
                        className={`p-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                          selectedCarrier === carrier.value
                            ? 'border-info bg-info/5'
                            : 'border-border hover:border-info/50'
                        }`}
                      >
                        <i className={`fas ${carrier.icon} ${selectedCarrier === carrier.value ? 'text-info' : 'text-muted'}`}></i>
                        <span className={`font-medium ${selectedCarrier === carrier.value ? 'text-info' : 'text-espresso'}`}>
                          {carrier.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tracking Number */}
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Numéro de suivi <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <i className="fas fa-barcode absolute left-4 top-1/2 -translate-y-1/2 text-muted"></i>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Ex: 6A12345678901"
                      className="w-full pl-11 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-info/30 focus:border-info"
                    />
                  </div>
                  <p className="text-xs text-muted mt-2">
                    Le client recevra ce numéro pour suivre son colis
                  </p>
                </div>

                {/* Info */}
                <div className="p-4 bg-info/10 rounded-xl text-info text-sm flex items-start gap-3">
                  <i className="fas fa-info-circle mt-0.5"></i>
                  <div>
                    <p className="font-medium">Notification client</p>
                    <p>Un email avec les informations de suivi sera envoyé au client.</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-border flex gap-3">
                <button
                  onClick={closeShippingModal}
                  className="flex-1 px-6 py-3 border border-border rounded-xl font-medium text-espresso hover:bg-crema transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleShipping}
                  disabled={!trackingNumber.trim()}
                  className="flex-1 px-6 py-3 bg-info text-white rounded-xl font-semibold hover:bg-info/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-truck"></i>
                  Confirmer l&apos;expédition
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Order Modal */}
        {cancelModalOpen && cancelOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
              {/* Modal Header */}
              <div className="p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-error/10 flex items-center justify-center">
                    <i className="fas fa-times-circle text-error text-xl"></i>
                  </div>
                  <div>
                    <h2 className="text-xl font-display text-espresso">Annuler la commande</h2>
                    <p className="text-sm text-muted">#{cancelOrder.orderId}</p>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                {/* Order Summary */}
                <div className="p-4 bg-crema rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted">Client</span>
                    <span className="font-medium text-espresso">
                      {cancelOrder.shippingAddress?.firstname} {cancelOrder.shippingAddress?.lastname}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted">Statut actuel</span>
                    {getStatusBadge(cancelOrder.status || 'paid')}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Montant à rembourser</span>
                    <span className="font-bold text-caramel text-lg">{cancelOrder.total.toFixed(2)}€</span>
                  </div>
                </div>

                {/* Refund Info */}
                <div className="p-4 bg-purple-50 rounded-xl text-purple-700 text-sm flex items-start gap-3">
                  <i className="fas fa-undo mt-0.5"></i>
                  <div>
                    <p className="font-medium">Remboursement automatique</p>
                    <p>Le client sera intégralement remboursé via Stripe ({cancelOrder.total.toFixed(2)}€)</p>
                  </div>
                </div>

                {/* Error Message */}
                {cancelError && (
                  <div className="p-4 bg-error/10 rounded-xl text-error text-sm flex items-start gap-3">
                    <i className="fas fa-exclamation-circle mt-0.5"></i>
                    <span>{cancelError}</span>
                  </div>
                )}

                {/* Warning */}
                <div className="p-4 bg-error/10 rounded-xl text-error text-sm flex items-start gap-3">
                  <i className="fas fa-exclamation-triangle mt-0.5"></i>
                  <div>
                    <p className="font-medium">Action irréversible</p>
                    <p>Cette action annulera définitivement la commande et déclenchera un remboursement complet.</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-border flex gap-3">
                <button
                  onClick={closeCancelModal}
                  disabled={cancelLoading}
                  className="flex-1 px-6 py-3 border border-border rounded-xl font-medium text-espresso hover:bg-crema transition-colors disabled:opacity-50"
                >
                  Retour
                </button>
                <button
                  onClick={handleCancel}
                  disabled={cancelLoading}
                  className="flex-1 px-6 py-3 bg-error text-white rounded-xl font-semibold hover:bg-error/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {cancelLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Annulation...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-times-circle"></i>
                      Annuler et rembourser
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
