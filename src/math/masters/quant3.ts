// Zeno's own practice paper in the format of the NAEC master's exam, quantitative reasoning, variant III (19 items, 1 h 15 min).
import { arrow } from "../chart";
import type { RenderedSvg } from "../latex";
import { bars, C, numberLine, pale, svgOf, table, tex, txt, type Paper } from "./kit";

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
  "საკმარისია I პირობა, ხოლო II პირობა არ არის საკმარისი.",
  "საკმარისია II პირობა, ხოლო I პირობა არ არის საკმარისი.",
  "საკმარისია I და II პირობა ერთად, მაგრამ ცალ-ცალკე არცერთი არ არის საკმარისი.",
  "საკმარისია თითოეული პირობა ცალ-ცალკე.",
  "ორივე პირობა ერთად არ არის საკმარისი, საჭიროა დამატებითი პირობები.",
];

const n = (k: number, part: { size: number; label?: string; color?: string; hatch?: boolean }) => Array.from({ length: k }, () => ({ ...part }));

// Item 6: five boys (ბ) and four girls (გ); `allBoys` greys the girls out and reddens the boys.
function kids(allBoys: boolean, caption: string): RenderedSvg {
  let body = "";
  for (let i = 0; i < 9; i++) {
    const boy = i < 5;
    const x = 40 + i * 56 + (boy ? 0 : 20);
    const color = allBoys ? (boy ? C.red : C.grey) : boy ? C.blue : C.orange;
    body += circ(x, 48, 22, color, allBoys && !boy ? "#ffffff" : pale(color), 2.5) + txt(x, 48, boy ? "ბ" : "გ", color, 16);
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
    body += txt(96, 102, "9", C.red, 16) + txt(240, 66, "4,5", C.red, 15) + txt(204, 210, "9", C.red, 16);
    body += poly([A, E, F], mode === "done" ? C.green : C.blue, mode === "done" ? pale(C.green) : "#ffffff", 2.5);
    if (mode === "done") body += txt(170, 140, "13,5", C.green, 18);
    body += mode === "cut" ? tex("6\\cdot6=36", 420, 120, C.blue) : tex("36-9-4{,}5-9=13{,}5", 425, 120, C.green);
  }
  body += txt(46, 254, "A", C.ink, 15) + txt(46, 22, "B", C.ink, 15) + txt(290, 22, "C", C.ink, 15) + txt(290, 254, "D", C.ink, 15);
  body += txt(168, 16, "E", C.ink, 15) + txt(292, 138, "F", C.ink, 15) + dotAt(168, 30, C.ink, 3.5) + dotAt(276, 138, C.ink, 3.5);
  if (mode !== "fig") body += txt(40, 138, "6", C.ink, 14) + txt(168, 266, "6", C.ink, 14) + txt(114, 44, "3", C.ink, 13) + txt(222, 44, "3", C.ink, 13) + txt(262, 84, "3", C.ink, 13) + txt(262, 192, "3", C.ink, 13);
  return svgOf(mode === "fig" ? 330 : 540, 276, body);
}

