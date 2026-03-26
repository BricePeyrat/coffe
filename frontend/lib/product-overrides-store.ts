'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Store pour les modifications locales des produits
// Les modifications sont persistées dans localStorage et fusionnées avec les données API

// Configuration d'un conditionnement
export interface PackagingConfig {
  price: string;        // Prix pour ce conditionnement
  stockQuantity: number; // Stock pour ce conditionnement
  enabled: boolean;      // Si ce conditionnement est disponible à la vente
}

// Type dynamique pour les poids - n'importe quelle string valide
export type PackagingWeight = string;

// Multiplicateurs par défaut (fallback legacy)
export const DEFAULT_PACKAGING_MULTIPLIERS: Record<string, number> = {
  '250g': 1,
  '500g': 1.9,
  '1kg': 3.6,
};

export interface ProductOverride {
  id: number;
  name?: string;
  description?: string;
  longDescription?: string;
  // Ancien système (conservé pour compatibilité)
  basePrice?: string;
  finalPrice?: string;
  stockQuantity?: number;
  inStock?: boolean;
  // Nouveau système par conditionnement - Record<string, PackagingConfig> pour supporter tout poids
  packagingConfigs?: Record<string, PackagingConfig>;
  // Autres champs
  images?: string[];
  flavorNotes?: string[];
  region?: string;
  variety?: string;
  process?: string;
  altitude?: string;
  intensity?: number;
}

interface ProductOverridesState {
  overrides: Record<number, ProductOverride>;
  getOverride: (productId: number) => ProductOverride | undefined;
  setOverride: (productId: number, override: Partial<ProductOverride>) => void;
  clearOverride: (productId: number) => void;
  clearAllOverrides: () => void;
  hasOverride: (productId: number) => boolean;
  // Helpers pour les conditionnements
  getPackagingConfig: (productId: number, weight: string) => PackagingConfig | undefined;
  setPackagingConfig: (productId: number, weight: string, config: Partial<PackagingConfig>) => void;
  isPackagingEnabled: (productId: number, weight: string) => boolean;
  // Gestion du stock
  decrementStock: (productId: number, weight: string, quantity: number) => void;
}

// Créer la config par défaut pour un prix de base donné
// Cette fonction est maintenant utilisée seulement pour les fallbacks
export function createDefaultPackagingConfigs(basePrice: string): Record<string, PackagingConfig> {
  const price = parseFloat(basePrice) || 0;
  return {
    '250g': {
      price: price.toFixed(2),
      stockQuantity: 100,
      enabled: true,
    },
    '500g': {
      price: (price * DEFAULT_PACKAGING_MULTIPLIERS['500g']).toFixed(2),
      stockQuantity: 100,
      enabled: true,
    },
    '1kg': {
      price: (price * DEFAULT_PACKAGING_MULTIPLIERS['1kg']).toFixed(2),
      stockQuantity: 100,
      enabled: true,
    },
  };
}

// Créer des configs à partir des variants du produit
export function createPackagingConfigsFromVariants(
  variants: Array<{ weight: string; price: string; enabled: boolean; availableQuantity?: number }>
): Record<string, PackagingConfig> {
  const configs: Record<string, PackagingConfig> = {};
  for (const variant of variants) {
    configs[variant.weight] = {
      price: variant.price,
      stockQuantity: variant.availableQuantity ?? 0,
      enabled: variant.enabled,
    };
  }
  return configs;
}

