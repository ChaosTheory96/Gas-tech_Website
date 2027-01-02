/* ---------------------------------------------------------------------------
   Enquiry handling: checking the form, the spam brake and delivery.
   No framework imports, so `npm test` can run it directly.

   Delivery goes to whatever is switched on by environment variables:
     ENQUIRY_WEBHOOK_URL (+ ENQUIRY_WEBHOOK_TOKEN)  the ERP / CRM: gets the enquiry as JSON
     RESEND_API_KEY + ENQUIRY_FROM                  an email to sales@ or technical@
   An enquiry counts as delivered when at least one of them accepts it. With
   nothing switched on, production refuses the form honestly instead of saying
   "thank you" and losing the lead. ENQUIRY_DRY_RUN=1 keeps the old demo
   behaviour for review sessions (nothing is sent, the visitor sees success).
   --------------------------------------------------------------------------- */

export type Enquiry = {
  receivedAt: string;
  to: string;
  type: "sales" | "technical";
  product: string;
  sourceUrl: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  message: string;
};

export type ParseResult =
  | { ok: true; enquiry: Enquiry }
  | { ok: false; status: number; error: string }
  | { ok: "honeypot" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Checks the posted form. `website` is the hidden honeypot field bots fill in. */
export function parseEnquiry(data: unknown, mailboxes: { sales: string; technical: string }, now = new Date()): ParseResult {
  if (!data || typeof data !== "object") return { ok: false, status: 400, error: "Invalid request body." };
  const d = data as Record<string, unknown>;
  if (typeof d.website === "string" && d.website.length > 0) return { ok: "honeypot" };
  const fullName = text(d.full_name, 120);
  const email = text(d.email, 160);
  if (!fullName || !email) return { ok: false, status: 400, error: "Please add your name and email." };
  if (!EMAIL_RE.test(email)) return { ok: false, status: 400, error: "That email address does not look right." };
  const type = d.enquiry_type === "technical" ? "technical" : "sales";
  return {
    ok: true,
    enquiry: {
      receivedAt: now.toISOString(),
      to: type === "technical" ? mailboxes.technical : mailboxes.sales,
      type,
      product: text(d.product, 160) || "General enquiry",
      sourceUrl: text(d.source_url, 500),
      fullName,
      company: text(d.company, 160),
      email,
      phone: text(d.phone, 40),
      message: text(d.message, 4000),
    },
  };
}

/* Spam brake: a handful of enquiries per address per window. Held in memory, so it
   resets on redeploy and is per server instance: a brake, not a wall. The real wall
   is a rate-limit rule at the CDN (see LAUNCH-CHECKLIST.md). */
export function createLimiter(limit = 5, windowMs = 10 * 60 * 1000) {
  const recent = new Map<string, number[]>();
  return function tooMany(key: string, now = Date.now()): boolean {
    const hits = (recent.get(key) ?? []).filter((t) => now - t < windowMs);
    hits.push(now);
    recent.set(key, hits);
    if (recent.size > 5000) recent.clear();
    return hits.length > limit;
  };
}

type Env = Record<string, string | undefined>;
export type Delivery = { name: string; ok: boolean; detail?: string };

/** True when nothing should actually be sent: local development, or a demo switched on. */
export const isDryRun = (env: Env) => env.ENQUIRY_DRY_RUN === "1" || env.NODE_ENV !== "production";

/** True when at least one delivery route is switched on. */
export const hasTransport = (env: Env) => Boolean(env.ENQUIRY_WEBHOOK_URL || (env.RESEND_API_KEY && env.ENQUIRY_FROM));

const TIMEOUT_MS = 8000;

export async function deliver(enquiry: Enquiry, env: Env, send: typeof fetch = fetch): Promise<Delivery[]> {
  const jobs: Promise<Delivery>[] = [];

  if (env.ENQUIRY_WEBHOOK_URL) {
    jobs.push(
      send(env.ENQUIRY_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(env.ENQUIRY_WEBHOOK_TOKEN ? { authorization: `Bearer ${env.ENQUIRY_WEBHOOK_TOKEN}` } : {}),
        },
        body: JSON.stringify({ source: "gastech-website", ...enquiry }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).then(
        (r): Delivery => ({ name: "webhook", ok: r.ok, detail: r.ok ? undefined : `HTTP ${r.status}` }),
        (e): Delivery => ({ name: "webhook", ok: false, detail: e instanceof Error ? e.name : "error" }),
      ),
    );
  }

  if (env.RESEND_API_KEY && env.ENQUIRY_FROM) {
    const body = [
      `Type: ${enquiry.type}`,
      `Product: ${enquiry.product}`,
      `Name: ${enquiry.fullName}`,
      `Company: ${enquiry.company || "-"}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone || "-"}`,
      `Page: ${enquiry.sourceUrl || "-"}`,
      `Received: ${enquiry.receivedAt}`,
      "",
      enquiry.message || "(no message)",
    ].join("\n");
    jobs.push(
      send("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${env.RESEND_API_KEY}` },
        body: JSON.stringify({
          from: env.ENQUIRY_FROM,
          to: [enquiry.to],
          reply_to: enquiry.email,
          subject: `Website enquiry (${enquiry.type}): ${enquiry.product} - ${enquiry.fullName}`,
          text: body,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).then(
        (r): Delivery => ({ name: "email", ok: r.ok, detail: r.ok ? undefined : `HTTP ${r.status}` }),
        (e): Delivery => ({ name: "email", ok: false, detail: e instanceof Error ? e.name : "error" }),
      ),
    );
  }

  return Promise.all(jobs);
}
