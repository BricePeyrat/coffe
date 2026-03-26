import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

export const metadata: Metadata = {
  title: 'Nos Cafés et Thés',
  description: 'Découvrez notre sélection de cafés de spécialité et thés d\'exception. Torréfaction artisanale, origines rares.',
  alternates: { canonical: `${SITE_URL}/products` },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
