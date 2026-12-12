import { cn } from "@/lib/utils";

interface Props {
  label: string;
  caption?: string;
  index?: string;
  tone?: "dark" | "light";
  className?: string;
}

/** The small exhibition-label that sits under or over each image. */
export function MinimalCaption({ label, caption, index, tone = "dark", className }: Props) {
  return (
    <p className={cn("eyebrow flex items-center gap-2.5", tone === "light" ? "text-white" : "text-charcoal", className)}>
      <span aria-hidden="true" className="inline-block size-1.5 shrink-0 rounded-full bg-sunflower" />
      {index && <span className={tone === "light" ? "text-white/80" : "text-olive"}>{index}</span>}
      <span>{caption ?? label}</span>
      {caption && <span className={cn("font-medium normal-case tracking-normal", tone === "light" ? "text-white/85" : "text-charcoal/85")}>{label}</span>}
    </p>
  );
}
