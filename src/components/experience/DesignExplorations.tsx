"use client";

import { useRef, useState } from "react";
import { explorationsCopy } from "@/data/experiences";
import { completedProjects, explorations } from "@/data/projects";
import type { ImageAsset } from "@/data/images";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { Reveal } from "@/components/animations/ImageReveal";
import { Parallax } from "@/components/animations/Parallax";
import { ImageExpansion } from "@/components/animations/ImageExpansion";
import { HorizontalGallery } from "@/components/animations/HorizontalGallery";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { cn } from "@/lib/utils";

const order: ImageAsset[] = [explorations.radial, explorations.section, explorations.arch, explorations.plan, explorations.board];

function Tile({ image, sizes, className, registerRef, onOpen }: { image: ImageAsset; sizes: string; className?: string; registerRef: (n: HTMLDivElement | null) => void; onOpen: () => void }) {
  return (
    <figure className={cn("relative", className)}>
      <Reveal mode="mask">
        <button
          type="button"
          aria-label={`Expand image: ${image.caption}`}
          onClick={onOpen}
          className="group block w-full cursor-zoom-in text-left shadow-[0_30px_60px_-40px_rgba(57,55,47,0.6)]"
        >
          <div ref={registerRef} data-reveal-inner>
            <ImageFrame image={image} hoverZoom sizes={sizes} />
          </div>
        </button>
      </Reveal>
      <figcaption className="mt-3">
        <MinimalCaption label={image.label} caption={image.caption} />
      </figcaption>
    </figure>
  );
}

/**
 * Experience 04 — an asymmetric, overlapping gallery. Everything here is labelled as a
 * design concept / material study / spatial exploration — never as completed work.
 */
export function DesignExplorations() {
  const [viewer, setViewer] = useState<{ i: number; rect: DOMRect | null } | null>(null);
  const rects = useRef<Record<string, HTMLDivElement | null>>({});

  const tile = (image: ImageAsset, sizes: string, className?: string) => (
    <Tile
      image={image}
      sizes={sizes}
      className={className}
      registerRef={(n) => { rects.current[image.id] = n; }}
      onOpen={() => setViewer({ i: order.findIndex((o) => o.id === image.id), rect: rects.current[image.id]?.getBoundingClientRect() ?? null })}
    />
  );

  return (
    <section id="explorations" data-chapter={explorationsCopy.label} aria-labelledby="explorations-heading" className="relative overflow-hidden bg-ivory py-24 md:py-40">
      <NaturalGeometry count={233} dotMin={0.5} dotMax={2.4} color="#61530E" accent="#F5AE02" spin className="absolute -right-[30vmin] top-24 size-[90vmin] opacity-[0.09]" />

      <Reveal stagger className="relative px-6 md:px-[8vw]">
        <p className="eyebrow flex items-center gap-3 text-olive">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
          {explorationsCopy.number} — {explorationsCopy.label}
        </p>
        <h2 id="explorations-heading" className="mt-5 max-w-[18ch] text-[clamp(2.25rem,5vw,4.75rem)] leading-[1.04]">
          {explorationsCopy.headline}
        </h2>
        <p className="mt-6 max-w-md text-charcoal/75">{explorationsCopy.note}</p>
      </Reveal>

      {/* composition A — overlapping portrait and landscape */}
      <div className="relative mt-16 grid grid-cols-1 gap-y-12 px-6 md:mt-28 md:grid-cols-12 md:gap-x-6 md:gap-y-0 md:px-[6vw]">
        {tile(explorations.radial, "(min-width: 768px) 32vw, 80vw", "w-[78%] md:col-span-4 md:col-start-1 md:row-span-2 md:row-start-1 md:w-auto")}
        <Parallax distance={40} className="md:col-span-7 md:col-start-6 md:row-start-1 md:mt-40">
          {tile(explorations.section, "(min-width: 768px) 58vw, 100vw")}
        </Parallax>
        <Parallax distance={90} className="relative z-10 ml-auto w-[64%] md:col-span-3 md:col-start-8 md:row-start-2 md:-mt-[7vw] md:ml-0 md:w-auto">
          {tile(explorations.arch, "(min-width: 768px) 24vw, 66vw")}
        </Parallax>
      </div>

      {/* composition B — offset landscape with a quiet text block */}
      <div className="relative mt-20 grid grid-cols-1 gap-y-10 px-6 md:mt-40 md:grid-cols-12 md:items-end md:gap-x-6 md:px-[6vw]">
        {tile(explorations.plan, "(min-width: 768px) 56vw, 92vw", "w-[92%] md:col-span-7 md:col-start-2 md:w-auto")}
        <Reveal className="md:col-span-3 md:col-start-10 md:pb-16">
          <p className="font-display text-xl leading-snug text-charcoal/85 md:text-2xl">
            Light, proportion and material are decided on paper long before anything is built.
          </p>
        </Reveal>
      </div>

      {/* composition C — full-bleed finale */}
      <div className="mt-20 md:mt-40">
        {tile(explorations.board, "100vw", "[&>div]:w-full [&_figcaption]:px-6 md:[&_figcaption]:px-[8vw]")}
      </div>

      {completedProjects.length > 0 && (
        <div className="mt-24 md:mt-40">
          <h3 className="mb-8 px-6 text-3xl md:px-[8vw]">Completed work</h3>
          <HorizontalGallery items={completedProjects} label="Completed projects" variant="projects" />
        </div>
      )}

      <ImageExpansion
        items={order}
        index={viewer?.i ?? null}
        origin={viewer?.rect ?? null}
        onIndexChange={(i) => setViewer((v) => (v ? { ...v, i } : v))}
        onClose={() => setViewer(null)}
      />
    </section>
  );
}
