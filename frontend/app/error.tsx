'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#f5f0eb] flex items-center justify-center p-5">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white flex items-center justify-center shadow-sm">
          <i className="fas fa-exclamation-triangle text-3xl text-amber-500"></i>
        </div>
        <h2 className="font-display text-2xl text-[#2d1810] mb-3">Une erreur est survenue</h2>
        <p className="text-[#6b5344] mb-6">
          Nous nous excusons pour ce desagrement. Veuillez reessayer.
        </p>
        <button
          onClick={() => reset()}
          className="px-6 py-3 bg-[#c9a86c] text-white rounded-xl font-semibold hover:bg-[#b89960] transition-colors"
        >
          Reessayer
        </button>
      </div>
    </div>
  );
}
