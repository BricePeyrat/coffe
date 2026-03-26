import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeName = 'cafe-hiver' | 'nuit-etoilee' | 'nature-cuivre' | 'bordeaux-creme';

export interface Theme {
  name: ThemeName;
  displayName: string;
  colors: {
    'coffee-dark': string;
    'coffee-medium': string;
    'coffee-light': string;
    'gold-vintage': string;
    'latte-gold': string;
    'sienna': string;
    'vanilla-cream': string;
    'white-snow': string;
    'charcoal-soft': string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  'cafe-hiver': {
    name: 'cafe-hiver',
    displayName: '☕ Café d\'Hiver',
    colors: {
      'coffee-dark': '#3E2723',
      'coffee-medium': '#6D4C41',
      'coffee-light': '#A1887F',
      'gold-vintage': '#B8860B',
      'latte-gold': '#D4A574',
      'sienna': '#A0522D',
      'vanilla-cream': '#FAF3E0',
      'white-snow': '#FFFFFF',
      'charcoal-soft': '#4A4A4A',
    },
  },
  'nuit-etoilee': {
    name: 'nuit-etoilee',
    displayName: '🌙 Nuit Étoilée',
    colors: {
      'coffee-dark': '#0A1828',
      'coffee-medium': '#1E3A5F',
      'coffee-light': '#4A7BA7',
      'gold-vintage': '#D4AF37',
      'latte-gold': '#F4C430',
      'sienna': '#FF6B35',
      'vanilla-cream': '#F5F5F0',
      'white-snow': '#FFFFFF',
      'charcoal-soft': '#556B2F',
    },
  },
  'nature-cuivre': {
    name: 'nature-cuivre',
    displayName: '🌲 Nature & Cuivre',
    colors: {
      'coffee-dark': '#1B4332',
      'coffee-medium': '#2D6A4F',
      'coffee-light': '#52B788',
      'gold-vintage': '#B87333',
      'latte-gold': '#F4A261',
      'sienna': '#E76F51',
      'vanilla-cream': '#F8F5F2',
      'white-snow': '#FFFFFF',
      'charcoal-soft': '#264653',
    },
  },
  'bordeaux-creme': {
    name: 'bordeaux-creme',
    displayName: '🍷 Bordeaux & Crème',
    colors: {
      'coffee-dark': '#4A1C40',
      'coffee-medium': '#722F5E',
      'coffee-light': '#B4637A',
      'gold-vintage': '#C9A961',
      'latte-gold': '#E8D4A2',
      'sienna': '#D64550',
      'vanilla-cream': '#FFF8E7',
      'white-snow': '#FFFFFF',
      'charcoal-soft': '#5D4E37',
    },
  },
};

interface ThemeState {
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  applyTheme: (theme: ThemeName) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      currentTheme: 'cafe-hiver',
      setTheme: (theme: ThemeName) => {
        set({ currentTheme: theme });
      },
      applyTheme: (theme: ThemeName) => {
        const selectedTheme = themes[theme];
        const root = document.documentElement;

        Object.entries(selectedTheme.colors).forEach(([key, value]) => {
          root.style.setProperty(`--${key}`, value);
        });

        set({ currentTheme: theme });
      },
    }),
    {
      name: 'theme-storage',
    }
  )
);
