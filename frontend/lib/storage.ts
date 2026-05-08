/**
 * SSR-safe wrapper around localStorage. Returns null/no-op during server rendering.
 *
 * Use this whenever you'd otherwise write `localStorage.getItem(...)` directly,
 * to avoid `ReferenceError: localStorage is not defined` if a code path ever
 * runs server-side.
 *
 * Components that already use Zustand's `persist` middleware (auth-store, checkout-store)
 * are SSR-safe by design — no need to use this helper there.
 */

const isBrowser = (): boolean => typeof window !== 'undefined';

export const storage = {
  get(key: string): string | null {
    return isBrowser() ? window.localStorage.getItem(key) : null;
  },

  set(key: string, value: string): void {
    if (isBrowser()) window.localStorage.setItem(key, value);
  },

  remove(key: string): void {
    if (isBrowser()) window.localStorage.removeItem(key);
  },

  /** Iterate keys safely; returns [] on the server. */
  keys(): string[] {
    if (!isBrowser()) return [];
    const out: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k !== null) out.push(k);
    }
    return out;
  },
};
