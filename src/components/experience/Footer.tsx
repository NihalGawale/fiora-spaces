import { siteConfig } from "@/data/site";
import { chapters } from "@/data/experiences";
import { serviceNav } from "@/data/services";
import { publishedArticles } from "@/data/journal";
import { Wordmark } from "@/components/ui/Wordmark";
import { AnalyticsSettingsButton } from "@/components/analytics/Analytics";
import { gaMeasurementId } from "@/lib/analytics-id";

const link = "inline-block py-1 underline-offset-4 hover:text-sunflower hover:underline";
const heading = "eyebrow mb-3 text-ivory/60";

/**
 * Site footer, shared by every page. `home` decides whether the chapter links are in-page
 * anchors (on the homepage) or point back to the homepage (everywhere else).
 */
export function Footer({ home = false }: { home?: boolean }) {
  const { email, phone, instagram } = siteConfig.contact;
  const base = home ? "" : "/";
  return (
    <footer className="on-dark bg-charcoal px-6 py-14 text-ivory md:px-[8vw]">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the immersive homepage is always entered with a full page load, so its scroll animations start clean */}
          <a href="/" aria-label="Fiora Spaces — home" className="inline-block rounded-full bg-ivory px-5 py-3 text-charcoal"><Wordmark /></a>
          <p className="mt-5 max-w-xs text-sm text-ivory/75">
            Interior design · {siteConfig.locality}, {siteConfig.region}, {siteConfig.country}
          </p>
          <p className="mt-3 max-w-xs text-sm text-ivory/75">{siteConfig.serviceArea}</p>
        </div>

        <nav aria-label="Services" className="md:col-span-3">
          <p className={heading}>Services</p>
          <ul className="space-y-1 text-sm">
            {serviceNav.map((s) => (
              <li key={s.path}><a className={link} href={s.path}>{s.label}</a></li>
            ))}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- site-wide policy: plain anchors, full page loads */}
            {publishedArticles.length > 0 && <li><a className={link} href="/journal">Journal</a></li>}
          </ul>
        </nav>

        <nav aria-label="Explore" className="md:col-span-2">
          <p className={heading}>Explore</p>
          <ul className="space-y-1 text-sm">
            {chapters.map((c) => (
              <li key={c.id}><a className={link} href={c.id === "entrance" ? (home ? "#entrance" : "/") : `${base}#${c.id}`}>{c.id === "entrance" ? "Home" : c.nav}</a></li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className={heading}>Contact</p>
          <ul className="space-y-1 text-sm">
            {email && <li><a className={link} href={`mailto:${email}`}>{email}</a></li>}
            {phone && <li><a className={link} href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></li>}
            {instagram && <li><a className={link} href={instagram} target="_blank" rel="noopener noreferrer">Instagram <span className="sr-only">(opens in a new tab)</span></a></li>}
          </ul>
        </div>
      </div>
      <div className="mt-12 flex flex-col gap-2 border-t border-ivory/15 pt-6 text-xs text-ivory/65 md:flex-row md:flex-wrap md:justify-between md:gap-x-8">
        <p>© Fiora Spaces. All rights reserved.</p>
        <p>City names: <a className="underline underline-offset-4 hover:text-sunflower" href="https://www.geonames.org" target="_blank" rel="noopener noreferrer">GeoNames</a>, <a className="underline underline-offset-4 hover:text-sunflower" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
        {siteConfig.showConceptNote && <p>Imagery shown is illustrative — design concepts and studies, not completed client projects.</p>}
        {gaMeasurementId() && <AnalyticsSettingsButton className="text-left underline underline-offset-4 hover:text-sunflower" />}
      </div>
    </footer>
  );
}
