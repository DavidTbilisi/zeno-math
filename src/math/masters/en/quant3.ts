// Zeno's own practice paper in the format of the NAEC master's exam, quantitative reasoning, variant III (19 items, 1 h 15 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import { bars, C, numberLine, pale, svgOf, table, tex, txt, type Paper } from "../kit";

// Small drawing helpers, the same as variant II's.
const ln = (x1: number, y1: number, x2: number, y2: number, color: string = C.ink, w = 2, dash = false) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="6 4"` : ""}/>`;
const poly = (pts: number[][], color: string = C.ink, fill = "none", w = 2, dash = false) =>
  `<polygon points="${pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(",")).join(" ")}" fill="${fill}" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"${dash ? ` stroke-dasharray="6 4"` : ""}/>`;
const box = (x: number, y: number, w: number, h: number, color: string = C.ink, fill = "none", sw = 2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>`;
const circ = (cx: number, cy: number, r: number, color: string = C.ink, fill = "none", w = 2) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`;
const dotAt = (x: number, y: number, color: string, r = 5) => `<circle cx="${Math.round(x * 10) / 10}" cy="${Math.round(y * 10) / 10}" r="${r}" fill="${color}"/>`;
/** A small right-angle square at P between directions u and v (unit vectors). */
const rightMark = (px: number, py: number, u: number[], v: number[], s = 12, color: string = C.grey) =>
  `<path d="M${px + u[0] * s},${py + u[1] * s} L${px + u[0] * s + v[0] * s},${py + u[1] * s + v[1] * s} L${px + v[0] * s},${py + v[1] * s}" fill="none" stroke="${color}" stroke-width="1.5"/>`;

/** A table whose ✓ cells are green and ✗ cells red; a picked row is filled with its colour. */
function checkTable(head: string[], rows: string[][], o: { colW?: number[]; mark?: (r: number) => string | undefined } = {}): RenderedSvg {
  const colW = o.colW ?? head.map(() => 96);
  const rowH = 32;
  const xs = colW.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [4]);
  let body = "";
  const cell = (r: number, c: number, s: string, color: string, fill: string) =>
    box(xs[c], 4 + r * rowH, colW[c], rowH, C.grey, fill, 1) +
    (s.includes("\\") || s.includes("^") ? tex(s, xs[c] + colW[c] / 2, 4 + r * rowH + rowH / 2, color) : txt(xs[c] + colW[c] / 2, 4 + r * rowH + rowH / 2, s, color, s === "✓" || s === "✗" ? 18 : 13));
  head.forEach((s, c) => (body += cell(0, c, s, C.ink, "#f1f3f5")));
  rows.forEach((row, r) => {
    const m = o.mark?.(r);
    row.forEach((s, c) => (body += cell(r + 1, c, s, s === "✓" ? C.green : s === "✗" ? C.red : (m ?? C.ink), m ? pale(m) : "#ffffff")));
  });
  return svgOf(xs[xs.length - 1] + 4, (rows.length + 1) * rowH + 8, body);
}

/** A column chart on a unit grid, like the paper's; each unit cell of a column can be coloured and labelled. */
function gridChart(o: {
  labels: string[];
  values: number[];
  max: number;
  nums?: boolean;
  cell?: (i: number, k: number) => { color: string; text?: string } | undefined;
  extra?: (cx: (i: number) => number, sy: (v: number) => number) => string;
  w?: number;
  h?: number;
}): RenderedSvg {
  const w = o.w ?? 400;
  const h = o.h ?? 280;
  const [left, top, bottom, right] = [o.nums ? 40 : 24, 18, h - 34, w - 16];
  const slot = (right - left) / o.labels.length;
  const sy = (v: number) => bottom - (v / o.max) * (bottom - top);
  const cx = (i: number) => left + slot * (i + 0.5);
  let body = box(2, 2, w - 4, h - 4, "#4472c4", "#e3ecf7", 1);
  for (let v = 0; v <= o.max; v++) {
    body += ln(left, sy(v), right, sy(v), "#9aa5b1", 1);
    if (o.nums) body += txt(left - 10, sy(v), String(v), C.ink, 12, "end", 400);
  }
  o.values.forEach((v, i) => {
    const bw = slot * 0.34;
    if (!o.cell) body += box(cx(i) - bw / 2, sy(v), bw, sy(0) - sy(v), "#4472c4", "#4472c4", 1);
    else
      for (let k = 0; k < v; k++) {
        const c = o.cell(i, k) ?? { color: "#4472c4" };
        body += box(cx(i) - bw / 2, sy(k + 1), bw, sy(k) - sy(k + 1), c.color, pale(c.color), 2);
        if (c.text) body += txt(cx(i), (sy(k) + sy(k + 1)) / 2, c.text, c.color, 11);
      }
    body += txt(cx(i), bottom + 18, o.labels[i], C.ink, 13, "middle", 400);
  });
  return svgOf(w, h, body + (o.extra?.(cx, sy) ?? ""));
}

const SUFFICIENCY = [
  "Condition I alone is sufficient, but condition II alone is not.",
  "Condition II alone is sufficient, but condition I alone is not.",
  "Conditions I and II together are sufficient, but neither alone is.",
  "Each condition alone is sufficient.",
  "Conditions I and II together are not sufficient; more conditions are needed.",
];

const n = (k: number, part: { size: number; label?: string; color?: string; hatch?: boolean }) => Array.from({ length: k }, () => ({ ...part }));

// Item 6: five boys (B) and four girls (G); `allBoys` greys the girls out and reddens the boys.
function kids(allBoys: boolean, caption: string): RenderedSvg {
  let body = "";
  for (let i = 0; i < 9; i++) {
    const boy = i < 5;
    const x = 40 + i * 56 + (boy ? 0 : 20);
    const color = allBoys ? (boy ? C.red : C.grey) : boy ? C.blue : C.orange;
    body += circ(x, 48, 22, color, allBoys && !boy ? "#ffffff" : pale(color), 2.5) + txt(x, 48, boy ? "B" : "G", color, 16);
    if (allBoys && !boy) body += ln(x - 14, 34, x + 14, 62, C.grey, 1.5);
  }
  return svgOf(560, 140, body + tex(caption, 280, 104, allBoys ? C.red : C.ink));
}

