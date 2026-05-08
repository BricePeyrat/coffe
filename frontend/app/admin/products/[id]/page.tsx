'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/lib/auth-store';
import { useDisabledProductsStore } from '@/lib/disabled-products-store';
import {
  useProductOverridesStore,
  mergeProductWithOverride,
  createPackagingConfigsFromVariants,
  PackagingConfig,
} from '@/lib/product-overrides-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import {
  fetchProduct,
  Product,
  updateProductStockGrams,
  updateProductVariant,
  createProductVariant,
  deleteProductVariant,
  uploadImage,
  fetchWeightOptions,
  WeightOptionFull,
  updateProduct,
  ProductUpdateData,
  ROAST_LEVEL_LABELS,
  TEA_TYPE_LABELS,
  CAFFEINE_LEVEL_LABELS,
  IDEAL_MOMENT_LABELS,
  CERTIFICATION_LABELS,
  BREWING_METHOD_LABELS,
} from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';

// Import dynamique pour le WYSIWYG (client-only)
const SimpleEditor = dynamic(() => import('@/components/SimpleEditor'), {
  ssr: false,
  loading: () => (
    <div className="border border-gray-300 rounded-xl overflow-hidden bg-white">
      <div className="flex gap-1 p-2 border-b border-gray-200 bg-gray-50">
        <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
      </div>
      <div className="p-3 min-h-[72px]">
        <div className="h-4 bg-gray-100 rounded animate-pulse"></div>
      </div>
    </div>
  ),
});

// Helper to format weight label
function formatWeightLabel(weight: string): string {
  const match = weight.match(/(\d+)(g|kg)/i);
  if (match) {
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    if (unit === 'kg') return `${value} kilogramme${value > 1 ? 's' : ''}`;
    return `${value} grammes`;
  }
  return weight;
}

