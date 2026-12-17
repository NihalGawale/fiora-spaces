import { services, type ServicePageData, type ServiceSection } from "@/data/services";
import { siteConfig } from "@/data/site";
import { absoluteUrl, areaServed, breadcrumbJsonLd, ids, jsonLdString } from "@/lib/seo";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { Footer } from "@/components/experience/Footer";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { Button } from "@/components/ui/Button";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { Reveal } from "@/components/animations/ImageReveal";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { TrackOnView } from "@/components/analytics/Analytics";
import { RichText } from "./RichText";
import { Breadcrumbs } from "./Breadcrumbs";
import { cn } from "@/lib/utils";

const pad = "px-5 md:px-[6vw]";
const h2 = "text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08]";
const prose = "text-lg leading-relaxed text-charcoal/85";

/**
 * Editorial layout for a service page. Same tokens, type, captions and motion as the homepage,
 * arranged for reading: one H1, numbered H2 sections, H3 sub-topics, FAQs, related services and
 * an enquiry form with the project type already chosen.
 */
export function ServicePage({ data }: { data: ServicePageData }) {
  const pageUrl = absoluteUrl(data.path);
  const trail = [
    { name: "Home", path: "/" },
    { name: data.navLabel, path: data.path },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${data.metaTitle} | ${siteConfig.name}`,
        description: data.description,
        inLanguage: "en-IN",
        isPartOf: { "@id": ids.website },
        about: { "@id": `${pageUrl}#service` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        dateModified: data.updated,
      },
      breadcrumbJsonLd(trail, pageUrl),
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: data.schema.name,
        serviceType: data.schema.serviceType,
        description: data.description,
        url: pageUrl,
        provider: { "@id": ids.business },
        areaServed,
      },
    ],
  };

  const hero = data.heroImage;
  const portrait = hero.height > hero.width * 1.05;
  const square = !portrait && hero.width <= hero.height * 1.05;
  let imageIndex = 0;

  return (
    <>
      <SiteHeader current={data.path} />
      <main id="main">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section aria-labelledby="page-heading" className={cn("relative overflow-hidden bg-ivory pb-16 pt-28 md:pb-24 md:pt-36", pad)}>
          <NaturalGeometry count={144} dotMin={0.6} dotMax={2.6} color="#61530E" accent="#F5AE02" className="pointer-events-none absolute -left-[18vmin] -top-[14vmin] size-[56vmin] opacity-[0.1]" />
          <div className="relative grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end md:gap-8">
            <div className={cn("md:col-span-6", portrait && "md:col-span-6 lg:col-span-6")}>
              <Breadcrumbs trail={trail} />
              <p className="eyebrow mb-5 mt-8 flex items-center gap-3 text-olive">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
                {data.eyebrow}
              </p>
              <h1 id="page-heading" className="text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[1.02]">{data.h1}</h1>
              <div className="mt-8 max-w-xl space-y-4">
                {data.intro.map((p, i) => (
                  <p key={i} className={i === 0 ? "font-display text-xl leading-snug text-charcoal/90 md:text-2xl" : prose}>
                    <RichText value={p} />
                  </p>
                ))}
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button href="#enquire">Start a conversation</Button>
                {siteConfig.contact.email && <ArrowLink href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</ArrowLink>}
              </div>
            </div>
            <figure className={cn(portrait ? "md:col-span-5 md:col-start-8" : "md:col-span-6 md:col-start-7")}>
              <ImageFrame
                image={hero}
                aspect={false}
                preload
                sizes="(min-width: 768px) 46vw, 100vw"
                className={cn("relative w-full", portrait ? "aspect-[4/5]" : square ? "aspect-square" : "aspect-[4/3]")}
              />
              <figcaption className="mt-3">
                <MinimalCaption label={hero.label} caption={hero.caption} />
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ── Content sections ─────────────────────────────── */}
        {data.sections.map((s, i) => {
          const flip = s.image ? imageIndex++ % 2 === 1 : false;
          return <ContentSection key={s.id} s={s} n={i + 1} flip={flip} tinted={Boolean(s.steps)} />;
        })}

        {/* ── FAQs ─────────────────────────────────────────── */}
        {data.faqs.length > 0 && (
          <section id="questions" aria-labelledby="questions-heading" className={cn("border-t border-charcoal/10 bg-ivory py-16 md:py-24", pad)}>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
              <Reveal className="md:col-span-5">
                <SectionMarker label="Questions" />
                <h2 id="questions-heading" className={h2}>Common questions</h2>
              </Reveal>
              <div className="md:col-span-6 md:col-start-7">
                {data.faqs.map((f) => (
                  <details key={f.q} className="group border-t border-charcoal/15 last:border-b">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <h3 className="font-display text-xl leading-snug md:text-2xl">{f.q}</h3>
                      <span aria-hidden="true" className="mt-1.5 grid size-6 shrink-0 place-items-center rounded-full border border-charcoal/30 text-olive transition-transform duration-300 group-open:rotate-45">
                        <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 1v10M1 6h10" /></svg>
                      </span>
                    </summary>
                    <p className={cn(prose, "pb-6 pr-10")}><RichText value={f.a} /></p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Related services ─────────────────────────────── */}
        <section aria-labelledby="related-heading" className={cn("border-t border-charcoal/10 bg-ivory py-16 md:py-24", pad)}>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
            <Reveal className="md:col-span-5">
              <SectionMarker label="Explore" />
              <h2 id="related-heading" className={h2}>Related services</h2>
            </Reveal>
            <ul className="md:col-span-6 md:col-start-7">
              {data.related.map((slug) => {
                const r = services[slug];
                return (
                  <li key={slug} className="border-t border-charcoal/15 last:border-b">
                    <a href={r.path} className="group flex items-center justify-between gap-6 py-6">
                      <span>
                        <span className="block font-display text-2xl leading-tight transition-colors group-hover:text-olive md:text-3xl">{r.h1}</span>
                        <span className="mt-1.5 block text-charcoal/75">{r.summary}</span>
                      </span>
                      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 shrink-0 text-olive transition-transform duration-500 ease-[var(--ease-soft)] group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                    </a>
                  </li>
                );
              })}
              <li className="pt-6">
                <ArrowLink href="/">Explore the Fiora Spaces experience</ArrowLink>
              </li>
            </ul>
          </div>
        </section>

        {/* ── Enquiry ──────────────────────────────────────── */}
        <section id="enquire" data-analytics-area="service-enquiry" aria-labelledby="enquire-heading" className={cn("relative scroll-mt-20 overflow-hidden bg-sand py-20 md:py-28", pad)}>
          <NaturalGeometry count={144} dotMin={0.6} dotMax={2.8} color="#F7F4ED" accent="#F5AE02" bloom className="pointer-events-none absolute -right-[16vmin] -top-[10vmin] size-[70vmin] opacity-80" />
          <div className="relative grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
            <Reveal stagger className="md:col-span-5">
              <SectionMarker label="Contact" />
              <h2 id="enquire-heading" className="text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02]">Tell us about your space</h2>
              <p className={cn(prose, "mt-6 max-w-md")}>Share a few details and we’ll reply personally. There’s no need to have everything decided.</p>
              <ul className="mt-8 space-y-2 text-base">
                {siteConfig.contact.email && (
                  <li><a className="font-semibold underline decoration-sunflower decoration-2 underline-offset-4 hover:text-olive" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a></li>
                )}
                {siteConfig.contact.phone && (
                  <li><a className="font-semibold underline decoration-sunflower decoration-2 underline-offset-4 hover:text-olive" href={`tel:${siteConfig.contact.phone.replace(/[^\d+]/g, "")}`}>{siteConfig.contact.phone}</a></li>
                )}
                {siteConfig.contact.instagram && (
                  <li><a className="font-semibold underline decoration-sunflower decoration-2 underline-offset-4 hover:text-olive" href={siteConfig.contact.instagram} target="_blank" rel="noopener noreferrer">Instagram <span className="sr-only">(opens in a new tab)</span></a></li>
                )}
              </ul>
              <p className="mt-6 max-w-sm text-sm text-charcoal/75">{siteConfig.serviceArea}</p>
            </Reveal>
            <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
              <div className="rounded-[3px] bg-ivory p-6 shadow-[0_40px_80px_-40px_rgba(57,55,47,0.55)] md:p-10">
                <h3 className="mb-1 text-2xl md:text-3xl">Start a conversation</h3>
                <p className="mb-7 text-sm text-charcoal/80">Tell us a little about the space. We’ll reply personally.</p>
                <EnquiryForm defaultProjectType={data.projectType} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <TrackOnView event="service_page_view" params={{ service: data.slug }} />
    </>
  );
}

function SectionMarker({ label, n }: { label: string; n?: number }) {
  return (
    <p className="eyebrow mb-5 flex items-center gap-3 text-olive">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
      {n !== undefined && <span className="tabular-nums">{String(n).padStart(2, "0")} —</span>}
      {label}
    </p>
  );
}

function ContentSection({ s, n, flip, tinted }: { s: ServiceSection; n: number; flip: boolean; tinted: boolean }) {
  const headingId = `${s.id}-heading`;
  const side = flip ? "md:col-span-5 md:col-start-8" : "md:col-span-5 md:col-start-1";
  return (
    <section id={s.id} aria-labelledby={headingId} className={cn("border-t border-charcoal/10 py-16 md:py-24", tinted ? "bg-sand/60" : "bg-ivory", pad)}>
      {/* One image element only: beside the text on desktop, after it on mobile (grid order). */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8">
        <Reveal className={cn("md:row-start-1", side)}>
          <p className="eyebrow mb-5 flex items-center gap-3 text-olive">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
            <span className="tabular-nums">{String(n).padStart(2, "0")}</span>
          </p>
          <h2 id={headingId} className={h2}>{s.heading}</h2>
        </Reveal>

        <div className={cn("md:row-span-2 md:row-start-1", flip ? "md:col-span-6 md:col-start-1" : "md:col-span-6 md:col-start-7")}>
          {s.body && (
            <div className="space-y-5">
              {s.body.map((p, i) => (
                <p key={i} className={prose}><RichText value={p} /></p>
              ))}
            </div>
          )}

          {s.points && (
            <ul className={cn("space-y-4", s.body && "mt-6")}>
              {s.points.map((p, i) => (
                <li key={i} className="flex gap-4">
                  <span aria-hidden="true" className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-sunflower" />
                  <p className={prose}>
                    {p.title && <strong className="font-semibold text-charcoal">{p.title}. </strong>}
                    <RichText value={p.text} />
                  </p>
                </li>
              ))}
            </ul>
          )}

          {s.steps && (
            <ol className={cn(s.body && "mt-6")}>
              {s.steps.map((st, i) => (
                <li key={st.title} className="grid grid-cols-[2.75rem_1fr] gap-x-2 border-t border-charcoal/15 py-5 last:border-b">
                  <span aria-hidden="true" className="eyebrow pt-2 tabular-nums text-olive">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-xl leading-snug md:text-2xl">{st.title}</h3>
                    <p className={cn(prose, "mt-1.5")}>{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {s.subsections && (
            <div className={cn("grid grid-cols-1 gap-x-8 sm:grid-cols-2", s.body && "mt-6")}>
              {s.subsections.map((sub) => (
                <div key={sub.heading} className="border-t border-charcoal/15 py-6">
                  <h3 className="font-display text-xl leading-snug md:text-2xl">{sub.heading}</h3>
                  <p className="mt-2 leading-relaxed text-charcoal/85"><RichText value={sub.body} /></p>
                </div>
              ))}
            </div>
          )}

          {s.note && <p className="mt-6 border-l-2 border-sunflower pl-4 text-charcoal/80"><RichText value={s.note} /></p>}

          {s.link && <ArrowLink href={s.link.href} className="mt-8">{s.link.text}</ArrowLink>}
        </div>

        {s.image && (
          <figure className={cn("order-last md:order-none md:row-start-2 md:self-start", side)}>
            <Reveal mode="mask">
              <div data-reveal-inner>
                <ImageFrame image={s.image} sizes="(min-width: 768px) 38vw, 100vw" />
              </div>
            </Reveal>
            <figcaption className="mt-3">
              <MinimalCaption label={s.image.label} caption={s.image.caption} />
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
