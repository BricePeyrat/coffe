import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from './api';

interface FavoritesState {
  items: Product[];

  // Actions
  addFavorite: (product: Product) => void;
  removeFavorite: (productId: number) => void;
  toggleFavorite: (product: Product) => void;
  clearFavorites: () => void;

  // Getters
  isFavorite: (productId: number) => boolean;
  getFavoritesCount: () => number;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      addFavorite: (product) => {
        set((state) => {
          if (state.items.some((item) => item.id === product.id)) {
            return state; // Already in favorites
          }
          return {
            items: [...state.items, product],
          };
        });
      },

      removeFavorite: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },

      toggleFavorite: (product) => {
        const isFav = get().isFavorite(product.id);
        if (isFav) {
          get().removeFavorite(product.id);
        } else {
          get().addFavorite(product);
        }
      },

      clearFavorites: () => {
        set({ items: [] });
      },

      isFavorite: (productId) => {
        return get().items.some((item) => item.id === productId);
      },

      getFavoritesCount: () => {
        return get().items.length;
      },
    }),
    {
      name: 'favorites-storage',
    }
  )
);
