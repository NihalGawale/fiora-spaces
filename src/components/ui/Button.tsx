import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "light";

interface Common {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}
type AnchorProps = Common & { href: string } & Omit<ComponentPropsWithoutRef<"a">, keyof Common | "href">;
type ButtonProps = Common & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, keyof Common>;

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-[0.8125rem] font-bold uppercase tracking-[0.14em] transition-colors duration-500 ease-[var(--ease-soft)] disabled:cursor-not-allowed disabled:opacity-60 min-h-12";

const variants: Record<Variant, string> = {
  primary: "bg-sunflower text-charcoal hover:bg-olive hover:text-ivory focus-visible:bg-olive focus-visible:text-ivory",
  ghost: "border border-charcoal/35 text-charcoal hover:border-olive hover:bg-olive hover:text-ivory",
  light: "border border-white/70 bg-white/10 text-white backdrop-blur-sm hover:border-sunflower hover:bg-sunflower hover:text-charcoal",
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0 transition-transform duration-500 ease-[var(--ease-soft)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
    >
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

export function Button(props: AnchorProps | ButtonProps) {
  const { variant = "primary", arrow = true, className, children, ...rest } = props;
  const cls = cn(base, variants[variant], className);
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  if ("href" in rest && rest.href !== undefined) {
    const { href, ...a } = rest as Omit<AnchorProps, keyof Common>;
    return (
      <a href={href} className={cls} {...a}>
        {inner}
      </a>
    );
  }
  const b = rest as Omit<ButtonProps, keyof Common>;
  return (
    <button type="button" className={cls} {...b}>
      {inner}
    </button>
  );
}
