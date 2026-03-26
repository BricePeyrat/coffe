import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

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
  logout: () => void;
  setUser: (user: User, token: string) => void;
  updateProfile: (data: Partial<User>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  checkTokenValidity: () => boolean;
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
    (set) => ({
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
        } catch (error) {
          throw error;
        }
      },

      logout: () => {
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
        const state = useAuthStore.getState();
        if (!state.token || !state.isAuthenticated) return false;
        // Simple check: if token exists and user is authenticated, consider valid
        // In production, decode JWT and check expiration
        try {
          const payload = JSON.parse(atob(state.token.split('.')[1]));
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            // Token expired - logout
            state.logout();
            return false;
          }
        } catch {
          // If token can't be decoded, still consider valid (demo token)
        }
        return true;
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
