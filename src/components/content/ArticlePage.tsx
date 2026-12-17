import type { Article } from "@/data/journal";
import { services } from "@/data/services";
import { absoluteUrl, breadcrumbJsonLd, ids, jsonLdString } from "@/lib/seo";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { Footer } from "@/components/experience/Footer";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { Button } from "@/components/ui/Button";
import { RichText } from "./RichText";
import { Breadcrumbs } from "./Breadcrumbs";

const fmt = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Article template: title, dates, optional genuine author, body blocks, related services, structured data. */
export function ArticlePage({ article, related }: { article: Article; related: Article[] }) {
  const path = `/journal/${article.slug}`;
  const pageUrl = absoluteUrl(path);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Journal", path: "/journal" },
    { name: article.title, path },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        headline: article.title,
        description: article.description,
        datePublished: article.published,
        dateModified: article.updated ?? article.published,
        mainEntityOfPage: pageUrl,
        inLanguage: "en-IN",
        // a named author only when one is genuinely credited; otherwise the studio itself
        author: article.author ? { "@type": "Person", name: article.author.name, ...(article.author.url ? { url: article.author.url } : {}) } : { "@id": ids.business },
        publisher: { "@id": ids.business },
        ...(article.heroImage ? { image: absoluteUrl(article.heroImage.src) } : {}),
      },
      breadcrumbJsonLd(trail, pageUrl),
    ],
  };

  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-ivory">
        <article className="px-5 pb-20 pt-28 md:px-[6vw] md:pt-36">
          <header className="mx-auto max-w-3xl">
            <Breadcrumbs trail={trail} />
            <h1 className="mt-8 text-[clamp(2.2rem,4.8vw,4.25rem)] leading-[1.04]">{article.title}</h1>
            <p className="eyebrow mt-6 text-charcoal/70">
              {article.author && <span>{article.author.name} · </span>}
              <time dateTime={article.published}>{fmt(article.published)}</time>
              {article.updated && <span> · Updated <time dateTime={article.updated}>{fmt(article.updated)}</time></span>}
            </p>
            <p className="mt-8 font-display text-xl leading-snug text-charcoal/90 md:text-2xl">{article.intro}</p>
          </header>
          {article.heroImage && (
            <figure className="mx-auto mt-12 max-w-5xl">
              <ImageFrame image={article.heroImage} preload sizes="(min-width: 1024px) 64rem, 100vw" />
              <figcaption className="mt-3"><MinimalCaption label={article.heroImage.label} caption={article.heroImage.caption} /></figcaption>
            </figure>
          )}
          <div className="mx-auto mt-12 max-w-3xl space-y-6 text-lg leading-relaxed text-charcoal/85">
            {article.body.map((b, i) => {
              switch (b.type) {
                case "h2": return <h2 key={i} className="pt-6 text-[clamp(1.7rem,3vw,2.5rem)] leading-tight text-charcoal">{b.text}</h2>;
                case "h3": return <h3 key={i} className="pt-2 text-2xl leading-snug text-charcoal">{b.text}</h3>;
                case "p": return <p key={i}><RichText value={b.text} /></p>;
                case "list": return <ul key={i} className="list-disc space-y-2 pl-6 marker:text-sunflower">{b.items.map((it, j) => <li key={j}><RichText value={it} /></li>)}</ul>;
                case "image": return (
                  <figure key={i} className="py-4">
                    <ImageFrame image={b.image} sizes="(min-width: 768px) 48rem, 100vw" />
                    <figcaption className="mt-3"><MinimalCaption label={b.image.label} caption={b.image.caption} /></figcaption>
                  </figure>
                );
              }
            })}
          </div>
          <aside aria-label="Related" className="mx-auto mt-16 max-w-3xl border-t border-charcoal/15 pt-10">
            {article.relatedServices.length > 0 && (
              <>
                <p className="eyebrow mb-4 text-olive">Related services</p>
                <ul className="space-y-2">
                  {article.relatedServices.map((s) => (
                    <li key={s}><a href={services[s].path} className="font-display text-2xl underline decoration-sunflower decoration-2 underline-offset-4 hover:text-olive">{services[s].h1}</a></li>
                  ))}
                </ul>
              </>
            )}
            {related.length > 0 && (
              <>
                <p className="eyebrow mb-4 mt-10 text-olive">More from the journal</p>
                <ul className="space-y-2">
                  {related.map((r) => <li key={r.slug}><a href={`/journal/${r.slug}`} className="text-lg underline underline-offset-4 hover:text-olive">{r.title}</a></li>)}
                </ul>
              </>
            )}
            <div className="mt-12">
              <Button href="/interior-designers-nagpur#enquire">Start a conversation</Button>
            </div>
          </aside>
        </article>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    </>
  );
}
