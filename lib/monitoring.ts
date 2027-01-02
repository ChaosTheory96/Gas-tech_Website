/* ---------------------------------------------------------------------------
   Browser error reporting to Sentry. Dormant until NEXT_PUBLIC_SENTRY_DSN is set.
   The SDK is only downloaded when a first error actually happens, never on a
   normal visit, so it adds nothing to page weight or speed. Only errors are sent:
   no tracing, no session replay, no personal data (see sentry-privacy.ts).
   --------------------------------------------------------------------------- */
import { SENTRY_DATA_COLLECTION } from "./sentry-privacy";

const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

let sdk: Promise<typeof import("@sentry/nextjs")> | undefined;

function load() {
  sdk ??= import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({
      dsn: DSN,
      environment: process.env.NEXT_PUBLIC_SENTRY_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
      dataCollection: SENTRY_DATA_COLLECTION,
      // Errors are caught by the listeners in instrumentation-client.ts and by the
      // error pages, so the SDK's own global handlers would report each one twice.
      integrations: (defaults) => defaults.filter((i) => i.name !== "GlobalHandlers"),
      ignoreErrors: ["ResizeObserver loop limit exceeded", "ResizeObserver loop completed with undelivered notifications."],
      denyUrls: [/^chrome-extension:\/\//i, /^moz-extension:\/\//i, /^safari-extension:\/\//i],
    });
    return Sentry;
  });
  return sdk;
}

/** Sends one error to Sentry. Does nothing when no DSN is configured. */
export function reportError(error: unknown, context?: Record<string, string>) {
  if (!DSN) return;
  load()
    .then((Sentry) => Sentry.captureException(error, { extra: context }))
    .catch(() => {});
}
