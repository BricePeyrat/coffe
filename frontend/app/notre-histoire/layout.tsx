import { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spireat.fr';

export const metadata: Metadata = {
  title: 'Notre Histoire',
  description: 'L\'histoire de La Brûlerie : de la passion du café à la torréfaction artisanale. Découvrez notre parcours.',
  alternates: { canonical: `${SITE_URL}/notre-histoire` },
};

export default function NotreHistoireLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
