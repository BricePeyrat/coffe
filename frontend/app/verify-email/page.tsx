'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';

type Status = 'pending' | 'success' | 'error';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const refreshUser = useAuthStore((s) => s.refreshUser);

  const [status, setStatus] = useState<Status>('pending');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Lien invalide. Demandez un nouveau lien depuis votre compte.');
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
    fetch(`${apiUrl}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Lien invalide ou expire');
        setStatus('success');
        // Refresh user state so banner disappears
        refreshUser().catch(() => {});
      })
      .catch((err) => {
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : 'Une erreur est survenue');
      });
  }, [token, refreshUser]);

  return (
    <main className="min-h-screen bg-crema flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-soft p-8 text-center">
        <Link href="/" className="inline-flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-espresso rounded-full flex items-center justify-center">
            <i className="fas fa-mug-hot text-white text-lg" aria-hidden="true"></i>
          </div>
          <span className="font-display text-2xl text-espresso">La Brûlerie</span>
        </Link>

        {status === 'pending' && (
          <>
            <div className="w-12 h-12 border-4 border-caramel/20 border-t-caramel rounded-full animate-spin mx-auto mb-6" />
            <p className="text-muted">Vérification en cours…</p>
          </>
        )}

        {status === 'success' && (
          <>
            <i className="fas fa-circle-check text-success text-5xl mb-4" aria-hidden="true"></i>
            <h1 className="font-display text-3xl text-espresso mb-2">Email vérifié</h1>
            <p className="text-muted mb-6">Votre compte est désormais actif. Bienvenue !</p>
            <Link href="/account" className="btn-primary inline-block px-6 py-3">
              Aller à mon compte
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <i className="fas fa-circle-exclamation text-error text-5xl mb-4" aria-hidden="true"></i>
            <h1 className="font-display text-3xl text-espresso mb-2">Vérification impossible</h1>
            <p className="text-muted mb-6">{errorMessage}</p>
            <Link href="/account" className="btn-primary inline-block px-6 py-3">
              Mon compte
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-crema" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
