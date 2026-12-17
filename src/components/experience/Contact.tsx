import { contact } from "@/data/experiences";
import { siteConfig } from "@/data/site";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { NaturalGeometry } from "@/components/animations/NaturalGeometry";
import { Reveal } from "@/components/animations/ImageReveal";

/** Experience 05 — a warm closing image and a working enquiry form. */
export function Contact() {
  const { email, phone, whatsapp, instagram } = siteConfig.contact;
  const hasDetails = Boolean(email || phone || whatsapp || instagram);
  return (
    <section id={contact.id} data-chapter={contact.label} data-analytics-area="contact" aria-labelledby="contact-heading" className="relative overflow-hidden bg-ivory">
      <div className="on-image absolute inset-x-0 top-0 h-[78svh] md:inset-0 md:h-full">
        <ImageFrame image={contact.image} aspect={false} sizes="100vw" className="absolute inset-0" objectPosition="50% 60%" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-charcoal/45 via-charcoal/25 to-ivory md:bg-gradient-to-r md:from-charcoal/70 md:via-charcoal/25 md:to-charcoal/10" />
        <NaturalGeometry count={144} dotMin={0.6} dotMax={2.6} color="#F7F4ED" accent="#F5AE02" bloom className="absolute -left-[14vmin] bottom-[-14vmin] hidden size-[70vmin] opacity-60 md:block" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-svh max-w-[100rem] grid-cols-1 gap-10 px-5 pb-16 pt-[22svh] md:grid-cols-12 md:items-center md:gap-8 md:px-[6vw] md:py-28">
        <Reveal stagger className="on-image text-white md:col-span-6 lg:col-span-6">
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />
            {contact.number} — {contact.label}
          </p>
          <h2 id="contact-heading" className="text-[clamp(2.5rem,6vw,5.5rem)] leading-[1]">
            {contact.headline}
          </h2>
          <p className="mt-5 font-display text-2xl text-white/95 md:text-3xl">{contact.body}</p>
          {hasDetails && (
            <ul className="mt-10 flex flex-col gap-3 text-base">
              {email && (
                <li>
                  <a className="underline decoration-sunflower decoration-2 underline-offset-4 hover:decoration-white" href={`mailto:${email}`}>{email}</a>
                </li>
              )}
              {phone && (
                <li>
                  <a className="underline decoration-sunflower decoration-2 underline-offset-4 hover:decoration-white" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>
                </li>
              )}
              {instagram && (
                <li>
                  <a className="underline decoration-sunflower decoration-2 underline-offset-4 hover:decoration-white" href={instagram} target="_blank" rel="noopener noreferrer">
                    Instagram <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-5 font-bold backdrop-blur hover:bg-sunflower hover:text-charcoal" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                    Chat on WhatsApp
                  </a>
                </li>
              )}
            </ul>
          )}
        </Reveal>

        <Reveal className="md:col-span-6 lg:col-span-5 lg:col-start-8">
          <div className="rounded-[3px] bg-ivory p-6 shadow-[0_40px_80px_-40px_rgba(57,55,47,0.55)] md:p-10">
            <h3 className="mb-1 text-2xl md:text-3xl">Start a conversation</h3>
            <p className="mb-7 text-sm text-charcoal/80">Tell us a little about the space. We’ll reply personally.</p>
            <EnquiryForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
