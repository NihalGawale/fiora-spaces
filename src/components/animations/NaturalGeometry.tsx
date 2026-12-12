"use client";

import { useLayoutEffect, useMemo, useRef, type Ref } from "react";
import { phyllotaxis } from "@/lib/utils";
import { registerGsap, whenNear, MQ } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const ACCENT_SEEDS = new Set([8, 13, 21, 34, 55, 89, 144, 233]); // Fibonacci seeds pick up the accent

interface Props {
  /** Number of seeds. 89 and 144 are Fibonacci and look best. */
  count?: number;
  dotMin?: number;
  dotMax?: number;
  className?: string;
  /** Seed colour — any CSS colour, defaults to currentColor */
  color?: string;
  /** Fibonacci seeds use this colour */
  accent?: string;
  /** Seeds bloom outward from the centre when scrolled into view (once). */
  bloom?: boolean;
  /** Slow rotation tied to scroll position (desktop, motion-allowed only). */
  spin?: boolean;
  ref?: Ref<SVGSVGElement>;
}

const R = 100;

/**
 * Brand geometry: seeds placed at the golden angle (137.5°) — the arrangement found in
 * a sunflower head — drawn as plain SVG circles. Decorative, so hidden from assistive tech.
 */
export function NaturalGeometry({ count = 89, dotMin = 0.9, dotMax = 3.4, className, color = "currentColor", accent, bloom = false, spin = false, ref }: Props) {
  const pts = useMemo(() => phyllotaxis(count, R, dotMin, dotMax), [count, dotMin, dotMax]);
  const inner = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el || (!bloom && !spin)) return;
    return whenNear(el, () => {
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      if (bloom) {
        gsap.from(el.querySelectorAll("circle"), {
          opacity: 0,
          scale: 0,
          duration: 0.7,
          ease: "back.out(2)",
          stagger: { amount: 1.1, from: "start" },
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      }
      if (spin) {
        gsap.to(el, {
          rotate: 90,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      }
    });
    return () => mm.revert();
    });
  }, [bloom, spin]);

  return (
    <svg
      ref={(node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as { current: SVGSVGElement | null }).current = node;
      }}
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${R * 2} ${R * 2}`}
      className={cn("pointer-events-none [&_circle]:origin-center [&_circle]:[transform-box:fill-box]", className)}
    >
      {pts.map((p) => (
        <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={accent && ACCENT_SEEDS.has(p.i) ? accent : color} />
      ))}
    </svg>
  );
}
