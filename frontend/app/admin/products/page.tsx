'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { useDisabledProductsStore } from '@/lib/disabled-products-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { fetchProducts, Product } from '@/lib/api';
import {
  useProductOverridesStore,
  mergeProductWithOverride,
  isPackagingAvailable
} from '@/lib/product-overrides-store';
import Image from 'next/image';
import Link from 'next/link';

export default function AdminProductsPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, checkTokenValidity } = useAuthStore();
  const { isDisabled, toggleProduct, disabledProductIds } = useDisabledProductsStore();
  const { overrides, getOverride } = useProductOverridesStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'out-of-stock'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [mounted, setMounted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      // Check token validity - will auto-logout if expired
      const isValid = checkTokenValidity();
      if (!isValid || !isAuthenticated || !isAdmin) {
        router.push('/login?redirect=/admin/products');
      }
    }
  }, [isAuthenticated, isAdmin, router, mounted, checkTokenValidity]);

  useEffect(() => {
    if (mounted) {
      loadProducts();
    }
  }, [mounted]);

  useEffect(() => {
    filterProducts();
    setCurrentPage(1); // Reset to first page when filters change
  }, [products, searchTerm, statusFilter, stockFilter, typeFilter, disabledProductIds, overrides]);

  const loadProducts = async () => {
    try {
      const data = await fetchProducts(1, 100);
      const productList = data['hydra:member'] || data.member || [];
      setProducts(productList);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper pour vérifier si un produit a au moins un conditionnement disponible
  const hasAnyPackagingAvailable = (productId: number): boolean => {
    const override = getOverride(productId);
    return (
      isPackagingAvailable('250g', override) ||
      isPackagingAvailable('500g', override) ||
      isPackagingAvailable('1kg', override)
    );
  };

  const filterProducts = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter === 'active') {
      filtered = filtered.filter((product) => !isDisabled(product.id));
    } else if (statusFilter === 'disabled') {
      filtered = filtered.filter((product) => isDisabled(product.id));
    }

    if (stockFilter === 'in-stock') {
      filtered = filtered.filter((product) => hasAnyPackagingAvailable(product.id));
    } else if (stockFilter === 'out-of-stock') {
      filtered = filtered.filter((product) => !hasAnyPackagingAvailable(product.id));
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter((product) => product.type === typeFilter);
    }

    setFilteredProducts(filtered);
  };

  const handleToggleProduct = (product: Product) => {
    toggleProduct(product.id);
    const wasDisabled = isDisabled(product.id);
    setToastMessage(
      wasDisabled
        ? `${product.name} a été activé`
        : `${product.name} a été désactivé`
    );
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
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
    total: products.length,
    active: products.filter((p) => !isDisabled(p.id)).length,
    disabled: products.filter((p) => isDisabled(p.id)).length,
    outOfStock: products.filter((p) => !hasAnyPackagingAvailable(p.id)).length,
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-8 right-8 z-50 animate-slide-in">
            <div className="bg-forest text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3">
              <i className="fas fa-check-circle text-xl"></i>
              <span className="font-medium">{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl text-espresso mb-2">Produits</h1>
            <p className="text-muted">Gérez les produits de votre boutique</p>
          </div>
          <Link
            href="/admin/products/new"
            className="btn-primary px-6 py-3 flex items-center gap-2"
          >
            <i className="fas fa-plus"></i>
            Ajouter un produit
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => setStatusFilter('all')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${
              statusFilter === 'all' ? 'ring-2 ring-espresso' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-espresso/10 flex items-center justify-center">
                <i className="fas fa-box text-espresso"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso">{stats.total}</p>
            <p className="text-sm text-muted">Total produits</p>
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${
              statusFilter === 'active' ? 'ring-2 ring-success' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{stats.active}</p>
            <p className="text-sm text-muted">Actifs</p>
          </button>
          <button
            onClick={() => setStatusFilter('disabled')}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${
              statusFilter === 'disabled' ? 'ring-2 ring-error' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
                <i className="fas fa-eye-slash text-error"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-error">{stats.disabled}</p>
            <p className="text-sm text-muted">Désactivés</p>
          </button>
          <button
            onClick={() => {
              setStatusFilter('all');
              setStockFilter('out-of-stock');
            }}
            className={`bg-white rounded-2xl p-5 shadow-soft text-left transition-all hover:shadow-medium ${
              stockFilter === 'out-of-stock' ? 'ring-2 ring-warning' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-warning"></i>
              </div>
            </div>
            <p className="text-2xl font-bold text-warning">{stats.outOfStock}</p>
            <p className="text-sm text-muted">Rupture de stock</p>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-soft mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Rechercher
              </label>
              <div className="relative">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted"></i>
                <input
                  type="text"
                  placeholder="Nom du produit, SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white"
              >
                <option value="all">Tous les types</option>
                <option value="coffee">Cafés</option>
                <option value="tea">Thés</option>
                <option value="equipment">Machines</option>
                <option value="accessory">Accessoires</option>
                <option value="gift-set">Coffrets</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Statut
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'disabled')}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white"
              >
                <option value="all">Tous les produits</option>
                <option value="active">Actifs uniquement</option>
                <option value="disabled">Désactivés uniquement</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-espresso mb-2">
                Stock
              </label>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | 'in-stock' | 'out-of-stock')}
                className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel bg-white"
              >
                <option value="all">Tous les stocks</option>
                <option value="in-stock">En stock</option>
                <option value="out-of-stock">Rupture de stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
          {loading ? (
            <div className="p-16 text-center">
              <div className="w-12 h-12 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted">Chargement des produits...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-crema flex items-center justify-center">
                <i className="fas fa-inbox text-3xl text-muted"></i>
              </div>
              <p className="text-espresso font-medium mb-1">Aucun produit trouvé</p>
              <p className="text-sm text-muted">Essayez de modifier vos critères de recherche</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-crema border-b border-border">
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Produit</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">SKU</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Prix</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Stock</th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-espresso">Statut</th>
                    <th className="text-right py-4 px-6 text-sm font-semibold text-espresso">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map((product) => {
                    const disabled = isDisabled(product.id);
                    const inStock = hasAnyPackagingAvailable(product.id);
                    return (
                      <tr
                        key={product.id}
                        className={`border-b border-border last:border-0 hover:bg-crema/50 transition-colors ${
                          disabled ? 'opacity-60' : ''
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-crema overflow-hidden flex-shrink-0">
                              {product.images.length > 0 ? (
                                product.images[0]?.includes('localhost') ? (
                                  <img
                                    src={product.images[0]}
                                    alt={product.name}
                                    className="object-contain w-full h-full p-1"
                                  />
                                ) : (
                                  <Image
                                    src={product.images[0]}
                                    alt={product.name}
                                    width={56}
                                    height={56}
                                    className="object-contain w-full h-full p-1"
                                  />
                                )
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <i className="fas fa-mug-hot text-xl text-muted/30"></i>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-espresso line-clamp-1">{product.name}</p>
                              <p className="text-sm text-muted">{product.category?.name || 'Sans catégorie'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="font-mono text-sm text-muted">{product.sku || '-'}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="font-bold text-caramel">{product.finalPrice}€</span>
                        </td>
                        <td className="py-4 px-6">
                          {inStock ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-success/10 text-success">
                              <i className="fas fa-check-circle"></i>
                              En stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-error/10 text-error">
                              <i className="fas fa-times-circle"></i>
                              Rupture
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          {disabled ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-error/10 text-error">
                              <i className="fas fa-eye-slash"></i>
                              Désactivé
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-success/10 text-success">
                              <i className="fas fa-eye"></i>
                              Actif
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/products/${product.id}`}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-caramel text-white rounded-xl font-medium text-sm hover:bg-copper transition-all"
                            >
                              <i className="fas fa-edit"></i>
                              Modifier
                            </Link>
                            <button
                              onClick={() => handleToggleProduct(product)}
                              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl font-medium text-sm transition-all ${
                                disabled
                                  ? 'bg-success/10 text-success hover:bg-success hover:text-white'
                                  : 'bg-error/10 text-error hover:bg-error hover:text-white'
                              }`}
                            >
                              <i className={`fas ${disabled ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                            </button>
                            <a
                              href={`/product/${product.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-3 py-2 bg-crema text-espresso rounded-xl hover:bg-border transition-colors text-sm"
                            >
                              <i className="fas fa-external-link-alt"></i>
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredProducts.length > 0 && totalPages > 1 && (
            <div className="px-6 py-4 border-t border-border flex items-center justify-between">
              <div className="text-sm text-muted">
                Affichage {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} sur {filteredProducts.length} produits
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg border border-border hover:bg-crema disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <i className="fas fa-angle-double-left"></i>
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg border border-border hover:bg-crema disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <i className="fas fa-angle-left"></i>
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => {
                      // Show first, last, current, and neighbors
                      return page === 1 ||
                             page === totalPages ||
                             Math.abs(page - currentPage) <= 1;
                    })
                    .map((page, index, array) => (
                      <span key={page} className="flex items-center">
                        {index > 0 && array[index - 1] !== page - 1 && (
                          <span className="px-2 text-muted">...</span>
                        )}
                        <button
                          onClick={() => goToPage(page)}
                          className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                            currentPage === page
                              ? 'bg-caramel text-white'
                              : 'border border-border hover:bg-crema'
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    ))}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg border border-border hover:bg-crema disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <i className="fas fa-angle-right"></i>
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 rounded-lg border border-border hover:bg-crema disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <i className="fas fa-angle-double-right"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
