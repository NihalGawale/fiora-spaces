/**
 * Business-level configuration. Nothing here is invented: contact details are read
 * from environment variables and are only displayed when they are actually set.
 */
const clean = (v?: string) => (v && v.trim().length > 0 ? v.trim() : undefined);

export const siteConfig = {
  name: "Fiora Spaces",
  tagline: "Architecture and Interior Design in India",
  description:
    "Fiora Spaces is an architecture and interior design studio in Nagpur, India — residential interiors, commercial and office interiors, wooden flooring, custom furniture and complete design-to-execution.",
  locality: "Nagpur",
  region: "Maharashtra",
  country: "India",
  countryCode: "IN",
  url:
    clean(process.env.NEXT_PUBLIC_SITE_URL) ??
    (clean(process.env.VERCEL_PROJECT_PRODUCTION_URL)
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  /** Contact details — set in .env.local / Vercel. Shown only when present. */
  contact: {
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    phone: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE),
    /** Digits only, with country code, e.g. 919XXXXXXXXX */
    whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)?.replace(/\D/g, ""),
    instagram: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
  },

  /**
   * While imagery is illustrative (no completed projects yet) the footer says so.
   * Set to false once the site shows real, completed work.
   */
  showConceptNote: true,
} as const;

export const projectTypes = [
  "Residential Interior",
  "Commercial Interior",
  "Wooden Flooring",
  "Custom Furniture",
  "Other",
] as const;
export type ProjectType = (typeof projectTypes)[number];
