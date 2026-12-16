import nodemailer from "nodemailer";
import { projectTypes } from "@/data/site";
import { stateNames } from "@/data/locations";
import cities from "@/data/cities.json";
import { EMAIL_RE, checkPhone } from "@/lib/validation";

/**
 * POST /api/enquiry
 *
 * Delivery is provider-based and never faked (first one that is configured is used):
 *  1. SMTP    — SMTP_HOST + SMTP_USER + SMTP_PASS + ENQUIRY_TO_EMAIL (+ SMTP_PORT, ENQUIRY_FROM_EMAIL)
 *               e.g. a Hostinger mailbox: smtp.hostinger.com, port 465
 *  2. Resend  — RESEND_API_KEY + ENQUIRY_TO_EMAIL (+ optional ENQUIRY_FROM_EMAIL)
 *  3. Webhook — ENQUIRY_WEBHOOK_URL (Formspree, Make, Zapier, Slack-compatible JSON, etc.)
 * With none configured it answers 503 { error: "not_configured" } and the UI says so.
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
    state: str(body.state, 60),
    city: str(body.city, 80),
    brief: str(body.brief, 4000),
  };
  const location = `${data.city}, ${data.state}`;

  const bad =
    data.name.length < 2 ||
    !EMAIL_RE.test(data.email) ||
    checkPhone(data.phone) !== "ok" ||
    !(projectTypes as readonly string[]).includes(data.projectType) ||
    !stateNames.includes(data.state) ||
    !(cities as Record<string, string[]>)[data.state]?.includes(data.city) ||
    data.brief.length < 10;
  if (bad) return json({ ok: false, error: "invalid", message: "Please check the form and try again." }, 422);

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS;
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
    `Location: ${location}`,
    ``,
    data.brief,
  ].join("\n");

  // header values must be one line, whatever the visitor typed
  const subject = `New ${data.projectType} enquiry — ${data.name}`.replace(/[\r\n]+/g, " ").slice(0, 200);

  try {
    if (smtpHost && smtpUser && smtpPass && to) {
      const port = Number(process.env.SMTP_PORT) || 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465, // 465 = implicit TLS; 587 = STARTTLS (negotiated automatically)
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      });
      // Hostinger only accepts mail "from" the authenticated mailbox (or one of its aliases)
      const from = process.env.ENQUIRY_FROM_EMAIL?.trim() || `Fiora Spaces Website <${smtpUser}>`;
      try {
        await transporter.sendMail({
          from,
          to: to.split(",").map((x) => x.trim()).filter(Boolean),
          replyTo: { name: data.name.replace(/[\r\n"<>]+/g, " "), address: data.email },
          subject,
          text,
        });
      } catch (err) {
        // log the SMTP error code/response — never the credentials
        const e = err as { code?: string; responseCode?: number; response?: string; message?: string };
        console.error("[enquiry] SMTP delivery failed", e.code ?? "", e.responseCode ?? "", e.response ?? e.message ?? "");
        return json({ ok: false, error: "delivery_failed", message: "We couldn’t deliver your message just now. Please try again shortly." }, 502);
      } finally {
        transporter.close();
      }
      return json({ ok: true }, 200);
    }

    if (resendKey && to) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.ENQUIRY_FROM_EMAIL || "Fiora Spaces Website <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()).filter(Boolean),
          reply_to: data.email,
          subject,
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
        body: JSON.stringify({ ...data, location, text, source: "fiora-spaces-website", submittedAt: new Date().toISOString() }),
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

  // say WHICH setting is missing (names only, never values) so a 503 is easy to diagnose
  const smtpMissing = [["SMTP_HOST", smtpHost], ["SMTP_USER", smtpUser], ["SMTP_PASS", smtpPass], ["ENQUIRY_TO_EMAIL", to]].filter(([, v]) => !v).map(([k]) => k);
  const smtpStarted = Boolean(smtpHost || smtpUser || smtpPass);
  console.warn(
    smtpStarted
      ? `[enquiry] not sent (503): SMTP is only partly configured — missing ${smtpMissing.join(", ")}. Set it in .env.local and restart the server.`
      : "[enquiry] not sent (503): no delivery provider is configured (set the SMTP_* variables, RESEND_API_KEY or ENQUIRY_WEBHOOK_URL).",
  );
  return json({ ok: false, error: "not_configured" }, 503);
}