// Item 9: square ABCD of side 6 (A bottom left), E the middle of BC, F the middle of CD.
function square9(mode: "fig" | "cut" | "done"): RenderedSvg {
  const [A, B, Cc, D, E, F] = [
    [60, 246],
    [60, 30],
    [276, 30],
    [276, 246],
    [168, 30],
    [276, 138],
  ];
  let body = "";
  if (mode === "fig") body += box(60, 30, 216, 216, C.blue, "#ffffff", 2) + poly([A, E, F], C.blue, "none", 2);
  else {
    body += box(60, 30, 216, 216, C.blue, mode === "cut" ? pale(C.blue) : "#ffffff", 2);
    body += poly([A, B, E], C.red, pale(C.red), 2) + poly([E, Cc, F], C.red, pale(C.red), 2) + poly([F, D, A], C.red, pale(C.red), 2);
    body += txt(96, 102, "9", C.red, 16) + txt(240, 66, "4.5", C.red, 15) + txt(204, 210, "9", C.red, 16);
    body += poly([A, E, F], mode === "done" ? C.green : C.blue, mode === "done" ? pale(C.green) : "#ffffff", 2.5);
    if (mode === "done") body += txt(170, 140, "13.5", C.green, 18);
    body += mode === "cut" ? tex("6\\cdot6=36", 420, 120, C.blue) : tex("36-9-4{,}5-9=13{,}5", 425, 120, C.green);
  }
  body += txt(46, 254, "A", C.ink, 15) + txt(46, 22, "B", C.ink, 15) + txt(290, 22, "C", C.ink, 15) + txt(290, 254, "D", C.ink, 15);
  body += txt(168, 16, "E", C.ink, 15) + txt(292, 138, "F", C.ink, 15) + dotAt(168, 30, C.ink, 3.5) + dotAt(276, 138, C.ink, 3.5);
  if (mode !== "fig") body += txt(40, 138, "6", C.ink, 14) + txt(168, 266, "6", C.ink, 14) + txt(114, 44, "3", C.ink, 13) + txt(222, 44, "3", C.ink, 13) + txt(262, 84, "3", C.ink, 13) + txt(262, 192, "3", C.ink, 13);
  return svgOf(mode === "fig" ? 330 : 540, 276, body);
}

// Item 11: twelve months, two pupils in each, six left over.
function months(): RenderedSvg {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let body = "";
  names.forEach((name, i) => {
    const [x, y] = [10 + (i % 6) * 72, 10 + Math.floor(i / 6) * 84];
    const hit = i === 0;
    body += `<rect x="${x}" y="${y}" width="64" height="74" rx="6" fill="${hit ? pale(C.green) : "#ffffff"}" stroke="${hit ? C.green : C.grey}" stroke-width="${hit ? 2.5 : 1.5}"/>`;
    body += txt(x + 32, y + 14, name, hit ? C.green : C.ink, 12);
    body += dotAt(x + 18, y + 38, C.blue, 8) + dotAt(x + 46, y + 38, C.blue, 8);
    if (hit) body += dotAt(x + 32, y + 60, C.orange, 8);
  });
  for (let k = 0; k < 6; k++) body += dotAt(470 + (k % 3) * 24, 70 + Math.floor(k / 3) * 24, k === 0 ? "#ffffff" : C.orange, 8) + (k === 0 ? circ(470, 70, 8, C.orange, "none", 1.5) : "");
  body += txt(494, 30, "6 left", C.orange, 13);
  body += txt(494, 140, "12 · 2 = 24", C.blue, 13) + txt(494, 160, "30 − 24 = 6", C.orange, 13);
  return svgOf(560, 184, body);
}

// Item 12: the box, 4 wide, 3 tall and 5 deep (the depth drawn slanting), 40 px a unit across and up.
const WOOD = { front: "#e9c98f", top: "#f2dcb0", side: "#d2ad6a", edge: "#9c6b30" };
function prism(mode: "fig" | "edges" | "found"): RenderedSvg {
  const [x, y, w, h, dx, dy] = [40, 110, 160, 120, 80, 60];
  let body =
    `<path d="M${x},${y} l${dx},${-dy} h${w} l${-dx},${dy} z" fill="${WOOD.top}" stroke="${WOOD.edge}" stroke-width="1.5"/>` +
    `<path d="M${x + w},${y} l${dx},${-dy} v${h} l${-dx},${dy} z" fill="${WOOD.side}" stroke="${WOOD.edge}" stroke-width="1.5"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${WOOD.front}" stroke="${WOOD.edge}" stroke-width="1.5"/>`;
  body += txt(120, 170, "12 cm²", C.ink, 14) + txt(160, 80, "20 cm²", C.ink, 14) + txt(240, 140, "15 cm²", C.ink, 13);
  if (mode !== "fig") {
    const color = mode === "found" ? C.green : C.blue;
    const [a, b, c] = mode === "found" ? ["4", "3", "5"] : ["a", "b", "c"];
    body += ln(x, y + h, x + w, y + h, color, 4) + ln(x, y, x, y + h, color, 4) + ln(x, y, x + dx, y - dy, color, 4);
    body += txt(120, 248, a, color, 16) + txt(24, 170, b, color, 16) + txt(66, 70, c, color, 16);
    body +=
      mode === "edges"
        ? tex("ab=12", 410, 80, C.blue) + tex("ac=20", 410, 130, C.blue) + tex("bc=15", 410, 180, C.blue)
        : tex("(abc)^2=12\\cdot20\\cdot15=3600", 410, 100) + tex("V=abc=60", 410, 160, C.green, 1.2);
  }
  return svgOf(mode === "fig" ? 300 : 560, 260, body);
}

