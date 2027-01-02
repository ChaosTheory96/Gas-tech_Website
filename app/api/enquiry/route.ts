import { NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { SITE } from "@/lib/site";
import { createLimiter, deliver, hasTransport, isDryRun, parseEnquiry } from "@/lib/enquiry";

/* ---------------------------------------------------------------------------
   Enquiry endpoint. Checking, the spam brake and delivery live in lib/enquiry.ts;
   this file only connects them to the request. See that file for the switches
   (ENQUIRY_WEBHOOK_URL, SMTP_*, RESEND_API_KEY + ENQUIRY_FROM, ENQUIRY_DRY_RUN).
   --------------------------------------------------------------------------- */

const MAX_BODY = 20_000; // the form fields add up to well under 6,000 characters
const tooMany = createLimiter();
const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  // Behind Cloudflare's proxy the server only sees Cloudflare's address, so prefer the visitor address it passes on.
  // This key only feeds the small spam brake; the real limit is the Cloudflare rate-limit rule (LAUNCH-CHECKLIST.md).
  const from = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
  if (tooMany(from)) return fail(429, "Too many enquiries in a short time. Please try again in a few minutes.");

  let data: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413, "That message is too long.");
    data = JSON.parse(raw);
  } catch {
    return fail(400, "Invalid request body.");
  }

  const parsed = parseEnquiry(data, { sales: SITE.contact.salesEmail, technical: SITE.contact.technicalEmail });
  // Honeypot: pretend success so bots never learn they were filtered.
  if (parsed.ok === "honeypot") return NextResponse.json({ ok: true });
  if (!parsed.ok) return fail(parsed.status, parsed.error);
  const { enquiry } = parsed;

  if (!hasTransport(process.env)) {
    if (isDryRun(process.env)) {
      // Demo / local: nothing is sent and nothing personal is logged.
      console.info("[enquiry] dry run, not sent:", { type: enquiry.type, product: enquiry.product });
      return NextResponse.json({ ok: true });
    }
    Sentry.captureMessage("Enquiry form used but no delivery route is configured", "error");
    return fail(503, "The enquiry form is not switched on yet.");
  }

  const results = await deliver(enquiry, process.env);
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    Sentry.captureMessage(`Enquiry delivery failed: ${failed.map((f) => `${f.name} ${f.detail ?? ""}`).join(", ")}`, "error");
  }
  if (!results.some((r) => r.ok)) return fail(502, "We could not send your enquiry just now.");

  console.info("[enquiry] delivered:", { type: enquiry.type, product: enquiry.product, via: results.filter((r) => r.ok).map((r) => r.name) });
  return NextResponse.json({ ok: true });
}

// Reject other verbs explicitly.
export function GET() {
  return fail(405, "Method not allowed.");
}
