import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Product,
  CartItemFromAPI,
  addToCart as apiAddToCart,
  updateCartItem as apiUpdateCartItem,
  removeFromCart as apiRemoveFromCart,
  clearCartAPI,
  fetchCart,
  extendReservations,
  getStockForWeight,
} from './api';
import { useDisabledCategoriesStore } from './disabled-categories-store';

export interface CartItem {
  product: Product;
  quantity: number;
  weight: string;
  unitPrice: number;
  availableStock?: number;
}

interface CartState {
  items: CartItem[];
  promoCode: string | null;
  promoType: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift' | null;
  promoLabel: string | null;
  promoGiftProductId: number | null;
  discount: number;
  shippingCost: number;
  isLoading: boolean;
  error: string | null;
  reservationExpiresAt: string | null;

  // Actions
  addItem: (product: Product, quantity?: number, weight?: string) => Promise<{ success: boolean; error?: string }>;
  removeItem: (productId: number, weight: string) => Promise<void>;
  updateQuantity: (productId: number, weight: string, quantity: number) => Promise<{ success: boolean; error?: string }>;
  clearCart: () => Promise<void>;
  applyPromoCode: (payload: {
    code: string;
    type: 'percentage' | 'fixed' | 'free_shipping' | 'free_gift';
    discount: number;
    label: string;
    freeGiftProductId?: number | null;
  }) => void;
  removePromoCode: () => void;
  syncWithAPI: () => Promise<void>;
  extendReservation: () => Promise<void>;

  // Getters
  getItemCount: () => number;
  getSubtotal: () => number;
  getTotal: () => number;
  hasItem: (productId: number, weight?: string) => boolean;
  getAvailableStock: (productId: number, weight: string) => number | undefined;
}

