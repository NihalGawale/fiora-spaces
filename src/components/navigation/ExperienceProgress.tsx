"use client";

import { useEffect, useMemo, useRef } from "react";
import { phyllotaxis, cn } from "@/lib/utils";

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
