import { ImageResponse } from "next/og";
import { phyllotaxis } from "@/lib/utils";
import { siteConfig } from "@/data/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const seeds = phyllotaxis(233, 250, 2, 10);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F7F4ED", color: "#39372F", position: "relative", padding: 72, flexDirection: "column", justifyContent: "flex-end" }}>
        <svg width="560" height="560" viewBox="0 0 500 500" style={{ position: "absolute", right: -40, top: 35 }}>
          {seeds.map((p) => (
            <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={[8, 13, 21, 34, 55, 89, 144, 233].includes(p.i) ? "#F5AE02" : "#61530E"} />
          ))}
        </svg>
        <div style={{ fontSize: 22, letterSpacing: 6, color: "#61530E", fontWeight: 700, display: "flex" }}>ARCHITECTURE · INTERIORS · INDIA</div>
        <div style={{ fontSize: 108, marginTop: 18, lineHeight: 1, display: "flex" }}>{siteConfig.name}</div>
        <div style={{ fontSize: 34, marginTop: 20, color: "#39372F", opacity: 0.8, display: "flex" }}>Spaces shape the way we feel.</div>
      </div>
    ),
    size,
  );
}
