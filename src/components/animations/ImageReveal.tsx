"use client";

import { useLayoutEffect, useRef, type ReactNode, type ElementType } from "react";
import { registerGsap, whenNear, MQ } from "@/lib/gsap";

interface Props {
  children: ReactNode;
  className?: string;
  /** "mask" wipes an image open; "up" lifts text/blocks in. */
  mode?: "mask" | "up";
  delay?: number;
  as?: ElementType;
  /** Stagger direct children instead of the wrapper itself */
  stagger?: boolean;
}

/**
 * Scroll-triggered reveal. Content is fully visible without JS and under reduced motion;
 * GSAP only applies the hidden "from" state once it is running, and cleans up on unmount.
 */
export function Reveal({ children, className, mode = "up", delay = 0, as: Tag = "div", stagger = false }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return whenNear(el, () => {
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const trigger = { trigger: el, start: "top 88%", once: true } as const;
      if (mode === "mask") {
        const inner = el.querySelector("[data-reveal-inner]");
        gsap.from(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.15, ease: "power3.inOut", delay, scrollTrigger: trigger, clearProps: "clipPath" });
        if (inner) gsap.from(inner, { scale: 1.18, duration: 1.6, ease: "power3.out", delay, scrollTrigger: trigger, clearProps: "transform" });
      } else {
        const targets = stagger ? Array.from(el.children) : el;
        gsap.from(targets, { y: 34, opacity: 0, duration: 0.9, ease: "power3.out", delay, stagger: stagger ? 0.09 : 0, scrollTrigger: trigger, clearProps: "transform,opacity" });
      }
    });
    return () => mm.revert();
    });
  }, [mode, delay, stagger]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
