import { notFound } from "next/navigation";
import { publishedArticles } from "@/data/journal";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { Footer } from "@/components/experience/Footer";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";

export const metadata = pageMetadata({
  title: "Journal",
  description: "Notes from Fiora Spaces on interior design, materials, wooden flooring and planning homes and workplaces in Nagpur.",
  path: "/journal",
});

/** Journal index. Returns 404 until at least one reviewed article is published (no empty pages). */
export default function JournalIndex() {
  if (publishedArticles.length === 0) notFound();
  const articles = [...publishedArticles].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-svh bg-ivory px-5 pb-24 pt-28 md:px-[6vw] md:pt-36">
        <Breadcrumbs trail={[{ name: "Home", path: "/" }, { name: "Journal", path: "/journal" }]} />
        <h1 className="mt-8 text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[1.02]">Journal</h1>
        <ul className="mt-12 max-w-3xl">
          {articles.map((a) => (
            <li key={a.slug} className="border-t border-charcoal/15 last:border-b">
              <a href={`/journal/${a.slug}`} className="group block py-6">
                <span className="block font-display text-2xl leading-tight group-hover:text-olive md:text-3xl">{a.title}</span>
                <span className="mt-2 block text-charcoal/75">{a.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