// Item 14: the ride, distance (km) against time (min): 6 km in 20 min, a 10 min stop, 4 km more in 20 min.
function ride(mode: "fig" | "end" | "legs"): RenderedSvg {
  const [ox, oy, kx, ky] = [70, 256, 7, 21];
  const X = (t: number) => ox + t * kx;
  const Y = (d: number) => oy - d * ky;
  let body = "";
  for (let t = 10; t <= 50; t += 10) body += ln(X(t), Y(0), X(t), Y(11), "#e9ecef", 1) + txt(X(t), oy + 16, String(t), C.grey, 12, "middle", 400);
  for (let d = 2; d <= 10; d += 2) body += ln(X(0), Y(d), X(55), Y(d), "#e9ecef", 1) + txt(ox - 10, Y(d), String(d), C.grey, 12, "end", 400);
  body += arrow(ox, oy, X(58), oy, C.ink, 1.6) + arrow(ox, oy, ox, Y(11.6), C.ink, 1.6) + txt(ox - 10, oy + 14, "O", C.ink, 13);
  body += txt(X(58), oy + 34, "time (min)", C.ink, 13, "end", 400) + txt(ox + 10, Y(11.6) - 2, "distance (km)", C.ink, 13, "start", 400);
  const P = [
    [0, 0],
    [20, 6],
    [30, 6],
    [50, 10],
  ].map(([t, d]) => [X(t), Y(d)]);
  if (mode === "legs") {
    body += ln(P[0][0], P[0][1], P[1][0], P[1][1], C.blue, 3) + ln(P[1][0], P[1][1], P[2][0], P[2][1], C.red, 4) + ln(P[2][0], P[2][1], P[3][0], P[3][1], C.orange, 3);
    body += txt(X(10) + 12, Y(3) + 14, "6 km / 20 min", C.blue, 12, "start") + txt(X(25), Y(6) - 16, "stop", C.red, 12) + txt(X(40) + 10, Y(8) + 16, "4 km / 20 min", C.orange, 12, "start");
  } else {
    body += `<polyline points="${P.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${C.blue}" stroke-width="2.5" stroke-linejoin="round"/>`;
    if (mode === "end") body += ln(P[3][0], P[3][1], P[3][0], oy, C.green, 2, true) + ln(P[3][0], P[3][1], ox, P[3][1], C.green, 2, true) + txt(X(50) - 10, Y(10) - 14, "50 min, 10 km", C.green, 13, "end");
  }
  for (const p of P) body += dotAt(p[0], p[1], C.ink, 3.5);
  return svgOf(500, 300, body);
}

// Item 16: right triangle ABC with the right angle at C.
function tri16(found = false): RenderedSvg {
  const [Cx, Cy, Ax, Bh] = [70, 210, 370, 300 * Math.tan(Math.PI / 6)];
  const B = [Cx, Cy - Bh];
  const color = found ? C.green : C.blue;
  let body = poly([[Cx, Cy], [Ax, Cy], B], color, found ? pale(C.green) : "none", 2.5) + rightMark(Cx, Cy, [1, 0], [0, -1], 14);
  body += txt(Cx - 14, Cy + 12, "C", C.ink, 15) + txt(Ax + 14, Cy + 12, "A", C.ink, 15) + txt(B[0] - 14, B[1] - 6, "B", C.ink, 15);
  if (found) body += txt(220, Cy + 22, "5√3", C.green, 14) + txt(Cx - 12, Cy - Bh / 2, "5", C.green, 15, "end") + txt(232, 108, "10", C.green, 15) + txt(Ax - 60, Cy - 12, "30°", C.green, 13);
  return svgOf(420, 240, body);
}

