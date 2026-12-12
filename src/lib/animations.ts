"use client";

import { registerGsap } from "./gsap";

export const EASE = {
  exhibit: "power3.inOut",
  out: "power3.out",
  soft: "expo.out",
} as const;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll to a section by id. Uses GSAP's ScrollToPlugin for a controlled glide and
 * falls back to an instant jump when motion is reduced. Also updates the URL hash.
 */
export function scrollToId(id: string, opts: { duration?: number; offset?: number } = {}) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const { gsap } = registerGsap();
  const y = el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0);
  if (prefersReducedMotion()) {
    window.scrollTo({ top: y, behavior: "auto" });
  } else {
    gsap.to(window, {
      duration: opts.duration ?? 1.2,
      ease: EASE.exhibit,
      scrollTo: { y, autoKill: true },
    });
  }
  history.replaceState(null, "", id === "entrance" ? window.location.pathname : `#${id}`);
  // Move focus for keyboard / screen-reader users without scrolling again
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
