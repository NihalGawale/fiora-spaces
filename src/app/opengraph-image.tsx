import { renderOg, ogSize } from "@/lib/og";
import { siteConfig } from "@/data/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({ eyebrow: "Interior Design · Nagpur", title: siteConfig.name, subtitle: "Spaces shape the way we feel." });
}
