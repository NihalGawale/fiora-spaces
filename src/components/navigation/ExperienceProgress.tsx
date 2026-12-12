"use client";

import { useEffect, useMemo, useRef } from "react";
import { phyllotaxis, cn } from "@/lib/utils";
import { chapters } from "@/data/experiences";
import { scrollToId } from "@/lib/animations";

const SEEDS = phyllotaxis(55, 50, 1.4, 4.6);

/** Scroll progress as a golden-angle seed-head that fills from the centre outward. */
export function ProgressRosette({ className }: { className?: string }) {
  const fill = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      // seeds sit at r ∝ √i, so a circular reveal of radius ∝ √p fills them in order
      if (fill.current) fill.current.style.clipPath = `circle(${(52 * Math.sqrt(p)).toFixed(1)}% at 50% 50%)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const dots = useMemo(() => SEEDS, []);
  return (
    <span className={cn("relative block size-9", className)} role="img" aria-label="Scroll progress through the exhibition">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 text-charcoal/25">
        {dots.map((p) => <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill="currentColor" />)}
      </svg>
      <svg ref={fill} aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 [clip-path:circle(0%_at_50%_50%)]">
        {dots.map((p) => <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={p.i % 8 === 0 ? "#F5AE02" : "#61530E"} />)}
      </svg>
    </span>
  );
}

/** Slim vertical rail of chapters for large screens. */
export function ChapterRail({ activeId }: { activeId: string }) {
  return (
    <nav aria-label="Exhibition chapters" className="fixed right-5 top-1/2 z-50 hidden -translate-y-1/2 xl:block">
      <ol className="flex flex-col items-end gap-3.5">
        {chapters.map((c) => {
          const on = c.id === activeId;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onClick={(e) => { e.preventDefault(); scrollToId(c.id); }}
                aria-current={on ? "location" : undefined}
                aria-label={c.nav}
                className="group flex items-center gap-3"
              >
                <span className={cn("eyebrow rounded-full bg-ivory/90 px-3 py-1 text-charcoal opacity-0 shadow-sm backdrop-blur transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100")}>
                  {c.nav}
                </span>
                <span
                  aria-hidden="true"
                  className={cn("block rounded-full ring-1 ring-charcoal/30 transition-all duration-500 ease-[var(--ease-soft)]", on ? "size-3 bg-sunflower ring-olive" : "size-2 bg-ivory group-hover:bg-olive")}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
