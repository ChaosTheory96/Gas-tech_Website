/* Sectional drawings for the home page gas train. Pure strings built from
   constants only (no user input), so they render on the server as they are.
   Drawing standard: 2px outlines, hatched cut metal, flat parts, red for gas
   and seals. Arrangement and part names need an engineer's sign-off. */

type Side = "hi" | "lo";
/** [text, point on the part x, y, text position x, y] */
type Note = [string, number, number, number, number];

export const GAP = 520;
export const STAGES = 7;
const PX = Array.from({ length: STAGES }, (_, i) => GAP * i);
const REG = 3; // index of the regulator: pressure drops here
const W = 78; // half the face-to-face length, the same for every device
const R = 20, OD = 27; // pipe bore and outside radius

/* One drawing standard: 2px outlines, hatched cut metal, flat parts, red for gas and seals only. */
const draw = (uid: string): string[] => {
  const wall = (d: string) => `<path class="wall" fill="url(#${uid}-hatch)" d="${d}"/>`;
  const part = (x: number, y: number, w: number, h: number, r = 1) => `<rect class="steel" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const shape = (d: string) => `<path class="steel" d="${d}"/>`;
  const gas = (d: string, side: Side) => `<path class="cav ${side}" d="${d}"/>`;
  const line = (d: string, cls = "edge") => `<path class="${cls}" d="${d}"/>`;
  const arrow = (x: number, y: number, side: Side, turn = 0) => `<path class="chev ${side}" transform="translate(${x} ${y}) rotate(${turn})" d="M-4 -6L3 0L-4 6"/>`;
  const nut = (x: number, y: number, w = 7, h = 12) => `<rect class="nut" x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="1"/>` + line(`M${x} ${y - h / 6}h${w}M${x} ${y + h / 6}h${w}`, "facet");
  /* a bolted flange pair with gasket */
  const flange = (x: number) =>
    [-1, 1].map((s) => part(x - 9, s < 0 ? -50 : R, 9, 30) + part(x, s < 0 ? -50 : R, 9, 30)).join("") +
    line(`M${x} -46V-${R}M${x} ${R}V46`, "gasket") +
    [-39, 39].map((y) => line(`M${x - 18} ${y}H${x + 18}`) + nut(x - 16, y) + nut(x + 9, y)).join("");
  const ends = () => flange(-W) + flange(W);
  /* section coil spring: cut wire circles joined by the far half of each turn */
  const spring = (y1: number, y2: number, w: number, n: number) => {
    const step = (y2 - y1) / n;
    const at = (i: number) => [i % 2 ? w / 2 : -w / 2, +(y1 + i * step).toFixed(1)];
    const pts = Array.from({ length: n + 1 }, (_, i) => at(i));
    return `<path class="coil" d="M${pts.map((p) => p.join(" ")).join("L")}"/>` + pts.map(([x, y]) => `<circle class="wire" cx="${x}" cy="${y}" r="3.6"/>`).join("");
  };
  const x0 = -W + 9, x1 = W - 9; // inside faces of the end flanges
  /* globe valve body: casting, chamber, bridge with seat */
  const globeBody = (left: Side, right: Side) =>
    wall(`M${x0} -${OD}C-52 -${OD} -52 -50 -34 -50H34C52 -50 52 -${OD} ${x1} -${OD}V${OD}C52 ${OD} 52 54 30 54H-30C-52 54 -52 ${OD} ${x0} ${OD}Z`) +
    gas(`M${x0} -${R}C-50 -${R} -48 -42 -30 -42H0V46H-28C-48 46 -46 ${R} ${x0} ${R}Z`, left) +
    gas(`M${x1} -${R}C50 -${R} 48 -42 30 -42H0V46H28C48 46 46 ${R} ${x1} ${R}Z`, right) +
    wall("M-40 -42H-30V-6H-15V6H-40Z") + wall("M15 -6H40V46H30V6H15Z") +
    line("M-17 -7V7M17 -7V7", "seat") +
    arrow(-55, 2, left, 20) + arrow(-18, 30, left, -25) + arrow(22, -26, right, 15) + arrow(56, -1, right, 20);

  const ball = (side: Side) =>
    ends() +
    wall(`M${x0} -${OD}H-52C-44 -50 -26 -58 0 -58S44 -50 52 -${OD}H${x1}V${OD}H52C44 50 26 58 0 58S-44 50 -52 ${OD}H${x0}Z`) +
    gas(`M${x0} -${R}H-48C-42 -40 -24 -48 0 -48S42 -40 48 -${R}H${x1}V${R}H48C42 40 24 48 0 48S-42 40 -48 ${R}H${x0}Z`, side) +
    `<circle class="steel" r="37"/>` +
    `<g class="turn">${gas("M-34.5 -15H34.5V15H-34.5Z", side)}${line("M-34 -15H34M-34 15H34")}<g class="through">${arrow(-14, 0, side)}${arrow(14, 0, side)}</g></g>` +
    [-1, 1].map((s) => shape(`M${s * 47} -${R + 8}L${s * 33} -${R}L${s * 31} -${R + 8}L${s * 43} -${R + 17}Z`) + shape(`M${s * 47} ${R + 8}L${s * 33} ${R}L${s * 31} ${R + 8}L${s * 43} ${R + 17}Z`)).join("") +
    line("M-43 -33L-33 -25M43 -33L33 -25M-43 33L-33 25M43 33L33 25", "seat") +
    wall("M-22 -78H-9V-52H-22ZM9 -78H22V-52H9Z") + part(-9, -94, 18, 58) + line("M-9 -70H9M-9 -64H9", "seat") + part(-15, -86, 30, 8) +
    `<g class="lever">${part(-14, -106, 104, 12, 3)}<rect class="grip" x="48" y="-108" width="48" height="16" rx="8"/></g>` + nut(-8, -112, 16, 10);

  const filter = () =>
    ends() +
    wall(`M${x0} -${OD}C-58 -${OD} -56 -48 -46 -48H46C56 -48 58 -${OD} ${x1} -${OD}V${OD}C60 ${OD} 52 30 52 44V92C52 110 36 118 0 118S-52 110 -52 92V44C-52 30 -60 ${OD} ${x0} ${OD}Z`) +
    gas(`M${x0} -${R}C-54 -${R} -52 -40 -42 -40H42C52 -40 54 -${R} ${x1} -${R}V${R}C54 ${R} 42 24 42 42V90C42 102 30 108 0 108S-42 102 -42 90V42C-42 24 -54 ${R} ${x0} ${R}Z`, "hi") +
    part(-52, -60, 104, 13, 2) + [-40, -20, 20, 40].map((x) => nut(x - 6, -65, 12, 9)).join("") + part(-9, -72, 18, 12, 2) +
    wall("M-42 -18H-29V-8H-42ZM29 -18H42V-8H29Z") +
    part(-29, -18, 58, 10) + part(-29, 80, 58, 10) +
    `<path class="media" d="M-27 -8H27V80H-27Z"/>` +
    line(Array.from({ length: 2 }, (_, k) => { const x = k ? 14 : -27; return `M${x} -8` + Array.from({ length: 11 }, (_, i) => `L${x + (i % 2 ? 0 : 13)} ${(-4 + i * 8).toFixed(0)}`).join("") + `L${x} 80`; }).join(""), "pleat") +
    line("M0 -8V80", "axis") +
    arrow(-52, 4, "hi", 40) + arrow(-35, 36, "hi") + arrow(-35, 60, "hi") + arrow(0, -28, "hi", -10) + arrow(54, 0, "hi") +
    [[-37, 74], [-36, 88], [-24, 99], [-9, 103], [8, 102], [24, 98], [37, 80]].map(([x, y], i) => `<circle class="dirt" style="--d:${(i * 0.31).toFixed(2)}s" cx="${x}" cy="${y}" r="${2.2 + (i % 3) * 0.6}"/>`).join("") +
    part(-10, 117, 20, 8) + nut(-8, 130, 16, 11);

  const slam = () =>
    ends() + globeBody("hi", "hi") +
    part(-34, -62, 68, 12, 2) + nut(-31, -66, 9, 8) + nut(22, -66, 9, 8) +
    wall("M-30 -138H30V-62H18V-128H-18V-62H-30Z") + `<rect class="void" x="-18" y="-128" width="36" height="66"/>` + part(-34, -146, 68, 9, 2) +
    `<g class="trip">${spring(-124, -86, 24, 6)}${part(-17, -82, 34, 8)}${part(-4, -76, 8, 66)}${shape("M-20 -20H20V-13L14 -9H-14L-20 -13Z")}${line("M-14 -8H14", "seal")}</g>` +
    wall("M-14 -62H-5V-44H-14ZM5 -62H14V-44H5Z") +
    part(30, -108, 18, 14, 2) + `<g class="latch">${line("M46 -101L70 -124", "arm")}<circle class="knob" cx="73" cy="-127" r="8"/></g>` +
    line("M30 -84H54V-168", "sense");

  const regulator = () =>
    ends() + globeBody("hi", "lo") +
    wall("M-16 -76H-5V-48H-16ZM5 -76H16V-48H5Z") + part(-24, -80, 48, 7) +
    wall("M-98 -102C-90 -84 -66 -76 -40 -76H40C66 -76 90 -84 98 -102H86C78 -92 62 -86 40 -86H-40C-62 -86 -78 -92 -86 -102Z") +
    gas("M-86 -102C-78 -92 -62 -86 -40 -86H40C62 -86 78 -92 86 -102Z", "lo") +
    `<path class="void" d="M-86 -106C-76 -122 -52 -128 -22 -128V-174H22V-128C52 -128 76 -122 86 -106Z"/>` +
    wall("M-98 -106C-88 -130 -58 -138 -32 -138V-184H32V-138C58 -138 88 -130 98 -106H86C76 -122 52 -128 22 -128V-174H-22V-128C-52 -128 -76 -122 -86 -106Z") +
    part(-106, -108, 22, 5) + part(84, -108, 22, 5) + part(-106, -103, 22, 5) + part(84, -103, 22, 5) + nut(-100, -112, 9, 7) + nut(91, -112, 9, 7) +
    `<g class="breathe">${part(-7, -192, 14, 28)}${spring(-160, -118, 28, 7)}${part(-38, -114, 76, 7)}${line("M-90 -104H-70C-62 -104 -60 -97 -52 -104H52C60 -97 62 -104 70 -104H90", "membrane")}${part(-3.5, -103, 7, 116)}${shape("M-15 8H15L20 16V20H-20V16Z")}${line("M-14 7H14", "seal")}</g>` +
    part(-16, -190, 32, 9, 2) + nut(-10, -198, 20, 9) +
    line("M88 -90H112V0H96", "sense") + `<circle class="tap" cx="112" cy="0" r="4"/>`;

  const relief = () =>
    flange(-50) + flange(50) +
    gas("M-14 -22H14V-76H-14Z", "lo") + wall("M-25 -27H-14V-70H-25ZM14 -27H25V-54H14Z") +
    part(-34, -76, 20, 8) + part(14, -76, 20, 8) +
    wall("M-34 -76L-28 -170H28L34 -112H66V-102H25L19 -160H-19L-25 -76ZM34 -76V-66H66V-54H25V-76Z") +
    `<path class="void" d="M-25 -76L-19 -160H19L25 -102H66V-66H25V-76Z"/>` + gas("M-14 -76H66V-66H14V-70H-14Z", "lo") +
    part(66, -124, 9, 82) + part(75, -124, 9, 82) +
    wall("M84 -100H100Q104 -100 104 -104V-182H114V-104Q114 -90 100 -90H84ZM84 -66H100Q138 -66 138 -104V-182H128V-104Q128 -78 100 -76H84Z") +
    `<g class="pop">${spring(-150, -96, 24, 8)}${part(-17, -158, 34, 7)}${part(-16, -94, 32, 7)}${shape("M-22 -87H22L16 -77H-16Z")}${line("M-14 -76H14", "seal")}</g>` +
    part(-5, -192, 10, 36) + part(-16, -178, 32, 9, 2) + nut(-9, -190, 18, 10) +
    `<g class="vent">${arrow(121, -118, "lo", -90)}${arrow(121, -142, "lo", -90)}${arrow(121, -166, "lo", -90)}</g>`;

  const meter = () =>
    ends() + wall(`M${x0} -52H${x1}V52H${x0}Z`) + gas(`M${x0} -40H${x1}V40H${x0}Z`, "lo") +
    shape(`M-${R + 46} 0C-62 -20 -48 -24 -28 -24V24C-48 24 -62 20 -66 0Z`) + shape("M34 -16H50C60 -12 64 -6 66 0C64 6 60 12 50 16H34Z") +
    line("M-48 -40V-24M-40 -40V-24M-32 -40V-24M-48 24V40M-40 24V40M-32 24V40") +
    part(-28, -5, 62, 10) +
    `<rect class="steel" x="-16" y="-39" width="32" height="78" rx="3"/>` +
    `<svg x="-16" y="-39" width="32" height="78" viewBox="0 0 32 78"><g class="blades">${Array.from({ length: 10 }, (_, i) => `<path d="M-2 ${-22 + i * 13}L34 ${-4 + i * 13}"/>`).join("")}</g></svg>` +
    `<rect class="edge" x="-16" y="-39" width="32" height="78" rx="3"/>` +
    part(-8, -80, 16, 42) + part(-20, -60, 40, 8) + part(-4, -100, 8, 20) +
    part(-62, -170, 124, 70, 8) + `<rect class="dial" x="-50" y="-158" width="100" height="32" rx="3"/>` +
    Array.from({ length: 6 }, (_, i) => `<g transform="translate(${-40 + i * 16} -136)"><text class="digit" data-d="${i}">0</text></g>`).join("") +
    line("M-50 -114H50") + arrow(-62, -31, "lo") + arrow(-62, 31, "lo") + arrow(56, -29, "lo") + arrow(56, 29, "lo");

  return [ball("hi"), filter(), slam(), regulator(), relief(), meter(), ball("lo")];
};

/* [text, point on the part, text position] */
const NOTES: Note[][] = [
  [["Ball", -20, -26, -108, -86], ["Seat ring", -41, 31, -108, 92], ["Stem and lever", 3, -100, 108, -134]],
  [["Cover", 36, -54, 104, -90], ["Pleated element", 22, 40, 104, 72], ["Drain plug", 6, 130, 104, 128]],
  [["Trip spring", -12, -112, -96, -150], ["Valve disc", -16, -16, -108, 92], ["Reset lever", 73, -127, 108, -150], ["From outlet", 54, -166, -96, -184]],
  [["Setting spring", -14, -148, -112, -184], ["Diaphragm", -66, -104, -138, -146], ["Valve and seat", 14, 18, 104, 92], ["Impulse line", 112, -44, 138, -56]],
  [["Adjusting screw", -9, -190, -88, -196], ["Spring", -12, -125, -96, -120], ["Disc and seat", -18, -82, -96, -66], ["Vent", 133, -140, 160, -150]],
  [["Index", -58, -150, -108, -180], ["Flow straightener", -40, 32, -104, 92], ["Turbine rotor", 10, 30, 104, 92]],
  [["Ball", -20, -26, -108, -86], ["Seat ring", 41, 31, 108, 92], ["Stem and lever", 3, -100, 108, -134]],
];

const note = ([text, x, y, tx, ty]: Note) => {
  const left = tx < 0;
  return `<path d="M${x} ${y}L${tx} ${ty}h${left ? -10 : 10}"/><circle cx="${x}" cy="${y}" r="3"/><text x="${tx + (left ? -15 : 15)}" y="${ty + 4.5}" text-anchor="${left ? "end" : "start"}">${text}</text>`;
};

/** The shared hatch fill every drawing refers to. */
export const hatchDef = (uid: string) =>
  `<pattern id="${uid}-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#d5dae0"/><path d="M0 0V7" stroke="#66717d" stroke-width="1.4"/></pattern>`;

/** The pipe between devices, the devices' markup and their callouts. */
export function buildDrawing(uid: string) {
  /* a straight length of pipe; the nested svg clips the moving arrows to it */
  const flow: string[] = [];
  const pipe = (a: number, b: number, side: Side) => {
    const w = b - a;
    const chevs = Array.from({ length: Math.ceil(w / 48) + 2 }, (_, i) => `M${i * 48 - 40} -6l7 6l-7 6`).join("");
    flow.push(`<svg x="${a}" y="-${R}" width="${w}" height="${R * 2}" viewBox="0 -${R} ${w} ${R * 2}"><path class="chev run ${side}" d="${chevs}"/></svg>`);
    return `<path class="cav ${side}" d="M${a - 18} -${R}H${b + 18}V${R}H${a - 18}Z"/><path class="wall" fill="url(#${uid}-hatch)" d="M${a} -${OD}H${b}V-${R}H${a}ZM${a} ${R}H${b}V${OD}H${a}Z"/>`;
  };
  const EDGE = W + 9;
  const TEE = 59; // the relief valve sits on a short tee
  const runs = [pipe(PX[0] - 900, PX[0] - EDGE, "hi")];
  for (let i = 0; i < STAGES - 1; i++) {
    runs.push(pipe(PX[i] + (i === 4 ? TEE : EDGE), PX[i + 1] - (i + 1 === 4 ? TEE : EDGE), i < REG ? "hi" : "lo"));
  }
  runs.push(pipe(PX[STAGES - 1] + EDGE, PX[STAGES - 1] + 900, "lo"), pipe(PX[4] - 41, PX[4] + 41, "lo"));
  return {
    pipes: runs.join(""),
    flow: flow.join(""),
    axis: `<path class="axis" d="M${PX[0] - 900} 0H${PX[STAGES - 1] + 900}"/>`,
    devices: draw(uid),
    notes: NOTES.map((list) => list.map(note).join("")),
  };
}
