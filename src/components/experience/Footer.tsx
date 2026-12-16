import { siteConfig } from "@/data/site";
import { chapters } from "@/data/experiences";
import { Wordmark } from "@/components/ui/Wordmark";

export function Footer() {
  const { email, phone, instagram } = siteConfig.contact;
  return (
    <footer className="on-dark bg-charcoal px-6 py-14 text-ivory md:px-[8vw]">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="inline-block rounded-full bg-ivory px-5 py-3 text-charcoal"><Wordmark /></div>
          <p className="mt-5 max-w-xs text-sm text-ivory/75">
            Architecture and interior design · {siteConfig.locality}, {siteConfig.region}, {siteConfig.country}
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-4">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {chapters.map((c) => (
              <li key={c.id}><a className="inline-block py-1 underline-offset-4 hover:text-sunflower hover:underline" href={`#${c.id}`}>{c.nav}</a></li>
            ))}
          </ul>
        </nav>
        <div className="text-sm md:col-span-3">
          {(email || phone || instagram) && (
            <ul className="space-y-2">
              {email && <li><a className="underline-offset-4 hover:text-sunflower hover:underline" href={`mailto:${email}`}>{email}</a></li>}
              {phone && <li><a className="underline-offset-4 hover:text-sunflower hover:underline" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></li>}
              {instagram && <li><a className="underline-offset-4 hover:text-sunflower hover:underline" href={instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-12 flex flex-col gap-2 border-t border-ivory/15 pt-6 text-xs text-ivory/65 md:flex-row md:justify-between">
        <p>© Fiora Spaces. All rights reserved.</p>
        <p>City names: <a className="underline underline-offset-4 hover:text-sunflower" href="https://www.geonames.org" target="_blank" rel="noopener noreferrer">GeoNames</a>, <a className="underline underline-offset-4 hover:text-sunflower" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
        {siteConfig.showConceptNote && <p>Imagery shown is illustrative — design concepts and studies, not completed client projects.</p>}
      </div>
    </footer>
  );
}
