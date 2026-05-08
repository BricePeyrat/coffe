/**
 * Centralized client/server config. Import from here — never inline a fallback URL.
 *
 * NEXT_PUBLIC_API_URL is set in `frontend/.env.local` (default `http://localhost:3112/api`)
 * and is the authoritative source. The fallback below is only used when the env var
 * is genuinely missing (e.g. broken Docker setup).
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

/** Same as API_URL but without trailing /api — useful for OAuth redirects (e.g. /connect/google). */
export const API_BASE = API_URL.replace(/\/api$/, '');

export const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3111';
