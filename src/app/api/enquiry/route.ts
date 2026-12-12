import { projectTypes } from "@/data/site";

/**
 * POST /api/enquiry
 *
 * Delivery is provider-based and never faked:
 *  1. Resend  — RESEND_API_KEY + ENQUIRY_TO_EMAIL (+ optional ENQUIRY_FROM_EMAIL)
 *  2. Webhook — ENQUIRY_WEBHOOK_URL (Formspree, Make, Zapier, Slack-compatible JSON, etc.)
 * With neither configured it answers 503 { error: "not_configured" } and the UI says so.
 */

const hits = new Map<string, number[]>(); // best-effort, per server instance
const WINDOW = 10 * 60_000;
const MAX = 5;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const json = (body: Record<string, unknown>, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) return json({ ok: false, error: "rate_limited", message: "Too many enquiries from this connection. Please try again later." }, 429);
  recent.push(now);
  hits.set(ip, recent);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request", message: "That request could not be read." }, 400);
  }

  // honeypot: pretend success to bots, deliver nothing
  if (str(body.company, 100)) return json({ ok: true }, 200);

  const data = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    phone: str(body.phone, 40),
    projectType: str(body.projectType, 40),
    location: str(body.location, 160),
    brief: str(body.brief, 4000),
  };

  const bad =
    data.name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) ||
    data.phone.replace(/\D/g, "").length < 7 ||
    !(projectTypes as readonly string[]).includes(data.projectType) ||
    data.location.length < 2 ||
    data.brief.length < 10;
  if (bad) return json({ ok: false, error: "invalid", message: "Please check the form and try again." }, 422);

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;

  const text = [
    `New enquiry from the Fiora Spaces website`,
    ``,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `Project type: ${data.projectType}`,
    `Location: ${data.location}`,
    ``,
    data.brief,
  ].join("\n");

  try {
    if (resendKey && to) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.ENQUIRY_FROM_EMAIL || "Fiora Spaces Website <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()).filter(Boolean),
          reply_to: data.email,
          subject: `New ${data.projectType} enquiry — ${data.name}`,
          text,
        }),
      });
      if (!res.ok) {
        console.error("[enquiry] Resend rejected the message", res.status, await res.text().catch(() => ""));
        return json({ ok: false, error: "delivery_failed", message: "We couldn’t deliver your message just now. Please try again shortly." }, 502);
      }
      return json({ ok: true }, 200);
    }

    if (webhook) {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, text, source: "fiora-spaces-website", submittedAt: new Date().toISOString() }),
      });
      if (!res.ok) {
        console.error("[enquiry] Webhook rejected the message", res.status);
        return json({ ok: false, error: "delivery_failed", message: "We couldn’t deliver your message just now. Please try again shortly." }, 502);
      }
      return json({ ok: true }, 200);
    }
  } catch (err) {
    console.error("[enquiry] delivery error", err);
    return json({ ok: false, error: "delivery_failed", message: "We couldn’t deliver your message just now. Please try again shortly." }, 502);
  }

  return json({ ok: false, error: "not_configured" }, 503);
}
