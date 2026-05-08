import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from './api';
import { useAuthStore } from './auth-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

interface FavoritesState {
  items: Product[];

  addFavorite: (product: Product) => Promise<void>;
  removeFavorite: (productId: number) => Promise<void>;
  toggleFavorite: (product: Product) => Promise<void>;
  clearFavorites: () => void;

  isFavorite: (productId: number) => boolean;
  getFavoritesCount: () => number;

  getLocalProductIds: () => number[];
  replaceFromServer: (items: Product[]) => void;
  hydrateFromServer: () => Promise<void>;
}

function authHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token;
  if (!token || token === 'demo-admin-token') return {};
  return { Authorization: `Bearer ${token}` };
}

function isAuthed(): boolean {
  const { isAuthenticated, token } = useAuthStore.getState();
  return isAuthenticated && !!token && token !== 'demo-admin-token';
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      addFavorite: async (product) => {
        if (get().items.some((i) => i.id === product.id)) return;
        set((s) => ({ items: [...s.items, product] }));

        if (isAuthed()) {
          try {
            const res = await fetch(`${API_URL}/favorites`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...authHeaders() },
              body: JSON.stringify({ productId: product.id }),
            });
            if (!res.ok && res.status !== 200) {
              set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }));
            }
          } catch {
            set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }));
          }
        }
      },

      removeFavorite: async (productId) => {
        const prev = get().items;
        if (!prev.some((i) => i.id === productId)) return;
        set((s) => ({ items: s.items.filter((i) => i.id !== productId) }));

        if (isAuthed()) {
          try {
            await fetch(`${API_URL}/favorites/${productId}`, {
              method: 'DELETE',
              headers: authHeaders(),
            });
          } catch {
            set({ items: prev });
          }
        }
      },

      toggleFavorite: async (product) => {
        const isFav = get().isFavorite(product.id);
        if (isFav) await get().removeFavorite(product.id);
        else await get().addFavorite(product);
      },

      clearFavorites: () => set({ items: [] }),

      isFavorite: (productId) => get().items.some((i) => i.id === productId),

      getFavoritesCount: () => get().items.length,

      getLocalProductIds: () => get().items.map((i) => i.id),

      replaceFromServer: (items) => set({ items }),

      hydrateFromServer: async () => {
        if (!isAuthed()) return;
        try {
          const res = await fetch(`${API_URL}/favorites`, { headers: authHeaders() });
          if (!res.ok) return;
          const data: { favorites: Array<{ product: Product }> } = await res.json();
          set({ items: data.favorites.map((f) => f.product).filter(Boolean) });
        } catch {
          // silent
        }
      },
    }),
    { name: 'favorites-storage' }
  )
);
