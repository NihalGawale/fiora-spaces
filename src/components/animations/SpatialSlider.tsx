"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

/** Photo parallax inside a slide, as % of the slide width. Must stay ≤ the overscan below. */
const PARALLAX = 2.5;
/** The blurred backdrop is overscanned (see the slide markup) so parallax can never expose the frame. */
const DURATION = 1.15;

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Working Spaces: a continuous horizontal exhibition track.
 *
 * Every slide stays mounted inside one clipped viewport. A transition is ONE timeline that moves
 * the outgoing slide (0 → ∓100%) and the incoming slide (±100% → 0) together, so their edges
 * always touch and the frame can never show a gap. Direction decides which side the incoming
 * slide waits on, so previous/next, wrap-around and rail jumps all use the same mechanism.
 * Input during a transition is queued as a net destination instead of overlapping or snapping it.
 */
export function SpatialSlider({ items, label }: Props) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const tl = useRef<ReturnType<typeof gsapType.timeline> | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const current = useRef(0); // always the slide we are on, or travelling to
  const busy = useRef(false);
  const queued = useRef<{ to: number; dir: 1 | -1 } | null>(null);
  const goRef = useRef<(to: number, dir?: 1 | -1) => void>(() => {});
  const rail = useRef<HTMLOListElement>(null);

  // On mobile the index rail scrolls sideways: keep the active pill in view (no page scroll).
  useEffect(() => {
    const el = rail.current;
    const pill = el?.children[index] as HTMLElement | undefined;
    if (!el || !pill || el.scrollWidth <= el.clientWidth) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: pill.offsetLeft - (el.clientWidth - pill.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [index]);

  const go = useCallback(
    (to: number, dir?: 1 | -1) => {
      const n = mod(to, items.length);
      const from = current.current;
      const d: 1 | -1 = dir ?? (n > from ? 1 : -1);
      if (busy.current) {
        // mid-transition: remember where the visitor wants to end up (every press counts, but we
        // make one clean move to the final slide rather than stacking overlapping animations)
        queued.current = n === from ? null : { to: n, dir: d };
        return;
      }
      if (n === from) return;
      current.current = n;
      setIndex(n);

      const outgoing = slides.current[from];
      const incoming = slides.current[n];
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || !outgoing || !incoming) return; // class-driven visibility swaps instantly

      const { gsap } = registerGsap();
      const outImg = outgoing.querySelector("[data-slide-img]");
      const inImg = incoming.querySelector("[data-slide-img]");
      busy.current = true;
      // park the incoming slide flush against the outgoing one, on the side we are travelling toward
      gsap.set(outgoing, { opacity: 1, zIndex: 1, xPercent: 0 });
      gsap.set(incoming, { opacity: 1, zIndex: 2, xPercent: d * 100 });
      gsap.set(inImg, { xPercent: d * PARALLAX });
      tl.current = gsap
        .timeline({
          defaults: { duration: DURATION, ease: "power3.inOut" },
          onComplete: () => {
            gsap.set([outgoing, incoming], { clearProps: "transform,opacity,zIndex" });
            gsap.set([outImg, inImg], { clearProps: "transform" });
            busy.current = false;
            const q = queued.current;
            queued.current = null;
            if (q) goRef.current(q.to, q.dir);
          },
        })
        .to(outgoing, { xPercent: -d * 100 }, 0)
        .to(incoming, { xPercent: 0 }, 0)
        .to(outImg, { xPercent: -d * PARALLAX }, 0)
        .to(inImg, { xPercent: 0 }, 0);
    },
    [items.length],
  );

  useEffect(() => { goRef.current = go; }, [go]);

  const step = (d: 1 | -1) => go((queued.current?.to ?? current.current) + d, d);

  useEffect(() => () => { tl.current?.kill(); }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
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
          onPointerDown={(e) => { pointer.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => {
            const p = pointer.current;
            pointer.current = null;
            if (!p) return;
            const dx = e.clientX - p.x, dy = e.clientY - p.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              step(dx < 0 ? 1 : -1);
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
              className={cn("absolute inset-0 overflow-hidden will-change-transform", i === index ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0")}
            >
              <button
                type="button"
                tabIndex={i === index ? 0 : -1}
                aria-label={`Expand image: ${it.caption}`}
                onClick={() => setOpen(true)}
                className="group absolute inset-0 block cursor-zoom-in"
              >
                {/* The whole photograph is always shown (contain). Whatever the frame has left over is
                    filled by a blurred, dimmed copy of the same photo, so nothing is cropped or zoomed
                    and there are no hard letterbox bars. Only the backdrop is overscanned for parallax. */}
                <div data-slide-img className="absolute inset-0">
                  <div aria-hidden="true" className="absolute inset-0 scale-[1.25] blur-2xl brightness-[0.8] saturate-[0.9]">
                    <ImageFrame image={it} decorative aspect={false} sizes="25vw" className="absolute inset-0" />
                  </div>
                  <ImageFrame image={it} aspect={false} fit="contain" sizes="(min-width: 768px) 78vw, 100vw" className="absolute inset-0" />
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
        <ol ref={rail} className="scrollbar-none relative -my-1 flex gap-2 overflow-x-auto py-1 md:my-0 md:flex-col md:gap-0 md:overflow-visible md:py-0" aria-label={`${label} index`}>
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
            <button type="button" onClick={() => step(-1)} aria-label="Previous space" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next space" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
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
