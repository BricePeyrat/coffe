import { Metadata } from 'next';
import ProductDetailPage from './ProductDetailClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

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

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return { title: 'Produit introuvable' };
  }

  const rawDesc = product.shortDescription || product.description?.substring(0, 160) || '';
  const description = stripHtml(rawDesc);
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `${SITE_URL}/product/${id}`,
    },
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
  return <ProductDetailPage />;
}
