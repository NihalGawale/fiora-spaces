import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { serviceList } from "@/data/services";
import { publishedArticles } from "@/data/journal";
import { absoluteUrl } from "@/lib/seo";

/**
 * Canonical, indexable pages only. `lastModified` comes from the content itself (a date that
 * is changed by hand when the page genuinely changes), never from the build time.
 * The journal appears only once it has a published article.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: siteConfig.homeUpdated },
    ...serviceList.map((s) => ({ url: absoluteUrl(s.path), lastModified: s.updated })),
  ];
  if (publishedArticles.length > 0) {
    const newest = publishedArticles.map((a) => a.updated ?? a.published).sort().at(-1);
    entries.push({ url: absoluteUrl("/journal"), lastModified: newest });
    entries.push(...publishedArticles.map((a) => ({ url: absoluteUrl(`/journal/${a.slug}`), lastModified: a.updated ?? a.published })));
  }
  return entries;
}
