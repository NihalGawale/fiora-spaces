import { about } from "@/data/experiences";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { Reveal } from "@/components/animations/ImageReveal";
import { Parallax } from "@/components/animations/Parallax";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { ArrowLink } from "@/components/ui/ArrowLink";

/** Experience 04 — brief, human, one photograph. */
export function AboutFiora() {
  return (
    <section id={about.id} data-chapter={about.label} aria-labelledby="about-heading" className="relative overflow-hidden bg-sand py-24 md:py-40">
      <NaturalGeometry count={144} dotMin={0.6} dotMax={2.8} color="#F7F4ED" accent="#F5AE02" bloom className="absolute -right-[16vmin] -top-[10vmin] size-[80vmin] opacity-80" />
      <div className="relative grid grid-cols-1 gap-12 px-6 md:grid-cols-12 md:items-center md:gap-8 md:px-[8vw]">
        <Parallax distance={30} className="md:col-span-5">
          <figure>
            <Reveal mode="mask">
              <div data-reveal-inner>
                <ImageFrame image={about.image} sizes="(min-width: 768px) 38vw, 100vw" />
              </div>
            </Reveal>
            <figcaption className="mt-3">
              <MinimalCaption label={about.image.label} caption={about.image.caption} />
            </figcaption>
          </figure>
        </Parallax>
        <Reveal stagger className="md:col-span-6 md:col-start-7">
          <p className="eyebrow mb-6 flex items-center gap-3 text-olive">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
            {about.number} — {about.label}
          </p>
          <h2 id="about-heading" className="text-[clamp(1.9rem,3.8vw,3.6rem)] leading-[1.1]">
            {about.headline}
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-charcoal/80">{about.body}</p>
          <ArrowLink href="/interior-designers-nagpur" className="mt-8">How we work as interior designers in Nagpur</ArrowLink>
        </Reveal>
      </div>
    </section>
  );
}
