"use client";

/**
 * Google Analytics 4, privacy-first:
 *  - nothing loads unless NEXT_PUBLIC_GA_MEASUREMENT_ID holds a real GA4 ID (G-XXXXXXX);
 *  - nothing loads until the visitor has chosen "Allow" (stored in localStorage);
 *  - events never carry enquiry content or contact details (no names, emails or phone numbers).
 * Events raised before the visitor decides are held in memory, sent if they allow, dropped if not.
 */
const RAW_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
export const GA_ID = /^G-[A-Z0-9]{4,}$/i.test(RAW_ID) ? RAW_ID.toUpperCase() : undefined;

export type Consent = "granted" | "denied" | null;
type Params = Record<string, string | number | boolean | undefined>;
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const KEY = "fiora-analytics-consent";
const listeners = new Set<() => void>();
let pending: [string, Params | undefined][] = [];

export function getConsent(): Consent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function subscribeConsent(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setConsent(value: Exclude<Consent, null> | null) {
  try {
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
  } catch {
    /* private mode: the choice lasts for this page view only */
  }
  // Google's documented opt-out switch: stops an already-loaded gtag.js from sending anything
  if (GA_ID) (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = value !== "granted";
  if (value === "granted") {
    const queued = pending;
    pending = [];
    queued.forEach(([n, p]) => send(n, p));
  } else if (value === "denied") {
    pending = [];
  }
  listeners.forEach((l) => l());
}

/** Defines the standard gtag queue. gtag.js (loaded by <Analytics/>) processes it when it arrives. */
function ensureGtag() {
  const w = window as GtagWindow;
  if (!w.gtag) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // gtag.js expects the `arguments` object itself, as in Google's own snippet
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("js", new Date());
    // page views are sent by <Analytics/> on every route change, so turn off the automatic one
    w.gtag("config", GA_ID, { send_page_view: false });
  }
  return w.gtag;
}

function send(name: string, params?: Params) {
  ensureGtag()("event", name, params ?? {});
}

/** Record an event. Safe to call anywhere: a no-op without a measurement ID or after "No thanks". */
export function track(name: string, params?: Params) {
  if (!GA_ID || typeof window === "undefined") return;
  const consent = getConsent();
  if (consent === "granted") send(name, params);
  else if (consent === null && pending.length < 20) pending.push([name, params]);
}
