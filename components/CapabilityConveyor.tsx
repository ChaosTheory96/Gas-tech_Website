"use client";
/* ---------------------------------------------------------------------------
   CapabilityConveyor: the home page capability carousel.

   Motion model (unchanged from the signed-off demo): cards ride a straight
   track and flow right-to-left at a constant cruise. Each card's slot loops
   through [0, N*slot); only the on-screen window is shown, the rest of the
   loop is parked off the right edge, so cards exit left and re-enter right
   with no visible seam and no ring travel. Depth is painted with a dark SHADE
   over SOLID white cards (never card alpha, which read pink on the red plate).

   Performance rules for the frame loop:
   · no layout reads: sizes are measured on mount, font load and width change.
   · styles, the counter and the scrubber are written only when they change, and
     a card that stays out of sight is not moved.
   · the loop stops when nothing moves and while the section is off-screen.
   · hover pauses only over a card, not the empty stage around it.
   · keyboard focus inside the carousel pauses it, and a focused card that is
     out of view is slid to the middle.
   · reduced motion: no cruise, no intro.
   --------------------------------------------------------------------------- */
import { useEffect, useRef } from "react";
import Link from "next/link";
import "../styles/conveyor.css";
import { Icon } from "./icons";
import { BrandLockup } from "./BrandLockup";
import type { BrandId } from "@/lib/site";

export type ConveyorItem = {
  idx: string;
  img: string;
  alt: string;
  href: string;
  title: string;
  desc: string;
  specs: string[];
  flag?: boolean;
  /** brand marks shown above the title (e.g. Pietro Fiorentini + Gastech) */
  brands?: BrandId[];
};

type Props = {
  items: ConveyorItem[];
  /** cruise speed in px/s (0 freezes the belt). Demo value: 35. */
  speed?: number;
  /** edge darkening 0..1. Demo value: 0.08 (near-minimum). */
  fade?: number;
  className?: string;
};

const ease = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const mod = (n: number, m: number) => ((n % m) + m) % m;

type Drag = { id: number; x0: number; s0: number; moved: boolean; samples: { x: number; t: number }[] };
/** What is currently written to a card, so unchanged styles are left alone. */
type Painted = { opacity: string; shade: string; z: string; events: string; active: boolean | null };
const unpainted = (): Painted => ({ opacity: "", shade: "", z: "", events: "", active: null });

