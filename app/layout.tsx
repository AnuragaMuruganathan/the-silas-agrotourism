import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE } from "@/lib/data";
import "./globals.css";

const display = localFont({ src: "./fonts/special-gothic.woff2", variable: "--font-display", weight: "400", display: "swap" });
const body = localFont({ src: "./fonts/inter.woff2", variable: "--font-body", weight: "400 700", display: "swap" });

const title = "The SILA'S Agrotourism | Family Farm Park in Bedugul, Bali";
const description = "Rides, farm lessons, horse riding, glamping and team building in the cool highlands of Bedugul, Tabanan, Bali.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", siteName: SITE.name, images: ["/img/hero.webp"] },
  icons: { icon: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#eef1ea", width: "device-width", initialScale: 1 };

const schema = {
  "@context": "https://schema.org",
  "@type": "AmusementPark",
  name: SITE.name,
  url: SITE.url,
  image: `${SITE.url}/img/hero.webp`,
  telephone: "+6285737103000",
  address: { "@type": "PostalAddress", streetAddress: "Banjar Batusesa, Desa Candikuning", addressLocality: "Baturiti, Tabanan", addressRegion: "Bali", postalCode: "82191", addressCountry: "ID" },
  sameAs: SITE.social.map((s) => s.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </body>
    </html>
  );
}
