import { MetadataRoute } from 'next';

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://spireat.fr';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/account/',
          '/orders/',
          '/addresses/',
          '/cart',
          '/checkout/',
          '/favorites/',
          '/compare/',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          '/auth/',
          '/api/',
        ],
      },
    ],
    sitemap: `${FRONTEND_URL}/sitemap.xml`,
  };
}
