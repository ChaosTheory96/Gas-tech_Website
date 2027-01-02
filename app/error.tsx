"use client";
/* Shown when a page fails while running in the browser (the layout and menu stay).
   Reports the error, then offers a retry and the usual ways out. */
import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/icons";
import { reportError } from "@/lib/monitoring";
import { SITE } from "@/lib/site";

export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportError(error, { digest: error.digest ?? "" });
  }, [error]);
  return (
    <main id="main">
      <section className="intro-hero">
        <div className="wrap">
          <h1 className="split">
            <span className="line">Something went{" "}</span>
            <span className="line"><em>wrong here.</em></span>
          </h1>
          <p className="lede">
            This page could not be shown. Please try again. If it keeps happening, write to{" "}
            <a href={`mailto:${SITE.contact.salesEmail}`}>{SITE.contact.salesEmail}</a>.
          </p>
          <div className="intro-cta">
            <button type="button" className="btn btn--primary" onClick={reset}>Try again <Icon name="arrow" /></button>
            <Link className="btn--tech" href="/"><Icon name="layers" /> Back to home</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
