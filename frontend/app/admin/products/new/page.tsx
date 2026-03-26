'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { uploadImage } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface WeightOption {
  id: number;
  label: string;
  weightInGrams: number;
  sortOrder: number;
}

interface VariantPrice {
  weightOptionId: number;
  price: string;
  enabled: boolean;
}

// Mapping catégorie slug -> type produit
const categoryTypeMap: Record<string, string> = {
  'cafe': 'coffee',
  'the': 'tea',
  'accessoires': 'accessory',
  'equipement': 'equipment',
};

const getTypeFromCategory = (categorySlug: string): string => {
  return categoryTypeMap[categorySlug] || 'coffee';
};

export default function NewProductPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [weightOptions, setWeightOptions] = useState<WeightOption[]>([]);
  const [variantPrices, setVariantPrices] = useState<VariantPrice[]>([]);
  const [error, setError] = useState<{ message: string; existingProductId?: number } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    description: '',
    longDescription: '',
    origin: '',
    processingMethod: '',
    flavorNotes: '',
    intensity: 5,
    basePrice: '',
    originalPrice: '',
    discount: 0,
    stockQuantity: 100,
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    freeShipping: false,
    categoryId: '',
    images: [] as string[],
  });

  // Image drag-and-drop states
  const [uploading, setUploading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Détermine le type automatiquement depuis la catégorie sélectionnée
  const selectedCategory = categories.find(c => c.id.toString() === formData.categoryId);
  const productType = selectedCategory ? getTypeFromCategory(selectedCategory.slug) : 'coffee';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !isAdmin)) {
      router.push('/login?redirect=/admin/products/new');
    }
  }, [isAuthenticated, isAdmin, router, mounted]);

  useEffect(() => {
    if (mounted) {
      loadCategories();
      loadWeightOptions();
    }
  }, [mounted]);

  const loadWeightOptions = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
      const response = await fetch(`${API_URL}/weight_options`);
      if (response.ok) {
        const data = await response.json();
        const options = data['hydra:member'] || data.member || [];
        // Sort by sortOrder
        options.sort((a: WeightOption, b: WeightOption) => a.sortOrder - b.sortOrder);
        setWeightOptions(options);
        // Initialize variant prices with all weight options enabled but no price
        setVariantPrices(options.map((opt: WeightOption) => ({
          weightOptionId: opt.id,
          price: '',
          enabled: true,
        })));
      }
    } catch (error) {
      console.error('Error loading weight options:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
      const response = await fetch(`${API_URL}/categories`);
      if (response.ok) {
        const data = await response.json();
        const cats = data['hydra:member'] || data.member || [];
        setCategories(cats);
      } else {
        console.error('Failed to load categories:', response.status);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const generateSku = (name: string) => {
    const prefix = productType.toUpperCase().substring(0, 3);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
      const isWeightProduct = productType === 'coffee' || productType === 'tea';

      // For weight products, get the first enabled variant price as basePrice
      const enabledVariants = variantPrices.filter(v => v.enabled && v.price);
      const firstVariantPrice = enabledVariants.length > 0 ? enabledVariants[0].price : '0';

      const productData = {
        name: formData.name,
        sku: formData.sku || generateSku(formData.name),
        slug: generateSlug(formData.name),
        type: productType,
        shortDescription: formData.shortDescription || null,
        description: formData.description || null,
        longDescription: formData.longDescription || null,
        origin: formData.origin || null,
        processingMethod: formData.processingMethod || null,
        flavorNotes: formData.flavorNotes ? formData.flavorNotes.split(',').map(s => s.trim()) : [],
        intensity: isWeightProduct ? formData.intensity : null,
        basePrice: isWeightProduct ? firstVariantPrice : formData.basePrice,
        originalPrice: formData.originalPrice || null,
        discount: formData.discount || null,
        stockQuantity: formData.stockQuantity,
        stockGrams: isWeightProduct ? formData.stockQuantity : null,
        hasWeightVariants: isWeightProduct,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
        isBestseller: formData.isBestseller,
        freeShipping: formData.freeShipping,
        category: `/api/categories/${formData.categoryId}`,
        images: formData.images,
      };

      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/ld+json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        const createdProduct = await response.json();

        // For weight products, create variants with prices
        if (isWeightProduct && enabledVariants.length > 0) {
          for (const variant of enabledVariants) {
            const weightOption = weightOptions.find(w => w.id === variant.weightOptionId);
            if (!weightOption) continue;

            const variantData = {
              product: `/api/products/${createdProduct.id}`,
              weightOption: `/api/weight_options/${variant.weightOptionId}`,
              sku: `${createdProduct.sku}-W${variant.weightOptionId}`,
              price: variant.price,
              enabled: true,
            };

            await fetch(`${API_URL}/product_variants`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/ld+json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify(variantData),
            });
          }
        }

        router.push('/admin/products');
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.message || errorData['hydra:description'] || '';

        // Vérifier si c'est une erreur de doublon (slug déjà existant)
        if (errorMessage.includes('duplicate') || errorMessage.includes('Unique violation') || response.status === 500) {
          // Chercher le produit existant avec ce slug
          const slug = generateSlug(formData.name);
          try {
            const searchResponse = await fetch(`${API_URL}/products?itemsPerPage=100`);
            if (searchResponse.ok) {
              const searchData = await searchResponse.json();
              const allProducts = searchData['hydra:member'] || searchData.member || [];
              // Filtrer côté client pour trouver le produit avec le même slug
              const existingProduct = allProducts.find((p: { slug: string }) => p.slug === slug);
              if (existingProduct) {
                setError({
                  message: `Un produit avec ce nom existe déjà`,
                  existingProductId: existingProduct.id
                });
                return;
              }
            }
          } catch {
            // Ignorer l'erreur de recherche
          }
          setError({ message: 'Un produit avec ce nom existe déjà' });
        } else {
          setError({ message: errorMessage || 'Erreur lors de la création du produit' });
        }
      }
    } catch (error) {
      console.error('Error creating product:', error);
      setError({ message: 'Erreur lors de la création du produit' });
    } finally {
      setLoading(false);
    }
  };

  // Image upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const result = await uploadImage(file);

    if (result.success && result.url) {
      // Remove /api from the end of URL to get base URL for uploads
      const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api').replace(/\/api$/, '');
      const fullUrl = `${apiBaseUrl}${result.url}`;
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, fullUrl],
      }));
    } else {
      setError({ message: result.error || 'Erreur lors de l\'upload de l\'image' });
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove image handler
  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    setFormData((prev) => {
      const newImages = [...prev.images];
      const [draggedImage] = newImages.splice(draggedIndex, 1);
      newImages.splice(dropIndex, 0, draggedImage);
      return { ...prev, images: newImages };
    });

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-crema flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crema flex">
      <AdminSidebar />

      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <Link href="/admin/products" className="text-muted hover:text-espresso transition-colors mb-2 inline-flex items-center gap-2">
                <i className="fas fa-arrow-left"></i>
                Retour aux produits
              </Link>
              <h1 className="font-display text-3xl text-espresso">Nouveau produit</h1>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
              <i className="fas fa-exclamation-circle mr-2"></i>
              {error.message}
              {error.existingProductId && (
                <>
                  {' - '}
                  <a
                    href={`/admin/products/${error.existingProductId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold hover:text-red-800"
                  >
                    Voir le produit existant
                    <i className="fas fa-external-link-alt ml-1 text-xs"></i>
                  </a>
                </>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informations de base */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="font-semibold text-espresso text-lg mb-4">Informations de base</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input w-full"
                    required
                    placeholder="Ex: Café Éthiopie Yirgacheffe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    SKU (optionnel)
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="input w-full"
                    placeholder="Auto-généré si vide"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Catégorie *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="input w-full"
                    required
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="font-semibold text-espresso text-lg mb-4">Description</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Description courte
                  </label>
                  <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    className="input w-full"
                    placeholder="Résumé en une phrase"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input w-full"
                    rows={3}
                    placeholder="Description du produit..."
                  />
                </div>
              </div>
            </div>

            {/* Caractéristiques Café/Thé */}
            {(productType === 'coffee' || productType === 'tea') && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <h2 className="font-semibold text-espresso text-lg mb-4">
                  <i className={`fas ${productType === 'coffee' ? 'fa-mug-hot' : 'fa-leaf'} mr-2 text-caramel`}></i>
                  Caractéristiques {productType === 'coffee' ? 'du café' : 'du thé'}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Origine / Région
                    </label>
                    <input
                      type="text"
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      className="input w-full"
                      placeholder={productType === 'coffee' ? 'Ex: Éthiopie, Colombie...' : 'Ex: Chine, Japon, Inde...'}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Procédé de transformation
                    </label>
                    <input
                      type="text"
                      value={formData.processingMethod}
                      onChange={(e) => setFormData({ ...formData, processingMethod: e.target.value })}
                      className="input w-full"
                      placeholder={productType === 'coffee' ? 'Ex: Lavé, Nature, Honey...' : 'Ex: Oxydé, Fermenté...'}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Notes {productType === 'coffee' ? 'aromatiques' : 'gustatives'} (séparées par des virgules)
                    </label>
                    <input
                      type="text"
                      value={formData.flavorNotes}
                      onChange={(e) => setFormData({ ...formData, flavorNotes: e.target.value })}
                      className="input w-full"
                      placeholder={productType === 'coffee' ? 'Ex: Chocolat, Fruits rouges, Noisette' : 'Ex: Floral, Fruité, Boisé'}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Intensité (1-10)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={formData.intensity}
                      onChange={(e) => setFormData({ ...formData, intensity: parseInt(e.target.value) })}
                      className="w-full accent-caramel"
                    />
                    <div className="flex justify-between text-xs text-muted mt-1">
                      <span>Léger</span>
                      <span className="text-caramel font-semibold text-base">{formData.intensity}/10</span>
                      <span>Intense</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Caractéristiques Accessoires/Équipement */}
            {(productType === 'accessory' || productType === 'equipment') && (
              <div className="bg-white rounded-2xl shadow-soft p-6">
                <h2 className="font-semibold text-espresso text-lg mb-4">
                  <i className={`fas ${productType === 'equipment' ? 'fa-cogs' : 'fa-tools'} mr-2 text-caramel`}></i>
                  Caractéristiques {productType === 'equipment' ? 'de la machine' : 'de l\'accessoire'}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Marque
                    </label>
                    <input
                      type="text"
                      value={formData.origin}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      className="input w-full"
                      placeholder="Ex: Hario, Chemex, Bialetti..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Matériaux
                    </label>
                    <input
                      type="text"
                      value={formData.processingMethod}
                      onChange={(e) => setFormData({ ...formData, processingMethod: e.target.value })}
                      className="input w-full"
                      placeholder="Ex: Verre, Acier inoxydable, Céramique..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Caractéristiques (séparées par des virgules)
                    </label>
                    <input
                      type="text"
                      value={formData.flavorNotes}
                      onChange={(e) => setFormData({ ...formData, flavorNotes: e.target.value })}
                      className="input w-full"
                      placeholder="Ex: Compatible lave-vaisselle, 6 tasses, Isotherme..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Prix et stock */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="font-semibold text-espresso text-lg mb-4">Prix et stock</h2>

              {/* Prix pour café/thé (par conditionnement) */}
              {(productType === 'coffee' || productType === 'tea') ? (
                <div className="space-y-6">
                  {/* Stock global */}
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Stock total disponible (en grammes) *
                    </label>
                    <div className="relative max-w-xs">
                      <input
                        type="number"
                        value={formData.stockQuantity}
                        onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                        className="input w-full pr-12"
                        placeholder="10000"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted font-medium">g</span>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {formData.stockQuantity >= 1000
                        ? `= ${(formData.stockQuantity / 1000).toFixed(1)} kg`
                        : `${formData.stockQuantity} g`}
                    </p>
                  </div>

                  {/* Prix par conditionnement */}
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-3">
                      Prix par conditionnement *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {weightOptions.map((option) => {
                        const variantPrice = variantPrices.find(v => v.weightOptionId === option.id);
                        return (
                          <div
                            key={option.id}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              variantPrice?.enabled
                                ? 'border-caramel/30 bg-caramel/5'
                                : 'border-gray-200 bg-gray-50 opacity-60'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-semibold text-espresso">{option.label}</span>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={variantPrice?.enabled ?? true}
                                  onChange={(e) => {
                                    setVariantPrices(prev => prev.map(v =>
                                      v.weightOptionId === option.id
                                        ? { ...v, enabled: e.target.checked }
                                        : v
                                    ));
                                  }}
                                  className="w-4 h-4 rounded border-border text-caramel focus:ring-caramel/30"
                                />
                                <span className="text-xs text-muted">Actif</span>
                              </label>
                            </div>
                            <div className="relative">
                              <input
                                type="number"
                                step="0.01"
                                value={variantPrice?.price || ''}
                                onChange={(e) => {
                                  setVariantPrices(prev => prev.map(v =>
                                    v.weightOptionId === option.id
                                      ? { ...v, price: e.target.value }
                                      : v
                                  ));
                                }}
                                className="input w-full pr-8"
                                placeholder="0.00"
                                disabled={!variantPrice?.enabled}
                                required={variantPrice?.enabled}
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">€</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {weightOptions.length === 0 && (
                      <p className="text-muted text-sm italic">Chargement des conditionnements...</p>
                    )}
                  </div>
                </div>
              ) : (
                /* Prix pour accessoires/équipement (à l'unité) */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Prix unitaire (€) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.basePrice}
                      onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                      className="input w-full"
                      required
                      placeholder="29.90"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Stock (unités)
                    </label>
                    <input
                      type="number"
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                      className="input w-full"
                      placeholder="100"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Images */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="font-semibold text-espresso text-lg mb-4">
                <i className="fas fa-images mr-2 text-caramel"></i>
                Images
              </h2>

              <p className="text-sm text-muted mb-4">
                <i className="fas fa-arrows-alt mr-2"></i>
                Glissez-déposez les images pour les réorganiser. La première image sera l&apos;image principale.
              </p>

              {/* Image grid */}
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {formData.images.map((image, index) => (
                    <div
                      key={index}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                      className={`relative group cursor-grab active:cursor-grabbing transition-all duration-200 ${
                        draggedIndex === index ? 'opacity-50 scale-95' : ''
                      } ${
                        dragOverIndex === index ? 'ring-2 ring-caramel ring-offset-2 scale-105' : ''
                      }`}
                    >
                      <div className={`aspect-square rounded-xl overflow-hidden bg-crema border-2 transition-all ${
                        dragOverIndex === index ? 'border-caramel bg-caramel/10' : 'border-transparent hover:border-caramel/30'
                      }`}>
                        <Image
                          src={image}
                          alt={`Image ${index + 1}`}
                          width={150}
                          height={150}
                          className="object-contain w-full h-full p-2 pointer-events-none"
                        />
                      </div>
                      {/* Position indicator */}
                      <span className="absolute top-2 left-2 w-6 h-6 bg-espresso text-white text-xs rounded-full flex items-center justify-center font-bold shadow-medium">
                        {index + 1}
                      </span>
                      {/* Drag handle indicator */}
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <i className="fas fa-grip-horizontal text-muted/50"></i>
                      </div>
                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleRemoveImage(index); }}
                        className="absolute top-2 right-2 w-7 h-7 bg-error text-white rounded-lg shadow-medium flex items-center justify-center hover:bg-red-700 transition-all opacity-0 group-hover:opacity-100"
                        title="Supprimer"
                      >
                        <i className="fas fa-trash text-xs"></i>
                      </button>
                      {index === 0 && (
                        <span className="absolute bottom-2 left-2 px-2 py-1 bg-caramel text-white text-xs rounded-lg font-medium shadow-medium">
                          <i className="fas fa-star mr-1"></i>
                          Principale
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload zone */}
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className={`flex-1 px-4 py-3 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-caramel hover:bg-caramel/5 transition-all flex items-center justify-center gap-3 ${
                    uploading ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-caramel/30 border-t-caramel rounded-full animate-spin"></div>
                      <span className="text-muted">Upload en cours...</span>
                    </>
                  ) : (
                    <>
                      <i className="fas fa-cloud-upload-alt text-caramel text-xl"></i>
                      <span className="text-muted">Cliquez ou glissez une image ici</span>
                    </>
                  )}
                </label>
              </div>
              <p className="text-xs text-muted mt-2">
                Formats acceptés: JPG, PNG, GIF, WEBP (max 5MB)
              </p>
            </div>

            {/* Options */}
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <h2 className="font-semibold text-espresso text-lg mb-4">Options</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-caramel focus:ring-caramel/30"
                  />
                  <span className="text-sm text-espresso">Actif</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-caramel focus:ring-caramel/30"
                  />
                  <span className="text-sm text-espresso">En vedette</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBestseller}
                    onChange={(e) => setFormData({ ...formData, isBestseller: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-caramel focus:ring-caramel/30"
                  />
                  <span className="text-sm text-espresso">Best-seller</span>
                </label>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex items-center justify-end gap-4">
              <Link
                href="/admin/products"
                className="px-6 py-3 text-muted hover:text-espresso transition-colors"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-8 py-3 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Création...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus mr-2"></i>
                    Créer le produit
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