// Helper to calculate price based on weight - now uses variant prices from product
export function calculatePriceForWeight(product: Product, weight: string): number {
  // First check if product has variants with this weight
  const stockInfo = getStockForWeight(product, weight);
  if (stockInfo) {
    return parseFloat(stockInfo.price);
  }

  // Fallback: calculate from base price with weight multiplier
  const basePrice = parseFloat(product.finalPrice || product.basePrice || '0');
  const match = weight.match(/(\d+)(g|kg)/i);
  if (match) {
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    const weightInGrams = unit === 'kg' ? value * 1000 : value;
    // Use 250g as base, calculate multiplier
    const multiplier = weightInGrams / 250;
    return basePrice * multiplier;
  }
  return basePrice;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      promoCode: null,
      promoType: null,
      promoLabel: null,
      promoGiftProductId: null,
      discount: 0,
      shippingCost: 0,
      isLoading: false,
      error: null,
      reservationExpiresAt: null,

      addItem: async (product, quantity = 1, weight) => {
        // Check if product category is disabled
        const { isProductTypeDisabled } = useDisabledCategoriesStore.getState();
        if (isProductTypeDisabled(product.type)) {
          const errorMessage = 'Cette catégorie de produit n\'est plus disponible';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }

        // If no weight provided, use the first variant weight or default to '250g'
        const defaultWeight = product.variants?.[0]?.weight || '250g';
        const actualWeight = weight || defaultWeight;

        set({ isLoading: true, error: null });

        try {
          const result = await apiAddToCart(product.id, actualWeight, quantity);

          if (!result.success) {
            const errorMessage = result.error?.message || result.error?.error || 'Erreur lors de l\'ajout au panier';
            set({ error: errorMessage, isLoading: false });
            return { success: false, error: errorMessage };
          }

          // Update local state from API response
          if (result.cart) {
            await get().syncWithAPI();
          } else {
            // Fallback: update local state optimistically
            const unitPrice = calculatePriceForWeight(product, actualWeight);
            set((state) => {
              const existingItem = state.items.find(
                (item) => item.product.id === product.id && item.weight === actualWeight
              );

              if (existingItem) {
                return {
                  items: state.items.map((item) =>
                    item.product.id === product.id && item.weight === actualWeight
                      ? { ...item, quantity: item.quantity + quantity }
                      : item
                  ),
                  isLoading: false,
                };
              }

              return {
                items: [...state.items, { product, quantity, weight: actualWeight, unitPrice }],
                isLoading: false,
              };
            });
          }

          return { success: true };
        } catch (error) {
          const errorMessage = 'Erreur de connexion au serveur';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      removeItem: async (productId, weight) => {
        set({ isLoading: true, error: null });

        try {
          await apiRemoveFromCart(productId, weight);

          set((state) => ({
            items: state.items.filter(
              (item) => !(item.product.id === productId && item.weight === weight)
            ),
            isLoading: false,
          }));
        } catch (error) {
          set({ error: 'Erreur lors de la suppression', isLoading: false });
        }
      },

      updateQuantity: async (productId, weight, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(productId, weight);
          return { success: true };
        }

        set({ isLoading: true, error: null });

        try {
          const result = await apiUpdateCartItem(productId, weight, quantity);

          if (!result.success) {
            const errorMessage = result.error?.message || result.error?.error || 'Erreur lors de la mise à jour';
            set({ error: errorMessage, isLoading: false });
            return { success: false, error: errorMessage };
          }

          set((state) => ({
            items: state.items.map((item) =>
              item.product.id === productId && item.weight === weight
                ? { ...item, quantity }
                : item
            ),
            isLoading: false,
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = 'Erreur de connexion au serveur';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      clearCart: async () => {
        set({ isLoading: true, error: null });

        try {
          await clearCartAPI();
          set({
            items: [],
            promoCode: null,
            promoType: null,
            promoLabel: null,
            promoGiftProductId: null,
            discount: 0,
            isLoading: false,
          });
        } catch (error) {
          // Still clear local cart even if API fails
          set({
            items: [],
            promoCode: null,
            promoType: null,
            promoLabel: null,
            promoGiftProductId: null,
            discount: 0,
            error: 'Erreur lors du vidage du panier',
            isLoading: false,
          });
        }
      },

      applyPromoCode: ({ code, type, discount, label, freeGiftProductId }) => {
        set({
          promoCode: code,
          promoType: type,
          promoLabel: label,
          discount,
          promoGiftProductId: freeGiftProductId ?? null,
        });
      },

      removePromoCode: () => {
        set({
          promoCode: null,
          promoType: null,
          promoLabel: null,
          discount: 0,
          promoGiftProductId: null,
        });
      },

      syncWithAPI: async () => {
        try {
          const cart = await fetchCart();

          // Convert API cart items to local format
          // Note: we need the full product data, so we keep existing items
          // and just update quantities and available stock
          set((state) => {
            const updatedItems = cart.items.map((apiItem: CartItemFromAPI) => {
              const existingItem = state.items.find(
                item => item.product.id === apiItem.productId && item.weight === apiItem.weight
              );

              if (existingItem) {
                return {
                  ...existingItem,
                  quantity: apiItem.quantity,
                  unitPrice: parseFloat(apiItem.price),
                  availableStock: apiItem.availableStock,
                };
              }

              // If no existing item, create a minimal one
              return {
                product: {
                  id: apiItem.productId,
                  name: apiItem.productName,
                  slug: apiItem.productSlug,
                  images: apiItem.productImages,
                } as Product,
                quantity: apiItem.quantity,
                weight: apiItem.weight,
                unitPrice: parseFloat(apiItem.price),
                availableStock: apiItem.availableStock,
              };
            });

            return { items: updatedItems };
          });
        } catch (error) {
          console.error('Failed to sync cart with API:', error);
        }
      },

      extendReservation: async () => {
        try {
          const result = await extendReservations();
          if (result.success && result.expiresAt) {
            set({ reservationExpiresAt: result.expiresAt });
          }
        } catch (error) {
          console.error('Failed to extend reservation:', error);
        }
      },

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (total, item) => total + item.unitPrice * item.quantity,
          0
        );
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = (subtotal * get().discount) / 100;
        const shippingCost = subtotal >= 50 ? 0 : get().shippingCost;

        return subtotal - discount + shippingCost;
      },

      hasItem: (productId, weight) => {
        if (weight) {
          return get().items.some(
            (item) => item.product.id === productId && item.weight === weight
          );
        }
        return get().items.some((item) => item.product.id === productId);
      },

      getAvailableStock: (productId, weight) => {
        const item = get().items.find(
          (item) => item.product.id === productId && item.weight === weight
        );
        return item?.availableStock;
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
