"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

let registered = false;

/** Register GSAP plugins exactly once, client-side only. */
export function registerGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export { gsap, ScrollTrigger };

/** matchMedia conditions shared by every animated component */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 768px)",
  mobile: "(max-width: 767px)",
} as const;

/**
 * Run `setup` once, the first time `el` comes within `rootMargin` of the viewport, instead of
 * during hydration. Creating dozens of ScrollTriggers up-front forces repeated layout and
 * blocks the main thread on slow phones; this keeps start-up work proportional to what is
 * actually near the visitor. Returns a cleanup that also reverts whatever `setup` returned.
 */
export function whenNear(el: Element, setup: () => (() => void) | void, rootMargin = "100% 0px 100% 0px") {
  let cleanup: (() => void) | void;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        cleanup = setup();
      }
    },
    { rootMargin },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    if (cleanup) cleanup();
  };
}
