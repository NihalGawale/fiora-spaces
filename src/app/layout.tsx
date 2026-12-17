import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { siteConfig } from "@/data/site";
import { jsonLdString, siteJsonLd } from "@/lib/seo";
import { Analytics } from "@/components/analytics/Analytics";
import { gaMeasurementId } from "@/lib/analytics-id";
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

/*
 * Site-wide defaults only. Each page sets its own title, description, canonical and social
 * tags through `pageMetadata()` (src/lib/seo.ts), so no page inherits another page's canonical.
 * Indexing is the default, so no robots tag is set here (404 pages get Next's own noindex).
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: { type: "website", locale: "en_IN", siteName: siteConfig.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#F7F4ED",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${manrope.variable} h-full`}>
      <body className="min-h-full">
        <a href="#main" className="skip-link">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd()) }} />
        <Suspense fallback={null}>
          <Analytics id={gaMeasurementId()} />
        </Suspense>
      </body>
    </html>
  );
}
