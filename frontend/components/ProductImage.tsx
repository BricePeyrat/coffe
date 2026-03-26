'use client';

import Image from 'next/image';

interface ProductImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
  priority?: boolean;
  onClick?: () => void;
}

/**
 * Normalize image URLs: migrate old api.labrulerie.fr domain to api.spireat.fr
 * and ensure https protocol.
 */
function normalizeImageUrl(url: string): string {
  if (!url) return url;
  return url
    .replace(/http:\/\/api\.labrulerie\.fr/g, 'https://api.spireat.fr')
    .replace(/https:\/\/api\.labrulerie\.fr/g, 'https://api.spireat.fr');
}

/**
 * ProductImage component that handles both remote and localhost images.
 * Uses regular <img> for localhost URLs to avoid Next.js image optimization issues in Docker.
 */
export default function ProductImage({
  src,
  alt,
  width,
  height,
  className = '',
  fill = false,
  priority = false,
  onClick,
}: ProductImageProps) {
  // Normalize URL to fix old domain references
  const normalizedSrc = normalizeImageUrl(src);
  // Check if image is from localhost (needs to bypass Next.js optimization in Docker)
  const isLocalImage = normalizedSrc?.includes('localhost');

  if (!normalizedSrc) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        <i className="fas fa-image text-gray-300 text-2xl"></i>
      </div>
    );
  }

  if (isLocalImage) {
    return (
      <img
        src={normalizedSrc}
        alt={alt}
        className={className}
        onClick={onClick}
        style={fill ? { width: '100%', height: '100%' } : undefined}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={normalizedSrc}
        alt={alt}
        fill
        className={className}
        priority={priority}
        onClick={onClick}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 300}
      height={height || 300}
      className={className}
      priority={priority}
      onClick={onClick}
    />
  );
}