export default function AdminProductEditPage() {
  const router = useRouter();
  const params = useParams();
  const productId = Number(params.id);

  const { isAuthenticated, isAdmin, token, checkTokenValidity, logout } = useAuthStore();
  const { isDisabled, toggleProduct } = useDisabledProductsStore();
  const { getOverride, setOverride, hasOverride, clearOverride } = useProductOverridesStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    longDescription: '',
    images: [] as string[],
    flavorNotes: [] as string[],
    showFlavorNotes: true,
    region: '',
    variety: '',
    process: '',
    altitude: '',
    intensity: 5,
    // Coffee fields
    roastDate: '' as string,
    roastLevel: '' as string,
    roastProfile: { acidity: 5, body: 5, bitterness: 5, sweetness: 5 },
    recommendedGrind: [] as string[],
    brewingMethods: [] as string[],
    // Producer/Origin fields
    producerName: '',
    producerStory: '',
    harvestYear: null as number | null,
    harvestSeason: '',
    certifications: [] as string[],
    isSingleOrigin: false,
    // Stock
    unlimitedStock: false,
    // Tea fields
    teaType: '' as string,
    brewingTemperature: null as number | null,
    brewingTime: '' as string,
    reinfusionCount: null as number | null,
    brewingTips: '',
    idealMoment: '' as string,
    idealMoments: [] as string[],
    caffeineLevel: '' as string,
    astringency: null as number | null,
    showAstringency: true,
    leafType: '' as string,
    body: null as number | null,
    showBody: true,
    recommendedTeaware: [] as string[],
    terroir: '',
    showTerroir: true,
  });

  // Packaging configs state - now dynamic based on product variants
  const [packagingConfigs, setPackagingConfigs] = useState<Record<string, PackagingConfig>>({});
  // Track available weights from product variants
  const [availableWeights, setAvailableWeights] = useState<Array<{ weight: string; weightInGrams: number; variantId: number }>>([]);

  const [newFlavorNote, setNewFlavorNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [stockGrams, setStockGrams] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Add weight variant modal state
  const [showAddWeightModal, setShowAddWeightModal] = useState(false);
  const [allWeightOptions, setAllWeightOptions] = useState<WeightOptionFull[]>([]);
  const [newVariantWeightId, setNewVariantWeightId] = useState<number | null>(null);
  const [newVariantPrice, setNewVariantPrice] = useState('');
  const [addingVariant, setAddingVariant] = useState(false);
  const [deletingVariantId, setDeletingVariantId] = useState<number | null>(null);

  // Collapsible section state for "Informations complémentaires"
  const [isInfoCompOpen, setIsInfoCompOpen] = useState(false);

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
    if (mounted && productId) {
      loadProduct();
    }
  }, [mounted, productId]);

  const loadProduct = async () => {
    try {
      const data = await fetchProduct(productId);
      const override = getOverride(productId);
      const mergedProduct = mergeProductWithOverride(data, override);

      setProduct(data); // Store original product with API stocks
      setFormData({
        name: override?.name || mergedProduct.name || '',
        description: override?.description || mergedProduct.description || '',
        longDescription: override?.longDescription || mergedProduct.longDescription || '',
        images: override?.images || mergedProduct.images || [],
        flavorNotes: override?.flavorNotes || mergedProduct.flavorNotes || [],
        showFlavorNotes: data.showFlavorNotes !== false,
        region: override?.region || mergedProduct.region || '',
        variety: override?.variety || mergedProduct.variety || '',
        process: override?.process || mergedProduct.process || '',
        altitude: override?.altitude || mergedProduct.altitude || '',
        intensity: override?.intensity || mergedProduct.intensity || 5,
        // Coffee fields
        roastDate: data.roastDate || '',
        roastLevel: data.roastLevel || '',
        roastProfile: {
          acidity: data.roastProfile?.acidity ?? 5,
          body: data.roastProfile?.body ?? 5,
          bitterness: data.roastProfile?.bitterness ?? 5,
          sweetness: data.roastProfile?.sweetness ?? 5
        },
        recommendedGrind: data.recommendedGrind ? Object.entries(data.recommendedGrind).filter(([_, v]) => v).map(([k]) => k) : [],
        brewingMethods: data.brewingMethods || [],
        // Producer/Origin fields
        producerName: data.producerName || '',
        producerStory: data.producerStory || '',
        harvestYear: data.harvestYear || null,
        harvestSeason: data.harvestSeason || '',
        certifications: data.certifications || [],
        isSingleOrigin: data.isSingleOrigin || false,
        // Stock
        unlimitedStock: data.unlimitedStock || false,
        // Tea fields
        teaType: data.teaType || '',
        brewingTemperature: data.brewingTemperature || null,
        brewingTime: data.brewingTime || '',
        reinfusionCount: data.reinfusionCount || null,
        brewingTips: data.brewingTips || '',
        idealMoment: data.idealMoment || '',
        idealMoments: data.idealMoments || [],
        caffeineLevel: data.caffeineLevel || '',
        astringency: data.astringency || null,
        showAstringency: data.showAstringency !== false,
        leafType: data.leafType || '',
        body: data.body || null,
        showBody: data.showBody !== false,
        recommendedTeaware: data.recommendedTeaware || [],
        terroir: data.terroir || '',
        showTerroir: data.showTerroir !== false,
      });

      // Load global stock in grams (stockQuantity is in grams for tea/coffee)
      setStockGrams(data.stockQuantity || data.stockGrams || 0);

      // Load packaging configs from API variants (dynamic weights)
      if (data.variants && data.variants.length > 0) {
        // Build available weights from variants
        const weights = data.variants.map((variant) => ({
          weight: variant.weight,
          weightInGrams: variant.weightInGrams || parseWeightToGrams(variant.weight),
          variantId: variant.id,
        }));
        setAvailableWeights(weights);

        // Build packaging configs from variants
        const configs = createPackagingConfigsFromVariants(data.variants);
        // Merge with overrides if any
        if (override?.packagingConfigs) {
          for (const weight of Object.keys(configs)) {
            if (override.packagingConfigs[weight]) {
              configs[weight] = { ...configs[weight], ...override.packagingConfigs[weight] };
            }
          }
        }
        setPackagingConfigs(configs);
      } else if (override?.packagingConfigs) {
        // Fallback to overrides
        const weights = Object.keys(override.packagingConfigs).map((weight) => ({
          weight,
          weightInGrams: parseWeightToGrams(weight),
          variantId: 0,
        }));
        setAvailableWeights(weights);
        setPackagingConfigs(override.packagingConfigs);
      } else {
        // No variants - empty state
        setAvailableWeights([]);
        setPackagingConfigs({});
      }
    } catch (error) {
      console.error('Error loading product:', error);
      showToastMessage('Erreur lors du chargement du produit', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse weight label to grams
  const parseWeightToGrams = (weight: string): number => {
    const match = weight.match(/(\d+)(g|kg)/i);
    if (match) {
      const value = parseInt(match[1]);
      const unit = match[2].toLowerCase();
      return unit === 'kg' ? value * 1000 : value;
    }
    return 250; // default
  };

  const showToastMessage = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSave = async () => {
    if (!product) return;

    setSaving(true);
    const errors: string[] = [];

    // 1. Save global stock in grams
    const stockResult = await updateProductStockGrams(productId, stockGrams, token || undefined);
    if (!stockResult.success) {
      errors.push(stockResult.error || 'Erreur stock global');
    }

    // 2. Save variant prices and enabled status (using dynamic availableWeights)
    for (const { weight, variantId } of availableWeights) {
      if (variantId > 0) {
        const config = packagingConfigs[weight];
        if (config) {
          const variantResult = await updateProductVariant(variantId, {
            price: config.price,
            enabled: config.enabled,
          }, token || undefined);
          if (!variantResult.success) {
            errors.push(`${weight}: ${variantResult.error}`);
          }
        }
      }
    }

    if (errors.length > 0) {
      showToastMessage(`Erreur: ${errors.join(', ')}`, 'error');
      setSaving(false);
      return;
    }

    // 3. Save all product fields via API PATCH
    const productData: ProductUpdateData = {
      name: formData.name,
      shortDescription: formData.description,
      description: formData.description,
      longDescription: formData.longDescription,
      region: formData.region || null,
      variety: formData.variety || null,
      processingMethod: formData.process || null,
      altitude: formData.altitude || null,
      intensity: formData.intensity,
      flavorNotes: formData.flavorNotes,
      showFlavorNotes: formData.showFlavorNotes,
      images: formData.images,
      // Coffee fields
      roastDate: formData.roastDate || null,
      roastLevel: (formData.roastLevel as ProductUpdateData['roastLevel']) || null,
      roastProfile: formData.roastProfile.acidity !== 5 || formData.roastProfile.body !== 5 ? formData.roastProfile : null,
      recommendedGrind: formData.recommendedGrind.length > 0 ? formData.recommendedGrind.reduce((acc, grind) => ({ ...acc, [grind]: true }), {} as Record<string, boolean>) : null,
      brewingMethods: formData.brewingMethods.length > 0 ? formData.brewingMethods : null,
      // Producer/Origin fields
      producerName: formData.producerName || null,
      producerStory: formData.producerStory || null,
      harvestYear: formData.harvestYear,
      harvestSeason: formData.harvestSeason || null,
      certifications: formData.certifications.length > 0 ? formData.certifications : null,
      isSingleOrigin: formData.isSingleOrigin,
      // Stock
      unlimitedStock: formData.unlimitedStock,
      // Tea fields
      teaType: (formData.teaType as ProductUpdateData['teaType']) || null,
      brewingTemperature: formData.brewingTemperature,
      brewingTime: formData.brewingTime,
      reinfusionCount: formData.reinfusionCount,
      brewingTips: formData.brewingTips || null,
      idealMoment: (formData.idealMoment as ProductUpdateData['idealMoment']) || null,
      idealMoments: formData.idealMoments.length > 0 ? formData.idealMoments : null,
      caffeineLevel: (formData.caffeineLevel as ProductUpdateData['caffeineLevel']) || null,
      astringency: formData.astringency,
      showAstringency: formData.showAstringency,
      leafType: (formData.leafType as ProductUpdateData['leafType']) || null,
      body: formData.body,
      showBody: formData.showBody,
      recommendedTeaware: formData.recommendedTeaware.length > 0 ? formData.recommendedTeaware : null,
      terroir: formData.terroir || null,
      showTerroir: formData.showTerroir,
    };

    const productResult = await updateProduct(productId, productData, token || undefined);
    if (!productResult.success) {
      errors.push(productResult.error || 'Erreur mise à jour produit');
    }

    if (errors.length > 0) {
      showToastMessage(`Erreur: ${errors.join(', ')}`, 'error');
      setSaving(false);
      return;
    }

    // Find the smallest weight for base price (compatibility)
    const smallestWeight = availableWeights.length > 0
      ? availableWeights.reduce((min, w) => w.weightInGrams < min.weightInGrams ? w : min)
      : null;
    const basePrice = smallestWeight ? packagingConfigs[smallestWeight.weight]?.price || '0' : '0';

    // Also save override to local storage for other fields (for frontend display until API reload)
    setOverride(productId, {
      name: formData.name,
      description: formData.description,
      longDescription: formData.longDescription,
      images: formData.images,
      flavorNotes: formData.flavorNotes,
      region: formData.region || undefined,
      variety: formData.variety || undefined,
      process: formData.process || undefined,
      altitude: formData.altitude || undefined,
      intensity: formData.intensity,
      packagingConfigs: packagingConfigs,
      basePrice: basePrice,
      finalPrice: basePrice,
    });

    // Reload product to get fresh data from API
    await loadProduct();

    setSaving(false);
    showToastMessage('Modifications enregistrées avec succès');
  };

  const handleResetToOriginal = () => {
    if (confirm('Voulez-vous vraiment annuler toutes les modifications et revenir aux données originales ?')) {
      clearOverride(productId);
      loadProduct();
      showToastMessage('Données originales restaurées');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFileUpload(file);
  };

  const processFileUpload = async (file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToastMessage('Type de fichier non autorisé. Utilisez JPG, PNG, GIF ou WEBP', 'error');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      showToastMessage('Fichier trop volumineux (max 5MB)', 'error');
      return;
    }

    setUploading(true);
    const result = await uploadImage(file);

    if (result.success && result.url) {
      // Get the base URL from the API URL configuration
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
      // Extract protocol and host from API URL
      const urlObj = new URL(apiUrl);
      const baseUrl = `${urlObj.protocol}//${urlObj.host}`;
      const fullUrl = `${baseUrl}${result.url}`;
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, fullUrl],
      }));
      showToastMessage('Image uploadée avec succès');
    } else {
      showToastMessage(result.error || 'Erreur lors de l\'upload', 'error');
    }

    setUploading(false);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag and drop handlers for file upload
  const handleFileDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(true);
  };

  const handleFileDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if we're leaving the drop zone entirely
    if (e.currentTarget === e.target) {
      setIsDraggingFile(false);
    }
  };

  const handleFileDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // Process only the first file
      await processFileUpload(files[0]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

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

  const handleAddFlavorNote = () => {
    if (newFlavorNote.trim() && !formData.flavorNotes.includes(newFlavorNote.trim())) {
      setFormData((prev) => ({
        ...prev,
        flavorNotes: [...prev.flavorNotes, newFlavorNote.trim()],
      }));
      setNewFlavorNote('');
    }
  };

  const handleRemoveFlavorNote = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      flavorNotes: prev.flavorNotes.filter((_, i) => i !== index),
    }));
  };

  const updatePackagingConfig = (weight: string, updates: Partial<PackagingConfig>) => {
    setPackagingConfigs((prev) => ({
      ...prev,
      [weight]: {
        ...prev[weight],
        ...updates,
      },
    }));
  };

  // Calculate available stock for a weight based on global stockGrams
  const getCalculatedStock = (weight: string): number => {
    const weightInfo = availableWeights.find(w => w.weight === weight);
    const weightInGrams = weightInfo?.weightInGrams || parseWeightToGrams(weight);
    return Math.floor(stockGrams / weightInGrams);
  };

  // Open modal to add a new weight variant
  const handleOpenAddWeightModal = async () => {
    try {
      const options = await fetchWeightOptions();
      // Filter out weight options already used by this product
      const usedWeightLabels = availableWeights.map(w => w.weight);
      const availableOptions = options.filter(opt => opt.isActive && !usedWeightLabels.includes(opt.label));
      setAllWeightOptions(availableOptions);
      setNewVariantWeightId(null);
      setNewVariantPrice('');
      setShowAddWeightModal(true);
    } catch (error) {
      console.error('Error loading weight options:', error);
      showToastMessage('Erreur lors du chargement des grammages', 'error');
    }
  };

  // Add a new product variant
  const handleAddVariant = async () => {
    if (!newVariantWeightId || !newVariantPrice) {
      showToastMessage('Veuillez sélectionner un grammage et définir un prix', 'error');
      return;
    }

    setAddingVariant(true);
    try {
      const result = await createProductVariant({
        productId,
        weightOptionId: newVariantWeightId,
        price: newVariantPrice,
      }, token || undefined);

      if (result.success) {
        showToastMessage('Grammage ajouté avec succès');
        setShowAddWeightModal(false);
        // Reload product to get fresh variants
        await loadProduct();
      } else {
        showToastMessage(result.error || 'Erreur lors de l\'ajout', 'error');
      }
    } catch (error) {
      console.error('Error adding variant:', error);
      showToastMessage('Erreur lors de l\'ajout du grammage', 'error');
    } finally {
      setAddingVariant(false);
    }
  };

  // Delete a product variant
  const handleDeleteVariant = async (variantId: number, weightLabel: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le conditionnement ${weightLabel} ?`)) {
      return;
    }

    setDeletingVariantId(variantId);
    try {
      const result = await deleteProductVariant(variantId, token || undefined);

      if (result.success) {
        showToastMessage(`Conditionnement ${weightLabel} supprimé`);
        // Reload product to get fresh variants
        await loadProduct();
      } else {
        showToastMessage(result.error || 'Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      console.error('Error deleting variant:', error);
      showToastMessage('Erreur lors de la suppression', 'error');
    } finally {
      setDeletingVariantId(null);
    }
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

  if (loading) {
    return (
      <div className="flex min-h-screen bg-crema">
        <AdminSidebar />
        <main className="flex-1 ml-64 p-8 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen bg-crema">
        <AdminSidebar />
        <main className="flex-1 ml-64 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white flex items-center justify-center">
              <i className="fas fa-exclamation-triangle text-3xl text-warning"></i>
            </div>
            <h1 className="font-display text-2xl text-espresso mb-2">Produit introuvable</h1>
            <p className="text-muted mb-6">Ce produit n&apos;existe pas</p>
            <Link href="/admin/products" className="btn-primary">
              Retour aux produits
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const disabled = isDisabled(productId);

  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />

      <main className="flex-1 ml-64 p-8">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-8 right-8 z-50 animate-slide-in">
            <div className={`${toastType === 'success' ? 'bg-forest' : 'bg-error'} text-white px-6 py-4 rounded-xl shadow-strong flex items-center gap-3`}>
              <i className={`fas ${toastType === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} text-xl`}></i>
              <span className="font-medium">{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin/products"
            className="text-caramel hover:text-copper mb-4 inline-flex items-center gap-2 font-medium"
          >
            <i className="fas fa-arrow-left"></i>
            Retour aux produits
          </Link>
          <div className="flex items-start justify-between mt-4">
            <div className="flex items-center gap-4">
              {/* Type Indicator Badge */}
              {product.type === 'coffee' && (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg">
                  <i className="fas fa-mug-hot text-white text-2xl"></i>
                </div>
              )}
              {product.type === 'tea' && (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center shadow-lg">
                  <i className="fas fa-leaf text-white text-2xl"></i>
                </div>
              )}
              {product.type === 'equipment' && (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center shadow-lg">
                  <i className="fas fa-cogs text-white text-2xl"></i>
                </div>
              )}
              {product.type === 'accessory' && (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg">
                  <i className="fas fa-coffee text-white text-2xl"></i>
                </div>
              )}
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="font-display text-3xl text-espresso">
                    Modifier le produit
                  </h1>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                    product.type === 'coffee' ? 'bg-amber-100 text-amber-800' :
                    product.type === 'tea' ? 'bg-teal-100 text-teal-800' :
                    product.type === 'equipment' ? 'bg-gray-100 text-gray-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {product.type === 'coffee' ? 'Cafe' :
                     product.type === 'tea' ? 'The' :
                     product.type === 'equipment' ? 'Equipement' : 'Accessoire'}
                  </span>
                </div>
                <p className="text-muted">
                  {product.sku && <span className="font-mono text-sm">SKU: {product.sku}</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {hasOverride(productId) && (
                <button
                  onClick={handleResetToOriginal}
                  className="px-4 py-2 bg-warning/10 text-warning rounded-xl font-medium hover:bg-warning hover:text-white transition-all flex items-center gap-2"
                >
                  <i className="fas fa-undo"></i>
                  Restaurer original
                </button>
              )}
              <button
                onClick={() => toggleProduct(productId)}
                className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 ${
                  disabled
                    ? 'bg-success/10 text-success hover:bg-success hover:text-white'
                    : 'bg-error/10 text-error hover:bg-error hover:text-white'
                }`}
              >
                <i className={`fas ${disabled ? 'fa-eye' : 'fa-eye-slash'}`}></i>
                {disabled ? 'Activer' : 'Désactiver'}
              </button>
              <a
                href={`/product/${productId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-crema text-espresso rounded-xl font-medium hover:bg-border transition-colors flex items-center gap-2"
              >
                <i className="fas fa-external-link-alt"></i>
                Voir
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-info-circle"></i>
                  Informations générales
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Resume
                    <span className="ml-2 text-xs font-normal text-muted">(affiche en liste de produits)</span>
                  </label>
                  <SimpleEditor
                    content={formData.description}
                    onChange={(html) => setFormData((prev) => ({ ...prev, description: html }))}
                    rows={3}
                    placeholder="Resume court du produit..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Description complete
                    <span className="ml-2 text-xs font-normal text-muted">(affichee sur la fiche produit)</span>
                  </label>
                  <SimpleEditor
                    content={formData.longDescription}
                    onChange={(html) => setFormData((prev) => ({ ...prev, longDescription: html }))}
                    rows={5}
                    placeholder="Description detaillee du produit..."
                  />
                </div>
              </div>
            </div>

            {/* Global Stock */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-forest px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-warehouse"></i>
                  Stock global
                </h2>
              </div>
              <div className="p-6">
                {/* Unlimited Stock Checkbox */}
                <div className="flex items-center gap-3 p-4 bg-forest/10 rounded-xl mb-6">
                  <input
                    type="checkbox"
                    id="unlimitedStock"
                    checked={formData.unlimitedStock}
                    onChange={(e) => setFormData((prev) => ({ ...prev, unlimitedStock: e.target.checked }))}
                    className="w-5 h-5 rounded accent-forest"
                  />
                  <label htmlFor="unlimitedStock" className="font-medium text-espresso flex items-center gap-2 cursor-pointer">
                    <i className="fas fa-infinity text-forest"></i>
                    Stock illimite
                  </label>
                  <span className="text-sm text-muted ml-auto">
                    (Affichera &quot;Plus de 100 en stock&quot; sur le site)
                  </span>
                </div>

                {!formData.unlimitedStock && (
                  <>
                    <p className="text-sm text-muted mb-4">
                      Entrez le stock total en grammes. Les disponibilites par conditionnement seront calculees automatiquement.
                    </p>

                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-espresso mb-2">
                          Stock total en grammes
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            step="100"
                            value={stockGrams}
                            onChange={(e) => setStockGrams(Math.max(0, Number(e.target.value)))}
                            className="w-full px-4 py-3 pr-12 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest text-lg font-bold"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted font-medium">g</span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted mb-1">Soit</p>
                        <p className="text-2xl font-bold text-forest">{(stockGrams / 1000).toFixed(1)} kg</p>
                      </div>
                    </div>
                  </>
                )}

                {/* Calculated availability per weight */}
                {formData.unlimitedStock ? (
                  <div className="bg-forest/10 rounded-xl p-6 text-center">
                    <i className="fas fa-infinity text-4xl text-forest mb-3"></i>
                    <p className="font-semibold text-espresso">Stock illimite active</p>
                    <p className="text-sm text-muted">Le site affichera &quot;Plus de 100 en stock&quot;</p>
                  </div>
                ) : (
                <div className="bg-crema rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-espresso mb-3 flex items-center gap-2">
                    <i className="fas fa-calculator text-caramel"></i>
                    Disponibilite calculee par conditionnement
                  </h4>
                  {availableWeights.length === 0 ? (
                    <p className="text-sm text-muted text-center py-4">Aucun conditionnement configuré</p>
                  ) : (
                    <div className={`grid gap-3 ${availableWeights.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
                      {availableWeights.map(({ weight }) => {
                        const config = packagingConfigs[weight];
                        if (!config) return null;
                        const calculatedStock = getCalculatedStock(weight);
                        const isLowStock = calculatedStock > 0 && calculatedStock <= 10;
                        const isOutOfStock = calculatedStock === 0;

                        return (
                          <div
                            key={weight}
                            className={`text-center p-3 rounded-lg ${
                              !config.enabled
                                ? 'bg-gray-100 opacity-50'
                                : isOutOfStock
                                ? 'bg-error/10'
                                : isLowStock
                                ? 'bg-warning/10'
                                : 'bg-success/10'
                            }`}
                          >
                            <p className="text-sm font-medium text-espresso">{weight}</p>
                            <p className={`text-xl font-bold ${
                              !config.enabled
                                ? 'text-muted'
                                : isOutOfStock
                                ? 'text-error'
                                : isLowStock
                                ? 'text-warning'
                                : 'text-success'
                            }`}>
                              {calculatedStock}
                            </p>
                            <p className="text-xs text-muted">unités</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}
              </div>
            </div>

            {/* Packaging Configurations */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-caramel px-6 py-4 flex items-center justify-between">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-boxes"></i>
                  Conditionnements
                </h2>
                <button
                  onClick={handleOpenAddWeightModal}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                >
                  <i className="fas fa-plus"></i>
                  Ajouter un grammage
                </button>
              </div>
              <div className="p-6">
                <p className="text-sm text-muted mb-6">
                  Configurez le prix et la disponibilité pour chaque conditionnement.
                </p>

                {availableWeights.length === 0 ? (
                  <div className="text-center py-8 text-muted">
                    <i className="fas fa-box-open text-4xl mb-3 opacity-50"></i>
                    <p>Aucun conditionnement configuré pour ce produit.</p>
                    <button
                      onClick={handleOpenAddWeightModal}
                      className="mt-4 px-6 py-3 bg-caramel hover:bg-copper text-white rounded-xl font-medium transition-all inline-flex items-center gap-2"
                    >
                      <i className="fas fa-plus"></i>
                      Ajouter un grammage
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {availableWeights.map(({ weight, variantId }) => {
                      const config = packagingConfigs[weight];
                      if (!config) return null;
                      const calculatedStock = getCalculatedStock(weight);
                      return (
                        <div
                          key={weight}
                          className={`border-2 rounded-2xl p-5 transition-all ${
                            config.enabled
                              ? 'border-caramel/30 bg-white'
                              : 'border-border bg-crema/50 opacity-75'
                          }`}
                        >
                          {/* Header */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                config.enabled ? 'bg-caramel/10' : 'bg-gray-100'
                              }`}>
                                <i className={`fas fa-box text-xl ${config.enabled ? 'text-caramel' : 'text-gray-400'}`}></i>
                              </div>
                              <div>
                                <h3 className="font-bold text-espresso text-lg">{weight}</h3>
                                <p className="text-sm text-muted">{formatWeightLabel(weight)}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <label className="flex items-center gap-3 cursor-pointer">
                                <span className={`text-sm font-medium ${config.enabled ? 'text-success' : 'text-muted'}`}>
                                  {config.enabled ? 'Activé' : 'Désactivé'}
                                </span>
                                <div
                                  className={`relative w-14 h-7 rounded-full transition-colors ${
                                    config.enabled ? 'bg-success' : 'bg-gray-300'
                                  }`}
                                  onClick={() => updatePackagingConfig(weight, { enabled: !config.enabled })}
                                >
                                  <div
                                    className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                      config.enabled ? 'translate-x-8' : 'translate-x-1'
                                    }`}
                                  />
                                </div>
                              </label>
                              {variantId > 0 && (
                                <button
                                  onClick={() => handleDeleteVariant(variantId, weight)}
                                  disabled={deletingVariantId === variantId}
                                  className="w-8 h-8 rounded-lg bg-error/10 text-error hover:bg-error hover:text-white transition-all flex items-center justify-center disabled:opacity-50"
                                  title="Supprimer ce conditionnement"
                                >
                                  {deletingVariantId === variantId ? (
                                    <div className="w-4 h-4 border-2 border-error/30 border-t-error rounded-full animate-spin"></div>
                                  ) : (
                                    <i className="fas fa-trash text-xs"></i>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Content */}
                          <div className={`${!config.enabled ? 'pointer-events-none' : ''}`}>
                            {/* Price */}
                            <div>
                              <label className="block text-sm font-medium text-espresso mb-2">
                                Prix de vente
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={config.price}
                                  onChange={(e) => updatePackagingConfig(weight, { price: e.target.value })}
                                  className="w-full px-4 py-3 pr-10 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                                  disabled={!config.enabled}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted font-bold">€</span>
                              </div>
                            </div>
                          </div>

                          {/* Stock status */}
                          {config.enabled && (
                            <div className="mt-3 flex items-center gap-2">
                              {calculatedStock > 0 ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-success/10 text-success">
                                  <i className="fas fa-check-circle"></i>
                                  En stock ({calculatedStock} unités)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-error/10 text-error">
                                  <i className="fas fa-times-circle"></i>
                                  Rupture de stock
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Coffee Details */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-mug-hot"></i>
                  Caractéristiques du café
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Région / Origine
                    </label>
                    <input
                      type="text"
                      value={formData.region}
                      onChange={(e) => setFormData((prev) => ({ ...prev, region: e.target.value }))}
                      placeholder="Ex: Éthiopie, Colombie..."
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Variété
                    </label>
                    <input
                      type="text"
                      value={formData.variety}
                      onChange={(e) => setFormData((prev) => ({ ...prev, variety: e.target.value }))}
                      placeholder="Ex: Arabica, Robusta..."
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Procédé
                    </label>
                    <input
                      type="text"
                      value={formData.process}
                      onChange={(e) => setFormData((prev) => ({ ...prev, process: e.target.value }))}
                      placeholder="Ex: Lavé, Nature, Honey..."
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Altitude
                    </label>
                    <input
                      type="text"
                      value={formData.altitude}
                      onChange={(e) => setFormData((prev) => ({ ...prev, altitude: e.target.value }))}
                      placeholder="Ex: 1500-2000m"
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Intensité: {formData.intensity}/10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.intensity}
                    onChange={(e) => setFormData((prev) => ({ ...prev, intensity: Number(e.target.value) }))}
                    className="w-full h-2 bg-crema rounded-lg appearance-none cursor-pointer accent-caramel"
                  />
                  <div className="flex justify-between text-xs text-muted mt-1">
                    <span>Léger</span>
                    <span>Intense</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-espresso mb-2">
                    Notes aromatiques
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.flavorNotes.map((note, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-caramel/10 text-caramel rounded-full text-sm"
                      >
                        {note}
                        <button
                          onClick={() => handleRemoveFlavorNote(index)}
                          className="hover:text-error"
                        >
                          <i className="fas fa-times text-xs"></i>
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFlavorNote}
                      onChange={(e) => setNewFlavorNote(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFlavorNote())}
                      placeholder="Ajouter une note..."
                      className="flex-1 px-4 py-2 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel text-sm"
                    />
                    <button
                      onClick={handleAddFlavorNote}
                      className="px-4 py-2 bg-caramel text-white rounded-xl hover:bg-copper transition-colors"
                    >
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer mt-3 p-3 bg-caramel/10 rounded-lg">
                    <input
                      type="checkbox"
                      checked={formData.showFlavorNotes}
                      onChange={(e) => setFormData((prev) => ({ ...prev, showFlavorNotes: e.target.checked }))}
                      className="w-4 h-4 rounded accent-caramel"
                    />
                    <span className="text-sm text-espresso">
                      <i className="fas fa-eye mr-2 text-caramel"></i>
                      Afficher sur la fiche produit
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Coffee-specific: Torréfaction */}
            {product?.type === 'coffee' && (
              <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
                <div className="bg-amber-600 px-6 py-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <i className="fas fa-fire"></i>
                    Torréfaction
                  </h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Date de torréfaction
                      </label>
                      <input
                        type="date"
                        value={formData.roastDate}
                        onChange={(e) => setFormData((prev) => ({ ...prev, roastDate: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Niveau de torréfaction
                      </label>
                      <select
                        value={formData.roastLevel}
                        onChange={(e) => setFormData((prev) => ({ ...prev, roastLevel: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                      >
                        <option value="">Sélectionner...</option>
                        {Object.entries(ROAST_LEVEL_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Roast Profile */}
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-3">
                      Profil de torréfaction
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { key: 'acidity', label: 'Acidité', icon: 'fa-lemon' },
                        { key: 'body', label: 'Corps', icon: 'fa-weight-hanging' },
                        { key: 'bitterness', label: 'Amertume', icon: 'fa-pepper-hot' },
                        { key: 'sweetness', label: 'Douceur', icon: 'fa-candy-cane' },
                      ].map(({ key, label, icon }) => (
                        <div key={key} className="bg-crema/50 p-3 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-espresso flex items-center gap-2">
                              <i className={`fas ${icon} text-amber-600`}></i>
                              {label}
                            </span>
                            <span className="text-sm font-bold text-amber-600">
                              {formData.roastProfile[key as keyof typeof formData.roastProfile]}/10
                            </span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={formData.roastProfile[key as keyof typeof formData.roastProfile]}
                            onChange={(e) => setFormData((prev) => ({
                              ...prev,
                              roastProfile: { ...prev.roastProfile, [key]: Number(e.target.value) }
                            }))}
                            className="w-full h-2 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Moutures recommandées */}
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Moutures recommandées
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['espresso', 'filter', 'french_press', 'moka', 'aeropress', 'cold_brew'].map((grind) => (
                        <button
                          key={grind}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              recommendedGrind: prev.recommendedGrind.includes(grind)
                                ? prev.recommendedGrind.filter(g => g !== grind)
                                : [...prev.recommendedGrind, grind]
                            }));
                          }}
                          className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            formData.recommendedGrind.includes(grind)
                              ? 'bg-amber-600 text-white'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          {grind === 'espresso' ? 'Espresso' :
                           grind === 'filter' ? 'Filtre' :
                           grind === 'french_press' ? 'Piston' :
                           grind === 'moka' ? 'Moka' :
                           grind === 'aeropress' ? 'AeroPress' :
                           'Cold Brew'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Méthodes d'infusion */}
                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Méthodes de préparation recommandées
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(BREWING_METHOD_LABELS).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              brewingMethods: prev.brewingMethods.includes(key)
                                ? prev.brewingMethods.filter(m => m !== key)
                                : [...prev.brewingMethods, key]
                            }));
                          }}
                          className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            formData.brewingMethods.includes(key)
                              ? 'bg-caramel text-white'
                              : 'bg-crema text-muted hover:bg-caramel/10'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Single Origin */}
                  <div className="flex items-center gap-3 p-4 bg-caramel/10 rounded-xl">
                    <input
                      type="checkbox"
                      id="singleOrigin"
                      checked={formData.isSingleOrigin}
                      onChange={(e) => setFormData((prev) => ({ ...prev, isSingleOrigin: e.target.checked }))}
                      className="w-5 h-5 rounded accent-caramel"
                    />
                    <label htmlFor="singleOrigin" className="font-medium text-espresso flex items-center gap-2 cursor-pointer">
                      <i className="fas fa-gem text-caramel"></i>
                      Single Origin (Origine unique)
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Tea-specific fields */}
            {product?.type === 'tea' && (
              <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
                <div className="bg-tea px-6 py-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <i className="fas fa-leaf"></i>
                    Infusion & Caractéristiques du thé
                  </h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Type de thé
                      </label>
                      <select
                        value={formData.teaType}
                        onChange={(e) => setFormData((prev) => ({ ...prev, teaType: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea"
                      >
                        <option value="">Sélectionner...</option>
                        {Object.entries(TEA_TYPE_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Niveau de theine
                      </label>
                      <select
                        value={formData.caffeineLevel}
                        onChange={(e) => setFormData((prev) => ({ ...prev, caffeineLevel: e.target.value }))}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea"
                      >
                        <option value="">Selectionner...</option>
                        {Object.entries(CAFFEINE_LEVEL_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        <i className="fas fa-thermometer-half mr-1 text-tea"></i>
                        Température (°C)
                      </label>
                      <input
                        type="number"
                        min="50"
                        max="100"
                        value={formData.brewingTemperature || ''}
                        onChange={(e) => setFormData((prev) => ({ ...prev, brewingTemperature: e.target.value ? Number(e.target.value) : null }))}
                        placeholder="Ex: 80"
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        <i className="fas fa-clock mr-1 text-tea"></i>
                        Temps d&apos;infusion
                      </label>
                      <input
                        type="text"
                        value={formData.brewingTime || ''}
                        onChange={(e) => setFormData((prev) => ({ ...prev, brewingTime: e.target.value }))}
                        placeholder="Ex: 3-5 min"
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        <i className="fas fa-redo mr-1 text-tea"></i>
                        Réinfusions
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={formData.reinfusionCount || ''}
                        onChange={(e) => setFormData((prev) => ({ ...prev, reinfusionCount: e.target.value ? Number(e.target.value) : null }))}
                        placeholder="Ex: 3"
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-espresso mb-2">
                      Moments ideaux
                      <span className="ml-2 text-xs font-normal text-muted">(Selection multiple possible)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(IDEAL_MOMENT_LABELS).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              idealMoments: prev.idealMoments.includes(key)
                                ? prev.idealMoments.filter(m => m !== key)
                                : [...prev.idealMoments, key]
                            }));
                          }}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                            formData.idealMoments.includes(key)
                              ? 'bg-blue-600 text-white'
                              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Collapsible section: Informations complémentaires */}
                  <div className="border border-tea/20 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsInfoCompOpen(!isInfoCompOpen)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-tea/5 hover:bg-tea/10 transition-colors"
                    >
                      <span className="font-medium text-espresso flex items-center gap-2">
                        <i className="fas fa-info-circle text-tea"></i>
                        Informations complémentaires
                        <span className="text-xs font-normal text-muted">(optionnel)</span>
                      </span>
                      <i className={`fas fa-chevron-${isInfoCompOpen ? 'up' : 'down'} text-tea transition-transform`}></i>
                    </button>

                    {isInfoCompOpen && (
                      <div className="p-4 space-y-4 border-t border-tea/20">
                        {/* Visibility toggles for Astringence/Corps */}
                        <div className="flex items-center gap-6 p-4 bg-tea/10 rounded-xl">
                          <span className="text-sm font-medium text-espresso">
                            <i className="fas fa-eye mr-2 text-tea"></i>
                            Afficher sur la fiche produit :
                          </span>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.showAstringency}
                              onChange={(e) => setFormData((prev) => ({ ...prev, showAstringency: e.target.checked }))}
                              className="w-4 h-4 rounded accent-tea"
                            />
                            <span className="text-sm text-espresso">Astringence</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.showBody}
                              onChange={(e) => setFormData((prev) => ({ ...prev, showBody: e.target.checked }))}
                              className="w-4 h-4 rounded accent-tea"
                            />
                            <span className="text-sm text-espresso">Corps</span>
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-espresso mb-2">
                              Astringence: {formData.astringency || 5}/10
                            </label>
                            <input
                              type="range"
                              min="1"
                              max="10"
                              value={formData.astringency || 5}
                              onChange={(e) => setFormData((prev) => ({ ...prev, astringency: Number(e.target.value) }))}
                              className="w-full h-2 bg-tea/20 rounded-lg appearance-none cursor-pointer accent-tea"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-espresso mb-2">
                              Corps: {formData.body || 5}/10
                            </label>
                            <input
                              type="range"
                              min="1"
                              max="10"
                              value={formData.body || 5}
                              onChange={(e) => setFormData((prev) => ({ ...prev, body: Number(e.target.value) }))}
                              className="w-full h-2 bg-tea/20 rounded-lg appearance-none cursor-pointer accent-tea"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-2">
                            Type de feuille
                          </label>
                          <div className="flex gap-2">
                            {[
                              { key: 'whole', label: 'Entière' },
                              { key: 'broken', label: 'Brisée' },
                              { key: 'powder', label: 'Poudre' },
                            ].map(({ key, label }) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setFormData((prev) => ({ ...prev, leafType: key }))}
                                className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                                  formData.leafType === key
                                    ? 'bg-tea text-white'
                                    : 'bg-tea/10 text-tea hover:bg-tea/20'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-2">
                            Conseils d&apos;infusion
                          </label>
                          <textarea
                            value={formData.brewingTips}
                            onChange={(e) => setFormData((prev) => ({ ...prev, brewingTips: e.target.value }))}
                            rows={3}
                            placeholder="Ex: Laisser refroidir l'eau quelques instants avant de verser..."
                            className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-2">
                            Terroir
                          </label>
                          <textarea
                            value={formData.terroir}
                            onChange={(e) => setFormData((prev) => ({ ...prev, terroir: e.target.value }))}
                            rows={2}
                            placeholder="Ex: Cultivé sur les pentes du Mont Fuji, à 800m d'altitude..."
                            className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-tea/30 focus:border-tea resize-none"
                          />
                          <label className="flex items-center gap-2 cursor-pointer mt-3 p-3 bg-tea/10 rounded-lg">
                            <input
                              type="checkbox"
                              checked={formData.showTerroir}
                              onChange={(e) => setFormData((prev) => ({ ...prev, showTerroir: e.target.checked }))}
                              className="w-4 h-4 rounded accent-tea"
                            />
                            <span className="text-sm text-espresso">
                              <i className="fas fa-eye mr-2 text-tea"></i>
                              Afficher sur la fiche produit
                            </span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Certifications */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-green-600 px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-certificate"></i>
                  Certifications
                </h2>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap gap-3">
                  {Object.entries(CERTIFICATION_LABELS).map(([key, { label, icon }]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          certifications: prev.certifications.includes(key)
                            ? prev.certifications.filter(c => c !== key)
                            : [...prev.certifications, key]
                        }));
                      }}
                      className={`px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                        formData.certifications.includes(key)
                          ? 'bg-green-600 text-white shadow-md'
                          : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      <span className="text-lg">{icon}</span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-images"></i>
                  Images
                </h2>
              </div>
              <div className="p-6">
                <p className="text-sm text-muted mb-4">
                  <i className="fas fa-arrows-alt mr-2"></i>
                  Glissez-déposez les images pour les réorganiser. La première image sera l&apos;image principale.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {formData.images.map((image, index) => {
                    // Check if image is from localhost (needs unoptimized)
                    const isLocalImage = image.includes('localhost');
                    return (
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
                        {isLocalImage ? (
                          // Use regular img for localhost images to avoid Next.js optimization issues in Docker
                          <img
                            src={image}
                            alt={`Image ${index + 1}`}
                            className="object-contain w-full h-full p-2 pointer-events-none"
                          />
                        ) : (
                          <Image
                            src={image}
                            alt={`Image ${index + 1}`}
                            width={150}
                            height={150}
                            className="object-contain w-full h-full p-2 pointer-events-none"
                          />
                        )}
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
                  );
                  })}
                </div>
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
                    onDragEnter={handleFileDragEnter}
                    onDragLeave={handleFileDragLeave}
                    onDragOver={handleFileDragOver}
                    onDrop={handleFileDrop}
                    className={`flex-1 px-4 py-6 border-2 border-dashed rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                      uploading
                        ? 'opacity-50 pointer-events-none border-border'
                        : isDraggingFile
                          ? 'border-caramel bg-caramel/10 scale-[1.02]'
                          : 'border-border hover:border-caramel hover:bg-caramel/5'
                    }`}
                  >
                    {uploading ? (
                      <>
                        <div className="w-8 h-8 border-3 border-caramel/30 border-t-caramel rounded-full animate-spin"></div>
                        <span className="text-muted font-medium">Upload en cours...</span>
                      </>
                    ) : isDraggingFile ? (
                      <>
                        <i className="fas fa-cloud-download-alt text-caramel text-3xl animate-bounce"></i>
                        <span className="text-caramel font-semibold">Déposez l&apos;image ici</span>
                      </>
                    ) : (
                      <>
                        <i className="fas fa-cloud-upload-alt text-caramel text-2xl"></i>
                        <div className="text-center">
                          <span className="text-espresso font-medium">Cliquez ou glissez une image ici</span>
                          <p className="text-xs text-muted mt-1">JPG, PNG, GIF, WEBP (max 5MB)</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Preview */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-caramel px-6 py-4">
                <h2 className="font-semibold text-white">Aperçu</h2>
              </div>
              <div className="p-6">
                <div className="aspect-square rounded-xl overflow-hidden bg-crema mb-4">
                  {formData.images.length > 0 ? (
                    formData.images[0].includes('localhost') ? (
                      <img
                        src={formData.images[0]}
                        alt={formData.name}
                        className="object-contain w-full h-full p-4"
                      />
                    ) : (
                      <Image
                        src={formData.images[0]}
                        alt={formData.name}
                        width={300}
                        height={300}
                        className="object-contain w-full h-full p-4"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <i className="fas fa-mug-hot text-5xl text-muted/30"></i>
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-espresso mb-1 line-clamp-2">
                  {formData.name || 'Nom du produit'}
                </h3>
                <p className="text-sm text-muted line-clamp-2 mb-3">
                  {formData.description || 'Description...'}
                </p>
                {availableWeights.length > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-caramel">
                      {(() => {
                        const smallest = availableWeights.reduce((min, w) => w.weightInGrams < min.weightInGrams ? w : min);
                        return packagingConfigs[smallest.weight]?.price || '0.00';
                      })()}€
                    </span>
                    <span className="text-xs text-muted">
                      /{availableWeights.reduce((min, w) => w.weightInGrams < min.weightInGrams ? w : min).weight}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted">Aucun prix configuré</p>
                )}
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-euro-sign"></i>
                  Récapitulatif des prix
                </h2>
              </div>
              <div className="p-6">
                {availableWeights.length === 0 ? (
                  <p className="text-sm text-muted text-center">Aucun conditionnement</p>
                ) : (
                  <div className="space-y-3">
                    {availableWeights.map(({ weight }) => {
                      const config = packagingConfigs[weight];
                      if (!config) return null;
                      return (
                        <div
                          key={weight}
                          className={`flex justify-between items-center py-2 border-b border-border last:border-0 ${
                            !config.enabled ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${config.enabled ? 'text-espresso' : 'text-muted line-through'}`}>
                              {weight}
                            </span>
                            {!config.enabled && (
                              <span className="text-xs bg-error/10 text-error px-2 py-0.5 rounded">OFF</span>
                            )}
                          </div>
                          <span className={`font-bold ${config.enabled ? 'text-caramel' : 'text-muted'}`}>
                            {config.price}€
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Stock Summary */}
            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <div className="bg-espresso px-6 py-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-warehouse"></i>
                  Récapitulatif des stocks
                </h2>
              </div>
              <div className="p-6">
                {/* Global stock */}
                <div className="mb-4 pb-4 border-b-2 border-forest/20">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-forest">Stock global</span>
                    <span className="font-bold text-forest text-lg">
                      {stockGrams}g <span className="text-sm font-normal text-muted">({(stockGrams / 1000).toFixed(1)} kg)</span>
                    </span>
                  </div>
                </div>
                {availableWeights.length === 0 ? (
                  <p className="text-sm text-muted text-center">Aucun conditionnement</p>
                ) : (
                  <div className="space-y-3">
                    {availableWeights.map(({ weight }) => {
                      const config = packagingConfigs[weight];
                      if (!config) return null;
                      const calculatedStock = getCalculatedStock(weight);
                      const isLowStock = calculatedStock > 0 && calculatedStock <= 10;
                      const isOutOfStock = calculatedStock === 0;

                      return (
                        <div
                          key={weight}
                          className={`flex justify-between items-center py-2 border-b border-border last:border-0 ${
                            !config.enabled ? 'opacity-50' : ''
                          }`}
                        >
                          <span className={`font-medium ${config.enabled ? 'text-espresso' : 'text-muted'}`}>
                            {weight}
                          </span>
                          <span
                            className={`font-bold ${
                              !config.enabled
                                ? 'text-muted'
                                : isOutOfStock
                                ? 'text-error'
                                : isLowStock
                                ? 'text-warning'
                                : 'text-success'
                            }`}
                          >
                            {calculatedStock} unités
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full px-6 py-4 bg-caramel text-white rounded-2xl font-bold text-lg hover:bg-copper transition-colors shadow-soft flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <i className="fas fa-save"></i>
                  Enregistrer les modifications
                </>
              )}
            </button>
          </div>
        </div>

        {/* Add Weight Variant Modal */}
        {showAddWeightModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-strong w-full max-w-md mx-4 overflow-hidden">
              <div className="bg-caramel px-6 py-4 flex items-center justify-between">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <i className="fas fa-plus"></i>
                  Ajouter un grammage
                </h3>
                <button
                  onClick={() => setShowAddWeightModal(false)}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <div className="p-6 space-y-4">
                {allWeightOptions.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <i className="fas fa-info-circle text-2xl mb-2"></i>
                    <p>Tous les grammages disponibles sont déjà utilisés par ce produit.</p>
                    <p className="text-sm mt-2">
                      Vous pouvez créer de nouveaux grammages depuis{' '}
                      <a href="/admin/weights" className="text-caramel hover:underline">
                        la gestion des grammages
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Grammage *
                      </label>
                      <select
                        value={newVariantWeightId || ''}
                        onChange={(e) => setNewVariantWeightId(Number(e.target.value) || null)}
                        className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                      >
                        <option value="">Sélectionner un grammage...</option>
                        {allWeightOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label} ({opt.weightInGrams}g)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-espresso mb-2">
                        Prix de vente *
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={newVariantPrice}
                          onChange={(e) => setNewVariantPrice(e.target.value)}
                          placeholder="0.00"
                          className="w-full px-4 py-3 pr-10 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-caramel/30 focus:border-caramel"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted font-bold">€</span>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setShowAddWeightModal(false)}
                        className="flex-1 px-4 py-3 bg-crema text-espresso rounded-xl font-medium hover:bg-border transition-colors"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleAddVariant}
                        disabled={addingVariant || !newVariantWeightId || !newVariantPrice}
                        className="flex-1 px-4 py-3 bg-caramel text-white rounded-xl font-medium hover:bg-copper transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {addingVariant ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Ajout...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-plus"></i>
                            Ajouter
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
