'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Link from 'next/link';
import Image from 'next/image';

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
  refundId?: string;
  refundedAt?: string;
}

const ORDER_STATUSES = [
  { value: 'pending', label: 'En attente', icon: 'fa-clock', color: 'warning', description: 'Paiement en attente de confirmation' },
  { value: 'paid', label: 'Payée', icon: 'fa-check-circle', color: 'success', description: 'Paiement confirmé, prête à préparer' },
  { value: 'processing', label: 'En préparation', icon: 'fa-box', color: 'info', description: 'Commande en cours de préparation' },
  { value: 'shipped', label: 'Expédiée', icon: 'fa-truck', color: 'info', description: 'Colis remis au transporteur' },
  { value: 'delivered', label: 'Livrée', icon: 'fa-check-double', color: 'forest', description: 'Commande livrée au client' },
  { value: 'cancelled', label: 'Annulée', icon: 'fa-times-circle', color: 'error', description: 'Commande annulée' },
];

export default function AdminOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, isAdmin } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [currentStatus, setCurrentStatus] = useState('paid');
  const [mounted, setMounted] = useState(false);
  const [showStatusChange, setShowStatusChange] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/orders');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (params.id && mounted) {
      loadOrder(params.id as string);
    }
  }, [params.id, mounted]);

  const loadOrder = (orderId: string) => {
    const orderKey = `order_${orderId}`;
    const orderData = localStorage.getItem(orderKey);

    if (orderData) {
      const parsedOrder = JSON.parse(orderData);
      setOrder(parsedOrder);
      setCurrentStatus(parsedOrder.status || 'paid');
    } else {
      const lastOrder = localStorage.getItem('lastOrder');
      if (lastOrder) {
        const parsed = JSON.parse(lastOrder);
        if (parsed.orderId === orderId) {
          setOrder(parsed);
          setCurrentStatus(parsed.status || 'paid');
          localStorage.setItem(orderKey, lastOrder);
        }
      }
    }
  };

  const updateOrderStatus = (newStatus: string) => {
    if (!order) return;

    const updatedOrder = { ...order, status: newStatus };
    setOrder(updatedOrder);
    setCurrentStatus(newStatus);
    setShowStatusChange(false);

    localStorage.setItem(`order_${order.orderId}`, JSON.stringify(updatedOrder));
  };

  const getStatusConfig = (status: string) => {
    return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[1];
  };

  const handleCancelWithRefund = async () => {
    if (!order) return;

    setCancelling(true);
    setCancelError(null);

    try {
      // Appeler l'API de remboursement Stripe
      const response = await fetch('/api/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIntentId: order.paymentIntentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors du remboursement');
      }

      // Mettre à jour la commande avec le statut annulé et les infos de remboursement
      const updatedOrder = {
        ...order,
        status: 'cancelled',
        refundId: data.refundId,
        refundedAt: new Date().toISOString(),
      };

      setOrder(updatedOrder);
      setCurrentStatus('cancelled');
      localStorage.setItem(`order_${order.orderId}`, JSON.stringify(updatedOrder));

      setShowCancelModal(false);
    } catch (error) {
      console.error('Refund error:', error);
      setCancelError(error instanceof Error ? error.message : 'Erreur lors du remboursement');
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status: string, size: 'sm' | 'lg' = 'sm') => {
    const config = getStatusConfig(status);
    const colorClasses: Record<string, string> = {
      success: 'bg-success/10 text-success',
      warning: 'bg-warning/10 text-warning',
      info: 'bg-info/10 text-info',
      forest: 'bg-forest/10 text-forest',
      error: 'bg-error/10 text-error',
    };

    const sizeClasses = size === 'lg'
      ? 'px-4 py-2 text-sm'
      : 'px-3 py-1.5 text-xs';

    return (
      <span className={`rounded-full font-semibold inline-flex items-center gap-2 ${colorClasses[config.color]} ${sizeClasses}`}>
        <i className={`fas ${config.icon}`}></i>
        {config.label}
      </span>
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

  if (!order) {
    return (
      <div className="flex min-h-screen bg-crema">
        <AdminSidebar />
        <main className="flex-1 ml-64 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white flex items-center justify-center">
              <i className="fas fa-exclamation-triangle text-3xl text-warning"></i>
            </div>
            <h1 className="font-display text-2xl text-espresso mb-2">Commande introuvable</h1>
            <p className="text-muted mb-6">Cette commande n&apos;existe pas ou a été supprimée</p>
            <Link href="/admin/orders" className="btn-primary">
              Retour aux commandes
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const orderDate = new Date(order.date);
  const statusConfig = getStatusConfig(currentStatus);

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin/orders"
            className="text-caramel hover:text-copper mb-4 inline-flex items-center gap-2 font-medium"
          >
            <i className="fas fa-arrow-left"></i>
            Retour aux commandes
          </Link>
          <div className="flex items-start justify-between mt-4">
            <div>
              <h1 className="font-display text-3xl text-espresso mb-2">
                Commande #{order.orderId}
              </h1>
              <p className="text-muted">
                Passée le {orderDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} à{' '}
                {orderDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div>{getStatusBadge(currentStatus, 'lg')}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-shopping-bag"></i>
                  Articles commandés ({order.items.reduce((sum, item) => sum + item.quantity, 0)})
                </h2>
              </div>
              <div className="p-6 space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                  >
                    <div className="relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-crema">
                      {item.product.images?.length > 0 ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          className="object-contain p-2"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <i className="fas fa-mug-hot text-2xl text-muted/30"></i>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-espresso mb-1">{item.product.name}</h3>
                      {item.weight && (
                        <p className="text-sm text-muted mb-1">
                          Conditionnement: <span className="font-medium text-espresso bg-caramel/10 px-2 py-0.5 rounded">{item.weight}</span>
                        </p>
                      )}
                      <p className="text-sm text-muted">
                        Quantité: <span className="font-medium text-espresso">{item.quantity}</span>
                      </p>
                      <p className="text-sm text-muted">
                        Prix unitaire: <span className="font-medium text-espresso">{item.unitPrice || item.product.finalPrice}€</span>
                      </p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="text-xl font-bold text-caramel">
                        {(parseFloat(item.unitPrice || item.product.finalPrice) * item.quantity).toFixed(2)}€
                      </p>
                      <Link
                        href={`/product/${item.product.id}`}
                        className="text-xs text-caramel hover:text-copper flex items-center gap-1 font-medium"
                      >
                        <i className="fas fa-external-link-alt"></i>
                        Voir le produit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-user"></i>
                  Informations client
                </h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-espresso mb-4 flex items-center gap-2">
                      <i className="fas fa-id-card text-caramel"></i>
                      Contact
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-crema flex items-center justify-center">
                          <i className="fas fa-user text-muted text-sm"></i>
                        </div>
                        <span className="text-espresso">
                          {order.shippingAddress.firstname} {order.shippingAddress.lastname}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-crema flex items-center justify-center">
                          <i className="fas fa-envelope text-muted text-sm"></i>
                        </div>
                        <a href={`mailto:${order.shippingAddress.email}`} className="text-caramel hover:underline">
                          {order.shippingAddress.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-crema flex items-center justify-center">
                          <i className="fas fa-phone text-muted text-sm"></i>
                        </div>
                        <a href={`tel:${order.shippingAddress.phone}`} className="text-espresso">
                          {order.shippingAddress.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-espresso mb-4 flex items-center gap-2">
                      <i className="fas fa-map-marker-alt text-caramel"></i>
                      Adresse de livraison
                    </h3>
                    <div className="bg-crema rounded-xl p-4 text-sm text-espresso space-y-1">
                      <p className="font-medium">{order.shippingAddress.firstname} {order.shippingAddress.lastname}</p>
                      <p>{order.shippingAddress.address1}</p>
                      {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                      <p>{order.shippingAddress.postalCode} {order.shippingAddress.city}</p>
                      <p>{order.shippingAddress.country}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-truck"></i>
                  Livraison
                </h2>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-caramel/10 flex items-center justify-center">
                      <i className={`fas ${order.shippingMethod === 'express' ? 'fa-shipping-fast' : 'fa-truck'} text-caramel text-lg`}></i>
                    </div>
                    <div>
                      <p className="font-semibold text-espresso">
                        {order.shippingMethod === 'express' ? 'Livraison Express' : 'Livraison Standard'}
                      </p>
                      <p className="text-sm text-muted">
                        {order.shippingMethod === 'express' ? 'Délai: 24-48h' : 'Délai: 3-5 jours ouvrés'}
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-espresso">
                    {order.shippingCost === 0 ? (
                      <span className="text-forest">GRATUIT</span>
                    ) : (
                      `${order.shippingCost.toFixed(2)}€`
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Order Status */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white">Statut de la commande</h2>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  {getStatusBadge(currentStatus, 'lg')}
                  <p className="text-sm text-muted mt-2">{statusConfig.description}</p>
                </div>

                <button
                  onClick={() => setShowStatusChange(!showStatusChange)}
                  className="w-full px-4 py-3 bg-crema text-espresso rounded-xl font-medium hover:bg-border transition-colors flex items-center justify-center gap-2"
                >
                  <i className="fas fa-edit"></i>
                  Modifier le statut
                </button>

                {showStatusChange && (
                  <div className="mt-4 space-y-2 animate-fade-in">
                    {ORDER_STATUSES.filter(status => status.value !== 'cancelled').map(status => (
                      <button
                        key={status.value}
                        onClick={() => updateOrderStatus(status.value)}
                        className={`w-full px-4 py-3 rounded-xl text-left transition-all flex items-center gap-3 ${
                          currentStatus === status.value
                            ? 'bg-caramel text-white'
                            : 'bg-crema text-espresso hover:bg-border'
                        }`}
                      >
                        <i className={`fas ${status.icon} w-5`}></i>
                        <div className="flex-1">
                          <span className="font-medium">{status.label}</span>
                        </div>
                        {currentStatus === status.value && (
                          <i className="fas fa-check"></i>
                        )}
                      </button>
                    ))}
                    {/* Bouton spécial pour annulation avec remboursement */}
                    <button
                      onClick={() => {
                        setShowStatusChange(false);
                        setShowCancelModal(true);
                      }}
                      className="w-full px-4 py-3 rounded-xl text-left transition-all flex items-center gap-3 border border-error text-error hover:bg-error/10"
                    >
                      <i className="fas fa-times-circle w-5"></i>
                      <div className="flex-1">
                        <span className="font-medium">Annulée (avec remboursement)</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white">Résumé financier</h2>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-espresso">
                    <span>Sous-total</span>
                    <span className="font-medium">{order.subtotal.toFixed(2)}€</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-forest">
                      <span>Réduction ({order.discount}%)</span>
                      <span className="font-medium">-{order.discountAmount.toFixed(2)}€</span>
                    </div>
                  )}
                  <div className="flex justify-between text-espresso">
                    <span>Livraison</span>
                    <span className="font-medium">
                      {order.shippingCost === 0 ? 'Gratuit' : `${order.shippingCost.toFixed(2)}€`}
                    </span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between text-xl font-bold">
                    <span className="text-espresso">Total</span>
                    <span className="text-caramel">{order.total.toFixed(2)}€</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white">Paiement</h2>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted text-sm">ID Transaction</span>
                  <span className="font-mono text-xs text-espresso bg-crema px-2 py-1 rounded">
                    {order.paymentIntentId.substring(0, 16)}...
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted text-sm">Méthode</span>
                  <span className="text-espresso flex items-center gap-2">
                    <i className="fab fa-cc-stripe text-info"></i>
                    Carte bancaire
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted text-sm">Statut paiement</span>
                  <span className="text-success font-semibold flex items-center gap-1">
                    <i className="fas fa-check-circle"></i>
                    Confirmé
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Status Actions */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-caramel px-6 py-4">
                <h2 className="font-semibold text-white">Actions de traitement</h2>
              </div>
              <div className="p-6 space-y-3">
                {currentStatus === 'paid' && (
                  <button
                    onClick={() => updateOrderStatus('processing')}
                    className="w-full px-4 py-4 bg-warning text-white rounded-xl font-semibold hover:bg-warning/90 transition-colors flex items-center justify-center gap-3 text-lg"
                  >
                    <i className="fas fa-box"></i>
                    Commencer la préparation
                  </button>
                )}
                {currentStatus === 'processing' && (
                  <button
                    onClick={() => updateOrderStatus('shipped')}
                    className="w-full px-4 py-4 bg-info text-white rounded-xl font-semibold hover:bg-info/90 transition-colors flex items-center justify-center gap-3 text-lg"
                  >
                    <i className="fas fa-truck"></i>
                    Marquer comme expédiée
                  </button>
                )}
                {currentStatus === 'shipped' && (
                  <button
                    onClick={() => updateOrderStatus('delivered')}
                    className="w-full px-4 py-4 bg-forest text-white rounded-xl font-semibold hover:bg-forest/90 transition-colors flex items-center justify-center gap-3 text-lg"
                  >
                    <i className="fas fa-check-double"></i>
                    Marquer comme livrée
                  </button>
                )}
                {(currentStatus === 'delivered' || currentStatus === 'cancelled') && (
                  <div className="text-center py-4 text-muted">
                    <i className="fas fa-check-circle text-3xl text-forest mb-2"></i>
                    <p>Cette commande est terminée</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white">Autres actions</h2>
              </div>
              <div className="p-6 space-y-3">
                <button className="w-full px-4 py-3 bg-caramel text-white rounded-xl font-semibold hover:bg-copper transition-colors flex items-center justify-center gap-2">
                  <i className="fas fa-print"></i>
                  Imprimer bon de commande
                </button>
                <button className="w-full px-4 py-3 bg-crema text-espresso rounded-xl font-semibold hover:bg-border transition-colors flex items-center justify-center gap-2">
                  <i className="fas fa-envelope"></i>
                  Envoyer email au client
                </button>
                <button className="w-full px-4 py-3 bg-crema text-espresso rounded-xl font-semibold hover:bg-border transition-colors flex items-center justify-center gap-2">
                  <i className="fas fa-file-invoice"></i>
                  Générer facture
                </button>
                {currentStatus !== 'cancelled' && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="w-full px-4 py-3 border border-error text-error rounded-xl font-semibold hover:bg-error/10 transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-times-circle"></i>
                    Annuler la commande
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal d'annulation avec remboursement */}
      {showCancelModal && order && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl">
            <div className="p-6 border-b border-border">
              <h3 className="font-display text-xl text-espresso flex items-center gap-2">
                <i className="fas fa-exclamation-triangle text-warning"></i>
                Annuler la commande
              </h3>
            </div>
            <div className="p-6">
              <div className="bg-warning/10 border border-warning/20 rounded-xl p-4 mb-6">
                <p className="text-sm text-warning font-medium mb-2">
                  <i className="fas fa-info-circle mr-2"></i>
                  Un remboursement sera effectué
                </p>
                <p className="text-sm text-muted">
                  L&apos;annulation de cette commande déclenchera automatiquement un remboursement
                  du montant total de <span className="font-bold text-espresso">{order.total.toFixed(2)}€</span> sur
                  le moyen de paiement utilisé lors de la commande.
                </p>
              </div>

              <div className="bg-crema rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted">Commande</span>
                  <span className="font-mono text-sm text-espresso">{order.orderId}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted">Client</span>
                  <span className="text-sm text-espresso">
                    {order.shippingAddress.firstname} {order.shippingAddress.lastname}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted">Montant à rembourser</span>
                  <span className="text-lg font-bold text-error">{order.total.toFixed(2)}€</span>
                </div>
              </div>

              {cancelError && (
                <div className="bg-error/10 border border-error/20 rounded-xl p-4 mb-6">
                  <p className="text-sm text-error">
                    <i className="fas fa-times-circle mr-2"></i>
                    {cancelError}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancelError(null);
                  }}
                  className="flex-1 px-4 py-3 bg-crema text-espresso rounded-xl font-semibold hover:bg-border transition-colors"
                  disabled={cancelling}
                >
                  Annuler
                </button>
                <button
                  onClick={handleCancelWithRefund}
                  disabled={cancelling}
                  className="flex-1 px-4 py-3 bg-error text-white rounded-xl font-semibold hover:bg-error/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {cancelling ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Remboursement...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-undo"></i>
                      Confirmer le remboursement
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
