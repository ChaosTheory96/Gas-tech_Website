/* Runs in the browser before the page becomes interactive. Only attaches two small
   listeners, and only when a Sentry DSN is set; the SDK itself loads on the first
   error (see lib/monitoring.ts). */
import { reportError } from "./lib/monitoring";

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  window.addEventListener("error", (e) => reportError(e.error ?? e.message));
  window.addEventListener("unhandledrejection", (e) => reportError(e.reason));
}
