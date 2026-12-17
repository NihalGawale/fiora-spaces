"use client";

import { useEffect, useId, useRef, useState } from "react";
import { projectTypes, siteConfig, type ProjectType } from "@/data/site";
import { stateNames } from "@/data/locations";
import { EMAIL_RE, PHONE_EMPTY_MESSAGE, PHONE_INVALID_MESSAGE, checkPhone } from "@/lib/validation";
import { Button } from "./Button";
import { ComboBox } from "./ComboBox";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";

type Status = "idle" | "sending" | "sent" | "error" | "unavailable";
type Fields = { name: string; email: string; phone: string; projectType: ProjectType | ""; state: string; city: string; brief: string };
const empty: Fields = { name: "", email: "", phone: "", projectType: "", state: "", city: "", brief: "" };

const NO_CITIES: readonly string[] = [];

const input =
  "w-full rounded-[2px] border border-charcoal/25 bg-white px-4 py-3 text-base text-charcoal placeholder:text-charcoal/45 transition-colors hover:border-charcoal/50 focus-visible:border-olive focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-olive aria-[invalid=true]:border-[#9b2c1f] disabled:cursor-not-allowed disabled:border-charcoal/15 disabled:bg-charcoal/5 disabled:text-charcoal/55 disabled:placeholder:text-charcoal/50 disabled:hover:border-charcoal/15";

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (f.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  // "empty" and "wrong" are different problems, so they get different messages
  const phone = checkPhone(f.phone);
  if (phone === "empty") e.phone = PHONE_EMPTY_MESSAGE;
  else if (phone === "invalid") e.phone = PHONE_INVALID_MESSAGE;
  if (!f.projectType) e.projectType = "Please choose a project type.";
  if (!f.state) e.state = "Please choose the project’s state.";
  else if (!f.city) e.city = "Please choose the project’s city.";
  if (f.brief.trim().length < 10) e.brief = "A couple of sentences about the space helps us a lot.";
  return e;
}

/**
 * Posts to /api/enquiry. The success state is shown ONLY when the server confirms the
 * message was handed to a delivery provider. If delivery is not configured the visitor is
 * told plainly that nothing was sent.
 *
 * Analytics (only if configured and allowed): `form_start` on the first interaction and
 * `form_submit` only after the server confirms delivery. Neither carries anything the visitor typed.
 */
