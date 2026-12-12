"use client";

import { useRef, useState } from "react";
import type { ImageAsset } from "@/data/images";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { ImageExpansion } from "./ImageExpansion";
import { registerGsap, gsap as gsapType } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface Props {
  items: ImageAsset[];
  label: string;
}

/**
 * Working Spaces: one large frame, changed by a mask-reveal with layered image movement.
 * Swipe, arrow keys, the index rail or the buttons move through the sequence.
 */
export function SpatialSlider({ items, label }: Props) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const tl = useRef<ReturnType<typeof gsapType.timeline> | null>(null);
  const pointer = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const current = useRef(0);

  const go = (to: number, dir?: 1 | -1) => {
    const n = ((to % items.length) + items.length) % items.length;
    if (n === current.current) return;
    const d = dir ?? (n > current.current ? 1 : -1);
    const from = slides.current[current.current];
    const next = slides.current[n];
    current.current = n;
    setIndex(n);
    if (!from || !next) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { gsap } = registerGsap();
    tl.current?.progress(1).kill();
    if (reduce) return; // class-driven visibility handles the swap instantly
    const nextImg = next.querySelector("[data-slide-img]");
    const fromImg = from.querySelector("[data-slide-img]");
    gsap.set(from, { opacity: 1, zIndex: 10 });
    gsap.set(next, { opacity: 1, zIndex: 20, clipPath: d > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" });
    tl.current = gsap
      .timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: () => { gsap.set([from, next], { clearProps: "all" }); },
      })
      .to(next, { clipPath: "inset(0 0 0 0)", duration: 1.0 }, 0)
      .fromTo(nextImg, { scale: 1.22, xPercent: d * 6 }, { scale: 1, xPercent: 0, duration: 1.5, ease: "power3.out" }, 0)
      .to(fromImg, { xPercent: d * -10, scale: 1.06, duration: 1.1 }, 0);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, -1); }
  };

  const item = items[index];

  return (
    <div className="px-4 md:px-[4vw]">
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-8">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={`${label} — use arrow keys or swipe`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => { pointer.current = { x: e.clientX, y: e.clientY, moved: false }; }}
          onPointerUp={(e) => {
            const p = pointer.current;
            pointer.current = null;
            if (!p) return;
            const dx = e.clientX - p.x, dy = e.clientY - p.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              p.moved = true;
              go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
            }
          }}
          className="on-image relative aspect-[4/5] touch-pan-y overflow-hidden bg-sand md:aspect-[16/9] md:max-h-[82svh] md:w-full"
        >
          {items.map((it, i) => (
            <div
              key={it.id}
              ref={(n) => { slides.current[i] = n; }}
              aria-hidden={i !== index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}: ${it.caption}`}
              className={cn("absolute inset-0", i === index ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0")}
            >
              <button
                type="button"
                tabIndex={i === index ? 0 : -1}
                aria-label={`Expand image: ${it.caption}`}
                onClick={() => setOpen(true)}
                className="group absolute inset-0 block cursor-zoom-in"
              >
                <div data-slide-img className="absolute inset-0">
                  <ImageFrame image={it} aspect={false} hoverZoom sizes="(min-width: 768px) 78vw, 100vw" className="absolute inset-0" />
                </div>
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-charcoal/55 to-transparent" />
              </button>
              <div className="pointer-events-none absolute bottom-5 left-5 md:bottom-7 md:left-7">
                <MinimalCaption label={it.label} caption={it.caption} tone="light" />
              </div>
            </div>
          ))}
        </div>

        {/* index rail */}
        <ol className="flex gap-2 overflow-x-auto md:flex-col md:gap-0 md:overflow-visible" aria-label={`${label} index`}>
          {items.map((it, i) => (
            <li key={it.id} className="shrink-0 md:border-t md:border-charcoal/15 md:last:border-b">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "group flex w-full items-baseline gap-4 rounded-full border px-4 py-2.5 text-left transition-colors md:rounded-none md:border-0 md:px-0 md:py-4",
                  i === index ? "border-olive bg-olive text-ivory md:bg-transparent md:text-charcoal" : "border-charcoal/30 text-charcoal/85 hover:text-charcoal",
                )}
              >
                <span className={cn("eyebrow tabular-nums", i === index ? "md:text-olive" : "")}>{String(i + 1).padStart(2, "0")}</span>
                <span className="relative font-display text-sm md:text-xl">
                  {it.caption}
                  <span aria-hidden="true" className={cn("absolute -bottom-1 left-0 hidden h-0.5 bg-sunflower transition-all duration-700 ease-[var(--ease-soft)] md:block", i === index ? "w-full" : "w-0")} />
                </span>
              </button>
            </li>
          ))}
          <li className="hidden items-center gap-2 pt-6 md:flex">
            <button type="button" onClick={() => go(index - 1, -1)} aria-label="Previous space" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
            </button>
            <button type="button" onClick={() => go(index + 1, 1)} aria-label="Next space" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </button>
          </li>
        </ol>
      </div>
      <p className="sr-only" aria-live="polite">{`Showing ${item.caption}, ${index + 1} of ${items.length}`}</p>

      <ImageExpansion items={items} index={open ? index : null} origin={null} onIndexChange={(i) => go(i)} onClose={() => setOpen(false)} />
    </div>
  );
}
