"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { registerGsap, whenNear, MQ } from "@/lib/gsap";

/** Gentle vertical drift tied to scroll. Desktop + motion-allowed only; transform-only. */
export function Parallax({ children, distance = 60, className }: { children: ReactNode; distance?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return whenNear(el, () => {
      const { gsap } = registerGsap();
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        gsap.fromTo(el, { y: distance }, { y: -distance, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } });
      });
      return () => mm.revert();
    });
  }, [distance]);
  return <div ref={ref} className={className}>{children}</div>;
}