export function EnquiryForm({ defaultProjectType }: { defaultProjectType?: ProjectType } = {}) {
  const uid = useId();
  const initial: Fields = { ...empty, projectType: defaultProjectType ?? "" };
  const [f, setF] = useState<Fields>(initial);
  const started = useRef(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [loadedCities, setLoadedCities] = useState<{ state: string; list: readonly string[] } | null>(null);
  const honey = useRef<HTMLInputElement>(null);
  const live = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = (e: Event) => setF((p) => ({ ...p, projectType: (e as CustomEvent<ProjectType>).detail }));
    window.addEventListener("fiora:project-type", on);
    return () => window.removeEventListener("fiora:project-type", on);
  }, []);

  // the full city list (≈7,000 names) is only downloaded once a state has been chosen
  useEffect(() => {
    const state = f.state;
    if (!state) return;
    let live = true;
    import("@/data/cities.json")
      .then((m) => { if (live) setLoadedCities({ state, list: (m.default as Record<string, string[]>)[state] ?? [] }); })
      .catch(() => { if (live) setLoadedCities({ state, list: [] }); });
    return () => { live = false; };
  }, [f.state]);
  const ready = loadedCities?.state === f.state;
  const cities = ready ? loadedCities.list : NO_CITIES;
  const citiesLoading = Boolean(f.state) && !ready;

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    // a city belongs to one state: changing the state clears it
    setF((p) => ({ ...p, [k]: v, ...(k === "state" && v !== p.state ? { city: "" } : {}) }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
    if (k === "state") setErrors((p) => ({ ...p, city: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate(f);
    setErrors(v);
    const first = Object.keys(v)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, company: honey.current?.value ?? "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string };
      if (res.ok && data.ok) {
        track("form_submit", { form_name: "enquiry", project_type: f.projectType, page_path: window.location.pathname });
        setStatus("sent");
        setF(initial);
        started.current = false;
      } else if (data.error === "not_configured") {
        setStatus("unavailable");
        setMessage("This enquiry form isn’t connected to an inbox yet, so your message has not been sent.");
      } else {
        setStatus("error");
        setMessage(data.message ?? "Something went wrong and your message was not sent. Please try again in a moment.");
      }
    } catch {
      setStatus("error");
      setMessage("We couldn’t reach the server, so your message was not sent. Please check your connection and try again.");
    }
    requestAnimationFrame(() => live.current?.focus());
  }

  if (status === "sent") {
    return (
      <div ref={live} tabIndex={-1} role="status" className="py-6 outline-none">
        <p className="eyebrow mb-3 flex items-center gap-2 text-olive"><span aria-hidden="true" className="size-1.5 rounded-full bg-sunflower" />Enquiry sent</p>
        <p className="font-display text-3xl leading-tight">Thank you — we’ve received your enquiry.</p>
        <p className="mt-3 text-charcoal/75">We’ll get back to you personally.</p>
        <Button variant="ghost" arrow={false} className="mt-6" onClick={() => setStatus("idle")}>Send another</Button>
      </div>
    );
  }

  const field = (k: keyof Fields) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? (true as const) : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });
  const err = (k: keyof Fields) => errors[k] && <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm font-medium text-[#9b2c1f]">{errors[k]}</p>;
  const label = "eyebrow mb-2 block text-charcoal";

  return (
    <form
      onSubmit={submit}
      noValidate
      onFocusCapture={() => {
        if (started.current) return;
        started.current = true;
        track("form_start", { form_name: "enquiry", page_path: window.location.pathname });
      }}
      className="grid grid-cols-1 gap-5 md:grid-cols-2"
    >
      <div>
        <label htmlFor={`${uid}-name`} className={label}>Name</label>
        <input {...field("name")} name="name" autoComplete="name" required className={input} value={f.name} onChange={(e) => set("name", e.target.value)} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${uid}-email`} className={label}>Email</label>
        <input {...field("email")} name="email" type="email" autoComplete="email" required className={input} value={f.email} onChange={(e) => set("email", e.target.value)} />
        {err("email")}
      </div>
      <div className="md:col-span-2">
        <label htmlFor={`${uid}-phone`} className={label}>Phone</label>
        <input {...field("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={input} value={f.phone} onChange={(e) => set("phone", e.target.value)} />
        {err("phone")}
      </div>
      <div>
        <label htmlFor={`${uid}-state`} className={label}>State</label>
        <ComboBox
          id={`${uid}-state`}
          name="state"
          noun="states"
          options={stateNames}
          value={f.state}
          onChange={(v) => set("state", v)}
          placeholder="Select state"
          autoComplete="address-level1"
          required
          invalid={Boolean(errors.state)}
          describedBy={errors.state ? `${uid}-state-err` : undefined}
          className={input}
        />
        {err("state")}
      </div>
      <div>
        <label htmlFor={`${uid}-city`} className={label}>City</label>
        <ComboBox
          key={f.state /* a new state starts with a fresh, empty city list */}
          id={`${uid}-city`}
          name="city"
          noun="cities"
          options={cities}
          value={f.city}
          onChange={(v) => set("city", v)}
          placeholder={!f.state ? "Select a state first" : citiesLoading ? "Loading cities…" : "Select city"}
          disabled={!f.state}
          loading={citiesLoading}
          required
          invalid={Boolean(errors.city)}
          describedBy={errors.city ? `${uid}-city-err` : undefined}
          className={input}
        />
        {!f.state && <p className="mt-1.5 text-xs text-charcoal/70">Choose a state to enable this field.</p>}
        {err("city")}
      </div>

      <fieldset className="md:col-span-2" aria-describedby={errors.projectType ? `${uid}-projectType-err` : undefined}>
        <legend className={label}>Project type</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" id={`${uid}-projectType`} tabIndex={-1}>
          {projectTypes.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="projectType" value={t} checked={f.projectType === t} onChange={() => set("projectType", t)} className="peer sr-only" required />
              <span className="flex min-h-11 items-center rounded-full border border-charcoal/25 bg-white px-4 text-sm font-semibold transition-colors hover:border-olive peer-checked:border-olive peer-checked:bg-olive peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-olive">
                {t}
              </span>
            </label>
          ))}
        </div>
        {err("projectType")}
      </fieldset>

      <div className="md:col-span-2">
        <label htmlFor={`${uid}-brief`} className={label}>Tell us about the space</label>
        <textarea {...field("brief")} name="brief" rows={4} required className={cn(input, "resize-y")} placeholder="Size, what you have in mind, timelines — whatever you’d like to share." value={f.brief} onChange={(e) => set("brief", e.target.value)} />
        {err("brief")}
      </div>

      {/* honeypot — hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company <input ref={honey} type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-center">
        <Button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</Button>
        <p className="text-xs text-charcoal/80">We’ll only use your details to reply to this enquiry.</p>
      </div>

      <div ref={live} tabIndex={-1} aria-live="polite" className="md:col-span-2 outline-none">
        {(status === "error" || status === "unavailable") && (
          <p role="alert" className="rounded-[2px] border border-[#9b2c1f]/40 bg-[#9b2c1f]/5 px-4 py-3 text-sm font-medium text-[#7a2217]">
            {message}
            {status === "unavailable" && (siteConfig.contact.email || siteConfig.contact.phone) && " Please reach us directly using the details shown."}
          </p>
        )}
      </div>
    </form>
  );
}
