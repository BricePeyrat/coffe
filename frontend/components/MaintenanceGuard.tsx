'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStoreSettings } from '@/lib/store-settings';
import { useAuthStore } from '@/lib/auth-store';

interface MaintenanceGuardProps {
  children: React.ReactNode;
}

export default function MaintenanceGuard({ children }: MaintenanceGuardProps) {
  const pathname = usePathname();
  const { maintenanceMode, maintenanceMessage, storeName, storeEmail } = useStoreSettings();
  const { isAdmin, isAuthenticated } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't block during SSR or before hydration
  if (!mounted) {
    return <>{children}</>;
  }

  // Allow admin access and login page
  const isAdminRoute = pathname.startsWith('/admin');
  const isLoginRoute = pathname === '/login';

  // If maintenance mode is off, or user is admin, or on admin/login routes, show content
  if (!maintenanceMode || (isAuthenticated && isAdmin) || isAdminRoute || isLoginRoute) {
    return <>{children}</>;
  }

  // Show maintenance page
  return (
    <div className="min-h-screen bg-gradient-to-br from-espresso via-coffee to-espresso flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Animated Coffee Cup */}
        <div className="relative mb-8">
          <div className="w-32 h-32 mx-auto bg-crema rounded-b-[60px] rounded-t-xl relative overflow-hidden shadow-2xl">
            {/* Coffee liquid */}
            <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-gradient-to-t from-coffee to-caramel">
              {/* Steam animation */}
              <div className="absolute -top-8 left-1/4 w-1 opacity-50">
                <div className="w-2 h-8 bg-white/30 rounded-full animate-steam-1"></div>
              </div>
              <div className="absolute -top-10 left-1/2 w-1 opacity-50">
                <div className="w-2 h-10 bg-white/30 rounded-full animate-steam-2"></div>
              </div>
              <div className="absolute -top-6 left-3/4 w-1 opacity-50">
                <div className="w-2 h-6 bg-white/30 rounded-full animate-steam-3"></div>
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
            {maintenanceMessage}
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

        {/* Admin login link */}
        <div className="mt-12">
          <a
            href="/login"
            className="inline-flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors"
          >
            <i className="fas fa-lock text-xs"></i>
            Accès administrateur
          </a>
        </div>
      </div>

      {/* Custom styles for steam animation */}
      <style jsx>{`
        @keyframes steam1 {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
          50% { transform: translateY(-20px) scale(1.5); opacity: 0; }
        }
        @keyframes steam2 {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
          50% { transform: translateY(-25px) scale(1.3); opacity: 0; }
        }
        @keyframes steam3 {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.5; }
          50% { transform: translateY(-15px) scale(1.4); opacity: 0; }
        }
        .animate-steam-1 { animation: steam1 2s ease-in-out infinite; }
        .animate-steam-2 { animation: steam2 2.5s ease-in-out infinite 0.3s; }
        .animate-steam-3 { animation: steam3 1.8s ease-in-out infinite 0.6s; }
      `}</style>
    </div>
  );
}
