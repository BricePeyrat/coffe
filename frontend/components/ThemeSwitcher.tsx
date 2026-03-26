'use client';

import { useState, useEffect } from 'react';
import { useThemeStore, themes, ThemeName } from '@/lib/theme-store';

export default function ThemeSwitcher() {
  const { currentTheme, applyTheme } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Apply theme on mount
    applyTheme(currentTheme);
  }, []);

  if (!mounted) return null;

  const handleThemeChange = (themeName: ThemeName) => {
    applyTheme(themeName);
    setIsOpen(false);
    // Force page reload to apply theme
    setTimeout(() => window.location.reload(), 100);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Theme Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-br from-coffee-dark to-coffee-medium text-white-snow p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 flex items-center justify-center"
        title="Changer le thème"
      >
        <i className="fas fa-palette text-2xl"></i>
      </button>

      {/* Theme Selector */}
      {isOpen && (
        <div className="absolute bottom-20 right-0 bg-white-snow rounded-2xl shadow-2xl p-4 w-72 animate-slide-in">
          <h3 className="font-serif text-lg font-bold text-coffee-dark mb-3 flex items-center gap-2">
            <i className="fas fa-palette"></i>
            Choisir un thème
          </h3>
          <div className="space-y-2">
            {Object.values(themes).map((theme) => (
              <button
                key={theme.name}
                onClick={() => handleThemeChange(theme.name)}
                className={`w-full p-3 rounded-xl text-left transition-all duration-200 flex items-center justify-between ${
                  currentTheme === theme.name
                    ? 'bg-gradient-to-r from-coffee-medium to-coffee-light text-white-snow shadow-lg scale-105'
                    : 'bg-vanilla-cream text-coffee-dark hover:bg-coffee-light hover:text-white-snow'
                }`}
              >
                <span className="font-semibold">{theme.displayName}</span>
                {currentTheme === theme.name && (
                  <i className="fas fa-check text-gold-vintage"></i>
                )}
              </button>
            ))}
          </div>

          {/* Color Preview */}
          <div className="mt-4 pt-4 border-t border-coffee-light/20">
            <p className="text-xs text-coffee-medium mb-2">Aperçu :</p>
            <div className="flex gap-2">
              {Object.entries(themes[currentTheme].colors).slice(0, 5).map(([key, value]) => (
                <div
                  key={key}
                  className="w-8 h-8 rounded-full shadow-md"
                  style={{ backgroundColor: value }}
                  title={key}
                ></div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
