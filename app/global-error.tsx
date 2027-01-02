"use client";
/* Last-resort error page: shown when the root layout itself fails, so the site's
   stylesheet may be missing. It therefore carries its own tiny style block. */
import { useEffect } from "react";
import { reportError } from "@/lib/monitoring";
import { SITE } from "@/lib/site";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportError(error, { digest: error.digest ?? "" });
  }, [error]);
  return (
    <html lang="en-IN">
      <body>
        <style>{"body{font-family:system-ui,sans-serif;max-width:38rem;margin:4rem auto;padding:0 1.5rem;line-height:1.6;color:#14171d}button{font:inherit;padding:.6rem 1.2rem;cursor:pointer}"}</style>
        <h1>Something went wrong</h1>
        <p>The page could not be shown. Please try again, or write to us at <a href={`mailto:${SITE.contact.salesEmail}`}>{SITE.contact.salesEmail}</a>.</p>
        <button type="button" onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
