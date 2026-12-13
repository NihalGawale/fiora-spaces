"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ImageAsset } from "@/data/images";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { MinimalCaption } from "@/components/ui/MinimalCaption";
import { registerGsap } from "@/lib/gsap";

interface Props {
  items: ImageAsset[];
  /** Index being viewed, or null when closed */
  index: number | null;
  /** Thumbnail rectangle to expand from / return to (optional) */
  origin: DOMRect | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Image expansion: the chosen photograph grows from its thumbnail to fill the viewport
 * (FLIP — transform only), the rest of the exhibition steps back, and the visitor can
 * move through the sequence with arrows, buttons or swipe. Esc closes and focus returns.
 */
export function ImageExpansion({ items, index, origin, onIndexChange, onClose }: Props) {
  const open = index !== null;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<Element | null>(null);
  const originIndex = useRef<number | null>(null);
  const introDone = useRef(false);
  const closing = useRef(false);
  const [stage, setStage] = useState<{ w: number; h: number } | null>(null);

  const item = index !== null ? items[index] : null;

  // lock scroll + remember opener
  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement;
    originIndex.current = index;
    introDone.current = false;
    closing.current = false;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
      (openerRef.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // measure available stage
  useLayoutEffect(() => {
    if (!open) return;
    const el = stageRef.current;
    if (!el) return;
    // content box: clientWidth/Height include the stage padding, which the photo must not use
    const measure = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      setStage({ w, h });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const box = item && stage ? (() => {
    const s = Math.min(stage.w / item.width, stage.h / item.height);
    return { w: Math.floor(item.width * s), h: Math.floor(item.height * s) };
  })() : null;

  // intro: FLIP from thumbnail
  useLayoutEffect(() => {
    if (!open || !box || introDone.current) return;
    const media = mediaRef.current, root = rootRef.current;
    if (!media || !root) return;
    introDone.current = true;
    closeRef.current?.focus({ preventScroll: true });
    if (reduced()) return;
    const { gsap } = registerGsap();
    gsap.fromTo(root, { backgroundColor: "rgba(247,244,237,0)" }, { backgroundColor: "rgba(247,244,237,1)", duration: 0.6, ease: "power2.out" });
    gsap.fromTo("[data-viewer-chrome]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: "power3.out", stagger: 0.06 });
    if (origin) {
      const final = media.getBoundingClientRect();
      gsap.fromTo(
        media,
        { x: origin.left - final.left, y: origin.top - final.top, scale: origin.width / final.width, transformOrigin: "0 0" },
        { x: 0, y: 0, scale: 1, duration: 0.95, ease: "power3.inOut", clearProps: "transform" },
      );
    } else {
      gsap.fromTo(media, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity" });
    }
  }, [open, box, origin]);

  // cross-fade when moving through the sequence
  const first = useRef(true);
  useEffect(() => {
    if (!open) {
      first.current = true;
      return;
    }
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced() || !mediaRef.current) return;
    const { gsap } = registerGsap();
    gsap.fromTo(mediaRef.current, { opacity: 0, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity" });
  }, [index, open]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const media = mediaRef.current, root = rootRef.current;
    if (reduced() || !media || !root) return onClose();
    const { gsap } = registerGsap();
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to("[data-viewer-chrome]", { opacity: 0, duration: 0.25 }, 0);
    if (origin && index === originIndex.current) {
      const final = media.getBoundingClientRect();
      tl.to(media, { x: origin.left - final.left, y: origin.top - final.top, scale: origin.width / final.width, transformOrigin: "0 0", duration: 0.7, ease: "power3.inOut" }, 0);
      tl.to(root, { backgroundColor: "rgba(247,244,237,0)", duration: 0.5, ease: "power2.in" }, 0.2);
    } else {
      tl.to(root, { opacity: 0, duration: 0.4 }, 0);
    }
  }, [index, onClose, origin]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onIndexChange((index + dir + items.length) % items.length);
    },
    [index, items.length, onIndexChange],
  );

  // keyboard: Esc, arrows, focus trap
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key === "ArrowRight") return go(1);
      if (e.key === "ArrowLeft") return go(-1);
      if (e.key === "Tab" && rootRef.current) {
        const f = Array.from(rootRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (!f.length) return;
        const a = document.activeElement;
        if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close, go]);

  // swipe
  const sx = useRef<number | null>(null);

  if (!open || !item || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.caption} — image viewer`}
      className="fixed inset-0 z-[80] flex flex-col bg-ivory"
      onPointerDown={(e) => { sx.current = e.clientX; }}
      onPointerUp={(e) => {
        if (sx.current === null) return;
        const dx = e.clientX - sx.current;
        sx.current = null;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
    >
      <div data-viewer-chrome className="flex items-center justify-between gap-4 px-5 pt-5 md:px-10 md:pt-8">
        <MinimalCaption label={item.label} caption={item.caption} />
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="eyebrow flex min-h-11 items-center gap-3 rounded-full border border-charcoal/30 px-5 transition-colors hover:border-olive hover:bg-olive hover:text-ivory"
        >
          Close <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div ref={stageRef} className="grid min-h-0 flex-1 place-items-center px-4 py-4 md:px-10 md:py-6">
        {box && (
          <div ref={mediaRef} style={{ width: box.w, height: box.h }} className="relative shadow-[0_30px_80px_-30px_rgba(57,55,47,0.45)]">
            <ImageFrame image={item} sizes="(min-width: 768px) 90vw, 100vw" aspect={false} className="absolute inset-0" />
          </div>
        )}
      </div>

      <div data-viewer-chrome className="flex items-center justify-between gap-4 px-5 pb-6 md:px-10 md:pb-8">
        <p className="eyebrow tabular-nums text-olive" aria-live="polite">
          {String((index ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="grid size-12 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next image" className="grid size-12 place-items-center rounded-full border border-charcoal/30 transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
