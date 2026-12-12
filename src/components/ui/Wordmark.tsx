import { phyllotaxis, cn } from "@/lib/utils";

const MARK = phyllotaxis(34, 50, 1.6, 6.2);

/** Brand mark (34 seeds at the golden angle) — also the favicon's source geometry. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={cn("size-7", className)}>
      {MARK.map((p) => (
        <circle key={p.i} cx={p.x} cy={p.y} r={p.r} fill={[5, 8, 13, 21, 34].includes(p.i) ? "#F5AE02" : "#61530E"} />
      ))}
    </svg>
  );
}

export function Wordmark({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className={markClassName} />
      <span className="font-display text-[1.2rem] leading-none tracking-[-0.01em] [font-variation-settings:'SOFT'_100,'opsz'_72]">
        Fiora <span className="italic text-olive">Spaces</span>
      </span>
    </span>
  );
}
