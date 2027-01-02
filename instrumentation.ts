/* Server-side Sentry hookup (Next.js instrumentation file). Each runtime gets its own
   small config; with no DSN set both are switched off and cost nothing. */
import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./sentry.server.config");
  if (process.env.NEXT_RUNTIME === "edge") await import("./sentry.edge.config");
}

// Reports errors thrown while rendering server components and route handlers.
export const onRequestError = Sentry.captureRequestError;
