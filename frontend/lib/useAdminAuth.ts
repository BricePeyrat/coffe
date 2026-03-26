'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';

interface UseAdminAuthOptions {
  redirectTo?: string;
}

export function useAdminAuth(options: UseAdminAuthOptions = {}) {
  const { redirectTo = '/login?redirect=/admin' } = options;
  const router = useRouter();
  const { isAuthenticated, isAdmin, token, checkTokenValidity, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      // Check token validity - will auto-logout if expired
      const isValid = checkTokenValidity();
      if (!isValid || !isAuthenticated || !isAdmin) {
        setIsAuthorized(false);
        router.push(redirectTo);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [isAuthenticated, isAdmin, router, mounted, checkTokenValidity, redirectTo]);

  // Set up periodic token check (every minute)
  useEffect(() => {
    if (!mounted || !isAuthenticated) return;

    const interval = setInterval(() => {
      const isValid = checkTokenValidity();
      if (!isValid) {
        router.push(redirectTo);
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [mounted, isAuthenticated, checkTokenValidity, router, redirectTo]);

  return {
    isAuthorized,
    isLoading: !mounted,
    token,
    logout,
  };
}
