/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**.spireat.fr',
      },
      {
        protocol: 'https',
        hostname: 'api.spireat.fr',
      },
      // Legacy domain - keep for transition
      {
        protocol: 'https',
        hostname: '**.labrulerie.fr',
      },
      {
        protocol: 'https',
        hostname: 'api.labrulerie.fr',
      },
      {
        protocol: 'http',
        hostname: 'api.labrulerie.fr',
      },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  },
};

export default nextConfig;
