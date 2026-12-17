import type { Metadata } from "next";
import { serviceList } from "@/data/services";
import { Wordmark } from "@/components/ui/Wordmark";

// Next adds <meta name="robots" content="noindex"> to 404 responses itself.
export const metadata: Metadata = { title: "Page not found" };

/** Branded 404: server-only (it ships with every route), plain links back into the site. */
export default function NotFound() {
  return (
    <main id="main" className="flex min-h-svh flex-col justify-center bg-ivory px-6 py-24 md:px-[8vw]">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the immersive homepage is always entered with a full page load, so its scroll animations start clean */}
      <a href="/" aria-label="Fiora Spaces — home" className="mb-14 inline-flex w-fit rounded-full border border-charcoal/10 px-5 py-3"><Wordmark /></a>
      <p className="eyebrow mb-5 flex items-center gap-3 text-olive">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
        404 — Page not found
      </p>
      <h1 className="max-w-[16ch] text-[clamp(2.4rem,5.5vw,4.75rem)] leading-[1.02]">This room doesn’t exist.</h1>
      <p className="mt-6 max-w-md text-lg text-charcoal/80">The page may have moved, or the address may be mistyped. These will take you somewhere useful:</p>
      <ul className="mt-10 max-w-xl">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full page load into the homepage (see above) */}
        <li className="border-t border-charcoal/15"><a href="/" className="block py-4 font-display text-2xl hover:text-olive">Home</a></li>
        {serviceList.map((s) => (
          <li key={s.path} className="border-t border-charcoal/15 last:border-b"><a href={s.path} className="block py-4 font-display text-2xl hover:text-olive">{s.h1}</a></li>
        ))}
      </ul>
    </main>
  );
}
