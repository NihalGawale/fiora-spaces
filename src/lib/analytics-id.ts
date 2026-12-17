/**
 * The GA4 measurement ID, read on the server from NEXT_GA_MEASUREMENT_ID.
 * The name has no NEXT_PUBLIC_ prefix, so Next.js does not build it into browser code:
 * server components (the root layout, the footer) read it here and pass it down as a prop.
 * Pages are prerendered, so the value is taken at build time: redeploy after changing it.
 * Returns undefined unless it looks like a real GA4 ID (G-XXXXXXX).
 */
export function gaMeasurementId(): string | undefined {
  const raw = process.env.NEXT_GA_MEASUREMENT_ID?.trim() ?? "";
  return /^G-[A-Z0-9]{4,}$/i.test(raw) ? raw.toUpperCase() : undefined;
}
