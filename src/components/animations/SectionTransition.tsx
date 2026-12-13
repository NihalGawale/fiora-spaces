"use client";

import { useLayoutEffect, useRef } from "react";
import type { ImageAsset } from "@/data/images";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { NaturalGeometry } from "./NaturalGeometry";
import { registerGsap, whenNear, MQ } from "@/lib/gsap";

interface Props {
  id: string;
  number: string;
  label: string;
  eyebrow: string;
  headline: string;
  image: ImageAsset;
  /** Image focal point when cropped to the viewport */
  objectPosition?: string;
  headingLevel?: "h2";
}

/**
 * The threshold into each experience. A pinned (CSS sticky) stage: a small window of the
 * next space opens as you scroll until the photograph fills the screen and the title arrives.
 * Without JS / with reduced motion it is simply a full-bleed image with its title.
 */
export function SectionTransition({ id, number, label, eyebrow, headline, image, objectPosition }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const geo = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const trackEl = track.current;
    if (!trackEl) return;
    return whenNear(trackEl, () => {
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();
    /*
     * Geometry: the window is defined by FOUR explicit, symmetric insets (top right bottom left,
     * as % of the stage), so its centre is the stage centre and every edge travels outward
     * together. Both endpoints are written out in full on purpose — if the start is left to be
     * read back from the browser it comes back as a shorthand ("inset(16% 28%)"), GSAP then pairs
     * 2 values against 4 positionally, and only top/right animate while bottom/left snap to 0.
     *
     * One timeline, one linear curve: clip window and photo scale share the same span (0 → EXPAND),
     * so the photograph simply grows. The title arrives after the image has filled the screen.
     */
    const EXPAND = 0.75;
    const build = (y: number, x: number) => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: track.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.fromTo(media.current, { clipPath: `inset(${y}% ${x}% ${y}% ${x}%)` }, { clipPath: "inset(0% 0% 0% 0%)", duration: EXPAND }, 0)
        .fromTo(photo.current, { scale: 1.32 }, { scale: 1, duration: EXPAND }, 0)
        .to(intro.current, { opacity: 0, duration: 0.3 }, 0)
        .to(geo.current, { rotate: 120, scale: 1.5, duration: EXPAND }, 0)
        .to(geo.current, { opacity: 0, duration: 0.3 }, 0)
        .fromTo(copy.current, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1 - EXPAND, ease: "power2.out" }, EXPAND);
    };
    mm.add(`${MQ.motion} and ${MQ.desktop}`, () => build(16, 31));
    mm.add(`${MQ.motion} and ${MQ.mobile}`, () => build(28, 16));
    return () => mm.revert();
    });
  }, []);

  return (
    <div ref={track} className="relative h-svh motion-safe:h-[190svh] motion-safe:md:h-[240svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-ivory">
        {/* the room title before the image opens */}
        <div ref={intro} className="absolute inset-0 flex flex-col justify-between px-6 pb-[11svh] pt-24 md:justify-center md:px-[8vw] md:py-0" aria-hidden="true">
          {/* on mobile the number sits above the window and the eyebrow below it, so the opening image never covers either */}
          <span className="font-display text-[5.5rem] leading-[0.8] text-olive/10 md:text-[clamp(6rem,16vw,15rem)]">{number}</span>
          <span className="eyebrow text-olive md:mt-4 md:max-w-[20vw]">{eyebrow}</span>
        </div>

        <NaturalGeometry
          ref={geo}
          count={144}
          dotMin={0.7}
          dotMax={3}
          color="#61530E"
          accent="#F5AE02"
          className="absolute right-6 top-24 size-[28vw] text-olive opacity-40 md:-right-[18vmin] md:top-1/2 md:size-[60vmin] md:-translate-y-1/2"
        />

        <div ref={media} className="on-image absolute inset-0">
          <div ref={photo} className="absolute inset-0">
            <ImageFrame image={image} aspect={false} sizes="100vw" quality={90} className="absolute inset-0" objectPosition={objectPosition} />
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-charcoal/10 to-transparent" />
          <div ref={copy} className="absolute inset-x-0 bottom-0 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:px-[8vw] md:pb-[9vh]">
            <p className="eyebrow mb-4 flex items-center gap-3 text-white">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
              {number} — {label}
            </p>
            <h2 id={`${id}-heading`} className="max-w-[16ch] text-[clamp(2.25rem,5.2vw,5rem)] leading-[1.02] text-white">
              {headline}
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}
