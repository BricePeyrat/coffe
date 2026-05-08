/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    // In dev, Next runs inside Docker and cannot reach localhost:3112 (= container itself).
    // Skipping optimization makes <Image> emit a plain <img> served directly to the browser,
    // which DOES reach localhost:3112 via the host port mapping.
    unoptimized: process.env.NODE_ENV === 'development',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'brulerie-phoenix.fr',
      },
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
      {
        protocol: 'http',
        hostname: '**.labrulerie.fr',
      },
      {
        protocol: 'https',
        hostname: '**.spireat.fr',
      },
      {
        protocol: 'https',
        hostname: 'api.spireat.fr',
      },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api',
  },
};

export default nextConfig;
