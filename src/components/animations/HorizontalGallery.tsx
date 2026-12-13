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

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * A native, scroll-snapping horizontal sequence. `scrollLeft` is the single source of truth for
 * position: touch / trackpad use the browser's own scrolling, a mouse drag writes `scrollLeft`
 * directly, and the buttons / keys / release-glide all go through `scrollTo` to the same snap
 * points that the CSS snapping uses. It never captures the page's vertical scroll, never loops,
 * and stops at both ends.
 */
export function HorizontalGallery({ items, label, variant = "living" }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<{ i: number; rect: DOMRect | null } | null>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0, pointer: -1, t: 0, lastX: 0, lastT: 0, v: 0 });
  const raf = useRef(0);
  const glide = useRef<{ timer: number; stop: () => void } | null>(null);

  /**
   * The scrollLeft at which each card is "at rest", using the same alignment as the CSS snap
   * (start on desktop, inside the scroll-padding; centre on mobile), clamped to the real
   * scrollable range. Cards near the end clamp to the maximum together.
   */
  const snapPoints = useCallback(() => {
    const el = scroller.current;
    if (!el) return [];
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const er = el.getBoundingClientRect();
    const desktop = window.innerWidth >= 768;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    return refs.current.map((li) => {
      if (!li) return 0;
      const left = li.getBoundingClientRect().left - er.left + el.scrollLeft;
      return clamp(desktop ? left - pad : left + li.offsetWidth / 2 - el.clientWidth / 2, 0, max);
    });
  }, []);

  /** Index of the snap point nearest to a scroll position (ties favour the later card). */
  const nearest = useCallback((pts: number[], at: number) => {
    let best = 0, bd = Infinity;
    pts.forEach((p, i) => {
      const d = Math.abs(p - at);
      if (d <= bd) { bd = d; best = i; }
    });
    return best;
  }, []);

  const updateProgress = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    if (bar.current) bar.current.style.transform = `scaleX(${0.08 + p * 0.92})`;
    const best = nearest(snapPoints(), el.scrollLeft);
    setActive((a) => (a === best ? a : best));
  }, [nearest, snapPoints]);

  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(updateProgress);
  };

  const stopGlide = useCallback(() => {
    glide.current?.stop();
    glide.current = null;
  }, []);

  useEffect(() => () => { cancelAnimationFrame(raf.current); stopGlide(); }, [stopGlide]);

  /**
   * Scroll to an exact position. Snapping is switched off for the duration so the browser can't
   * fight the animation, then handed back once it has settled.
   */
  const scrollToLeft = useCallback((left: number) => {
    const el = scroller.current;
    if (!el) return;
    stopGlide();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || Math.abs(left - el.scrollLeft) < 1) {
      el.scrollTo({ left, behavior: "auto" });
      delete el.dataset.snap;
      return;
    }
    el.dataset.snap = "off";
    const done = () => {
      el.removeEventListener("scrollend", done);
      window.clearTimeout(timer);
      delete el.dataset.snap;
      if (glide.current?.timer === timer) glide.current = null;
    };
    const timer = window.setTimeout(done, 1000);
    el.addEventListener("scrollend", done, { once: true });
    glide.current = { timer, stop: done };
    el.scrollTo({ left, behavior: "smooth" });
  }, [stopGlide]);

  const goTo = (i: number) => {
    const n = clamp(i, 0, items.length - 1);
    const pts = snapPoints();
    if (pts[n] === undefined) return;
    scrollToLeft(pts[n]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
    if (e.key === "Home") { e.preventDefault(); goTo(0); }
    if (e.key === "End") { e.preventDefault(); goTo(items.length - 1); }
  };

  // Mouse drag (touch / pen use the browser's native scrolling). The pointer delta is measured
  // from where the drag began and written straight to scrollLeft, so the browser clamps it to
  // [0, max] and reversing direction simply retraces the same positions.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scroller.current!;
    stopGlide();
    const now = performance.now();
    drag.current = { down: true, moved: false, x: e.clientX, left: el.scrollLeft, pointer: e.pointerId, t: now, lastX: e.clientX, lastT: now, v: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current, el = scroller.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.dataset.dragging = "true";
      el.dataset.snap = "off"; // no snapping while the pointer holds the track
      el.setPointerCapture(d.pointer);
    }
    if (!d.moved) return;
    el.scrollLeft = d.left - dx;
    // smoothed pointer velocity (px/ms) for flick detection on release
    const now = performance.now(), dt = now - d.lastT;
    if (dt > 0) {
      d.v = 0.6 * ((e.clientX - d.lastX) / dt) + 0.4 * d.v;
      d.lastX = e.clientX;
      d.lastT = now;
    }
  };
  const endDrag = () => {
    const el = scroller.current;
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    if (!el) return;
    delete el.dataset.dragging;
    if (!d.moved) return;
    // Release: settle on a snap point without ever fighting the drag. A deliberate pull (more than
    // a few px, or a flick) carries on to the next point in the direction of travel; a tiny
    // nudge settles on the nearest point. Never wraps; the ends are clamped.
    const pts = snapPoints();
    const cur = el.scrollLeft;
    const net = cur - d.left; // >0: the track moved forward (dragged left)
    const stale = performance.now() - d.lastT > 80; // paused before releasing: not a flick
    const flick = !stale && Math.abs(d.v) > 0.4;
    const forward = flick ? d.v < 0 : net > 0;
    let target = pts[nearest(pts, cur)];
    if (flick || Math.abs(net) > 40) {
      const ahead = forward ? pts.filter((p) => p >= cur - 8) : pts.filter((p) => p <= cur + 8);
      if (ahead.length) target = forward ? Math.min(...ahead) : Math.max(...ahead);
      else target = forward ? Math.max(...pts) : Math.min(...pts);
    }
    scrollToLeft(target);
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
        onLostPointerCapture={endDrag}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.moved = false;
          }
        }}
        className={cn(
          "scrollbar-none flex snap-x snap-proximity scroll-px-5 items-start gap-4 overflow-x-auto overscroll-x-contain px-5 pb-4 data-[snap=off]:snap-none md:scroll-px-[8vw] md:cursor-grab md:gap-8 md:px-[8vw]",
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
