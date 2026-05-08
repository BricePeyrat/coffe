'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/auth-store';

export default function UnverifiedEmailBanner() {
  const { user, isAuthenticated, token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isAuthenticated || !user || user.isVerified) {
    return null;
  }

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    setFeedback(null);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';
    try {
      const res = await fetch(`${apiUrl}/auth/verify-email/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data.error || 'Envoi impossible');
      } else {
        setFeedback(data.message || 'Email envoyé');
      }
    } catch {
      setFeedback('Envoi impossible');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-caramel/10 border-b border-caramel/30 text-espresso text-sm">
      <div className="container mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <i className="fas fa-envelope text-caramel" aria-hidden="true"></i>
          <span>
            Vérifiez votre adresse email pour activer toutes les fonctionnalités de votre compte.
          </span>
        </div>
        <div className="flex items-center gap-3">
          {feedback && <span className="text-xs text-muted">{feedback}</span>}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="px-3 py-1.5 bg-caramel text-white rounded-lg hover:bg-copper transition-colors disabled:opacity-60"
          >
            {resending ? 'Envoi…' : 'Renvoyer le lien'}
          </button>
        </div>
      </div>
    </div>
  );
}
