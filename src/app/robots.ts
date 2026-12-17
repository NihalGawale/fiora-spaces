import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

/** Everything public is crawlable (CSS, JS and images included); only the form endpoint is excluded. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteConfig.url}/sitemap.xml` };
}
