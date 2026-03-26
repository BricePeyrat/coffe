import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from './api';

interface CompareState {
  products: Product[];
  maxProducts: number;
  addProduct: (product: Product) => boolean;
  removeProduct: (productId: number) => void;
  clearAll: () => void;
  isInCompare: (productId: number) => boolean;
  getCount: () => number;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      products: [],
      maxProducts: 4,

      addProduct: (product: Product) => {
        const { products, maxProducts } = get();

        // Check if already in compare
        if (products.some(p => p.id === product.id)) {
          return false;
        }

        // Check if max reached
        if (products.length >= maxProducts) {
          return false;
        }

        // Check if same type (can only compare same type)
        if (products.length > 0 && products[0].type !== product.type) {
          return false;
        }

        set({ products: [...products, product] });
        return true;
      },

      removeProduct: (productId: number) => {
        set(state => ({
          products: state.products.filter(p => p.id !== productId),
        }));
      },

      clearAll: () => {
        set({ products: [] });
      },

      isInCompare: (productId: number) => {
        return get().products.some(p => p.id === productId);
      },

      getCount: () => {
        return get().products.length;
      },
    }),
    {
      name: 'product-compare-storage',
    }
  )
);
