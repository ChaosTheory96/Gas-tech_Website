/* ---------------------------------------------------------------------------
   PageHero: the single hero for inner pages. A breadcrumb, one H1, a lede, at most two CTAs, an optional side card, and a compact
   variant for Privacy and 404. Height and padding come from the --hero-* tokens.
   --------------------------------------------------------------------------- */
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

export type Crumb = { label: string; href?: string };

type PageHeroProps = {
  title: ReactNode;
  lede: ReactNode;
  primary?: ReactNode;
  secondary?: ReactNode;
  aside?: ReactNode;
  /** the aside is a photograph: no padding, image fills the card */
  asideMedia?: boolean;
  /** the aside brings its own panels: no card chrome around it */
  asideBare?: boolean;
  compact?: boolean;
  center?: boolean;
  /** Decorative editorial background; content remains in the text layer. */
  backgroundSrc?: string;
} & { crumbs: Crumb[] };

export function PageHero({ title, lede, primary, secondary, aside, asideMedia, asideBare, compact, center, backgroundSrc, crumbs }: PageHeroProps) {
  const cls = ["page-hero", compact && "page-hero--compact", aside && "page-hero--aside", center && !aside && "page-hero--center", backgroundSrc && "page-hero--photo"]
    .filter(Boolean)
    .join(" ");
  return (
    <section className={cls}>
      {backgroundSrc && <img className="page-hero-photo" src={backgroundSrc} alt="" aria-hidden="true" decoding="async" />}
      <div className="wrap page-hero-grid">
        <div className="page-hero-copy">
          {crumbs && (
            <nav className="crumbs crumbs--flush" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              {crumbs.map((c) => (
                <Fragment key={c.label}>
                  <span className="sep">/</span>
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span className="cur">{c.label}</span>}
                </Fragment>
              ))}
            </nav>
          )}
          <h1 className="split">{title}</h1>
          <p className="lede" data-reveal>{lede}</p>
          {(primary || secondary) && (
            <div className="intro-cta" data-reveal>
              {primary}
              {secondary}
            </div>
          )}
        </div>
        {aside && <aside className={asideMedia ? "page-hero-aside page-hero-aside--media" : asideBare ? "page-hero-aside page-hero-aside--bare" : "page-hero-aside"} data-reveal>{aside}</aside>}
      </div>
    </section>
  );
}
