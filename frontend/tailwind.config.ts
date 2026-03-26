import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ═══════════════════════════════════════════════════════════
        // PALETTE "ESPRESSO MODERNE" - Premium Coffee E-commerce
        // ═══════════════════════════════════════════════════════════

        // PRIMAIRES - Bases neutres sophistiquées
        'espresso': '#1A1A1A',        // Noir doux - textes forts, headers
        'roast': '#2D2926',           // Marron noir - cards dark, sections
        'crema': '#F7F5F3',           // Gris chaud - fond principal
        'lait': '#FFFFFF',            // Blanc pur - cards, modals

        // ACCENTS - Couleurs signature Café
        'caramel': '#C4956A',         // CTA principal café, prix, accents
        'copper': '#B87333',          // CTA hover, liens actifs
        'burgundy': '#722F37',        // Promos, badges festifs, urgence
        'forest': '#2D5A4A',          // BIO, success, éco-responsable

        // THÉ - Palette dédiée
        'tea': '#7B9E6B',             // Vert thé principal
        'tea-dark': '#5A7A4D',        // Vert thé foncé
        'tea-light': '#A8C49A',       // Vert thé clair
        'matcha': '#8DB38B',          // Matcha
        'sage': '#9CAF88',            // Sauge

        // UTILITAIRES - Fonctionnels
        'muted': '#6B7280',           // Textes secondaires, placeholders
        'border': '#E5E7EB',          // Bordures, séparateurs
        'surface': '#F9FAFB',         // Background alternatif léger

        // SÉMANTIQUES
        'success': '#059669',         // Validations, en stock
        'error': '#DC2626',           // Erreurs, ruptures
        'warning': '#D97706',         // Alertes
        'info': '#2563EB',            // Informations

        // Legacy (pour compatibilité temporaire)
        'coffee-dark': '#1A1A1A',
        'coffee-medium': '#6B7280',
        'coffee-light': '#9CA3AF',
        'gold-vintage': '#C4956A',
        'latte-gold': '#B87333',
        'sienna': '#722F37',
        'vanilla-cream': '#F7F5F3',
        'white-snow': '#FFFFFF',
        'charcoal-soft': '#2D2926',
        'warm-brown': '#2D2926',
        'gold': '#C4956A',
        'cream': '#F7F5F3',
        'charcoal': '#1A1A1A',
        'deep-red': '#722F37',
        'forest-green': '#2D5A4A',
        'soft-white': '#F7F5F3',

        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        'display': ['DM Serif Display', 'Georgia', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'serif': ['DM Serif Display', 'Georgia', 'serif'],
      },
      fontSize: {
        'display-xl': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'display-lg': ['3.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        'display-md': ['2.5rem', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'display-sm': ['2rem', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'fade-up': 'fadeUp 0.6s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'strong': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'inner-soft': 'inset 0 2px 4px rgba(0, 0, 0, 0.04)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
    },
  },
  plugins: [],
};

export default config;
