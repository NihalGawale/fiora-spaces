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
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
}

/**
 * Every photograph on the site goes through here: space is reserved up-front (no layout
 * shift), the dominant tone shows while it loads, and below-the-fold images lazy-load.
 */
export function ImageFrame({ image, sizes, aspect = true, preload = false, hoverZoom = false, className, imgClassName, objectPosition }: Props) {
  return (
    <div
      // when `aspect` is off the caller positions the frame (e.g. "absolute inset-0")
      className={cn("overflow-hidden", aspect && "relative", className)}
      style={{ backgroundColor: image.tone, aspectRatio: aspect ? `${image.width} / ${image.height}` : undefined }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        fetchPriority={preload ? "high" : "auto"}
        draggable={false}
        style={objectPosition ? { objectPosition } : undefined}
        className={cn(
          "select-none object-cover",
          hoverZoom && "transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.045] group-focus-visible:scale-[1.045]",
          imgClassName,
        )}
      />
    </div>
  );
}