// Item 16, condition I alone: the hypotenuse AB = 10 is fixed, C moves on the half circle over it.
function thales(): RenderedSvg {
  const [Ax, Bx, y, r] = [60, 380, 210, 160];
  const at = (deg: number) => {
    const ac = 2 * r * Math.cos((deg * Math.PI) / 180);
    return [Ax + ac * Math.cos((deg * Math.PI) / 180), y - ac * Math.sin((deg * Math.PI) / 180)];
  };
  const [C1, C2] = [at(30), at(45)];
  let body = `<path d="M${Ax},${y} A${r},${r} 0 0 1 ${Bx},${y}" fill="none" stroke="${C.grey}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  body += poly([[Ax, y], C1, [Bx, y]], C.blue, pale(C.blue), 2.5) + poly([[Ax, y], C2, [Bx, y]], C.orange, "none", 2.5, true);
  body += dotAt(C1[0], C1[1], C.blue) + dotAt(C2[0], C2[1], C.orange);
  body += txt(C1[0] + 12, C1[1] - 8, "S ≈ 21.7", C.blue, 13, "start") + txt(C2[0] - 8, C2[1] - 14, "S = 25", C.orange, 13, "end");
  body += txt(Ax - 12, y + 6, "A", C.ink, 15) + txt(Bx + 12, y + 6, "B", C.ink, 15) + txt((Ax + Bx) / 2, y + 22, "AB = 10", C.red, 14);
  return svgOf(440, 240, body);
}

// Item 16, condition II alone: a small and a big triangle, both with 30° at A.
function similar(): RenderedSvg {
  const [Ax, y] = [400, 210];
  const t = Math.tan(Math.PI / 6);
  let body = poly([[70, y], [Ax, y], [70, y - 330 * t]], C.blue, "none", 2.5) + poly([[250, y], [Ax, y], [250, y - 150 * t]], C.orange, pale(C.orange), 2.5);
  body += rightMark(70, y, [1, 0], [0, -1], 12) + rightMark(250, y, [1, 0], [0, -1], 12);
  body += txt(Ax - 54, y - 12, "30°", C.ink, 13) + txt(Ax + 12, y + 6, "A", C.ink, 15);
  return svgOf(440, 240, body);
}

// Item 18: n² is n times n, so every prime in n² comes in a pair.
function pairs(): RenderedSvg {
  const chip = (x: number, y: number, s: string, color: string) => circ(x, y, 15, color, pale(color), 2) + txt(x, y, s, color, 14);
  let body = txt(20, 20, "n² = n · n: every factor comes in a pair", C.ink, 13, "start");
  body += `<rect x="20" y="40" width="100" height="44" rx="8" fill="none" stroke="${C.blue}" stroke-width="2"/>` + chip(44, 62, "2", C.blue) + chip(80, 62, "3", C.blue) + txt(108, 62, "…", C.blue, 14);
  body += txt(140, 62, "·", C.ink, 22);
  body += `<rect x="160" y="40" width="100" height="44" rx="8" fill="none" stroke="${C.blue}" stroke-width="2"/>` + chip(184, 62, "2", C.blue) + chip(220, 62, "3", C.blue) + txt(248, 62, "…", C.blue, 14);
  body += txt(284, 62, "=", C.ink, 20) + txt(304, 62, "n²", C.ink, 16, "start");
  body += txt(20, 116, "12 = 2 · 2 · 3 divides n²:", C.ink, 13, "start") + chip(210, 116, "2", C.orange) + chip(246, 116, "2", C.orange) + chip(282, 116, "3", C.orange);
  body += arrow(310, 116, 350, 116, C.green, 2) + txt(360, 106, "3 divides n and", C.green, 13, "start") + txt(360, 128, "2 divides n ⇒ 6 divides n", C.green, 13, "start");
  return svgOf(560, 146, body);
}

export const QUANT3: Paper = {
  id: "quant3",
  kind: "quant",
  variant: 3,
  own: true,
  minutes: 75,
  items: [
    {
      n: 1,
      q: "$a$ and $b$ are numbers such that $2a+3b=7$ and $3a+2b=8$. Find $a+b$.",
      options: ["1", "2", "3", "5", "15"],
      answer: 2,
      topic: "linear equations",
      steps: [
        {
          pic: bars([
            { name: "equation I", parts: [...n(2, { size: 1, label: "a", color: C.blue }), ...n(3, { size: 1, label: "b", color: C.orange })], under: "= 7" },
            { name: "equation II", parts: [...n(3, { size: 1, label: "a", color: C.blue }), ...n(2, { size: 1, label: "b", color: C.orange })], under: "= 8" },
          ]),
          say: "Draw both equations as bars: the first has 2 of $a$ and 3 of $b$, the second has 3 of $a$ and 2 of $b$.",
        },
        {
          pic: bars([{ name: "both together", parts: n(5, { size: 2, label: "a + b", color: C.green }), under: "7 + 8 = 15" }]),
          say: "Put the two bars together: there are five of $a$ and five of $b$, so 5 pairs \"$a+b$\" = 15. One pair is 15 : 5 = 3. Answer (C).",
          tex: "5a+5b=15\\Rightarrow a+b=3",
        },
      ],
    },
    {
      n: 2,
      q: "In a school library, $\\frac25$ of the books are fiction, $\\frac34$ of the remaining books are textbooks, and the other 120 books are dictionaries. How many books are there in the library in total?",
      options: ["480", "600", "720", "800", "960"],
      answer: 3,
      topic: "fractions, bar model",
      steps: [
        {
          pic: bars([
            { name: "all books", parts: [...n(2, { size: 4, label: "fiction", color: C.orange }), ...n(3, { size: 4, label: "rest", color: C.grey })], under: "2 of 5 parts are fiction, 3 are left" },
          ]),
          say: "Split the library into 5 equal parts: 2 are fiction, 3 parts are left.",
        },
        {
          pic: bars([
            { name: "all books", parts: [{ size: 8, label: "fiction", color: C.orange }, { size: 12, label: "the rest", color: C.grey }] },
            { name: "the rest", parts: [{ size: 8, color: C.grey, hatch: true }, { size: 9, label: "textbooks", color: C.blue }, { size: 3, label: "120", color: C.green }], under: "20 small parts in all" },
          ]),
          say: "Cut each of the 3 remaining parts into 4: the whole has 20 small parts. $\\frac34$ of the remaining 12 (that is 9) are textbooks, so the dictionaries get 3 parts = 120.",
          tex: "\\frac35\\cdot\\frac14=\\frac{3}{20}",
        },
        {
          pic: bars([{ name: "all books", parts: [...n(8, { size: 1, label: "40", color: C.orange }), ...n(9, { size: 1, label: "40", color: C.blue }), ...n(3, { size: 1, label: "40", color: C.green })], under: "20 · 40 = 800" }]),
          say: "3 parts = 120, so one part = 40. The whole: 20 · 40 = 800 books. Answer (D).",
          tex: "120:\\frac{3}{20}=120\\cdot\\frac{20}{3}=800",
        },
      ],
    },
    {
      n: 3,
      q: "When the natural number $n$ is divided by 3, the remainder is 2. Which of the three statements I, II and III about $n$ must be true?\nI. $n+1$ is divisible by 3.\nII. When $2n$ is divided by 3, the remainder is 1.\nIII. When $n^2$ is divided by 3, the remainder is 2.",
      options: ["I only", "I and II only", "I and III only", "II and III only", "all three"],
      answer: 1,
      topic: "remainders, divisibility",
      steps: [
        {
          pic: bars([
            { name: "n = 11", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "n + 1 = 12", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 3, label: "2 + 1", color: C.green }] },
          ]),
          say: "$n$ is made of threes and 2 extra. Adding 1 fills the last three as well: I is true ✓.",
        },
        {
          pic: bars([
            { name: "n", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "n", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "2n = 22", parts: [...n(6, { size: 3, label: "3", color: C.blue }), { size: 3, label: "2+1", color: C.purple }, { size: 1, label: "1", color: C.green }] },
          ]),
          say: "In $2n$ the two remainders join: 2 + 2 = 4 = 3 + 1. A new three is filled and 1 is left: II is true ✓.",
          tex: "2(3k+2)=6k+4=3(2k+1)+1",
        },
        {
          pic: checkTable(
            ["n", "n²", "remainder ÷ 3", "is it 2?"],
            [
              ["2", "4", "1", "✗"],
              ["5", "25", "1", "✗"],
              ["8", "64", "1", "✗"],
            ],
            { colW: [70, 70, 120, 80] },
          ),
          say: "An example breaks III: for $n=2$, $n^2=4$ and the remainder is 1 ✗. Only I and II are true. Answer (B).",
          tex: "(3k+2)^2=3(3k^2+4k+1)+1",
        },
      ],
    },
    {
      n: 4,
      q: "A shop raised the price of an item by 25 %. By what percentage must the shop lower the new price so that the price is again equal to the original price?",
      options: ["by 20 %", "by 25 %", "by 30 %", "by 75 %", "by 80 %"],
      answer: 0,
      topic: "percentages",
      steps: [
        {
          pic: bars([
            { name: "original", parts: n(4, { size: 1, label: "25 %", color: C.blue }) },
            { name: "new", parts: [...n(4, { size: 1, label: "25 %", color: C.blue }), { size: 1, label: "+25 %", color: C.orange }] },
          ]),
          say: "Split the original price into 4 equal parts, 25 % each. The rise adds a fifth part of the same size.",
        },
        {
          pic: bars([{ name: "new", parts: [...n(4, { size: 1, label: "20 %", color: C.grey }), { size: 1, label: "−20 %", color: C.red }], under: "1 of 5 parts = 20 %" }]),
          say: "The new price is 5 parts; to get back to the original, take away 1 part: 1 of 5, that is 20 %. 25 % of the new price would be too much. Answer (A).",
          tex: "\\frac{25}{125}\\cdot100\\%=20\\%",
        },
      ],
    },
    {
      n: 5,
      q: "Four schools, A, B, C and D, took part in an environmental campaign and planted trees. The chart shows the ratio of the numbers of trees planted by these schools. Using the chart, find how many trees the pupils of all four schools planted in total, if the pupils of school B planted 18 more trees than the pupils of school D.",
      fig: gridChart({ labels: ["School A", "School B", "School C", "School D"], values: [3, 8, 5, 2], max: 9, w: 480, h: 300 }),
      options: ["36", "45", "48", "51", "54"],
      answer: 4,
      topic: "chart, ratio",
      steps: [
        {
          pic: gridChart({
            labels: ["School A", "School B", "School C", "School D"],
            values: [3, 8, 5, 2],
            max: 9,
            w: 480,
            h: 300,
            cell: (i, k) => (i === 1 && k >= 2 ? { color: C.orange, text: "3" } : i === 1 || i === 3 ? { color: C.blue } : { color: C.grey }),
            extra: (cx, sy) => ln(cx(1), sy(2), cx(3) + 24, sy(2), C.red, 2, true),
          }),
          say: "Cut the columns into grid cells: B = 8 cells, D = 2. The difference is 6 cells, which is 18 trees, so one cell = 3 trees.",
          tex: "18:6=3",
        },
        {
          pic: gridChart({ labels: ["School A", "School B", "School C", "School D"], values: [3, 8, 5, 2], max: 9, w: 480, h: 300, cell: () => ({ color: C.green, text: "3" }) }),
          say: "The four columns have 3 + 8 + 5 + 2 = 18 cells in all: 18 · 3 = 54 trees. Answer (E).",
          tex: "(3+8+5+2)\\cdot3=54",
        },
      ],
    },
    {
      n: 6,
      q: "A chess club has 5 boys and 4 girls. The coach must send 3 of them to a tournament so that there is at least one girl among them. How many different ways are there to make this choice?\n\nNote: two choices are different if and only if one of them contains at least one pupil who is not in the other.",
      options: ["40", "70", "74", "84", "112"],
      answer: 2,
      topic: "combinatorics",
      steps: [
        {
          pic: kids(false, "C_9^3=\\frac{9\\cdot8\\cdot7}{3\\cdot2\\cdot1}=84"),
          say: "First count all groups of three, without the girl condition: there are 84 ways to choose 3 of 9 pupils.",
        },
        {
          pic: kids(true, "C_5^3=\\frac{5\\cdot4\\cdot3}{3\\cdot2\\cdot1}=10"),
          say: "The only groups that break the condition have no girl, so all three are boys: there are 10 such groups.",
        },
        {
          pic: bars([{ name: "84 groups", parts: [{ size: 74, label: "at least one girl: 74", color: C.green }, { size: 10, label: "10", color: C.red }] }]),
          say: "84 − 10 = 74. (Check: 1 girl − 40, 2 − 30, 3 − 4; 74 in all.) Answer (C).",
          tex: "84-10=74,\\quad 4\\cdot10+6\\cdot5+4=74",
        },
      ],
    },
    {
      n: 7,
      q: "How many two-digit natural numbers leave a remainder of 5 when divided by 6 and a remainder of 8 when divided by 9?",
      options: ["5", "10", "15", "20", "25"],
      answer: 0,
      topic: "divisibility, LCM",
      steps: [
        {
          pic: bars([
            { name: "17 (by 6)", parts: [...n(2, { size: 6, label: "6", color: C.blue }), { size: 5, label: "5", color: C.orange }, { size: 1, label: "+1", color: C.green, hatch: true }] },
            { name: "17 (by 9)", parts: [{ size: 9, label: "9", color: C.blue }, { size: 8, label: "8", color: C.orange }, { size: 1, label: "+1", color: C.green, hatch: true }], under: "17 + 1 = 18 fills both" },
          ]),
          say: "Both remainders are 1 short of a full group: $n+1$ is divisible by 6 and by 9, that is by 18.",
          tex: "\\text{LCM}(6,9)=18",
        },
        {
          pic: numberLine({
            from: -1,
            to: 107,
            step: 18,
            spans: [{ a: 10, b: 99, color: C.blue, label: "two-digit numbers" }],
            marks: [...[17, 35, 53, 71, 89].map((x) => ({ x, color: C.green, label: String(x) })), { x: 107, color: C.red, hollow: true, label: "107" }],
          }),
          say: "$n+1$ = 18, 36, 54, 72, 90, so $n$ = 17, 35, 53, 71, 89 − five numbers (107 already has three digits). Answer (A).",
        },
      ],
    },
    {
      n: 8,
      q: "$x$ and $y$ are numbers such that $2\\le x\\le5$ and $-3\\le y\\le1$. Which of the following can be a value of the difference $x-y$?\nI. 0\nII. 6\nIII. 8",
      options: ["I only", "II only", "III only", "I and II only", "II and III only"],
      answer: 4,
      topic: "inequalities, estimation",
      steps: [
        {
          pic: numberLine({
            from: -4,
            to: 6,
            spans: [
              { a: -3, b: 1, color: C.orange, label: "y" },
              { a: 2, b: 5, color: C.blue, label: "x" },
            ],
          }),
          say: "$x-y$ is largest when $x$ is largest and $y$ is smallest; it is smallest the other way round.",
        },
        {
          pic: table(
            ["x", "y", "x − y"],
            [
              ["5", "−3", "8 (largest)"],
              ["2", "1", "1 (smallest)"],
            ],
            { mark: () => C.green, colW: 130 },
          ),
          say: "Largest: $5-(-3)=8$, smallest: $2-1=1$.",
          tex: "1\\le x-y\\le 8",
        },
        {
          pic: numberLine({
            from: -1,
            to: 9,
            spans: [{ a: 1, b: 8, color: C.green, label: "x − y can be" }],
            marks: [
              { x: 0, color: C.red, label: "0" },
              { x: 6, color: C.green, label: "6" },
              { x: 8, color: C.green, label: "8" },
            ],
          }),
          say: "6 and 8 are in the range (e.g. $x=5$, $y=-1$ and $x=5$, $y=-3$), but 0 is not: the difference cannot be less than 1. Answer (E).",
        },
      ],
    },
    {
      n: 9,
      q: "The side of square $ABCD$ is 6 cm. Point $E$ is the midpoint of side $BC$, and point $F$ is the midpoint of side $CD$ (see the figure). Find the area of triangle $AEF$.",
      fig: square9("fig"),
      options: ["9 cm²", "12 cm²", "13.5 cm²", "15 cm²", "18 cm²"],
      answer: 2,
      topic: "area, square",
      steps: [
        {
          pic: square9("cut"),
          say: "Around $AEF$ the square holds three right triangles (red). Work them out first.",
          tex: "S_{ABE}=\\tfrac12\\cdot6\\cdot3=9,\\ S_{ECF}=\\tfrac12\\cdot3\\cdot3=4{,}5,\\ S_{ADF}=9",
        },
        {
          pic: square9("done"),
          say: "Cut all three red triangles off the square (36 cm²): 13.5 cm² is left. Answer (C).",
          tex: "S_{AEF}=36-22{,}5=13{,}5",
        },
      ],
    },
    {
      n: 10,
      q: "At a theatre, a child's ticket costs 8 GEL and an adult's ticket costs 15 GEL. A group paid 178 GEL for tickets in total. How many children were in the group, if there were 5 more children than adults?",
      options: ["6", "11", "12", "17", "22"],
      answer: 1,
      topic: "word problem",
      steps: [
        {
          pic: bars([{ name: "178 GEL", parts: [...n(5, { size: 8, label: "8", color: C.orange }), { size: 138, label: "pairs: 138", color: C.blue, hatch: true }] }], { nameW: 90, w: 640 }),
          say: "Set aside the tickets of the 5 extra children: 5 · 8 = 40 GEL. 138 GEL is left − pairs of one child and one adult.",
          tex: "178-5\\cdot8=138",
        },
        {
          pic: bars([{ name: "178 GEL", parts: [...n(5, { size: 8, label: "8", color: C.orange }), ...n(6, { size: 23, label: "8+15", color: C.green })] }], { nameW: 90, w: 640 }),
          say: "A pair costs 8 + 15 = 23 GEL: 138 : 23 = 6 pairs. There are 6 adults and 6 + 5 = 11 children. Answer (B).",
          tex: "138:23=6,\\quad 6+5=11",
        },
      ],
    },
    {
      n: 11,
      q: "There are 30 pupils in a class. Which of the following statements about these pupils must be true?",
      options: [
        "Some two pupils were born on the same day of the year.",
        "At least one pupil was born in every month of the year.",
        "At least four pupils were born in some month of the year.",
        "At least six pupils were born on some day of the week.",
        "At least three pupils were born in some month of the year.",
      ],
      answer: 4,
      topic: "pigeonhole principle",
      steps: [
        {
          pic: months(),
          say: "First \"seat\" 2 pupils in each month: 12 · 2 = 24. 6 are left, and whichever month one of them lands in will then have 3.",
        },
        {
          pic: checkTable(
            ["option", "a spread that breaks it", "?"],
            [
              ["(A)", "30 pupils, 30 different days", "✗"],
              ["(B)", "all born in January", "✗"],
              ["(C)", "3 in each of 6 months, 2 in each of 6", "✗"],
              ["(D)", "by day of the week: 5, 5, 4, 4, 4, 4, 4", "✗"],
              ["(E)", "always holds", "✓"],
            ],
            { colW: [90, 330, 60], mark: (r) => (r === 4 ? C.green : undefined) },
          ),
          say: "Each of the other four is broken by one spread. Only (E) must be true.",
        },
      ],
    },
    {
      n: 12,
      q: "The areas of three faces of a rectangular box are 12 cm², 15 cm² and 20 cm² (see the figure). Find the volume of the box.",
      fig: prism("fig"),
      options: ["60 cm³", "94 cm³", "120 cm³", "180 cm³", "3600 cm³"],
      answer: 0,
      topic: "solids, volume",
      steps: [
        {
          pic: prism("edges"),
          say: "Call the edges $a$, $b$, $c$: the area of each face is the product of two edges.",
        },
        {
          pic: prism("found"),
          say: "In the product of all three areas each edge appears twice: $(abc)^2=3600$, so $V=abc=60$ cm³ (the edges are 4, 3 and 5 cm). Answer (A).",
          tex: "V=\\sqrt{12\\cdot15\\cdot20}=\\sqrt{3600}=60",
        },
      ],
    },
    {
      n: 13,
      q: "The bar chart shows how many dictionaries a bookshop sold on each of the five working days of a week. Using the chart, find by what percentage more dictionaries were sold on Friday than on Monday.",
      fig: gridChart({ labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [8, 10, 6, 9, 12], max: 13, nums: true, w: 480, h: 320 }),
      options: ["by 4 %", "by $33\\frac13$ %", "by 40 %", "by 50 %", "by 150 %"],
      answer: 3,
      topic: "chart, percentages",
      steps: [
        {
          pic: gridChart({
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            values: [8, 10, 6, 9, 12],
            max: 13,
            nums: true,
            w: 480,
            h: 320,
            cell: (i, k) => (i === 0 || (i === 4 && k < 8) ? { color: C.blue } : i === 4 ? { color: C.green, text: "+1" } : { color: C.grey }),
            extra: (cx, sy) => ln(cx(0), sy(8), cx(4) + 24, sy(8), C.orange, 2, true),
          }),
          say: "8 dictionaries were sold on Monday and 12 on Friday, that is 4 more (green).",
        },
        {
          pic: bars([
            { name: "Monday", parts: n(4, { size: 2, label: "25 %", color: C.blue }), under: "8 = 100 %" },
            { name: "Friday", parts: [...n(4, { size: 2, label: "25 %", color: C.blue }), ...n(2, { size: 2, label: "25 %", color: C.green })], under: "+4 = +50 %" },
          ]),
          say: "Compare the rise with Monday, that is with 8: 4 is half of 8, 50 %. (4 : 12 uses a different base − that gives $33\\frac13$ %.) Answer (D).",
          tex: "\\frac{12-8}{8}\\cdot100\\%=50\\%",
        },
      ],
    },
    {
      n: 14,
      q: "A cyclist set off from point A towards point B, stopped once on the way, and then carried on. The figure shows, in a rectangular coordinate system, the graph of the distance the cyclist covered against time. Find the cyclist's average speed over the whole way from A to B (including the time of the stop).",
      fig: ride("fig"),
      options: ["10 km/h", "12 km/h", "15 km/h", "18 km/h", "20 km/h"],
      answer: 1,
      topic: "motion, graph",
      steps: [
        {
          pic: ride("end"),
          say: "Average speed = whole distance : whole time. The last point of the graph: 10 km in 50 minutes.",
        },
        {
          pic: ride("legs"),
          say: "The 10 minutes of the stop count as travel time too. Leaving them out gives 10 km in 40 minutes = 15 km/h − that is a mistake.",
        },
        {
          pic: bars([
            { name: "50 min", parts: n(5, { size: 1, label: "2 km", color: C.blue }), under: "2 km per 10 minutes on average" },
            { name: "60 min", parts: n(6, { size: 1, label: "2 km", color: C.green }), under: "6 · 2 = 12 km" },
          ]),
          say: "2 km every 10 minutes on average, so 6 · 2 = 12 km in an hour. Answer (B).",
          tex: "v=\\frac{10\\text{ km}}{50\\text{ min}}=\\frac{12\\text{ km}}{60\\text{ min}}=12\\text{ km/h}",
        },
      ],
    },
    {
      n: 15,
      q: "The arithmetic mean of two numbers is 12.\nConsider the following two conditions:\nI. One number is 5 more than the other.\nII. One of the numbers is 9.\nTo determine the larger of these two numbers,",
      options: SUFFICIENCY,
      answer: 3,
      topic: "sufficiency, mean",
      steps: [
        {
          pic: bars([{ name: "both together", parts: [{ size: 12, label: "12", color: C.blue }, { size: 12, label: "12", color: C.blue }], under: "sum = 2 · 12 = 24" }]),
          say: "The mean is 12, so the sum of the two numbers is 24.",
        },
        {
          pic: bars([
            { name: "smaller", parts: [{ size: 9.5, label: "9.5", color: C.blue }] },
            { name: "larger", parts: [{ size: 9.5, label: "9.5", color: C.blue }, { size: 5, label: "5", color: C.orange }], under: "9.5 + 9.5 + 5 = 24" },
          ]),
          say: "I: take 5 from 24 and halve it: the smaller is 9.5, the larger is 14.5 ✓.",
          tex: "\\frac{24-5}{2}=9{,}5,\\quad 9{,}5+5=14{,}5",
        },
        {
          pic: bars([
            { name: "one", parts: [{ size: 9, label: "9", color: C.blue }] },
            { name: "the other", parts: [{ size: 15, label: "24 − 9 = 15", color: C.green }] },
          ]),
          say: "II: the other number is 24 − 9 = 15, the larger is 15 ✓. Each condition alone is sufficient. Answer (D).",
        },
      ],
    },
    {
      n: 16,
      q: "Angle $C$ of triangle $ABC$ is a right angle (see the figure).\nConsider the following two conditions:\nI. Side $AB$ is 10 cm long.\nII. Angle $A$ is $30^\\circ$.\nTo find the area of triangle $ABC$,",
      fig: tri16(),
      options: SUFFICIENCY,
      answer: 2,
      topic: "sufficiency, triangle",
      steps: [
        {
          pic: thales(),
          say: "I: the hypotenuse is 10, but $C$ can be any point of the half circle drawn on $AB$: the area changes ✗.",
        },
        {
          pic: similar(),
          say: "II: $30^\\circ$ fixes the triangle's shape but not its size: a big one and a small one both fit ✗.",
        },
        {
          pic: tri16(true),
          say: "Together: the leg opposite $30^\\circ$ is half the hypotenuse, $BC=5$, $AC=5\\sqrt3$ ✓. Answer (C).",
          tex: "S=\\tfrac12\\cdot5\\cdot5\\sqrt3=\\tfrac{25\\sqrt3}{2}",
        },
      ],
    },
    {
      n: 17,
      q: "There are 28 pupils in a class. The numbers of boys and girls in the class differ by 4.\nConsider the following two conditions:\nI. The number of girls in the class is even.\nII. The number of boys in the class is a multiple of 3.\nTo determine how many girls there are in the class,",
      options: SUFFICIENCY,
      answer: 1,
      topic: "sufficiency",
      steps: [
        {
          pic: bars([
            { name: "case 1", parts: [{ size: 16, label: "girls 16", color: C.orange }, { size: 12, label: "boys 12", color: C.blue }] },
            { name: "case 2", parts: [{ size: 12, label: "girls 12", color: C.orange }, { size: 16, label: "boys 16", color: C.blue }] },
          ]),
          say: "28 in two parts that differ by 4: 16 and 12. We do not know which group is larger, so there are two cases.",
          tex: "\\frac{28+4}{2}=16,\\quad \\frac{28-4}{2}=12",
        },
        {
          pic: checkTable(
            ["", "girls", "boys", "I: girls even", "II: boys mult. of 3"],
            [
              ["1", "16", "12", "✓", "✓"],
              ["2", "12", "16", "✓", "✗"],
            ],
            { colW: [50, 80, 70, 130, 150] },
          ),
          say: "I leaves both cases ✗. II leaves only the first: 16 girls ✓. Answer (B).",
        },
      ],
    },
    {
      n: 18,
      q: "$n$ is a natural number. Here is a statement about it with two parts left out:\n\"If ----------, then ----------.\"\nFrom the following three parts:\n(1) $n$ is divisible by 4\n(2) $n^2$ is divisible by 12\n(3) $n$ is divisible by 6\nchoose two and put them in the gaps so that the statement is true.",
      options: ["$(1)\\to(2)$", "$(2)\\to(1)$", "$(1)\\to(3)$", "$(3)\\to(1)$", "$(2)\\to(3)$"],
      answer: 4,
      topic: "logic, \"if… then\"",
      steps: [
        {
          pic: pairs(),
          say: "(2) → (3): $n^2=n\\cdot n$, so every prime factor in it comes in a pair. The 3 and the 2 of 12 are already in $n$, so $n$ is divisible by 6 ✓.",
          tex: "12=2\\cdot2\\cdot3,\\quad n^2=n\\cdot n",
        },
        {
          pic: checkTable(
            ["option", "example", "?"],
            [
              ["(1) → (2)", "n = 4: 16 is not divisible by 12", "✗"],
              ["(2) → (1)", "n = 6: 36 is divisible, but 6 is not by 4", "✗"],
              ["(1) → (3)", "n = 4 is not divisible by 6", "✗"],
              ["(3) → (1)", "n = 6 is not divisible by 4", "✗"],
              ["(2) → (3)", "always holds", "✓"],
            ],
            { colW: [110, 310, 60], mark: (r) => (r === 4 ? C.green : undefined) },
          ),
          say: "Each of the other four options is broken by one example: the first part holds, the second does not. Answer (E).",
        },
      ],
    },
    {
      n: 19,
      q: "At the market 1 kg of apples costs $x$ GEL, 1 kg of pears $y$ GEL, and 1 kg of peaches $z$ GEL.\nWhich two of the following four conditions, I, II, III and IV, are sufficient to determine how much 1 kg of apples, 1 kg of pears and 1 kg of peaches cost together?\nI. 1 kg of apples, 2 kg of pears and 3 kg of peaches cost 20 GEL together.\nII. 3 kg of apples, 2 kg of pears and 1 kg of peaches cost 16 GEL together.\nIII. 1 kg of apples and 1 kg of pears cost 5 GEL together.\nIV. 1 kg of peaches costs twice as much as 1 kg of apples.",
      options: ["I and II", "I and III", "I and IV", "II and III", "II and IV"],
      answer: 0,
      topic: "sufficiency, equations",
      steps: [
        {
          pic: bars([
            { name: "I: 20 GEL", parts: [{ size: 1, label: "x", color: C.red }, ...n(2, { size: 1, label: "y", color: C.orange }), ...n(3, { size: 1, label: "z", color: C.purple })] },
            { name: "II: 16 GEL", parts: [...n(3, { size: 1, label: "x", color: C.red }), ...n(2, { size: 1, label: "y", color: C.orange }), { size: 1, label: "z", color: C.purple }] },
          ]),
          say: "($x$ − apples, $y$ − pears, $z$ − peaches.) The two baskets together: apples 1 + 3 = 4 kg, pears 2 + 2 = 4 kg, peaches 3 + 1 = 4 kg − the same amount of each.",
        },
        {
          pic: bars([{ name: "I + II: 36", parts: n(4, { size: 3, label: "x + y + z", color: C.green }), under: "20 + 16 = 36, one set 9 GEL" }]),
          say: "So four sets of \"apples + pears + peaches\" cost 36 GEL, and one set costs 9 GEL ✓.",
          tex: "4(x+y+z)=36\\Rightarrow x+y+z=9",
        },
        {
          pic: checkTable(
            ["pair", "x; y; z", "x; y; z", "x + y + z"],
            [
              ["I and III", "2; 3; 4", "0.5; 4.5; 3.5", "9 or 8.5 ✗"],
              ["I and IV", "2; 3; 4", "1; 6.5; 2", "9 or 9.5 ✗"],
              ["II and III", "2; 3; 4", "1; 4; 5", "9 or 10 ✗"],
              ["II and IV", "2; 3; 4", "1; 5.5; 2", "9 or 8.5 ✗"],
            ],
            { colW: [100, 100, 140, 120], mark: () => C.red },
          ),
          say: "Each of the other pairs fits two different sets of prices with different sums ✗. Only I and II are sufficient. Answer (A).",
        },
      ],
    },
  ],
};
