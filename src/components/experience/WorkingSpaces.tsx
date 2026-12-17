import { working } from "@/data/experiences";
import { SectionTransition } from "@/components/animations/SectionTransition";
import { SpatialSlider } from "@/components/animations/SpatialSlider";
import { Reveal } from "@/components/animations/ImageReveal";
import { ArrowLink } from "@/components/ui/ArrowLink";

/** Experience 02 — corporate and commercial interiors (equal weight to residential). */
export function WorkingSpaces() {
  return (
    <section id={working.id} data-chapter={working.label} aria-labelledby={`${working.id}-heading`} className="relative">
      <SectionTransition id={working.id} number={working.number} label={working.label} eyebrow={working.eyebrow} headline={working.headline} image={working.threshold} objectPosition="50% 55%" />
      <div className="bg-sand/70 pb-20 pt-14 md:pb-32 md:pt-24">
        <Reveal className="mb-10 px-5 md:mb-14 md:px-[8vw]">
          <p className="max-w-md font-display text-xl leading-snug text-charcoal/80 md:text-2xl">{working.line}</p>
          <ArrowLink href="/office-interiors-nagpur" className="mt-5">Office and commercial interior design</ArrowLink>
        </Reveal>
        <SpatialSlider items={working.items} label="Working spaces" />
      </div>
    </section>
  );
}
