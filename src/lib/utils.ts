export const cn = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Golden angle in radians — the sunflower's seed spacing. */
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export interface SeedPoint {
  x: number;
  y: number;
  r: number;
  i: number;
}

/**
 * Vogel's model of phyllotaxis: seed i sits at radius c·√i and angle i·137.5°.
 * Deterministic and rounded so server and client markup always match.
 */
export function phyllotaxis(count: number, radius: number, dotMin: number, dotMax: number): SeedPoint[] {
  const round = (n: number) => Math.round(n * 100) / 100;
  return Array.from({ length: count }, (_, k) => {
    const i = k + 1;
    const t = i / count;
    const d = radius * Math.sqrt(t);
    const a = i * GOLDEN_ANGLE;
    return {
      i,
      x: round(radius + d * Math.cos(a)),
      y: round(radius + d * Math.sin(a)),
      r: round(dotMin + (dotMax - dotMin) * t),
    };
  });
}
