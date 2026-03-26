'use client';

import { useEffect, useState } from 'react';
import { useStoreSettings } from '@/lib/store-settings';

export default function MaintenancePreviewPage() {
  const { maintenanceMessage, storeName, storeEmail } = useStoreSettings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-espresso flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-caramel/20 border-t-caramel rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-espresso via-coffee to-espresso flex items-center justify-center p-4">
      {/* Back button for admins */}
      <a
        href="/admin/settings"
        className="fixed top-4 left-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"
      >
        <i className="fas fa-arrow-left"></i>
        Retour aux paramètres
      </a>

      <div className="max-w-2xl w-full text-center">
        {/* Animated Coffee Cup */}
        <div className="relative mb-8">
          <div className="w-32 h-32 mx-auto bg-crema rounded-b-[60px] rounded-t-xl relative overflow-hidden shadow-2xl">
            {/* Coffee liquid */}
            <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-gradient-to-t from-coffee to-caramel">
              {/* Steam animation */}
              <div className="absolute -top-8 left-1/4 w-1 opacity-50">
                <div className="w-2 h-8 bg-white/30 rounded-full animate-bounce"></div>
              </div>
              <div className="absolute -top-10 left-1/2 w-1 opacity-50">
                <div className="w-2 h-10 bg-white/30 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <div className="absolute -top-6 left-3/4 w-1 opacity-50">
                <div className="w-2 h-6 bg-white/30 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
            {/* Cup handle */}
            <div className="absolute right-[-20px] top-1/4 w-6 h-12 border-4 border-crema rounded-r-full"></div>
          </div>

          {/* Tools icon */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-caramel rounded-full flex items-center justify-center shadow-lg">
            <i className="fas fa-tools text-2xl text-white"></i>
          </div>
        </div>

        {/* Title */}
        <h1 className="font-display text-4xl md:text-5xl text-white mb-4">
          En préparation...
        </h1>

        {/* Store name */}
        <p className="text-caramel text-xl font-medium mb-6">
          {storeName}
        </p>

        {/* Message */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-8">
          <p className="text-white/90 text-lg leading-relaxed">
            {maintenanceMessage || 'Notre site est actuellement en maintenance. Nous serons bientôt de retour !'}
          </p>
        </div>

        {/* Info */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-white/70">
          <div className="flex items-center gap-2">
            <i className="fas fa-envelope"></i>
            <a href={`mailto:${storeEmail}`} className="hover:text-caramel transition-colors">
              {storeEmail}
            </a>
          </div>
          <div className="hidden sm:block w-1 h-1 bg-white/30 rounded-full"></div>
          <div className="flex items-center gap-2">
            <i className="fas fa-clock"></i>
            <span>Nous revenons très bientôt</span>
          </div>
        </div>

        {/* Preview banner */}
        <div className="mt-12 p-4 bg-warning/20 border border-warning/50 rounded-xl text-warning">
          <div className="flex items-center justify-center gap-2">
            <i className="fas fa-eye"></i>
            <span className="font-medium">Mode prévisualisation</span>
          </div>
          <p className="text-sm mt-1 opacity-80">
            Ceci est un aperçu de la page de maintenance
          </p>
        </div>
      </div>
    </div>
  );
}
