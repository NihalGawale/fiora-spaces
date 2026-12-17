"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { configureAnalytics, getConsent, setConsent, subscribeConsent, track, type Consent } from "@/lib/analytics";

const SERVER = "server" as const;

/**
 * Loads GA4 only when a measurement ID is configured AND the visitor has allowed it.
 * `id` comes from the server (gaMeasurementId() in the root layout).
 * Without an ID this renders nothing at all: no banner, no script, no listeners.
 */
export function Analytics({ id }: { id?: string }) {
  if (!id) return null;
  return <AnalyticsInner id={id} />;
}

function AnalyticsInner({ id }: { id: string }) {
  // set before any effect below runs, so their events go out with the right ID
  configureAnalytics(id);
  const consent = useSyncExternalStore<Consent | typeof SERVER>(subscribeConsent, getConsent, () => SERVER);
  const pathname = usePathname();

  // one page_view per route (the first load included), only once allowed
  useEffect(() => {
    if (consent !== "granted") return;
    track("page_view", { page_path: pathname, page_location: window.location.href, page_title: document.title });
  }, [pathname, consent]);

  // email / phone link clicks anywhere on the site (no address or number is sent)
  useEffect(() => {
    if (consent !== "granted") return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const href = a?.getAttribute("href") ?? "";
      const area = a?.closest("footer") ? "footer" : a?.closest("[data-analytics-area]")?.getAttribute("data-analytics-area") ?? "page";
      if (href.startsWith("mailto:")) track("email_click", { link_area: area, page_path: window.location.pathname });
      else if (href.startsWith("tel:")) track("phone_click", { link_area: area, page_path: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [consent]);

  return (
    <>
      {consent === "granted" && <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />}
      {consent === null && (
        <div
          role="region"
          aria-label="Analytics preference"
          className="fixed inset-x-3 bottom-3 z-[70] max-w-md rounded-[3px] border border-charcoal/10 bg-ivory p-5 text-sm text-charcoal shadow-[0_24px_60px_-30px_rgba(57,55,47,0.6)] md:left-5 md:right-auto md:bottom-5"
        >
          <p>
            May we use Google Analytics to understand how visitors use this site? It sets cookies, but never receives what you write in the enquiry form.
          </p>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => setConsent("granted")} className="min-h-11 rounded-full bg-sunflower px-5 text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-olive hover:text-ivory">
              Allow
            </button>
            <button type="button" onClick={() => setConsent("denied")} className="min-h-11 rounded-full border border-charcoal/35 px-5 text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-olive hover:bg-olive hover:text-ivory">
              No thanks
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Footer control to change the choice later. The footer renders it only when an ID is configured. */
export function AnalyticsSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => setConsent(null)}>
      Analytics preferences
    </button>
  );
}

/** Fires one event when a page mounts, e.g. service_page_view. */
export function TrackOnView({ event, params }: { event: string; params?: Record<string, string> }) {
  const key = JSON.stringify(params ?? {});
  useEffect(() => {
    track(event, JSON.parse(key));
  }, [event, key]);
  return null;
}
