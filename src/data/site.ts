/**
 * Business-level configuration. Nothing here is invented.
 *
 * Contact details: the email address, phone number and Instagram profile are confirmed by the
 * owner and are the defaults below (an environment variable can still override them).
 * There is no public studio address, so none is stored or published anywhere.
 *
 * Wording: Fiora Spaces is an INTERIOR DESIGN studio. Do not describe it as an architecture or
 * architect's practice (the title "architect" is legally restricted in India).
 */
const clean = (v?: string) => (v && v.trim().length > 0 ? v.trim() : undefined);

export const siteConfig = {
  name: "Fiora Spaces",
  tagline: "Interior Design Studio in Nagpur",
  description:
    "Fiora Spaces is a Nagpur-based interior design studio creating thoughtful homes and workspaces, with residential, commercial and wooden flooring solutions.",
  locality: "Nagpur",
  region: "Maharashtra",
  country: "India",
  countryCode: "IN",
  /** Shown in the footer and on service pages. The studio currently works in Nagpur only (owner, 16 Dec 2026). */
  serviceArea: "Based in Nagpur, serving homeowners and businesses across Nagpur.",
  url: (
    clean(process.env.NEXT_PUBLIC_SITE_URL) ??
    (clean(process.env.VERCEL_PROJECT_PRODUCTION_URL)
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  ).replace(/\/+$/, ""),

  contact: {
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "info@fioraspaces.com",
    /** Verified by the owner. */
    phone: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE) ?? "+91 7219591231",
    /** Digits only, with country code, e.g. 919XXXXXXXXX. Only set once verified. */
    whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)?.replace(/\D/g, ""),
    instagram: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL) ?? "https://www.instagram.com/fiora_spaces/",
  },

  /**
   * While imagery is illustrative (no completed projects yet) the footer says so.
   * Set to false once the site shows real, completed work.
   */
  showConceptNote: true,

  /** When the homepage's content last genuinely changed (used by the sitemap). */
  homeUpdated: "2026-12-16",
} as const;

export const projectTypes = [
  "Residential Interior",
  "Commercial Interior",
  "Wooden Flooring",
  "Custom Furniture",
  "Other",
] as const;
export type ProjectType = (typeof projectTypes)[number];
