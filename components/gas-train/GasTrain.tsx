"use client";
/* ---------------------------------------------------------------------------
   GasTrain: home page sectional walkthrough of a gas train.

   Camera: opens on the whole train, pushes in on each device, pulls back while
   travelling to the next, and opens out again at the end. Position and zoom
   follow the scroll on separate springs, so the view drifts and settles instead
   of being locked to the wheel. The gas arrows advance with the camera.
   Motion values write straight to the DOM; React re-renders only when the
   current stage changes.

   Layout: pinned on wide screens, a stacked list on small screens and with
   reduced motion. Which one applies is decided in CSS, so nothing jumps on load.
   --------------------------------------------------------------------------- */
import { memo, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "framer-motion";
import "../../styles/gas-train.css";
import { getLenis } from "../ScrollFx";
import { buildDrawing, hatchDef, GAP, STAGES } from "./drawing";

const STEPS = [
  { short: "Inlet", tag: "V-01", title: "Inlet isolation", text: "A quarter turn of the ball closes the gas supply, so the train can be inspected and serviced." },
  { short: "Filter", tag: "F-01", title: "Filtration", text: "Gas passes through a pleated element that holds back dust ahead of the valves, regulator and meter." },
  { short: "Slam shut", tag: "SSV-01", title: "Safety shut-off", text: "If pressure moves outside its set limits, the latch releases and the spring drives the valve closed. It is reset by hand." },
  { short: "Regulator", tag: "PR-01", title: "Pressure regulation", text: "The diaphragm senses outlet pressure and balances it against the spring, opening or closing the valve to hold it steady." },
  { short: "Relief", tag: "PSV-01", title: "Relief", text: "Excess pressure lifts the disc off its seat and vents, protecting the equipment downstream." },
  { short: "Meter", tag: "FM-01", title: "Metering", text: "The gas turns a turbine rotor, and its revolutions are counted as volume." },
  { short: "Outlet", tag: "V-02", title: "Outlet isolation", text: "Separates the train from the burner or plant it feeds." },
];

const LAST = STAGES - 1;
/* shares of the scroll: overview, first device ... last device, overview */
const OPEN = 0.06;
const FIRST_AT = 0.11;
const LAST_AT = 0.89;
const POSITION = { stiffness: 55, damping: 19, mass: 0.9, restDelta: 0.0005 };
const CAMERA = { stiffness: 38, damping: 15, mass: 1, restDelta: 0.05 };
const ZOOM = { stiffness: 34, damping: 14, mass: 1, restDelta: 0.0005 };

/* the viewBox below: 540 x 358, centred on (0, -33) */
const VIEW_W = 540;
const VIEW_H = 358;
const MID_Y = -33;
const TRAIN_W = LAST * GAP + 360;
const CLOSE = 1.04; // zoom while resting on a device
const TRAVEL = 0.68; // zoom half way between two devices

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const near = (pos: number, i: number) => clamp(1 - Math.abs(pos - i));
/* lingers on each device, then crosses to the next */
const glide = (pos: number) => {
  const i = Math.min(LAST - 1, Math.floor(pos));
  const t = pos - i;
  return i + t * t * (3 - 2 * t);
};

const html = (value: string) => ({ __html: value });
/* memoised so a stage change never rewrites the drawing and restarts its loops */
const Art = memo(function Art({ markup, className }: { markup: string; className?: string }) {
  return <g className={className} dangerouslySetInnerHTML={html(markup)} />;
});

function Device({ pos, zoom, index, markup, notes, active }: { pos: MotionValue<number>; zoom: MotionValue<number>; index: number; markup: string; notes: string; active: boolean }) {
  /* passed devices stay solid, upcoming ones are faint; all solid in the overview */
  const opacity = useTransform([pos, zoom], ([p, z]: number[]) => {
    const focus = clamp(1.5 - Math.abs(p - index) * 1.5 + (p > index ? 1 : 0));
    return 0.26 + 0.74 * Math.max(focus, clamp((0.62 - z) / 0.14));
  });
  /* callouts only when the camera is on this device and close enough to read them */
  const callouts = useTransform([pos, zoom], ([p, z]: number[]) => clamp((near(p, index) - 0.45) / 0.25) * clamp((z - 0.78) / 0.2));
  return (
    <g transform={`translate(${index * GAP} 0)`}>
      <motion.g style={{ opacity }}>
        <Art markup={markup} className={active ? "near" : undefined} />
        <motion.g className="notes" style={{ opacity: callouts }}>
          <Art markup={notes} />
        </motion.g>
      </motion.g>
    </g>
  );
}

/* captions switch with the stage in CSS, so one is always readable */
function Step({ index, stage, mini }: { index: number; stage: number; mini: ReactNode }) {
  const s = STEPS[index];
  return (
    <li className={`gtx-step${index === stage ? " on" : index < stage ? " past" : ""}`}>
      <div>
        <p className="gtx-tag">{`${String(index + 1).padStart(2, "0")} · ${s.tag}`}</p>
        <h3>{s.title}</h3>
        <p className="gtx-text">{s.text}</p>
      </div>
      {mini}
    </li>
  );
}

export function GasTrain({ cta }: { cta?: ReactNode }) {
  const uid = `gtx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const art = useMemo(() => buildDrawing(uid), [uid]);
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const live = useInView(root);

  const world = useRef<SVGGElement>(null);
  const view = useRef<SVGSVGElement>(null);

  const target = useMotionValue(0);
  const camTarget = useMotionValue((LAST * GAP) / 2);
  const zoomTarget = useMotionValue(0.4);
  const smooth = useSpring(target, POSITION);
  const camX = useSpring(camTarget, CAMERA);
  const zoom = useSpring(zoomTarget, ZOOM);
  const pos = useTransform(smooth, (v) => clamp(v, 0, LAST));
  const fill = useTransform(pos, (p) => p / LAST);
  const reach = useTransform([camX, pos], ([x, p]: number[]) => 1200 + (p >= LAST - 0.05 ? LAST * GAP + 900 : x + GAP * 0.2));
  useMotionValueEvent(pos, "change", (p) => setStage(Math.round(p)));

  const frame = () => {
    const z = zoom.get();
    world.current?.setAttribute("transform", `translate(0 ${MID_Y}) scale(${z.toFixed(4)}) translate(${(-camX.get()).toFixed(2)} ${-MID_Y})`);
  };
  useMotionValueEvent(camX, "change", frame);
  useMotionValueEvent(zoom, "change", frame);

  /* scroll distance travelled while the panel is held */
  const travel = () => {
    const el = root.current!;
    const panel = pin.current!;
    const top = parseFloat(getComputedStyle(panel).top) || 0;
    return { start: el.getBoundingClientRect().top - top, length: Math.max(1, el.offsetHeight - panel.offsetHeight) };
  };

  useEffect(() => {
    let first = true;
    const read = () => {
      const { start, length } = travel();
      const p = clamp(-start / length);
      const next = clamp((p - FIRST_AT) / (LAST_AT - FIRST_AT)) * LAST;
      const open = p < OPEN || p > 1 - OPEN;
      /* how many drawing units fit across at zoom 1 */
      const box = view.current!;
      const across = Math.max(VIEW_W, (VIEW_H * box.clientWidth) / Math.max(1, box.clientHeight));
      const between = Math.sin(Math.PI * (next - Math.floor(next))); // 0 on a device, 1 half way
      const cam = open ? (LAST * GAP) / 2 : GAP * glide(next);
      const scale = open ? Math.min(1, across / TRAIN_W) : CLOSE - (CLOSE - TRAVEL) * between;
      target.set(next);
      camTarget.set(cam);
      zoomTarget.set(scale);
      // arriving part-way down the page: start in place instead of sweeping there
      if (first) {
        smooth.jump(next);
        camX.jump(cam);
        zoom.jump(scale);
        frame();
      }
      first = false;
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
    /* `frame` is rebuilt every render but only touches refs and motion values, so it is
       left out on purpose: listing it would re-run this effect (and re-jump the camera) on every render. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, camTarget, zoomTarget, smooth, camX, zoom]);

  /* the meter counts while it is on screen */
  useEffect(() => {
    if (!live || stage !== 5 || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let volume = 4120;
    const digits = root.current!.querySelectorAll<SVGTextElement>(".gtx-stage .digit");
    const id = window.setInterval(() => {
      const text = String(++volume).padStart(6, "0");
      digits.forEach((d) => (d.textContent = text[Number(d.dataset.d)]));
    }, 180);
    return () => window.clearInterval(id);
  }, [live, stage]);

  const goTo = (i: number) => {
    const { start, length } = travel();
    const top = window.scrollY + start + (FIRST_AT + (i / LAST) * (LAST_AT - FIRST_AT)) * length;
    const eased = getLenis();
    if (eased) eased.scrollTo(top);
    else window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section ref={root} className={`gtx${live ? " is-live" : ""}`} id="gas-train" aria-labelledby="gas-train-h">
      <svg className="gtx-defs" aria-hidden="true">
        <defs dangerouslySetInnerHTML={html(hatchDef(uid))} />
      </svg>
      <div ref={pin} className="gtx-pin wrap">
        <header className="gtx-head">
          <div>
            <p className="eyebrow">Inside a gas train</p>
            <h2 id="gas-train-h">Follow the gas, <u>stage by stage.</u></h2>
          </div>
          <p className="gtx-note">Each body is cut open to show what happens to the gas. Illustrative arrangement, not to scale.</p>
        </header>

        <div className="gtx-stage">
          {/* centred on x = 0; the camera moves the world underneath */}
          <svg ref={view} viewBox="-270 -212 540 358" role="img" aria-label="Sectional drawing of a gas train: inlet valve, filter, safety shut-off valve, regulator, relief valve, meter and outlet valve">
            <clipPath id={`${uid}-reach`}>
              <motion.rect x={-1200} y={-60} height={120} width={reach} />
            </clipPath>
            <g ref={world}>
              <Art markup={art.pipes} />
              {art.devices.map((markup, i) => (
                <Device key={STEPS[i].tag} pos={pos} zoom={zoom} index={i} markup={markup} notes={art.notes[i]} active={Math.abs(stage - i) <= 1} />
              ))}
              {/* the gas has only reached as far as the camera has travelled */}
              <g clipPath={`url(#${uid}-reach)`}>
                <Art markup={art.flow} />
              </g>
              <Art markup={art.axis} />
            </g>
          </svg>
          <p className="gtx-key" aria-hidden="true"><span>Inlet pressure</span><span>Regulated</span></p>
        </div>

        <ol className="gtx-rail" aria-label="Stages">
          <li className="gtx-track" aria-hidden="true"><motion.i className="gtx-fill" style={{ scaleX: fill }} /></li>
          {STEPS.map((s, i) => (
            <li key={s.tag} className={`gtx-node${i === stage ? " on" : i < stage ? " past" : ""}`}>
              <button type="button" onClick={() => goTo(i)} aria-current={i === stage ? "step" : undefined}>
                <b>{i + 1}</b>
                <span>{s.short}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="gtx-foot">
          <ol className="gtx-steps">
            {STEPS.map((s, i) => (
              <Step
                key={s.tag}
                index={i}
                stage={stage}
                mini={
                  <svg className="gtx-mini" viewBox="-110 -205 256 345" aria-hidden="true">
                    <Art markup={art.devices[i]} />
                  </svg>
                }
              />
            ))}
          </ol>
          {cta}
        </div>
      </div>
    </section>
  );
}
