import type { ImageAsset } from "./images";
import type { Rich, ServiceSlug } from "./services";

/**
 * JOURNAL — reviewed, published articles only.
 *
 * The list is intentionally empty: no article has been written and reviewed yet. While it is
 * empty, /journal and /journal/<slug> return 404 and nothing appears in the sitemap or footer.
 * Topics, intent and outlines are in SEO_CONTENT_ROADMAP.md. Drafts stay out of this file.
 *
 * Rules for adding an article:
 *  - original, useful writing that has been fact-checked; no invented costs, statistics,
 *    product specifications, projects or clients;
 *  - `author` only when it names a real person who wrote or reviewed it;
 *  - `updated` only when the content was genuinely revised;
 *  - images labelled truthfully (Design Concept / Material Study unless it is real completed work).
 */
export type ArticleBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: Rich }
  | { type: "list"; items: Rich[] }
  | { type: "image"; image: ImageAsset };

export interface Article {
  slug: string;
  title: string;
  /** Meta description, ~150–160 characters */
  description: string;
  /** ISO date, e.g. "2027-01-20" */
  published: string;
  updated?: string;
  author?: { name: string; url?: string };
  heroImage?: ImageAsset;
  intro: string;
  body: ArticleBlock[];
  relatedServices: ServiceSlug[];
}

export const publishedArticles: Article[] = [];

export const getArticle = (slug: string) => publishedArticles.find((a) => a.slug === slug);
