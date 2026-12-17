import { Exhibition } from "@/components/experience/Exhibition";
import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

/*
 * The homepage is the brand page. The head term "Interior Designers in Nagpur" belongs to
 * /interior-designers-nagpur (which has the depth to answer it), so the two never share a title.
 */
export const metadata = pageMetadata({
  title: "Fiora Spaces | Interior Design Studio in Nagpur",
  absoluteTitle: true,
  description: siteConfig.description,
  path: "/",
});

export default function Home() {
  return <Exhibition />;
}
