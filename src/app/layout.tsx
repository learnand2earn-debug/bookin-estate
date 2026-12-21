import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppContext";
import { SiteShell } from "@/components/SiteShell";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "W HOLDINGS – GALIYAT ESTATES | Luxury Mountain Hotels, Villas & Resorts",
    template: "%s | W HOLDINGS – GALIYAT ESTATES",
  },
  description:
    "Experience luxury hotels, private villas, alpine chalets, and curated mountain retreats in Nathia Gali, Ayubia, Changla Gali, and Dunga Gali, Khyber Pakhtunkhwa, Pakistan.",
  keywords: [
    "Galiyat luxury hotels",
    "Nathia Gali resorts",
    "Ayubia luxury villas",
    "Changla Gali chalets",
    "Dunga Gali cottages",
    "W Holdings Galiyat Estates",
  ],
  openGraph: {
    title: "W HOLDINGS – GALIYAT ESTATES",
    description:
      "Handpicked luxury stays surrounded by the breathtaking beauty of Galiyat, Pakistan.",
    type: "website",
    locale: "en_PK",
    images: [
      {
        url: "/images/hero-nathia-gali.jpg",
        width: 1200,
        height: 630,
        alt: "W Holdings Galiyat Estates Luxury Mountain Villa",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: "W HOLDINGS – GALIYAT ESTATES",
    description:
      "Luxury hotels, mountain resorts, private villas, and alpine chalets across Galiyat, Khyber Pakhtunkhwa, Pakistan.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Nathia Gali",
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable}`}
    >
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProvider>
          <SiteShell>{children}</SiteShell>
        </AppProvider>
      </body>
    </html>
  );
}
