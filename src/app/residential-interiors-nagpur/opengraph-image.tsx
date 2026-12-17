import { renderOg, ogSize } from "@/lib/og";
import { services } from "@/data/services";

const data = services["residential-interiors-nagpur"];

export const alt = `${data.h1} — Fiora Spaces`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOg({ eyebrow: "Fiora Spaces · Nagpur", title: data.h1 });
}
