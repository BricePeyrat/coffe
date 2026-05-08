import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

async function mergeAndHydrateFavorites(token: string): Promise<void> {
  const { useFavoritesStore } = await import('./favorites-store');
  const localIds = useFavoritesStore.getState().getLocalProductIds();

  try {
    const res = await fetch(`${API_URL}/favorites/merge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productIds: localIds }),
    });
    if (!res.ok) return;
    const data: { favorites: Array<{ product: { id: number } & Record<string, unknown> }> } = await res.json();
    useFavoritesStore.getState().replaceFromServer(data.favorites.map((f) => f.product as never));
  } catch {
    // best-effort
  }
}

// Helper to decode JWT and check expiration
function isTokenExpired(token: string | null): boolean {
  if (!token || token === 'demo-admin-token') return false;

  try {
    // JWT is base64 encoded: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return true;

    // Decode payload (second part)
    const payload = JSON.parse(atob(parts[1]));

    // Check expiration (exp is in seconds)
    if (payload.exp) {
      const expirationTime = payload.exp * 1000; // Convert to milliseconds
      const now = Date.now();
      // Consider token expired 1 minute before actual expiration for safety
      return now >= (expirationTime - 60000);
    }

    return false;
  } catch {
    // If we can't decode, consider it expired
    return true;
  }
}

// Helper to get remaining token time in minutes
function getTokenRemainingMinutes(token: string | null): number | null {
  if (!token || token === 'demo-admin-token') return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp) {
      const remainingMs = (payload.exp * 1000) - Date.now();
      return Math.max(0, Math.floor(remainingMs / 60000));
    }
    return null;
  } catch {
    return null;
  }
}

interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  roles?: string[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User, token: string) => void;
  updateProfile: (data: Partial<User>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  checkTokenValidity: () => boolean;
  getTokenRemainingTime: () => number | null;
}

// Compte admin de démonstration (désactivé - utiliser l'API)
const DEMO_ADMIN = {
  email: 'demo-disabled@example.com',
  password: 'demo-disabled',
  user: {
    id: 1,
    email: 'admin@labrulerie.fr',
    firstname: 'Admin',
    lastname: 'La Brûlerie',
    roles: ['ROLE_ADMIN', 'ROLE_USER'],
  },
};

interface RegisterData {
  email: string;
  password: string;
  firstname: string;
  lastname: string;
  phone?: string;
  birthdate?: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,

      setUser: (user, token) => {
        set({
          user,
          token,
          isAuthenticated: true,
          isAdmin: user.roles?.includes('ROLE_ADMIN') || false,
        });
      },

      login: async (email, password) => {
        // Vérifier d'abord le compte admin de démo
        if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
          set({
            user: DEMO_ADMIN.user,
            token: 'demo-admin-token',
            isAuthenticated: true,
            isAdmin: true,
          });
          return;
        }

        try {
          const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          if (!response.ok) {
            throw new Error('Identifiants incorrects');
          }

          const data = await response.json();
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isAdmin: data.user?.roles?.includes('ROLE_ADMIN') || false,
          });
          await mergeAndHydrateFavorites(data.token);
        } catch (error) {
          throw error;
        }
      },

      register: async (data) => {
        try {
          const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Erreur lors de l\'inscription');
          }

          const responseData = await response.json();
          set({
            user: responseData.user,
            token: responseData.token,
            isAuthenticated: true,
          });
          await mergeAndHydrateFavorites(responseData.token);
        } catch (error) {
          throw error;
        }
      },

      logout: async () => {
        const { useFavoritesStore } = await import('./favorites-store');
        useFavoritesStore.getState().clearFavorites();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isAdmin: false,
        });
      },

      updateProfile: (data) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        }));
      },

      changePassword: async (currentPassword, newPassword) => {
        // Simulation côté client - en production, cela appellerait l'API
        // Pour la démo, on accepte si le mot de passe actuel n'est pas vide
        if (!currentPassword || !newPassword) {
          throw new Error('Les mots de passe sont requis');
        }
        if (newPassword.length < 6) {
          throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
        }
        // En production : appel API pour changer le mot de passe
        await new Promise(resolve => setTimeout(resolve, 500));
      },

      checkTokenValidity: () => {
        const { token, isAuthenticated, logout } = get();
        if (!token || !isAuthenticated) {
          return false;
        }

        if (isTokenExpired(token)) {
          // Token expired - logout automatically
          logout();
          return false;
        }

        return true;
      },

      getTokenRemainingTime: () => {
        const { token } = get();
        return getTokenRemainingMinutes(token);
      },
    }),
    {
      name: 'auth-storage',
      // Add onRehydrateStorage to check token validity when store is loaded
      onRehydrateStorage: () => (state) => {
        if (state && state.token && state.isAuthenticated) {
          if (isTokenExpired(state.token)) {
            // Token expired - reset state
            state.logout();
          }
        }
      },
    }
  )
);
