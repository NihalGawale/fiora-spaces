import { materials } from "@/data/experiences";
import { SectionTransition } from "@/components/animations/SectionTransition";
import { HorizontalGallery } from "@/components/animations/HorizontalGallery";
import { Reveal } from "@/components/animations/ImageReveal";
import { EnquiryLink } from "@/components/ui/EnquiryLink";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { ArrowLink } from "@/components/ui/ArrowLink";

/** Experience 03 — materials and details, with wooden flooring as the hero material. */
export function Materials() {
  return (
    <section id={materials.id} data-chapter={materials.label} aria-labelledby={`${materials.id}-heading`} className="relative">
      <SectionTransition id={materials.id} number={materials.number} label={materials.label} eyebrow={materials.eyebrow} headline={materials.headline} image={materials.threshold} />
      <div className="relative overflow-hidden bg-ivory pb-20 pt-14 md:pb-32 md:pt-24">
        <NaturalGeometry count={144} dotMin={0.6} dotMax={2.6} color="#61530E" accent="#F5AE02" spin className="absolute -left-[22vmin] top-10 size-[60vmin] opacity-[0.12]" />
        <Reveal className="relative mb-10 flex flex-col gap-6 px-5 md:mb-14 md:flex-row md:items-end md:justify-between md:px-[8vw]">
          <div>
            <p className="max-w-md font-display text-xl leading-snug text-charcoal/80 md:text-2xl">{materials.line}</p>
            <div className="mt-5 flex flex-col items-start gap-3">
              <ArrowLink href="/wooden-flooring-nagpur">Wooden flooring supply and installation</ArrowLink>
              <ArrowLink href="/custom-furniture-nagpur">Custom furniture and modular wardrobes</ArrowLink>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3 text-olive">Wooden flooring · supply &amp; installation</p>
            <EnquiryLink projectType="Wooden Flooring">Ask about flooring</EnquiryLink>
          </div>
        </Reveal>
        <HorizontalGallery items={materials.items} label="Materials and details" variant="materials" />
      </div>
    </section>
  );
}
