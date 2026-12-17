import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/utils";

const pill = "rounded-full border border-charcoal/10 bg-ivory/85 shadow-[0_10px_30px_-18px_rgba(57,55,47,0.55)] backdrop-blur-md";

const links = [
  { href: "/interior-designers-nagpur", label: "Interiors" },
  { href: "/residential-interiors-nagpur", label: "Homes" },
  { href: "/office-interiors-nagpur", label: "Offices" },
  { href: "/wooden-flooring-nagpur", label: "Flooring" },
  { href: "/custom-furniture-nagpur", label: "Furniture" },
];

/**
 * The floating header for content pages (service pages, journal): the same pills as the homepage
 * navigation, with plain crawlable links (full page loads, so no hidden copy of the previous page
 * stays in the DOM). `current` marks the page you are on.
 */
export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-start justify-between gap-3 p-3 md:p-5">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the immersive homepage is always entered with a full page load, so its scroll animations start clean */}
      <a href="/" aria-label="Fiora Spaces — home" className={cn(pill, "pointer-events-auto px-4 py-2.5 md:px-5")}>
        <Wordmark markClassName="size-6" />
      </a>

      <nav aria-label="Services" className={cn(pill, "pointer-events-auto hidden items-center py-1.5 pl-3 pr-1.5 lg:flex")}>
        <ul className="flex items-center">
          {links.map((l) => {
            const on = current === l.href;
            return (
              <li key={l.href}>
                <a href={l.href} aria-current={on ? "page" : undefined} className="eyebrow relative block px-3.5 py-3 transition-colors hover:text-olive">
                  {l.label}
                  <span aria-hidden="true" className={cn("absolute inset-x-3.5 bottom-2 h-0.5 origin-left bg-sunflower transition-transform duration-500 ease-[var(--ease-soft)]", on ? "scale-x-100" : "scale-x-0")} />
                </a>
              </li>
            );
          })}
        </ul>
        <a href="#enquire" className="eyebrow ml-2 rounded-full bg-sunflower px-4 py-3 text-charcoal transition-colors hover:bg-olive hover:text-ivory">
          Enquire
        </a>
      </nav>

      <a href="#enquire" className={cn(pill, "eyebrow pointer-events-auto flex min-h-12 items-center px-5 lg:hidden")}>
        Enquire
      </a>
    </header>
  );
}
