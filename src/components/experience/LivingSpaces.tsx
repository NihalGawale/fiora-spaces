import { living } from "@/data/experiences";
import { SectionTransition } from "@/components/animations/SectionTransition";
import { HorizontalGallery } from "@/components/animations/HorizontalGallery";
import { Reveal } from "@/components/animations/ImageReveal";
import { ArrowLink } from "@/components/ui/ArrowLink";

/** Experience 01 — residential interiors. */
export function LivingSpaces() {
  return (
    <section id={living.id} data-chapter={living.label} aria-labelledby={`${living.id}-heading`} className="relative">
      <SectionTransition id={living.id} number={living.number} label={living.label} eyebrow={living.eyebrow} headline={living.headline} image={living.threshold} objectPosition="50% 60%" />
      <div className="bg-ivory pb-20 pt-14 md:pb-32 md:pt-24">
        <Reveal className="mb-10 px-5 md:mb-14 md:px-[8vw]">
          <p className="max-w-md font-display text-xl leading-snug text-charcoal/80 md:text-2xl">{living.line}</p>
          <ArrowLink href="/residential-interiors-nagpur" className="mt-5">Residential interior design in Nagpur</ArrowLink>
        </Reveal>
        <HorizontalGallery items={living.items} label="Living spaces" variant="living" />
      </div>
    </section>
  );
}