export const useProductOverridesStore = create<ProductOverridesState>()(
  persist(
    (set, get) => ({
      overrides: {},

      getOverride: (productId: number) => {
        return get().overrides[productId];
      },

      setOverride: (productId: number, override: Partial<ProductOverride>) => {
        set((state) => ({
          overrides: {
            ...state.overrides,
            [productId]: {
              ...state.overrides[productId],
              id: productId,
              ...override,
            },
          },
        }));
      },

      clearOverride: (productId: number) => {
        set((state) => {
          const newOverrides = { ...state.overrides };
          delete newOverrides[productId];
          return { overrides: newOverrides };
        });
      },

      clearAllOverrides: () => {
        set({ overrides: {} });
      },

      hasOverride: (productId: number) => {
        return !!get().overrides[productId];
      },

      getPackagingConfig: (productId: number, weight: string) => {
        const override = get().overrides[productId];
        return override?.packagingConfigs?.[weight];
      },

      setPackagingConfig: (productId: number, weight: string, config: Partial<PackagingConfig>) => {
        set((state) => {
          const currentOverride = state.overrides[productId] || { id: productId };
          const currentConfigs = currentOverride.packagingConfigs || {};
          const currentConfig = currentConfigs[weight] || { price: '0', stockQuantity: 0, enabled: true };

          return {
            overrides: {
              ...state.overrides,
              [productId]: {
                ...currentOverride,
                packagingConfigs: {
                  ...currentConfigs,
                  [weight]: {
                    ...currentConfig,
                    ...config,
                  },
                },
              },
            },
          };
        });
      },

      isPackagingEnabled: (productId: number, weight: string) => {
        const config = get().getPackagingConfig(productId, weight);
        // Par défaut, tous les conditionnements sont activés
        return config?.enabled ?? true;
      },

      decrementStock: (productId: number, weight: string, quantity: number) => {
        set((state) => {
          const currentOverride = state.overrides[productId] || { id: productId };
          const currentConfigs = currentOverride.packagingConfigs || {};
          const currentConfig = currentConfigs[weight] || { price: '0', stockQuantity: 100, enabled: true };

          const newStock = Math.max(0, currentConfig.stockQuantity - quantity);

          return {
            overrides: {
              ...state.overrides,
              [productId]: {
                ...currentOverride,
                packagingConfigs: {
                  ...currentConfigs,
                  [weight]: {
                    ...currentConfig,
                    stockQuantity: newStock,
                  },
                },
              },
            },
          };
        });
      },
    }),
    {
      name: 'product-overrides-storage',
    }
  )
);

// Helper pour fusionner les données API avec les overrides locaux
export function mergeProductWithOverride<T extends { id: number }>(
  product: T,
  override: ProductOverride | undefined
): T {
  if (!override) return product;

  return {
    ...product,
    ...Object.fromEntries(
      Object.entries(override).filter(([_, value]) => value !== undefined)
    ),
  } as T;
}

// Helper pour obtenir le prix d'un conditionnement
export function getPackagingPrice(
  basePrice: string,
  weight: string,
  override?: ProductOverride
): string {
  // Si on a une config spécifique pour ce conditionnement
  if (override?.packagingConfigs?.[weight]) {
    return override.packagingConfigs[weight].price;
  }

  // Sinon, utiliser le prix de base avec le multiplicateur (si disponible)
  const price = parseFloat(override?.basePrice || basePrice) || 0;
  const multiplier = DEFAULT_PACKAGING_MULTIPLIERS[weight] ?? 1;
  return (price * multiplier).toFixed(2);
}

// Helper pour obtenir le stock d'un conditionnement
export function getPackagingStock(
  defaultStock: number,
  weight: string,
  override?: ProductOverride
): number {
  // Si on a une config spécifique pour ce conditionnement
  if (override?.packagingConfigs?.[weight]) {
    return override.packagingConfigs[weight].stockQuantity;
  }

  // Sinon, utiliser le stock par défaut
  return override?.stockQuantity ?? defaultStock;
}

// Helper pour vérifier si un conditionnement est activé
// Note: Cette fonction vérifie uniquement le statut "enabled" des overrides.
// Le stock réel doit être vérifié via l'API (availableQuantity dans variants)
export function isPackagingAvailable(
  weight: string,
  override?: ProductOverride
): boolean {
  // Si on a une config spécifique pour ce conditionnement, vérifier uniquement si enabled
  if (override?.packagingConfigs?.[weight]) {
    return override.packagingConfigs[weight].enabled !== false;
  }

  // Par défaut, le conditionnement est disponible
  return true;
}
