import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { siteConfig } from "@/data/site";
import "./globals.css";

/*
 * Fonts: Fraunces (headlines) + Manrope (interface), served by next/font (self-hosted at build).
 * To use your own licensed files instead, swap these for `next/font/local` pointing at
 * src/fonts/*.woff2 — see README → "Typography".
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT"],
  style: ["normal", "italic"],
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

const title = `${siteConfig.name} — ${siteConfig.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  keywords: ["interior design Nagpur", "architecture studio India", "office interior design", "residential interiors", "wooden flooring", "custom furniture"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
  },
  twitter: { card: "summary_large_image", title, description: siteConfig.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F7F4ED",
  width: "device-width",
  initialScale: 1,
};

// Only facts we actually have: name, city-level location and any contact details that are configured.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  areaServed: { "@type": "Country", name: siteConfig.country },
  address: { "@type": "PostalAddress", addressLocality: siteConfig.locality, addressRegion: siteConfig.region, addressCountry: siteConfig.countryCode },
  knowsAbout: ["Residential interior design", "Commercial interior design", "Office interior design", "Wooden flooring", "Custom furniture"],
  ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
  ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${manrope.variable} h-full`}>
      <body className="min-h-full">
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
