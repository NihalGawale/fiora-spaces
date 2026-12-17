import Image from "next/image";
import type { ImageAsset } from "@/data/images";
import { cn } from "@/lib/utils";

interface Props {
  image: Pick<ImageAsset, "src" | "alt" | "width" | "height" | "tone">;
  /** Responsive `sizes` attribute — always set this; it drives download size. */
  sizes: string;
  /** Reserve space from the image's own aspect ratio. Turn off when the parent is sized. */
  aspect?: boolean;
  /** Preload + eager (LCP image only). */
  preload?: boolean;
  hoverZoom?: boolean;
  /** `cover` fills the frame and crops; `contain` always shows the whole photograph. */
  fit?: "cover" | "contain";
  /** Encoder quality for the optimised copy (75 default; 90 for full-bleed photographs). */
  quality?: 75 | 90;
  /** A purely decorative copy (e.g. a blurred backdrop): empty alt so it is not announced twice. */
  decorative?: boolean;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
}

/**
 * Every photograph on the site goes through here: space is reserved up-front (no layout
 * shift), the dominant tone shows while it loads, and below-the-fold images lazy-load.
 */
export function ImageFrame({ image, sizes, aspect = true, preload = false, hoverZoom = false, fit = "cover", quality, decorative = false, className, imgClassName, objectPosition }: Props) {
  return (
    <div
      // when `aspect` is off the caller positions the frame (e.g. "absolute inset-0")
      className={cn("overflow-hidden", aspect && "relative", className)}
      style={{ backgroundColor: fit === "contain" ? undefined : image.tone, aspectRatio: aspect ? `${image.width} / ${image.height}` : undefined }}
    >
      <Image
        src={image.src}
        alt={decorative ? "" : image.alt}
        fill
        sizes={sizes}
        quality={quality}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        fetchPriority={preload ? "high" : "auto"}
        draggable={false}
        style={objectPosition ? { objectPosition } : undefined}
        className={cn(
          "select-none",
          fit === "contain" ? "object-contain" : "object-cover",
          hoverZoom && "transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.045] group-focus-visible:scale-[1.045]",
          imgClassName,
        )}
      />
    </div>
  );
}
