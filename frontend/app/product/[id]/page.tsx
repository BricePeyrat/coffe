import { Metadata } from 'next';
import ProductDetailClient from './ProductDetailClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

async function getProduct(id: string) {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      headers: { 'Accept': 'application/ld+json' },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: 'Produit introuvable | La Brulerie' };
  }

  const rawDesc = product.shortDescription || product.description?.substring(0, 160) || '';
  const description = rawDesc.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

  return {
    title: `${product.name} | La Brulerie`,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.images?.length > 0 ? [product.images[0]] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
    },
  };
}

export default function ProductPage() {
  return <ProductDetailClient />;
}
