"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chapters } from "@/data/experiences";
import { Wordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";
import { ProgressRosette, ChapterRail } from "./ExperienceProgress";
import { scrollToId } from "@/lib/animations";
import { cn } from "@/lib/utils";

const links = [
  { id: "living", label: "Explore" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const pill = "rounded-full border border-charcoal/10 bg-ivory/85 shadow-[0_10px_30px_-18px_rgba(57,55,47,0.55)] backdrop-blur-md";

/**
 * Minimal floating navigation: wordmark (always returns to the entrance), Explore / About /
 * Contact, and a seed-head that fills as you move through the exhibition.
 */
export function ExhibitionNavigation() {
  const [active, setActive] = useState("entrance");
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // which chapter is under the middle of the viewport
  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = useCallback((id: string) => {
    setMenu(false);
    // let the menu close before the page glides
    requestAnimationFrame(() => scrollToId(id));
  }, []);

  // menu: scroll lock, Esc, focus handling
  useEffect(() => {
    if (!menu) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("a,button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); menuBtn.current?.focus(); }
      if (e.key === "Tab" && panel.current) {
        const f = Array.from(panel.current.querySelectorAll<HTMLElement>("a,button")).concat(menuBtn.current ? [menuBtn.current] : []);
        const a = document.activeElement;
        if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { html.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [menu]);

  const current = chapters.find((c) => c.id === active);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-start justify-between p-3 md:p-5">
        <a
          href="#entrance"
          onClick={(e) => { e.preventDefault(); setMenu(false); scrollToId("entrance"); }}
          aria-label="Fiora Spaces — back to the beginning"
          className={cn(pill, "pointer-events-auto px-4 py-2.5 md:px-5")}
        >
          <Wordmark markClassName="size-6" />
        </a>

        <nav aria-label="Primary" className={cn(pill, "pointer-events-auto hidden items-center gap-1 py-1.5 pl-3 pr-2 md:flex")}>
          <ul className="flex items-center">
            {links.map((l) => {
              const on = (l.id === "living" && ["living", "working", "materials", "explorations"].includes(active)) || l.id === active;
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => { e.preventDefault(); scrollToId(l.id); }}
                    aria-current={on ? "true" : undefined}
                    className="eyebrow relative block px-4 py-3 transition-colors hover:text-olive"
                  >
                    {l.label}
                    <span aria-hidden="true" className={cn("absolute inset-x-4 bottom-2 h-0.5 origin-left bg-sunflower transition-transform duration-500 ease-[var(--ease-soft)]", on ? "scale-x-100" : "scale-x-0")} />
                  </a>
                </li>
              );
            })}
          </ul>
          <span className="eyebrow hidden w-36 truncate pl-2 text-right text-olive lg:block" aria-live="polite">
            {current?.nav}
          </span>
          <ProgressRosette />
        </nav>

        <button
          ref={menuBtn}
          type="button"
          onClick={() => setMenu((m) => !m)}
          aria-expanded={menu}
          aria-controls="mobile-menu"
          className={cn(pill, "pointer-events-auto flex min-h-12 items-center gap-2.5 py-1.5 pl-4 pr-2 md:hidden")}
        >
          <span className="eyebrow">{menu ? "Close" : "Menu"}</span>
          <ProgressRosette className="size-8" />
        </button>
      </header>

      <ChapterRail activeId={active} />

      {menu && (
        <div
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Exhibition menu"
          className="fixed inset-0 z-[55] flex flex-col bg-ivory px-6 pb-8 pt-24 md:hidden"
        >
          <ol className="flex flex-1 flex-col justify-center gap-1">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => { e.preventDefault(); go(c.id); }}
                  aria-current={c.id === active ? "true" : undefined}
                  className="group flex min-h-14 items-baseline gap-4 border-b border-charcoal/10 py-2"
                >
                  <span className="eyebrow w-6 tabular-nums text-olive">{String(i).padStart(2, "0")}</span>
                  <span className={cn("font-display text-[1.9rem] leading-tight", c.id === active && "italic text-olive")}>{c.nav}</span>
                </a>
              </li>
            ))}
          </ol>
          <Button href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="w-full">
            Start a conversation
          </Button>
        </div>
      )}
    </>
  );
}
