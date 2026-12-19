"use client";

/**
 * Google Analytics 4, privacy-first:
 *  - nothing loads unless NEXT_GA_MEASUREMENT_ID holds a real GA4 ID (G-XXXXXXX); the server
 *    reads it (src/lib/analytics-id.ts) and <Analytics id> hands it to configureAnalytics();
 *  - nothing loads until the visitor has chosen "Allow" (stored in localStorage);
 *  - events never carry enquiry content or contact details (no names, emails or phone numbers).
 * Events raised before the visitor decides (or before the ID arrives) are held in memory,
 * sent if they allow, dropped if not.
 */
let gaId: string | undefined;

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
  if (gaId) (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = value !== "granted";
  if (value === "granted") flush();
  else if (value === "denied") pending = [];
  listeners.forEach((l) => l());
}

/** Called by <Analytics id> with the server-provided ID. Idempotent. */
export function configureAnalytics(id: string) {
  if (gaId === id) return;
  gaId = id;
  if (getConsent() === "granted") flush();
}

function flush() {
  if (!gaId) return;
  const queued = pending;
  pending = [];
  queued.forEach(([n, p]) => send(n, p));
}

/**
 * Defines the standard gtag queue. gtag.js (loaded by <Analytics/>) processes it when it arrives.
 * The page_view comes from GA itself when it reads this `config`: every internal link is a full
 * page load, so that is exactly one per page. (A manual page_view on top of it was counted twice:
 * GA sends its own even with send_page_view: false.)
 */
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
    w.gtag("config", gaId);
  }
  return w.gtag;
}

/** Starts GA for this page (and so its page_view). Only call once the visitor has allowed it. */
export function startAnalytics() {
  if (gaId && getConsent() === "granted") ensureGtag();
}

function send(name: string, params?: Params) {
  ensureGtag()("event", name, params ?? {});
}

/** Record an event. Safe to call anywhere: a no-op without a measurement ID or after "No thanks". */
export function track(name: string, params?: Params) {
  if (typeof window === "undefined") return;
  const consent = getConsent();
  if (consent === "denied") return;
  // a page can fire an event before <Analytics> has passed the ID in: hold it until then
  if (consent === "granted" && gaId) send(name, params);
  else if (pending.length < 20) pending.push([name, params]);
}
