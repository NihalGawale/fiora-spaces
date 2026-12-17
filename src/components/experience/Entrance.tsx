"use client";

import { useLayoutEffect, useRef } from "react";
import { images } from "@/data/images";
import { entrance } from "@/data/experiences";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { Button } from "@/components/ui/Button";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { registerGsap, MQ } from "@/lib/gsap";
import { scrollToId } from "@/lib/animations";

/**
 * Experience 00 — The Entrance.
 * A full-bleed architectural image that covers the whole viewport, edge to edge. "Enter
 * experience" lets a ring of golden-angle seeds bloom across the image and glides into the
 * first space.
 */
export function Entrance() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const geo = useRef<SVGSVGElement>(null);
  const entering = useRef(false);

  useLayoutEffect(() => {
    const { gsap, ScrollTrigger } = registerGsap();
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      // arrival: the photograph settles in, text rises (short — never blocks the page).
      // The image always fills the viewport: there is no clip or inset, so no gap at any edge.
      gsap.fromTo(frame.current, { scale: 1.05 }, { scale: 1, duration: 1.4, ease: "power3.out", clearProps: "scale" });
      gsap.from(copy.current ? Array.from(copy.current.children) : [], { y: 36, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.35, clearProps: "transform,opacity" });
      // as you leave, the photograph drifts and settles
      gsap.to(photo.current, { yPercent: 10, scale: 1.08, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(copy.current, { opacity: 0, y: -50, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "55% top", scrub: true } });
      // when the visitor has fully left, rewind the "entered" state for a clean return
      ScrollTrigger.create({
        trigger: root.current,
        start: "bottom top",
        onEnter: () => {
          entering.current = false;
          gsap.set(frame.current, { clearProps: "scale" });
          gsap.set(geo.current, { clearProps: "all" });
        },
      });
    });
    return () => mm.revert();
  }, []);

  const enter = (e: React.MouseEvent) => {
    e.preventDefault();
    if (entering.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return scrollToId("living", { duration: 0 });
    entering.current = true;
    const { gsap } = registerGsap();
    gsap
      .timeline({ defaults: { ease: "power3.inOut" } })
      .to(copy.current, { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }, 0)
      .fromTo(frame.current, { scale: 1 }, { scale: 1.08, duration: 1.2 }, 0)
      .fromTo(geo.current, { scale: 0.12, opacity: 0.95, rotate: 0 }, { scale: 2.8, opacity: 0, rotate: 80, duration: 1.5, ease: "power2.out" }, 0.05)
      .add(() => scrollToId("living", { duration: 1.5 }), 0.75);
  };

  return (
    <section id="entrance" data-chapter="Entrance" aria-labelledby="entrance-heading" className="relative h-svh min-h-[34rem] overflow-hidden bg-ivory">
      <div ref={frame} className="on-image absolute inset-0">
        <div ref={photo} className="absolute inset-0">
          <ImageFrame image={images.entrance} aspect={false} preload sizes="100vw" className="absolute inset-0" objectPosition="50% 55%" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/5 to-charcoal/20" />
      </div>

      <NaturalGeometry
        ref={geo}
        count={233}
        dotMin={0.5}
        dotMax={2.6}
        color="#F7F4ED"
        accent="#F5AE02"
        className="absolute left-1/2 top-1/2 size-[120vmax] -translate-x-1/2 -translate-y-1/2 opacity-0"
      />

      <div ref={copy} className="on-image absolute inset-x-0 bottom-0 flex flex-col gap-6 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:flex-row md:items-end md:justify-between md:px-[calc(4vw+16px)] md:pb-[calc(7vh+16px)]">
        <div className="max-w-3xl">
          {/* One H1 made of what is already visible: the studio-and-city line, then the brand statement.
              Nothing is hidden except a pause for screen readers between the two parts. */}
          <h1 id="entrance-heading" className="text-white">
            <span className="eyebrow mb-5 flex items-center gap-3">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
              {entrance.discipline}
            </span>
            <span className="sr-only"> — </span>
            <span className="block text-[clamp(2.5rem,6.2vw,5.75rem)] leading-[1]">{entrance.headline}</span>
          </h1>
        </div>
        <div>
          <Button href="#living" variant="light" onClick={enter} aria-label="Enter experience: go to Living Spaces">
            <span className="flex items-center gap-3">
              <NaturalGeometry count={34} dotMin={1.4} dotMax={7} color="currentColor" className="size-5" />
              {entrance.enter}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
