import type { Metadata } from "next";
import "./globals.css";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import UnverifiedEmailBanner from "@/components/UnverifiedEmailBanner";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://labrulerie.fr'),
  title: {
    default: "La Brulerie - Cafes et Thes d'Exception",
    template: "%s | La Brulerie",
  },
  description: "Decouvrez nos cafes d'exception, torrefies artisanalement, et nos thes rares. Origines selectionnees, saveurs uniques, livraison rapide.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'La Brulerie',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body className="bg-crema font-sans antialiased">
        <UnverifiedEmailBanner />
        <MaintenanceGuard>
          {children}
        </MaintenanceGuard>
      </body>
    </html>
  );
}
