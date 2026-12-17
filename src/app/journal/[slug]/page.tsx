import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, publishedArticles } from "@/data/journal";
import { pageMetadata } from "@/lib/seo";
import { ArticlePage } from "@/components/content/ArticlePage";

// Cache Components needs at least one param at build time; with no published articles the
// placeholder renders the 404 page (see node_modules/next/dist/docs/messages/empty-generate-static-params.md).
const PLACEHOLDER = "__placeholder__";

export function generateStaticParams() {
  return publishedArticles.length ? publishedArticles.map((a) => ({ slug: a.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return pageMetadata({ title: article.title, description: article.description, path: `/journal/${article.slug}` });
}

export default async function Page({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const article = slug === PLACEHOLDER ? undefined : getArticle(slug);
  if (!article) notFound();
  const related = publishedArticles.filter((a) => a.slug !== article.slug).slice(0, 3);
  return <ArticlePage article={article} related={related} />;
}
