import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

/** Absolute URL for a site path ("/" → the bare origin, as the canonical has always been). */
export const absoluteUrl = (path = "/") => (path === "/" ? siteConfig.url : `${siteConfig.url}${path}`);

/** Stable identifiers so every page's structured data points at the same business and website. */
export const ids = {
  business: `${siteConfig.url}/#business`,
  website: `${siteConfig.url}/#website`,
};

/**
 * Per-page metadata. Next merges metadata shallowly, so a page that sets `openGraph` replaces the
 * layout's object entirely: this helper always writes the complete set. `images` is left out on
 * purpose so each route's `opengraph-image` file (or the root one) is used.
 */
export function pageMetadata({ title, description, path, absoluteTitle = false }: { title: string; description: string; path: string; absoluteTitle?: boolean }): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_IN", siteName: siteConfig.name, url: path, title: fullTitle, description },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

/** The studio works in Nagpur only (owner, 16 Dec 2026). */
export const areaServed = {
  "@type": "City",
  name: siteConfig.locality,
  containedInPlace: { "@type": "State", name: siteConfig.region, containedInPlace: { "@type": "Country", name: siteConfig.country } },
};

/**
 * Site-wide structured data. Only confirmed facts (name, email, verified phone, Instagram, Nagpur):
 * no street address (there is no public studio), no opening hours, coordinates, ratings or reviews.
 */
export function siteJsonLd() {
  const { email, phone, instagram } = siteConfig.contact;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": ids.business,
        name: siteConfig.name,
        url: absoluteUrl("/"),
        description: siteConfig.description,
        logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png"), width: 512, height: 512 },
        image: absoluteUrl("/logo.png"),
        email,
        ...(phone ? { telephone: phone } : {}),
        sameAs: instagram ? [instagram] : undefined,
        // locality only — a service-area business without a public street address
        address: { "@type": "PostalAddress", addressLocality: siteConfig.locality, addressRegion: siteConfig.region, addressCountry: siteConfig.countryCode },
        areaServed,
        knowsAbout: [
          "Residential interior design",
          "Corporate and commercial interior design",
          "Wooden flooring supply and installation",
          "Custom furniture",
          "Modular wardrobes",
          "Villa interiors",
        ],
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: absoluteUrl("/"),
        name: siteConfig.name,
        inLanguage: "en-IN",
        publisher: { "@id": ids.business },
      },
    ],
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[], pageUrl: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: absoluteUrl(t.path) })),
  };
}

/** Serialise JSON-LD for a <script> tag, escaping "<" so content can never close the tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
