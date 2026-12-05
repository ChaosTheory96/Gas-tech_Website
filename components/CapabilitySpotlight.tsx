"use client";
/* Home capability carousel, "Spotlight": one large slide at a time with a named
   progress rail. Autoplay pauses only while the mouse is over the card (and off screen), and is off for
   visitors who ask for reduced motion. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "../styles/spotlight.css";
import { Icon } from "./icons";

export type SpotlightItem = {
  short: string;
  brand: string;
  title: string;
  desc: string;
  specs: string[];
  href: string;
  img?: string;
  alt?: string;
  /** photo sits on a white plate (used where the picture is not a clean cut-out) */
  plate?: boolean;
  /** shown instead of a photo */
  types?: string[];
};

const HOLD = 6000;
const two = (n: number) => String(n).padStart(2, "0");

export function CapabilitySpotlight({ items }: { items: SpotlightItem[] }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<(HTMLElement | null)[]>([]);
  const held = useRef(false);
  const seen = useRef(false);
  const elapsed = useRef(0);
  const startX = useRef<number | null>(null);
  const N = items.length;

  const go = (i: number) => {
    elapsed.current = 0;
    setAt((i + N) % N);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    fill.current.forEach((el, i) => el?.style.setProperty("--fill", i < at ? "1" : "0"));
    fill.current[at]?.style.setProperty("--fill", String(playing ? elapsed.current / HOLD : 1));
    if (!playing) return;
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      const dt = Math.min(100, t - (last || t));
      last = t;
      if (seen.current && !held.current) {
        elapsed.current += dt;
        fill.current[at]?.style.setProperty("--fill", String(Math.min(1, elapsed.current / HOLD)));
        if (elapsed.current >= HOLD) {
          elapsed.current = 0;
          setAt((at + 1) % N);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, playing, N]);

  return (
    <div
      ref={root}
      className="wrap gts"
      role="region"
      aria-roledescription="carousel"
      aria-label="Capabilities"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
    >
      <div
        className="gts-stage"
        tabIndex={0}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") held.current = true; }}
        onPointerLeave={() => { held.current = false; }}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          const from = startX.current;
          startX.current = null;
          if (from !== null && Math.abs(e.clientX - from) > 60) go(at + (e.clientX < from ? 1 : -1));
        }}
      >
        {items.map((s, i) => (
          <article
            key={s.title}
            className={i === at ? "gts-slide on" : i < at ? "gts-slide past" : "gts-slide"}
            role="group"
            aria-label={`${i + 1} of ${N}: ${s.title}`}
            aria-hidden={i !== at}
          >
            <div className="gts-copy">
              <p className="gts-brand">{s.brand}</p>
              <h3>{s.title}</h3>
              <p className="gts-desc">{s.desc}</p>
              <ul>{s.specs.map((x) => <li key={x}>{x}</li>)}</ul>
              <Link className="gts-cta" href={s.href} tabIndex={i === at ? 0 : -1}>View range <Icon name="arrow" /></Link>
            </div>
            <div className="gts-visual">
              {s.types ? (
                <ol className="gts-types">
                  {s.types.map((t, n) => <li key={t}><b>{two(n + 1)}</b>{t}</li>)}
                </ol>
              ) : (
                <div className={s.plate ? "gts-plate" : "gts-float"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt={s.alt ?? s.title} loading="lazy" decoding="async" draggable={false} />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="gts-controls">
        <ol className="gts-index">
          {items.map((s, i) => (
            <li key={s.title} className={i === at ? "on" : undefined}>
              <button type="button" onClick={() => go(i)} aria-label={`Show ${s.title}`} aria-current={i === at}>
                <i ref={(el) => { fill.current[i] = el; }} />
                <span>{s.short}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="gts-count"><b>{two(at + 1)}</b> / {two(N)}</p>
        <div className="gts-arrows">
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
          <button type="button" onClick={() => go(at - 1)} aria-label="Previous"><Icon name="arrow" className="flip" /></button>
          <button type="button" onClick={() => go(at + 1)} aria-label="Next"><Icon name="arrow" /></button>
        </div>
      </div>
    </div>
  );
}
