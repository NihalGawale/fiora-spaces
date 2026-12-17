import { NextResponse, type NextRequest } from "next/server";
import { publishedArticles } from "@/data/journal";

/**
 * Journal articles only. With Cache Components an unknown /journal/<slug> would stream its
 * not-found page after a 200 status (with noindex). Checking the slug here, before rendering
 * starts, gives crawlers a true 404: unknown slugs are served the prerendered not-found page.
 */
const slugs = new Set(publishedArticles.map((a) => a.slug));

export function proxy(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.slice("/journal/".length));
  if (slugs.has(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/journal/__placeholder__", request.url));
}

export const config = { matcher: "/journal/:slug" };
