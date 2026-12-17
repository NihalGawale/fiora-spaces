import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  href: string;
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

/**
 * A quiet, underlined text link with a small arrow — the site's in-copy link style.
 * A plain anchor on purpose: links into and out of the immersive homepage (and between the
 * static content pages) are full page loads, so scroll animations always start clean.
 */
export function ArrowLink({ href, children, className, tone = "dark" }: Props) {
  return (
    <a
      href={href}
      className={cn(
        "group/al inline-flex items-center gap-2 text-sm font-semibold underline decoration-sunflower decoration-2 underline-offset-[6px] transition-colors",
        tone === "light" ? "text-white hover:decoration-white" : "text-olive hover:text-charcoal",
        className,
      )}
    >
      <span>{children}</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 transition-transform duration-500 ease-[var(--ease-soft)] group-hover/al:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </a>
  );
}