export function CapabilityConveyor({ items, speed = 35, fade = 0.08, className }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const counterNumRef = useRef<HTMLElement>(null);
  const scrubRef = useRef<HTMLElement>(null);
  const stepRef = useRef<(n: number) => void>(() => {});
  const N = items.length;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = items.map((_, i) => cardRefs.current[i]).filter(Boolean) as HTMLElement[];
    const shades = items.map((_, i) => shadeRefs.current[i]).filter(Boolean) as HTMLElement[];
    if (cards.length !== N) return;

    const st = {
      s: 0, fling: 0,
      intro: reduce ? 1 : 0,
      speed, fade,
      auto: reduce ? 0 : 1,
      hover: false, focus: false, off: false,
      drag: null as Drag | null,
      nudge: null as null | { from: number; to: number; t0: number; dur: number },
      raf: 0, last: 0,
    };

    const painted = cards.map(unpainted);
    let shownIndex = -1;
    const geo = { W: 0, cw: 300, gap: 22, slot: 322, total: N * 322, track: 0 };

    // Uniform card height (so every CTA sits on one baseline) + a stage box
    // that fully contains the cards, so the horizontal mask never clips a top.
    // This is the only place layout is read.
    function measure() {
      cards.forEach((c) => { c.style.minHeight = ""; });
      let h = 0;
      for (const c of cards) h = Math.max(h, c.offsetHeight);
      cards.forEach((c) => { c.style.minHeight = h + "px"; });
      stage!.style.height = Math.round(h * 1.08 + 64) + "px";
      geo.W = stage!.clientWidth;
      geo.cw = cards[0].offsetWidth || 300;
      geo.gap = Math.max(22, geo.W * 0.024);
      geo.slot = geo.cw + geo.gap;
      geo.total = N * geo.slot;
      geo.track = scrubRef.current?.parentElement?.clientWidth ?? 0;
      painted.forEach((p) => { p.opacity = ""; }); // new sizes: place every card again
    }

    function layout() {
      const { W, cw, gap, slot, total, track } = geo;
      const tIntro = ease(st.intro);
      let activeIdx = 0;
      let best = Infinity;
      for (let i = 0; i < N; i++) {
        const el = cards[i];
        const was = painted[i];
        const u = mod(i * slot - st.s, total);
        const onScreen = u > gap - 2 && u < W + slot + 4;
        const cx = u - slot + cw / 2 - W / 2; // card-center offset from stage center
        const shown = onScreen ? Math.max(0, Math.min(1, tIntro * 1.5 - (Math.abs(cx) / W) * 0.5)) : 0;
        if (onScreen && Math.abs(cx) < best) { best = Math.abs(cx); activeIdx = i; }

        const opacity = shown.toFixed(3);
        // move it while it can be seen, and once more as it disappears
        if (opacity !== "0.000" || was.opacity !== opacity) {
          const yLift = (1 - shown) * 36;
          const dim = onScreen ? Math.max(0, Math.abs(cx) / (W * 0.62) - 0.18) * st.fade : 0;
          const shade = Math.min(0.8, dim).toFixed(3);
          el.style.transform = `translate(-50%,-50%) translate3d(${cx.toFixed(1)}px,${yLift.toFixed(1)}px,0)`;
          if (shades[i] && shade !== was.shade) shades[i].style.opacity = was.shade = shade;
        }
        if (opacity !== was.opacity) el.style.opacity = was.opacity = opacity;
        const z = onScreen ? "100" : "10";
        if (z !== was.z) el.style.zIndex = was.z = z;
        const events = shown > 0.6 ? "auto" : "none";
        if (events !== was.events) el.style.pointerEvents = was.events = events;
        const active = onScreen && Math.abs(cx) < slot * 0.45;
        if (active !== was.active) el.classList.toggle("is-active", (was.active = active));
      }
      if (activeIdx !== shownIndex && counterNumRef.current) {
        shownIndex = activeIdx;
        counterNumRef.current.textContent = String(activeIdx + 1).padStart(2, "0");
      }
      if (scrubRef.current) {
        const phase = mod(st.s / slot, N) / N;
        // a transform, not a margin: moving the thumb must not re-run layout
        scrubRef.current.style.transform = `translateX(${(phase * (1 - 1 / N) * track).toFixed(2)}px)`;
      }
    }

    /* the belt cruises only when nobody is reading or operating it */
    const cruising = () => st.auto && !st.hover && !st.focus && !st.off;

    function frame(now: number) {
      st.raf = 0;
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 1 / 60;
      st.last = now;
      if (st.intro < 1) st.intro = Math.min(1, st.intro + dt);
      if (st.nudge) {
        const p = Math.min(1, (now - st.nudge.t0) / st.nudge.dur);
        st.s = st.nudge.from + (st.nudge.to - st.nudge.from) * easeOut(p);
        if (p >= 1) st.nudge = null;
      } else if (!st.drag) {
        st.s += ((cruising() ? st.speed : 0) + st.fling) * dt;
        st.fling *= Math.exp(-dt * 2.4);
        if (Math.abs(st.fling) < 1.5) st.fling = 0;
      }
      layout();
      const busy = st.intro < 1 || st.nudge || st.drag || st.fling !== 0 || cruising();
      if (busy) st.raf = requestAnimationFrame(frame);
      else st.last = 0;
    }
    function wake() {
      if (!st.raf && !st.off) st.raf = requestAnimationFrame(frame);
    }

    /* pause ONLY while the cursor is on a card, not the empty stage */
    let overCard = false;
    const onHover = (e: PointerEvent) => {
      if (st.drag) return;
      const on = !!(e.target as HTMLElement).closest?.(".gt-conv-card");
      if (on !== overCard) { overCard = on; st.hover = on; wake(); }
    };
    const onLeave = () => { overCard = false; st.hover = false; wake(); };

    /* dragging: the window is only listened to while a pointer is held down */
    const onDrag = (e: PointerEvent) => {
      const d = st.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x0;
      if (!d.moved && Math.abs(dx) > 6) { d.moved = true; stage!.setAttribute("data-drag", ""); }
      if (d.moved) {
        st.s = d.s0 - dx;
        d.samples.push({ x: e.clientX, t: performance.now() });
        if (d.samples.length > 6) d.samples.shift();
        wake();
      }
    };
    const release = () => {
      st.drag = null;
      stage!.removeAttribute("data-drag");
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
    const onUp = (e: PointerEvent) => {
      const d = st.drag;
      if (!d || d.id !== e.pointerId) return;
      if (d.moved && d.samples.length > 1) {
        const s = d.samples;
        const v = (s[s.length - 1].x - s[0].x) / Math.max(16, s[s.length - 1].t - s[0].t) * 1000;
        st.fling = -v;
      }
      release();
      wake();
    };
    // the browser took the pointer over (a touch that turned into a page scroll)
    const onCancel = (e: PointerEvent) => {
      if (st.drag?.id !== e.pointerId) return;
      release();
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(".gt-conv-cta")) return;
      if (e.button !== 0) return;
      st.drag = { id: e.pointerId, x0: e.clientX, s0: st.s, moved: false, samples: [] };
      st.nudge = null; st.fling = 0;
      window.addEventListener("pointermove", onDrag);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      wake();
    };
    const onWheel = (e: WheelEvent) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horiz) return;
      e.preventDefault();
      st.s += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wake();
    };
    const step = (n: number) => {
      st.nudge = { from: st.s, to: st.s + n * geo.slot, t0: performance.now(), dur: 480 };
      wake();
    };
    stepRef.current = step;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    };
    const remeasure = () => { measure(); wake(); };

    /* keyboard focus (never a mouse click or a tap) holds the belt still */
    const reveal = (i: number) => {
      const { W, cw, slot, total } = geo;
      const cx = mod(i * slot - st.s, total) - slot + cw / 2 - W / 2;
      if (Math.abs(cx) + cw / 2 <= W * 0.41) return; // already clear of the faded edges
      const shift = mod(cx + total / 2, total) - total / 2; // the shorter way round
      st.fling = 0;
      if (reduce) st.s += shift;
      else st.nudge = { from: st.s, to: st.s + shift, t0: performance.now(), dur: 480 };
    };
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (!target.matches(":focus-visible")) return;
      st.focus = true;
      const card = target.closest<HTMLElement>(".gt-conv-card");
      if (card) reveal(cards.indexOf(card));
      wake();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (stage!.contains(e.relatedTarget as Node | null)) return;
      st.focus = false;
      wake();
    };

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onHover);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("focusin", onFocusIn);
    stage.addEventListener("focusout", onFocusOut);

    // card sizes follow the width; height-only changes (a phone's address bar) do not
    let pending = 0;
    const widths = new ResizeObserver(() => {
      if (stage!.clientWidth === geo.W) return;
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(remeasure);
    });

    // pause the belt when the section scrolls off-screen
    const io = new IntersectionObserver(
      ([entry]) => { st.off = !entry.isIntersecting; if (!st.off) wake(); },
      { threshold: 0 },
    );
    io.observe(stage);

    let alive = true;
    measure();
    widths.observe(stage);
    document.fonts?.ready.then(() => { if (alive) remeasure(); }).catch(() => {});
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(st.raf);
      cancelAnimationFrame(pending);
      release();
      stepRef.current = () => {};
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onHover);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("focusout", onFocusOut);
      widths.disconnect();
      io.disconnect();
    };
  }, [N, speed, fade, items]);

  return (
    <div className={className ? `gt-conv ${className}` : "gt-conv"}>
      <div
        ref={stageRef}
        className="gt-conv-stage"
        role="region"
        aria-roledescription="carousel"
        aria-label="Capabilities"
        tabIndex={0}
      >
        {items.map((d, i) => (
          <div
            key={d.idx}
            ref={(el) => { cardRefs.current[i] = el; }}
            className={d.flag ? "gt-conv-card is-flag" : "gt-conv-card"}
            role="group"
            aria-label={`${i + 1} of ${N}: ${d.title}`}
          >
            {d.flag && <div className="gt-conv-flagrule" />}
            <div className="gt-conv-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.img} alt={d.alt} loading="lazy" decoding="async" draggable={false} />
              <span className="gt-conv-num">{d.idx}</span>
            </div>
            <div className="gt-conv-body">
              {d.brands && <div className="gt-conv-brands"><BrandLockup inline ids={d.brands} label="Brands" /></div>}
              <h3>{d.title}</h3>
              <p>{d.desc}</p>
              <ul className="gt-conv-specs">
                {d.specs.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <Link className="gt-conv-cta" href={d.href}>
                View range <Icon name="arrow" />
              </Link>
            </div>
            <span ref={(el) => { shadeRefs.current[i] = el; }} className="gt-conv-shade" aria-hidden="true" />
          </div>
        ))}
      </div>

      <div className="wrap">
        <div className="gt-conv-rail">
          <div className="gt-conv-pill">
            <button type="button" aria-label="Previous" onClick={() => stepRef.current(-1)}><Icon name="arrow" className="flip" /></button>
            <span className="gt-counter" aria-live="polite"><b ref={counterNumRef}>01</b> / {String(N).padStart(2, "0")}</span>
            <button type="button" aria-label="Next" onClick={() => stepRef.current(1)}><Icon name="arrow" /></button>
          </div>
          <div className="gt-scrub" aria-hidden="true"><i ref={scrubRef} /></div>
        </div>
      </div>
    </div>
  );
}