// Item 11: twelve months, two pupils in each, six left over.
function months(): RenderedSvg {
  const names = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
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
  body += txt(494, 30, "დარჩა 6", C.orange, 13);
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
  body += txt(120, 170, "12 სმ²", C.ink, 14) + txt(160, 80, "20 სმ²", C.ink, 14) + txt(240, 140, "15 სმ²", C.ink, 13);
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
  body += txt(X(58), oy + 34, "დრო (წთ)", C.ink, 13, "end", 400) + txt(ox + 10, Y(11.6) - 2, "მანძილი (კმ)", C.ink, 13, "start", 400);
  const P = [
    [0, 0],
    [20, 6],
    [30, 6],
    [50, 10],
  ].map(([t, d]) => [X(t), Y(d)]);
  if (mode === "legs") {
    body += ln(P[0][0], P[0][1], P[1][0], P[1][1], C.blue, 3) + ln(P[1][0], P[1][1], P[2][0], P[2][1], C.red, 4) + ln(P[2][0], P[2][1], P[3][0], P[3][1], C.orange, 3);
    body += txt(X(10) + 12, Y(3) + 14, "6 კმ / 20 წთ", C.blue, 12, "start") + txt(X(25), Y(6) - 16, "გაჩერება", C.red, 12) + txt(X(40) + 10, Y(8) + 16, "4 კმ / 20 წთ", C.orange, 12, "start");
  } else {
    body += `<polyline points="${P.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${C.blue}" stroke-width="2.5" stroke-linejoin="round"/>`;
    if (mode === "end") body += ln(P[3][0], P[3][1], P[3][0], oy, C.green, 2, true) + ln(P[3][0], P[3][1], ox, P[3][1], C.green, 2, true) + txt(X(50) - 10, Y(10) - 14, "50 წთ, 10 კმ", C.green, 13, "end");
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
  body += txt(C1[0] + 12, C1[1] - 8, "S ≈ 21,7", C.blue, 13, "start") + txt(C2[0] - 8, C2[1] - 14, "S = 25", C.orange, 13, "end");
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
  let body = txt(20, 20, "n² = n · n: ყოველი მამრავლი წყვილად შედის", C.ink, 13, "start");
  body += `<rect x="20" y="40" width="100" height="44" rx="8" fill="none" stroke="${C.blue}" stroke-width="2"/>` + chip(44, 62, "2", C.blue) + chip(80, 62, "3", C.blue) + txt(108, 62, "…", C.blue, 14);
  body += txt(140, 62, "·", C.ink, 22);
  body += `<rect x="160" y="40" width="100" height="44" rx="8" fill="none" stroke="${C.blue}" stroke-width="2"/>` + chip(184, 62, "2", C.blue) + chip(220, 62, "3", C.blue) + txt(248, 62, "…", C.blue, 14);
  body += txt(284, 62, "=", C.ink, 20) + txt(304, 62, "n²", C.ink, 16, "start");
  body += txt(20, 116, "12 = 2 · 2 · 3 ყოფს n²-ს:", C.ink, 13, "start") + chip(210, 116, "2", C.orange) + chip(246, 116, "2", C.orange) + chip(282, 116, "3", C.orange);
  body += arrow(310, 116, 350, 116, C.green, 2) + txt(360, 106, "3 ყოფს n-ს და", C.green, 13, "start") + txt(360, 128, "2 ყოფს n-ს ⇒ 6 ყოფს n-ს", C.green, 13, "start");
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
      q: "$a$ და $b$ ისეთი რიცხვებია, რომ მართებულია ტოლობები: $2a+3b=7$ და $3a+2b=8$. იპოვეთ $a+b$.",
      options: ["1", "2", "3", "5", "15"],
      answer: 2,
      topic: "წრფივი ტოლობები",
      steps: [
        {
          pic: bars([
            { name: "I ტოლობა", parts: [...n(2, { size: 1, label: "a", color: C.blue }), ...n(3, { size: 1, label: "b", color: C.orange })], under: "= 7" },
            { name: "II ტოლობა", parts: [...n(3, { size: 1, label: "a", color: C.blue }), ...n(2, { size: 1, label: "b", color: C.orange })], under: "= 8" },
          ]),
          say: "ორივე ტოლობა ზოლებად დავხატოთ: პირველში 2 ცალი $a$ და 3 ცალი $b$, მეორეში 3 ცალი $a$ და 2 ცალი $b$.",
        },
        {
          pic: bars([{ name: "ორივე ერთად", parts: n(5, { size: 2, label: "a + b", color: C.green }), under: "7 + 8 = 15" }]),
          say: "ორი ზოლი ერთად: $a$ ხუთია და $b$-ც ხუთი, ანუ 5 წყვილი „$a+b$“ = 15. ერთი წყვილი 15 : 5 = 3. პასუხი (გ).",
          tex: "5a+5b=15\\Rightarrow a+b=3",
        },
      ],
    },
    {
      n: 2,
      q: "სკოლის ბიბლიოთეკაში არსებული წიგნების $\\frac25$ ნაწილი მხატვრული ლიტერატურაა, დარჩენილი წიგნების $\\frac34$ ნაწილი − სახელმძღვანელოები, ხოლო დანარჩენი 120 წიგნი − ლექსიკონები. სულ რამდენი წიგნია ბიბლიოთეკაში?",
      options: ["480", "600", "720", "800", "960"],
      answer: 3,
      topic: "წილადები, ზოლის მოდელი",
      steps: [
        {
          pic: bars([
            { name: "ყველა წიგნი", parts: [...n(2, { size: 4, label: "მხატვრ.", color: C.orange }), ...n(3, { size: 4, label: "დარჩა", color: C.grey })], under: "5 ნაწილიდან 2 მხატვრულია, დარჩა 3" },
          ]),
          say: "ბიბლიოთეკა 5 ტოლ ნაწილად დავყოთ: 2 მხატვრულია, დარჩა 3 ნაწილი.",
        },
        {
          pic: bars([
            { name: "ყველა წიგნი", parts: [{ size: 8, label: "მხატვრული", color: C.orange }, { size: 12, label: "დარჩენილი", color: C.grey }] },
            { name: "დარჩენილი", parts: [{ size: 8, color: C.grey, hatch: true }, { size: 9, label: "სახელმძღვ.", color: C.blue }, { size: 3, label: "120", color: C.green }], under: "სულ 20 წვრილი ნაწილი" },
          ]),
          say: "დარჩენილი 3 ნაწილიდან თითო 4-ად დავჭრათ: მთელში 20 წვრილი ნაწილია. დარჩენილი 12-დან $\\frac34$ (9) სახელმძღვანელოა, ლექსიკონებს რჩება 3 ნაწილი = 120.",
          tex: "\\frac35\\cdot\\frac14=\\frac{3}{20}",
        },
        {
          pic: bars([{ name: "ყველა წიგნი", parts: [...n(8, { size: 1, label: "40", color: C.orange }), ...n(9, { size: 1, label: "40", color: C.blue }), ...n(3, { size: 1, label: "40", color: C.green })], under: "20 · 40 = 800" }]),
          say: "3 ნაწილი = 120, ერთი ნაწილი = 40. მთელი: 20 · 40 = 800 წიგნი. პასუხი (დ).",
          tex: "120:\\frac{3}{20}=120\\cdot\\frac{20}{3}=800",
        },
      ],
    },
    {
      n: 3,
      q: "ცნობილია, რომ $n$ ნატურალური რიცხვის 3-ზე გაყოფისას ნაშთი 2-ის ტოლია. $n$-ის შესახებ გამოთქმული სამი – I, II და III – წინადადებიდან რომელია აუცილებლად ჭეშმარიტი?\nI. $n+1$ უნაშთოდ იყოფა 3-ზე.\nII. $2n$-ის 3-ზე გაყოფისას ნაშთი 1-ის ტოლია.\nIII. $n^2$-ის 3-ზე გაყოფისას ნაშთი 2-ის ტოლია.",
      options: ["მხოლოდ I", "მხოლოდ I და II", "მხოლოდ I და III", "მხოლოდ II და III", "თითოეული"],
      answer: 1,
      topic: "ნაშთები, გაყოფადობა",
      steps: [
        {
          pic: bars([
            { name: "n = 11", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "n + 1 = 12", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 3, label: "2 + 1", color: C.green }] },
          ]),
          say: "$n$ სამეულებისა და 2 ზედმეტისგან შედგება. 1-ის დამატებით ბოლო სამეულიც ივსება: I ჭეშმარიტია ✓.",
        },
        {
          pic: bars([
            { name: "n", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "n", parts: [...n(3, { size: 3, label: "3", color: C.blue }), { size: 2, label: "2", color: C.orange }] },
            { name: "2n = 22", parts: [...n(6, { size: 3, label: "3", color: C.blue }), { size: 3, label: "2+1", color: C.purple }, { size: 1, label: "1", color: C.green }] },
          ]),
          say: "$2n$-ში ორი ნაშთი ერთიანდება: 2 + 2 = 4 = 3 + 1. ახალი სამეული ივსება და რჩება 1: II ჭეშმარიტია ✓.",
          tex: "2(3k+2)=6k+4=3(2k+1)+1",
        },
        {
          pic: checkTable(
            ["n", "n²", "ნაშთი 3-ზე", "2-ია?"],
            [
              ["2", "4", "1", "✗"],
              ["5", "25", "1", "✗"],
              ["8", "64", "1", "✗"],
            ],
            { colW: [70, 70, 120, 80] },
          ),
          say: "III-ს მაგალითი არღვევს: $n=2$-ზე $n^2=4$ და ნაშთი 1-ია ✗. ჭეშმარიტია მხოლოდ I და II. პასუხი (ბ).",
          tex: "(3k+2)^2=3(3k^2+4k+1)+1",
        },
      ],
    },
    {
      n: 4,
      q: "მაღაზიამ საქონლის ფასი 25 %-ით გაზარდა. რამდენი პროცენტით უნდა შეამციროს მაღაზიამ ახალი ფასი, რომ საქონლის ფასი კვლავ საწყისი ფასის ტოლი გახდეს?",
      options: ["20 %-ით", "25 %-ით", "30 %-ით", "75 %-ით", "80 %-ით"],
      answer: 0,
      topic: "პროცენტები",
      steps: [
        {
          pic: bars([
            { name: "საწყისი", parts: n(4, { size: 1, label: "25 %", color: C.blue }) },
            { name: "ახალი", parts: [...n(4, { size: 1, label: "25 %", color: C.blue }), { size: 1, label: "+25 %", color: C.orange }] },
          ]),
          say: "საწყისი ფასი 4 ტოლ ნაწილად დავყოთ, თითო 25 %. გაზრდისას ემატება მეხუთე, ასეთივე ნაწილი.",
        },
        {
          pic: bars([{ name: "ახალი", parts: [...n(4, { size: 1, label: "20 %", color: C.grey }), { size: 1, label: "−20 %", color: C.red }], under: "5 ნაწილიდან 1 = 20 %" }]),
          say: "ახალი ფასი 5 ნაწილია; საწყისზე დასაბრუნებლად 1 ნაწილი უნდა მოვაკლოთ: 5-დან 1, ანუ 20 %. ახალ ფასთან 25 % მეტი იქნებოდა. პასუხი (ა).",
          tex: "\\frac{25}{125}\\cdot100\\%=20\\%",
        },
      ],
    },
    {
      n: 5,
      q: "ოთხმა − A, B, C და D − სკოლამ მონაწილეობა მიიღო ეკოლოგიურ აქციაში და ხეები დარგო. დიაგრამაზე მოცემულია ამ სკოლების მიერ დარგული ხეების რაოდენობათა თანაფარდობა. დიაგრამის მიხედვით დაადგინეთ, სულ რამდენი ხე დარგეს ოთხივე სკოლის მოსწავლეებმა, თუ ცნობილია, რომ B სკოლის მოსწავლეებმა D სკოლის მოსწავლეებზე 18 ხით მეტი დარგეს.",
      fig: gridChart({ labels: ["A სკოლა", "B სკოლა", "C სკოლა", "D სკოლა"], values: [3, 8, 5, 2], max: 9, w: 480, h: 300 }),
      options: ["36", "45", "48", "51", "54"],
      answer: 4,
      topic: "დიაგრამა, თანაფარდობა",
      steps: [
        {
          pic: gridChart({
            labels: ["A სკოლა", "B სკოლა", "C სკოლა", "D სკოლა"],
            values: [3, 8, 5, 2],
            max: 9,
            w: 480,
            h: 300,
            cell: (i, k) => (i === 1 && k >= 2 ? { color: C.orange, text: "3" } : i === 1 || i === 3 ? { color: C.blue } : { color: C.grey }),
            extra: (cx, sy) => ln(cx(1), sy(2), cx(3) + 24, sy(2), C.red, 2, true),
          }),
          say: "სვეტები ბადის უჯრებად დავჭრათ: B = 8 უჯრა, D = 2. სხვაობა 6 უჯრაა და ეს 18 ხეა, ერთი უჯრა = 3 ხე.",
          tex: "18:6=3",
        },
        {
          pic: gridChart({ labels: ["A სკოლა", "B სკოლა", "C სკოლა", "D სკოლა"], values: [3, 8, 5, 2], max: 9, w: 480, h: 300, cell: () => ({ color: C.green, text: "3" }) }),
          say: "ოთხივე სვეტში სულ 3 + 8 + 5 + 2 = 18 უჯრაა: 18 · 3 = 54 ხე. პასუხი (ე).",
          tex: "(3+8+5+2)\\cdot3=54",
        },
      ],
    },
    {
      n: 6,
      q: "ჭადრაკის წრეზე 5 ბიჭი და 4 გოგონა დადის. მწვრთნელმა მათგან ტურნირზე უნდა გაგზავნოს 3 მოსწავლე ისე, რომ მათ შორის ერთი გოგონა მაინც იყოს. ასეთი შერჩევის სულ რამდენი ერთმანეთისაგან განსხვავებული ვარიანტი არსებობს?\n\nშენიშვნა: ორი შერჩევა განსხვავებულია მაშინ და მხოლოდ მაშინ, როცა ერთ-ერთ მათგანში არის ერთი მაინც ის მოსწავლე, რომელიც არ არის მეორეში.",
      options: ["40", "70", "74", "84", "112"],
      answer: 2,
      topic: "კომბინატორიკა",
      steps: [
        {
          pic: kids(false, "C_9^3=\\frac{9\\cdot8\\cdot7}{3\\cdot2\\cdot1}=84"),
          say: "ჯერ დავთვალოთ ყველა სამეული, გოგონას პირობის გარეშე: 9 მოსწავლიდან 3-ის არჩევის 84 ვარიანტია.",
        },
        {
          pic: kids(true, "C_5^3=\\frac{5\\cdot4\\cdot3}{3\\cdot2\\cdot1}=10"),
          say: "პირობას არღვევს მხოლოდ სამეული, რომელშიც გოგონა არ არის, ანუ სამივე ბიჭია: ასეთი 10 სამეულია.",
        },
        {
          pic: bars([{ name: "84 სამეული", parts: [{ size: 74, label: "ერთი გოგონა მაინც: 74", color: C.green }, { size: 10, label: "10", color: C.red }] }]),
          say: "84 − 10 = 74. (შემოწმება: 1 გოგონა − 40, 2 − 30, 3 − 4; სულ 74.) პასუხი (გ).",
          tex: "84-10=74,\\quad 4\\cdot10+6\\cdot5+4=74",
        },
      ],
    },
    {
      n: 7,
      q: "სულ რამდენი ისეთი ორნიშნა ნატურალური რიცხვი არსებობს, რომლის 6-ზე გაყოფისას ნაშთი 5-ის ტოლია, ხოლო 9-ზე გაყოფისას − 8-ის ტოლი?",
      options: ["5", "10", "15", "20", "25"],
      answer: 0,
      topic: "გაყოფადობა, უსჯ",
      steps: [
        {
          pic: bars([
            { name: "17 (6-ზე)", parts: [...n(2, { size: 6, label: "6", color: C.blue }), { size: 5, label: "5", color: C.orange }, { size: 1, label: "+1", color: C.green, hatch: true }] },
            { name: "17 (9-ზე)", parts: [{ size: 9, label: "9", color: C.blue }, { size: 8, label: "8", color: C.orange }, { size: 1, label: "+1", color: C.green, hatch: true }], under: "17 + 1 = 18 ორივეჯერ სრულდება" },
          ]),
          say: "ორივე ნაშთს სრულ ჯგუფამდე 1 აკლია: $n+1$ იყოფა 6-ზეც და 9-ზეც, ანუ 18-ზე.",
          tex: "\\text{უსჯ}(6,9)=18",
        },
        {
          pic: numberLine({
            from: -1,
            to: 107,
            step: 18,
            spans: [{ a: 10, b: 99, color: C.blue, label: "ორნიშნა რიცხვები" }],
            marks: [...[17, 35, 53, 71, 89].map((x) => ({ x, color: C.green, label: String(x) })), { x: 107, color: C.red, hollow: true, label: "107" }],
          }),
          say: "$n+1$ = 18, 36, 54, 72, 90, ამიტომ $n$ = 17, 35, 53, 71, 89 − ხუთი რიცხვი (107 უკვე სამნიშნაა). პასუხი (ა).",
        },
      ],
    },
    {
      n: 8,
      q: "$x$ და $y$ ისეთი რიცხვებია, რომ $2\\le x\\le5$ და $-3\\le y\\le1$. ქვემოთ ჩამოთვლილთაგან რომელი შეიძლება იყოს $x-y$ სხვაობის მნიშვნელობა?\nI. 0\nII. 6\nIII. 8",
      options: ["მხოლოდ I", "მხოლოდ II", "მხოლოდ III", "მხოლოდ I და II", "მხოლოდ II და III"],
      answer: 4,
      topic: "უტოლობები, შეფასება",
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
          say: "$x-y$ ყველაზე დიდია, როცა $x$ ყველაზე დიდია, $y$ კი ყველაზე პატარა; ყველაზე პატარაა − პირიქით.",
        },
        {
          pic: table(
            ["x", "y", "x − y"],
            [
              ["5", "−3", "8 (უდიდესი)"],
              ["2", "1", "1 (უმცირესი)"],
            ],
            { mark: () => C.green, colW: 130 },
          ),
          say: "უდიდესი: $5-(-3)=8$, უმცირესი: $2-1=1$.",
          tex: "1\\le x-y\\le 8",
        },
        {
          pic: numberLine({
            from: -1,
            to: 9,
            spans: [{ a: 1, b: 8, color: C.green, label: "x − y შეიძლება" }],
            marks: [
              { x: 0, color: C.red, label: "0" },
              { x: 6, color: C.green, label: "6" },
              { x: 8, color: C.green, label: "8" },
            ],
          }),
          say: "6 და 8 შუალედშია (მაგ., $x=5$, $y=-1$ და $x=5$, $y=-3$), 0 კი არა: 1-ზე ნაკლები სხვაობა ვერ მიიღება. პასუხი (ე).",
        },
      ],
    },
    {
      n: 9,
      q: "$ABCD$ კვადრატის გვერდის სიგრძე 6 სმ-ია. $E$ წერტილი $BC$ გვერდის შუაწერტილია, $F$ წერტილი კი − $CD$ გვერდის შუაწერტილი (იხ. ნახაზი). იპოვეთ $AEF$ სამკუთხედის ფართობი.",
      fig: square9("fig"),
      options: ["9 სმ²", "12 სმ²", "13,5 სმ²", "15 სმ²", "18 სმ²"],
      answer: 2,
      topic: "ფართობი, კვადრატი",
      steps: [
        {
          pic: square9("cut"),
          say: "$AEF$-ის გარშემო კვადრატში სამი მართკუთხა სამკუთხედია (წითელი). ჯერ ისინი დავთვალოთ.",
          tex: "S_{ABE}=\\tfrac12\\cdot6\\cdot3=9,\\ S_{ECF}=\\tfrac12\\cdot3\\cdot3=4{,}5,\\ S_{ADF}=9",
        },
        {
          pic: square9("done"),
          say: "კვადრატს (36 სმ²) სამივე წითელი მოვაჭრათ: რჩება 13,5 სმ². პასუხი (გ).",
          tex: "S_{AEF}=36-22{,}5=13{,}5",
        },
      ],
    },
    {
      n: 10,
      q: "თეატრში ბავშვის ბილეთი 8 ლარი ღირს, უფროსის ბილეთი კი − 15 ლარი. ჯგუფმა ბილეთებში სულ 178 ლარი გადაიხადა. რამდენი ბავშვი იყო ჯგუფში, თუ ცნობილია, რომ ბავშვების რაოდენობა 5-ით მეტი იყო უფროსების რაოდენობაზე?",
      options: ["6", "11", "12", "17", "22"],
      answer: 1,
      topic: "ტექსტური ამოცანა",
      steps: [
        {
          pic: bars([{ name: "178 ლარი", parts: [...n(5, { size: 8, label: "8", color: C.orange }), { size: 138, label: "წყვილები: 138", color: C.blue, hatch: true }] }], { nameW: 90, w: 640 }),
          say: "5 ზედმეტი ბავშვის ბილეთი გვერდზე გადავდოთ: 5 · 8 = 40 ლარი. დარჩა 138 ლარი − წყვილები: ერთი ბავშვი და ერთი უფროსი.",
          tex: "178-5\\cdot8=138",
        },
        {
          pic: bars([{ name: "178 ლარი", parts: [...n(5, { size: 8, label: "8", color: C.orange }), ...n(6, { size: 23, label: "8+15", color: C.green })] }], { nameW: 90, w: 640 }),
          say: "წყვილი 8 + 15 = 23 ლარია: 138 : 23 = 6 წყვილი. უფროსი 6-ია, ბავშვი 6 + 5 = 11. პასუხი (ბ).",
          tex: "138:23=6,\\quad 6+5=11",
        },
      ],
    },
    {
      n: 11,
      q: "კლასში 30 მოსწავლეა. ამ მოსწავლეთა შესახებ გამოთქმული შემდეგი წინადადებებიდან რომელია აუცილებლად ჭეშმარიტი?",
      options: [
        "რომელიღაც ორი მოსწავლე წლის ერთსა და იმავე დღეს დაიბადა.",
        "წლის ყოველ თვეში ერთი მოსწავლე მაინც დაიბადა.",
        "წლის რომელიღაც თვეში ოთხი მოსწავლე მაინც დაიბადა.",
        "კვირის რომელიღაც დღეს ექვსი მოსწავლე მაინც დაიბადა.",
        "წლის რომელიღაც თვეში სამი მოსწავლე მაინც დაიბადა.",
      ],
      answer: 4,
      topic: "დირიხლეს პრინციპი",
      steps: [
        {
          pic: months(),
          say: "ყოველ თვეში ჯერ თითო 2 მოსწავლე „ჩავსვათ“: 12 · 2 = 24. დარჩა 6 და რომელ თვეშიც არ უნდა მოხვდეს ერთი მათგანი, იქ უკვე 3 იქნება.",
        },
        {
          pic: checkTable(
            ["ვარიანტი", "განაწილება, რომელიც არღვევს", "?"],
            [
              ["(ა)", "30 მოსწავლე, 30 სხვადასხვა დღე", "✗"],
              ["(ბ)", "ყველა იანვარშია დაბადებული", "✗"],
              ["(გ)", "6 თვეში 3-3, 6 თვეში 2-2", "✗"],
              ["(დ)", "დღეების მიხედვით: 5, 5, 4, 4, 4, 4, 4", "✗"],
              ["(ე)", "ყოველთვის სრულდება", "✓"],
            ],
            { colW: [90, 330, 60], mark: (r) => (r === 4 ? C.green : undefined) },
          ),
          say: "დანარჩენ ოთხს თითო განაწილება არღვევს. აუცილებლად ჭეშმარიტია მხოლოდ (ე).",
        },
      ],
    },
    {
      n: 12,
      q: "მართკუთხა პარალელეპიპედის სამი წახნაგის ფართობებია 12 სმ², 15 სმ² და 20 სმ² (იხ. ნახაზი). იპოვეთ ამ პარალელეპიპედის მოცულობა.",
      fig: prism("fig"),
      options: ["60 სმ³", "94 სმ³", "120 სმ³", "180 სმ³", "3600 სმ³"],
      answer: 0,
      topic: "სივრცითი ფიგურები, მოცულობა",
      steps: [
        {
          pic: prism("edges"),
          say: "წიბოები $a$, $b$, $c$ აღვნიშნოთ: თითოეული წახნაგის ფართობი ორი წიბოს ნამრავლია.",
        },
        {
          pic: prism("found"),
          say: "სამივე ფართობის ნამრავლში ყოველი წიბო ორჯერ შედის: $(abc)^2=3600$, ამიტომ $V=abc=60$ სმ³ (წიბოებია 4, 3 და 5 სმ). პასუხი (ა).",
          tex: "V=\\sqrt{12\\cdot15\\cdot20}=\\sqrt{3600}=60",
        },
      ],
    },
    {
      n: 13,
      q: "სვეტოვან დიაგრამაზე მოცემულია, თუ რამდენი ლექსიკონი გაიყიდა წიგნის მაღაზიაში კვირის ხუთი სამუშაო დღიდან თითოეულში. დიაგრამის მიხედვით დაადგინეთ, რამდენი პროცენტით მეტი ლექსიკონი გაიყიდა პარასკევს ორშაბათთან შედარებით.",
      fig: gridChart({ labels: ["ორშ.", "სამშ.", "ოთხშ.", "ხუთშ.", "პარ."], values: [8, 10, 6, 9, 12], max: 13, nums: true, w: 480, h: 320 }),
      options: ["4 %-ით", "$33\\frac13$ %-ით", "40 %-ით", "50 %-ით", "150 %-ით"],
      answer: 3,
      topic: "დიაგრამა, პროცენტები",
      steps: [
        {
          pic: gridChart({
            labels: ["ორშ.", "სამშ.", "ოთხშ.", "ხუთშ.", "პარ."],
            values: [8, 10, 6, 9, 12],
            max: 13,
            nums: true,
            w: 480,
            h: 320,
            cell: (i, k) => (i === 0 || (i === 4 && k < 8) ? { color: C.blue } : i === 4 ? { color: C.green, text: "+1" } : { color: C.grey }),
            extra: (cx, sy) => ln(cx(0), sy(8), cx(4) + 24, sy(8), C.orange, 2, true),
          }),
          say: "ორშაბათს 8 ლექსიკონი გაიყიდა, პარასკევს − 12, ანუ 4-ით მეტი (მწვანე).",
        },
        {
          pic: bars([
            { name: "ორშაბათი", parts: n(4, { size: 2, label: "25 %", color: C.blue }), under: "8 = 100 %" },
            { name: "პარასკევი", parts: [...n(4, { size: 2, label: "25 %", color: C.blue }), ...n(2, { size: 2, label: "25 %", color: C.green })], under: "+4 = +50 %" },
          ]),
          say: "ზრდას ორშაბათთან, ანუ 8-თან ვადარებთ: 4 არის 8-ის ნახევარი, 50 %. (4 : 12 სხვა ფუძეა − ასე $33\\frac13$ % გამოვა.) პასუხი (დ).",
          tex: "\\frac{12-8}{8}\\cdot100\\%=50\\%",
        },
      ],
    },
    {
      n: 14,
      q: "ველოსიპედისტი A პუნქტიდან B პუნქტისკენ გაემგზავრა, გზაში ერთხელ გაჩერდა, შემდეგ კი მოძრაობა განაგრძო. ნახაზზე მართკუთხა კოორდინატთა სისტემაში გამოსახულია ველოსიპედისტის მიერ გავლილი მანძილის დროზე დამოკიდებულების გრაფიკი. იპოვეთ ველოსიპედისტის საშუალო სიჩქარე A-დან B-მდე მთელ გზაზე (გაჩერების დროის ჩათვლით).",
      fig: ride("fig"),
      options: ["10 კმ/სთ", "12 კმ/სთ", "15 კმ/სთ", "18 კმ/სთ", "20 კმ/სთ"],
      answer: 1,
      topic: "მოძრაობა, გრაფიკი",
      steps: [
        {
          pic: ride("end"),
          say: "საშუალო სიჩქარე = მთელი მანძილი : მთელი დრო. გრაფიკის ბოლო წერტილი: 50 წუთში 10 კმ.",
        },
        {
          pic: ride("legs"),
          say: "გაჩერების 10 წუთიც მოძრაობის დროში ითვლება. თუ გამოვტოვებთ, მივიღებთ 10 კმ 40 წუთში = 15 კმ/სთ − ეს შეცდომაა.",
        },
        {
          pic: bars([
            { name: "50 წთ", parts: n(5, { size: 1, label: "2 კმ", color: C.blue }), under: "10 წუთში საშუალოდ 2 კმ" },
            { name: "60 წთ", parts: n(6, { size: 1, label: "2 კმ", color: C.green }), under: "6 · 2 = 12 კმ" },
          ]),
          say: "ყოველ 10 წუთში საშუალოდ 2 კმ, ანუ საათში 6 · 2 = 12 კმ. პასუხი (ბ).",
          tex: "v=\\frac{10\\text{ კმ}}{50\\text{ წთ}}=\\frac{12\\text{ კმ}}{60\\text{ წთ}}=12\\text{ კმ/სთ}",
        },
      ],
    },
    {
      n: 15,
      q: "ორი რიცხვის საშუალო არითმეტიკული 12-ის ტოლია.\nგანვიხილოთ შემდეგი ორი პირობა:\nI. ერთი რიცხვი მეორეზე 5-ით მეტია.\nII. ერთ-ერთი რიცხვი 9-ის ტოლია.\nიმისათვის, რომ დავადგინოთ, რისი ტოლია ამ ორ რიცხვს შორის უდიდესი,",
      options: SUFFICIENCY,
      answer: 3,
      topic: "საკმარისობა, საშუალო",
      steps: [
        {
          pic: bars([{ name: "ორივე ერთად", parts: [{ size: 12, label: "12", color: C.blue }, { size: 12, label: "12", color: C.blue }], under: "ჯამი = 2 · 12 = 24" }]),
          say: "საშუალო 12-ია, ამიტომ ორი რიცხვის ჯამი 24-ია.",
        },
        {
          pic: bars([
            { name: "პატარა", parts: [{ size: 9.5, label: "9,5", color: C.blue }] },
            { name: "დიდი", parts: [{ size: 9.5, label: "9,5", color: C.blue }, { size: 5, label: "5", color: C.orange }], under: "9,5 + 9,5 + 5 = 24" },
          ]),
          say: "I: 24-ს 5 გამოვაკლოთ და შუაზე გავყოთ: პატარა 9,5-ია, დიდი − 14,5 ✓.",
          tex: "\\frac{24-5}{2}=9{,}5,\\quad 9{,}5+5=14{,}5",
        },
        {
          pic: bars([
            { name: "ერთი", parts: [{ size: 9, label: "9", color: C.blue }] },
            { name: "მეორე", parts: [{ size: 15, label: "24 − 9 = 15", color: C.green }] },
          ]),
          say: "II: მეორე რიცხვი 24 − 9 = 15-ია, უდიდესი 15 ✓. თითოეული პირობა ცალ-ცალკე საკმარისია. პასუხი (დ).",
        },
      ],
    },
    {
      n: 16,
      q: "$ABC$ სამკუთხედის $C$ კუთხე მართია (იხ. ნახაზი).\nგანვიხილოთ შემდეგი ორი პირობა:\nI. $AB$ გვერდის სიგრძე 10 სმ-ის ტოლია.\nII. $A$ კუთხის სიდიდე $30^\\circ$-ის ტოლია.\nიმისათვის, რომ ვიპოვოთ $ABC$ სამკუთხედის ფართობი,",
      fig: tri16(),
      options: SUFFICIENCY,
      answer: 2,
      topic: "საკმარისობა, სამკუთხედი",
      steps: [
        {
          pic: thales(),
          say: "I: ჰიპოტენუზა 10-ია, მაგრამ $C$ შეიძლება იყოს $AB$-ზე აგებული ნახევარწრეწირის ნებისმიერ წერტილში: ფართობი იცვლება ✗.",
        },
        {
          pic: similar(),
          say: "II: $30^\\circ$ სამკუთხედის ფორმას ადგენს, ზომას კი − არა: დიდიც და პატარაც გამოდგება ✗.",
        },
        {
          pic: tri16(true),
          say: "ერთად: $30^\\circ$-ის მოპირდაპირე კათეტი ჰიპოტენუზის ნახევარია, $BC=5$, $AC=5\\sqrt3$ ✓. პასუხი (გ).",
          tex: "S=\\tfrac12\\cdot5\\cdot5\\sqrt3=\\tfrac{25\\sqrt3}{2}",
        },
      ],
    },
    {
      n: 17,
      q: "კლასში 28 მოსწავლეა. ცნობილია, რომ კლასში ბიჭებისა და გოგონების რაოდენობები ერთმანეთისგან 4-ით განსხვავდება.\nგანვიხილოთ შემდეგი ორი პირობა:\nI. კლასში გოგონების რაოდენობა ლუწია.\nII. კლასში ბიჭების რაოდენობა 3-ის ჯერადია.\nიმისათვის, რომ დავადგინოთ, რამდენი გოგონაა კლასში,",
      options: SUFFICIENCY,
      answer: 1,
      topic: "საკმარისობა",
      steps: [
        {
          pic: bars([
            { name: "შემთხვევა 1", parts: [{ size: 16, label: "გოგონა 16", color: C.orange }, { size: 12, label: "ბიჭი 12", color: C.blue }] },
            { name: "შემთხვევა 2", parts: [{ size: 12, label: "გოგონა 12", color: C.orange }, { size: 16, label: "ბიჭი 16", color: C.blue }] },
          ]),
          say: "28 ორ ნაწილად, 4-ის სხვაობით: 16 და 12. ვინ არის მეტი, უცნობია, ამიტომ ორი შემთხვევაა.",
          tex: "\\frac{28+4}{2}=16,\\quad \\frac{28-4}{2}=12",
        },
        {
          pic: checkTable(
            ["", "გოგონა", "ბიჭი", "I: გოგ. ლუწი", "II: ბიჭი 3-ის ჯ."],
            [
              ["1", "16", "12", "✓", "✓"],
              ["2", "12", "16", "✓", "✗"],
            ],
            { colW: [50, 80, 70, 130, 150] },
          ),
          say: "I ორივე შემთხვევას ტოვებს ✗. II მხოლოდ პირველს: 16 გოგონა ✓. პასუხი (ბ).",
        },
      ],
    },
    {
      n: 18,
      q: "$n$ ნატურალური რიცხვია. მის შესახებ მოცემულია წინადადება, რომელშიც გამოტოვებულია ორი ფრაგმენტი:\n„თუ ----------, მაშინ ----------.“\nშემდეგი სამი ფრაგმენტიდან:\n(1) $n$ უნაშთოდ იყოფა 4-ზე\n(2) $n^2$ უნაშთოდ იყოფა 12-ზე\n(3) $n$ უნაშთოდ იყოფა 6-ზე\nაარჩიეთ ორი ფრაგმენტი და ჩასვით ისინი გამოტოვებულ ადგილებზე ისე, რომ მიღებული წინადადება ჭეშმარიტი აღმოჩნდეს.",
      options: ["$(1)\\to(2)$", "$(2)\\to(1)$", "$(1)\\to(3)$", "$(3)\\to(1)$", "$(2)\\to(3)$"],
      answer: 4,
      topic: "ლოგიკა, „თუ… მაშინ“",
      steps: [
        {
          pic: pairs(),
          say: "(2) → (3): $n^2=n\\cdot n$, ამიტომ მასში ყოველი მარტივი მამრავლი წყვილად შედის. 12-ის 3 და 2 $n$-ში უკვე არის, ე.ი. $n$ იყოფა 6-ზე ✓.",
          tex: "12=2\\cdot2\\cdot3,\\quad n^2=n\\cdot n",
        },
        {
          pic: checkTable(
            ["ვარიანტი", "მაგალითი", "?"],
            [
              ["(1) → (2)", "n = 4: 16 არ იყოფა 12-ზე", "✗"],
              ["(2) → (1)", "n = 6: 36 იყოფა, 6 კი 4-ზე − არა", "✗"],
              ["(1) → (3)", "n = 4 არ იყოფა 6-ზე", "✗"],
              ["(3) → (1)", "n = 6 არ იყოფა 4-ზე", "✗"],
              ["(2) → (3)", "ყოველთვის სრულდება", "✓"],
            ],
            { colW: [110, 310, 60], mark: (r) => (r === 4 ? C.green : undefined) },
          ),
          say: "დანარჩენ ოთხ ვარიანტს თითო მაგალითი არღვევს: პირველი ნაწილი სრულდება, მეორე − არა. პასუხი (ე).",
        },
      ],
    },
    {
      n: 19,
      q: "ბაზარზე 1 კგ ვაშლი $x$ ლარი ღირს, 1 კგ მსხალი − $y$ ლარი, 1 კგ ატამი კი − $z$ ლარი.\nშემდეგი ოთხი – I, II, III და IV – პირობიდან რომელი ორია საკმარისი იმის დასადგენად, რა ღირს ერთად 1 კგ ვაშლი, 1 კგ მსხალი და 1 კგ ატამი?\nI. 1 კგ ვაშლი, 2 კგ მსხალი და 3 კგ ატამი ერთად 20 ლარი ღირს.\nII. 3 კგ ვაშლი, 2 კგ მსხალი და 1 კგ ატამი ერთად 16 ლარი ღირს.\nIII. 1 კგ ვაშლი და 1 კგ მსხალი ერთად 5 ლარი ღირს.\nIV. 1 კგ ატამი 1 კგ ვაშლზე 2-ჯერ ძვირია.",
      options: ["I და II", "I და III", "I და IV", "II და III", "II და IV"],
      answer: 0,
      topic: "საკმარისობა, განტოლებები",
      steps: [
        {
          pic: bars([
            { name: "I: 20 ლარი", parts: [{ size: 1, label: "ვ", color: C.red }, ...n(2, { size: 1, label: "მ", color: C.orange }), ...n(3, { size: 1, label: "ა", color: C.purple })] },
            { name: "II: 16 ლარი", parts: [...n(3, { size: 1, label: "ვ", color: C.red }), ...n(2, { size: 1, label: "მ", color: C.orange }), { size: 1, label: "ა", color: C.purple }] },
          ]),
          say: "(ვ − ვაშლი, მ − მსხალი, ა − ატამი.) ორი კალათა ერთად: ვაშლი 1 + 3 = 4 კგ, მსხალი 2 + 2 = 4 კგ, ატამი 3 + 1 = 4 კგ − სამივე თანაბრად.",
        },
        {
          pic: bars([{ name: "I + II: 36", parts: n(4, { size: 3, label: "ვ + მ + ა", color: C.green }), under: "20 + 16 = 36, ერთი კომპლექტი 9 ლარი" }]),
          say: "ესე იგი ოთხი კომპლექტი „ვაშლი + მსხალი + ატამი“ 36 ლარი ღირს, ერთი − 9 ლარი ✓.",
          tex: "4(x+y+z)=36\\Rightarrow x+y+z=9",
        },
        {
          pic: checkTable(
            ["წყვილი", "x; y; z", "x; y; z", "x + y + z"],
            [
              ["I და III", "2; 3; 4", "0,5; 4,5; 3,5", "9 ან 8,5 ✗"],
              ["I და IV", "2; 3; 4", "1; 6,5; 2", "9 ან 9,5 ✗"],
              ["II და III", "2; 3; 4", "1; 4; 5", "9 ან 10 ✗"],
              ["II და IV", "2; 3; 4", "1; 5,5; 2", "9 ან 8,5 ✗"],
            ],
            { colW: [100, 100, 140, 120], mark: () => C.red },
          ),
          say: "დანარჩენ წყვილებს ფასების ორი სხვადასხვა ნაკრები აკმაყოფილებს სხვადასხვა ჯამით ✗. საკმარისია მხოლოდ I და II. პასუხი (ა).",
        },
      ],
    },
  ],
};
