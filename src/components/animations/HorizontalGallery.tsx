"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ImageAsset } from "@/data/images";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { ImageExpansion } from "./ImageExpansion";
import { Reveal } from "./ImageReveal";
import { cn } from "@/lib/utils";

interface Props {
  items: ImageAsset[];
  /** Accessible name for the region, e.g. "Living spaces" */
  label: string;
  variant?: "living" | "materials" | "projects";
}

const sizeClasses = {
  living: { landscape: "w-[84vw] md:w-[54vw]", portrait: "w-[70vw] md:w-[26vw]" },
  materials: { landscape: "w-[84vw] md:w-[44vw]", portrait: "w-[66vw] md:w-[23vw]" },
  projects: { landscape: "w-[84vw] md:w-[48vw]", portrait: "w-[70vw] md:w-[24vw]" },
} as const;

/**
 * A native, scroll-snapping horizontal sequence. It never captures the page's vertical
 * scroll: visitors can swipe / trackpad / drag (mouse) / use arrow keys / use the buttons.
 */
export function HorizontalGallery({ items, label, variant = "living" }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<{ i: number; rect: DOMRect | null } | null>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0, pointer: -1 });
  const raf = useRef(0);

  const updateProgress = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    if (bar.current) bar.current.style.transform = `scaleX(${0.08 + p * 0.92})`;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0, bd = Infinity;
    refs.current.forEach((li, i) => {
      if (!li) return;
      const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - center);
      if (d < bd) { bd = d; best = i; }
    });
    // at the very end the last card can never reach the centre — treat it as active
    if (max > 0 && el.scrollLeft >= max - 4) best = refs.current.length - 1;
    setActive((a) => (a === best ? a : best));
  }, []);

  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(updateProgress);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(items.length - 1, i));
    const li = refs.current[n];
    if (!li) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    li.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: window.innerWidth >= 768 ? "start" : "center", block: "nearest" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
    if (e.key === "Home") { e.preventDefault(); goTo(0); }
    if (e.key === "End") { e.preventDefault(); goTo(items.length - 1); }
  };

  // mouse drag (touch uses native scrolling)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scroller.current!;
    drag.current = { down: true, moved: false, x: e.clientX, left: el.scrollLeft, pointer: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current, el = scroller.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.dataset.dragging = "true";
      el.setPointerCapture(d.pointer);
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const el = scroller.current;
    if (!drag.current.down) return;
    drag.current.down = false;
    if (el) {
      delete el.dataset.dragging;
      if (drag.current.moved) {
        // glide to the nearest card
        const center = el.scrollLeft + el.clientWidth / 2;
        let best = 0, bd = Infinity;
        refs.current.forEach((li, i) => {
          if (!li) return;
          const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - center);
          if (d < bd) { bd = d; best = i; }
        });
        goTo(best);
      }
    }
  };

  const sizes = sizeClasses[variant];
  const last = items.length - 1;

  return (
    <div className="relative">
      <div
        ref={scroller}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${label} — use arrow keys, swipe or drag to explore`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.moved = false;
          }
        }}
        className={cn(
          "scrollbar-none flex snap-x snap-proximity items-start gap-4 overflow-x-auto overscroll-x-contain px-5 pb-4 md:cursor-grab md:gap-8 md:px-[8vw]",
          variant === "materials" && "md:gap-5",
        )}
      >
        {items.map((it, i) => {
          const portrait = it.height > it.width;
          return (
            <div
              key={it.id}
              ref={(n) => { refs.current[i] = n; }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              className={cn(
                "shrink-0 snap-center md:snap-start",
                portrait ? sizes.portrait : sizes.landscape,
                portrait && i % 2 === 1 && "md:mt-24",
                !portrait && i % 2 === 0 && "md:mt-10",
                variant === "materials" && !portrait && "md:mt-28",
              )}
            >
              <Reveal mode="mask" delay={Math.min(i, 3) * 0.08}>
                <button
                  type="button"
                  aria-label={`Expand image: ${it.caption}`}
                  onClick={() => setViewer({ i, rect: thumbs.current[i]?.getBoundingClientRect() ?? null })}
                  className="group block w-full cursor-zoom-in text-left"
                >
                  <div ref={(n) => { thumbs.current[i] = n; }} data-reveal-inner>
                    <ImageFrame image={it} hoverZoom sizes={portrait ? "(min-width: 768px) 30vw, 72vw" : "(min-width: 768px) 56vw, 86vw"} />
                  </div>
                </button>
              </Reveal>
              <div className="mt-3 flex items-center justify-between gap-3">
                <MinimalCaption label={it.label} caption={it.caption} />
                <span className="eyebrow tabular-nums text-olive" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            </div>
          );
        })}
        <div aria-hidden="true" className="w-[1vw] shrink-0 md:w-[4vw]" />
      </div>

      <div className="mt-6 flex items-center gap-5 px-5 md:px-[8vw]">
        <span className="eyebrow tabular-nums text-olive" aria-live="polite">
          {String(active + 1).padStart(2, "0")} <span className="text-charcoal/70">/ {String(items.length).padStart(2, "0")}</span>
        </span>
        <span className="relative h-px flex-1 bg-charcoal/15" aria-hidden="true">
          <span ref={bar} className="absolute inset-0 origin-left bg-olive" style={{ transform: "scaleX(0.08)" }} />
        </span>
        <span className="eyebrow hidden text-charcoal/75 md:inline">Drag · swipe · ← →</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous image" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory disabled:opacity-30 disabled:hover:border-charcoal/30 disabled:hover:bg-transparent disabled:hover:text-charcoal">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
          </button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === last} aria-label="Next image" className="grid size-11 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory disabled:opacity-30 disabled:hover:border-charcoal/30 disabled:hover:bg-transparent disabled:hover:text-charcoal">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </button>
        </div>
      </div>

      <ImageExpansion
        items={items}
        index={viewer?.i ?? null}
        origin={viewer?.rect ?? null}
        onIndexChange={(i) => setViewer((v) => (v ? { ...v, i } : v))}
        onClose={() => setViewer(null)}
      />
    </div>
  );
}
