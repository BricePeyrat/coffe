import type { Metadata } from "next";
import "./globals.css";
import MaintenanceGuard from "@/components/MaintenanceGuard";

export const metadata: Metadata = {
  title: "Brûlerie Artisanale - Cafés de Spécialité",
  description: "Découvrez nos cafés d'exception, torréfiés artisanalement. Origines rares, saveurs uniques, livraison rapide.",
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
        <MaintenanceGuard>
          {children}
        </MaintenanceGuard>
      </body>
    </html>
  );
}
