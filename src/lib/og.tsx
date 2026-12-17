import { ImageResponse } from "next/og";
import { phyllotaxis } from "@/lib/utils";

export const ogSize = { width: 1200, height: 630 };

/**
 * The social-sharing card used across the site: ivory ground, the seed-head motif, an eyebrow
 * and a title. Text only, so it never presents concept imagery as completed work.
 */
export function renderOg({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const seeds = phyllotaxis(233, 250, 2, 10);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F7F4ED", color: "#39372F", position: "relative", padding: 72, flexDirection: "column", justifyContent: "flex-end" }}>
        <svg width="560" height="560" viewBox="0 0 500 500" style={{ position: "absolute", right: -40, top: 35 }}>
          {seeds.map((p) => (
            <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={[8, 13, 21, 34, 55, 89, 144, 233].includes(p.i) ? "#F5AE02" : "#61530E"} />
          ))}
        </svg>
        <div style={{ fontSize: 22, letterSpacing: 6, color: "#61530E", fontWeight: 700, display: "flex" }}>{eyebrow.toUpperCase()}</div>
        <div style={{ fontSize: title.length > 34 ? 76 : 100, marginTop: 18, lineHeight: 1.02, display: "flex", maxWidth: 900 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 34, marginTop: 20, color: "#39372F", opacity: 0.8, display: "flex" }}>{subtitle}</div>}
      </div>
    ),
    ogSize,
  );
}
