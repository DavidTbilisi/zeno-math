// NAEC 2025 master's exam, quantitative reasoning, variant II (19 items, 1 h 15 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import { bars, C, numberLine, pale, svgOf, table, tex, txt, type Paper } from "../kit";

// Small drawing helpers used by several items of this paper.
const ln = (x1: number, y1: number, x2: number, y2: number, color: string = C.ink, w = 2, dash = false) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="6 4"` : ""}/>`;
const poly = (pts: number[][], color: string = C.ink, fill = "none", w = 2) =>
  `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"/>`;
const box = (x: number, y: number, w: number, h: number, color: string = C.ink, fill = "none", sw = 2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>`;
const circ = (cx: number, cy: number, r: number, color: string = C.ink, fill = "none", w = 2) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`;
const dotAt = (x: number, y: number, color: string, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const YELLOW = "#fff3bf";
/** A small right-angle square at P between directions u and v (unit vectors). */
const rightMark = (px: number, py: number, u: number[], v: number[], s = 10, color: string = C.grey) =>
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
/** A coordinate plane: light grid every `step`, axes with arrows, O, X and Y; `draw` adds the content. */
function plane(o: { x: number[]; y: number[]; ux: number; uy?: number; step?: number; nums?: boolean; xName?: string; yName?: string }, draw: (sx: (v: number) => number, sy: (v: number) => number) => string): RenderedSvg {
  const uy = o.uy ?? o.ux;
  const step = o.step ?? 1;
  const [padL, padB, padT, padR] = [44, 36, 24, 40];
  const w = (o.x[1] - o.x[0]) * o.ux + padL + padR;
  const h = (o.y[1] - o.y[0]) * uy + padT + padB;
  const sx = (v: number) => padL + (v - o.x[0]) * o.ux;
  const sy = (v: number) => h - padB - (v - o.y[0]) * uy;
  let body = "";
  for (let v = Math.ceil(o.x[0] / step) * step; v <= o.x[1]; v += step) {
    body += ln(sx(v), sy(o.y[0]), sx(v), sy(o.y[1]), "#e9ecef", 1);
    if (o.nums && v !== 0) body += txt(sx(v), sy(0) + 14, String(v), C.grey, 11, "middle", 400);
  }
  for (let v = Math.ceil(o.y[0] / step) * step; v <= o.y[1]; v += step) {
    body += ln(sx(o.x[0]), sy(v), sx(o.x[1]), sy(v), "#e9ecef", 1);
    if (o.nums && v !== 0) body += txt(sx(0) - 8, sy(v), String(v), C.grey, 11, "end", 400);
  }
  body += arrow(sx(o.x[0]), sy(0), sx(o.x[1]) + 16, sy(0), C.ink, 1.6) + arrow(sx(0), sy(o.y[0]), sx(0), sy(o.y[1]) - 14, C.ink, 1.6);
  body += txt(sx(0) - 10, sy(0) + 14, "O", C.ink, 13) + txt(sx(o.x[1]) + 22, sy(0) + (o.xName ? -14 : 14), o.xName ?? "X", C.ink, 13, o.xName ? "end" : "middle") + txt(sx(0) + 12, sy(o.y[1]) - 12, o.yName ?? "Y", C.ink, 13, "start");
  return svgOf(w, h, body + draw(sx, sy));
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

// Item 1: x, y and 1 as tiles on the two sides of the equation; a red tile is taken from both sides.
type Tile = { t: "x" | "y" | "1"; neg?: boolean; out?: boolean; color?: string };
function tilesEq(left: Tile[], right: Tile[]): RenderedSvg {
  const [s, gap] = [34, 6];
  const tone = { x: C.blue, y: C.orange, "1": C.grey };
  const draw = (ts: Tile[], x0: number) =>
    ts
      .map((t, i) => {
        const x = x0 + i * (s + gap);
        const color = t.out ? C.red : (t.color ?? tone[t.t]);
        return (
          `<rect x="${x}" y="20" width="${s}" height="${s}" rx="5" fill="${t.out ? "#ffffff" : pale(color)}" stroke="${color}" stroke-width="2"${t.neg ? ` stroke-dasharray="4 3"` : ""}/>` +
          txt(x + s / 2, 20 + s / 2, (t.neg ? "−" : "") + t.t, color, 15) +
          (t.out ? ln(x + 2, 22, x + s - 2, 18 + s, C.red, 2) : "")
        );
      })
      .join("");
  const lw = left.length * (s + gap);
  const rw = right.length * (s + gap);
  const w = lw + rw + 70;
  return svgOf(w, 74, draw(left, 10) + txt(10 + lw + 22, 37, "=", C.ink, 24) + draw(right, 10 + lw + 46));
}
const T = (t: Tile["t"], n: number, more: Partial<Tile> = {}): Tile[] => Array.from({ length: n }, () => ({ t, ...more }));

// Item 4: B as a 10 × 10 grid of percents, one percent opened up into five A's.
function percentGrid(): RenderedSvg {
  const c = 15;
  let body = "";
  for (let r = 0; r < 10; r++) for (let k = 0; k < 10; k++) body += box(20 + k * c, 30 + r * c, c, c, C.blue, r === 0 && k === 9 ? pale(C.orange) : pale(C.blue), 1);
  body += box(20 + 9 * c, 30, c, c, C.orange, pale(C.orange), 2.5);
  body += txt(95, 14, "B = 100 %", C.blue, 14) + txt(95, 196, "100 cells, 1 % each", C.grey, 12, "middle", 400);
  body += arrow(20 + 10 * c + 4, 36, 250, 70, C.orange, 2);
  const zw = 50;
  for (let i = 0; i < 5; i++) body += box(250 + i * zw, 60, zw, 70, i === 0 ? C.green : C.orange, pale(i === 0 ? C.green : C.orange), 2) + txt(250 + i * zw + zw / 2, 95, "A", i === 0 ? C.green : C.orange, 16);
  body += txt(375, 44, "1 % = 500 : 100 = 5 A's", C.orange, 13);
  body += txt(375, 150, "one A = 1 % : 5 = 0.2 %", C.green, 14);
  return svgOf(520, 206, body);
}

// Item 6: digit cards; the squares 0, 1, 4, 9 stay.
function digitRow(): RenderedSvg {
  let body = "";
  const sq: Record<number, string> = { 0: "0^2", 1: "1^2", 4: "2^2", 9: "3^2" };
  for (let d = 0; d <= 9; d++) {
    const x = 30 + d * 46;
    const ok = d in sq;
    body += circ(x, 34, 18, ok ? C.green : C.grey, ok ? pale(C.green) : "#ffffff", ok ? 2.5 : 1.5) + txt(x, 34, String(d), ok ? C.green : C.grey, 16);
    if (ok) body += tex(sq[d], x, 72, C.green);
    else body += ln(x - 12, 22, x + 12, 46, C.red, 1.5);
  }
  return svgOf(480, 94, body);
}
function digitSlots(): RenderedSvg {
  const names = ["hundreds", "tens", "units"];
  let body = "";
  names.forEach((name, i) => {
    const x = 20 + i * 160;
    body += box(x, 26, 110, 112, C.blue, "#ffffff", 2) + txt(x + 55, 14, name, C.blue, 13);
    ["0", "1", "4", "9"].forEach((d, k) => {
      const out = i === 0 && d === "0";
      body += txt(x + 55, 44 + k * 26, d, out ? C.red : C.ink, 16);
      if (out) body += ln(x + 45, 52, x + 65, 36, C.red, 2);
    });
    body += txt(x + 55, 156, i === 0 ? "3 choices" : "4 choices", C.green, 14);
    if (i < 2) body += txt(x + 135, 92, "×", C.ink, 24);
  });
  return svgOf(470, 174, body);
}

// Item 8: points A, B, C, D on one line, a cm scale, each segment an arrow above the line.
function chain(pos: number[], found: string): RenderedSvg {
  const u = 26;
  const min = Math.min(...pos);
  const sx = (v: number) => 90 + (v - min) * u;
  const y = 120;
  let body = ln(sx(min) - 16, y, sx(Math.max(...pos)) + 16, y, C.grey, 1.5);
  const segs: [number, number, string, string][] = [
    [0, 1, "9", C.blue],
    [1, 2, "3", C.orange],
    [2, 3, "4", C.purple],
  ];
  segs.forEach(([a, b, label, color], i) => {
    const yy = y - 26 - i * 26;
    body += arrow(sx(pos[a]), yy, sx(pos[b]), yy, color, 2.4) + txt((sx(pos[a]) + sx(pos[b])) / 2, yy - 10, label, color, 13);
  });
  ["A", "B", "C", "D"].forEach((n, i) => (body += dotAt(sx(pos[i]), y, C.ink) + txt(sx(pos[i]), y + 18, n, C.ink, 14)));
  body += `<path d="M${sx(pos[0])},${y + 32} v6 H${sx(pos[3])} v-6" fill="none" stroke="${C.green}" stroke-width="2.5"/>` + txt((sx(pos[0]) + sx(pos[3])) / 2, y + 54, found, C.green, 15);
  return svgOf(sx(Math.max(...pos)) + 90, 186, body);
}

// Item 9: the three roads; a road is a thick dark line with a thin white line down its middle.
function roads(o: { tri?: boolean; h?: boolean }): RenderedSvg {
  const u = 46;
  const [ox, oy] = [170, 90];
  const A = [ox, oy + 3 * u];
  const B = [ox + 4 * u, oy];
  const H = [ox + 1.44 * u, oy + 1.92 * u];
  const road = (x1: number, y1: number, x2: number, y2: number) => ln(x1, y1, x2, y2, C.ink, 5) + ln(x1, y1, x2, y2, "#ffffff", 2);
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
  let body = road(ox, 12, ox, 330) + road(20, oy, 430, oy) + road(A[0] - 0.75 * dx, A[1] - 0.75 * dy, B[0] + 0.45 * dx, B[1] + 0.45 * dy);
  if (o.tri) body += poly([[ox, oy], A, B], C.blue, pale(C.blue), 2.5) + ln(A[0], A[1], B[0], B[1], C.orange, 3) + txt((A[0] + B[0]) / 2 + 16, (A[1] + B[1]) / 2 + 18, "5 km", C.orange, 14);
  body += rightMark(ox, oy, [0, 1], [1, 0], 11);
  body += ln(ox, oy, H[0], H[1], o.h ? C.green : C.blue, o.h ? 3 : 1.5, !o.h) + rightMark(H[0], H[1], [-0.8, 0.6].map((v) => v), [-0.6, -0.8], 10);
  body += txt((ox + H[0]) / 2 + 14, (oy + H[1]) / 2, o.h ? "2.4 km" : "?", o.h ? C.green : C.ink, 14, "start");
  body += txt(ox - 12, oy - 14, "O", C.ink, 14) + txt(A[0] - 14, A[1] + 4, "A", C.ink, 14) + txt(B[0] + 6, B[1] + 18, "B", C.ink, 14);
  body += txt(ox - 20, oy + 1.5 * u, "3 km", C.ink, 14, "end") + txt(ox + 2 * u, oy - 14, "4 km", C.ink, 14);
  body += txt(ox - 12, 22, "a", C.ink, 14) + txt(420, oy - 14, "b", C.ink, 14) + txt(A[0] - 0.75 * dx - 4, A[1] - 0.75 * dy - 14, "c", C.ink, 14);
  return svgOf(440, 340, body);
}

// Item 11: the 10 m × 10 m facade (any shape of 100 m² will do), squares of side 4, 2 and 1 m.
function facade(sq: { x: number; y: number; s: number; rot?: number }[], painted: boolean, caption?: string[]): string {
  const k = 16;
  let body = box(0, 0, 10 * k, 10 * k, "#1f4e9a", painted ? YELLOW : "#ffffff", 1.5);
  for (const q of sq) {
    const [cx, cy] = [(q.x + q.s / 2) * k, (q.y + q.s / 2) * k];
    body += `<rect x="${q.x * k}" y="${q.y * k}" width="${q.s * k}" height="${q.s * k}" fill="${painted ? "#bcd6f0" : "none"}" stroke="#1f4e9a" stroke-width="1.5" transform="rotate(${q.rot ?? 0} ${cx} ${cy})"/>`;
  }
  if (caption) caption.forEach((c, i) => (body += txt(80, 178 + i * 20, c, i === 0 ? C.blue : C.orange, 13)));
  return body;
}

// Item 12: an oblique cube; `split` cuts it into 8 small cubes with one corner cube in green.
function cube(x: number, y: number, s: number, split = false): string {
  const d = s * 0.35;
  let body =
    poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], "#2b5797", "#9fc3e7", 1.5) +
    poly([[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], "#2b5797", "#b4d0ee", 1.5) +
    poly([[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], "#2b5797", "#7f9fbf", 1.5);
  if (split) {
    const [h, e] = [s / 2, d / 2];
    body +=
      poly([[x + h, y], [x + s, y], [x + s, y + h], [x + h, y + h]], C.green, pale(C.green), 2) +
      poly([[x + h, y], [x + s, y], [x + s + e, y - e], [x + h + e, y - e]], C.green, pale(C.green), 2) +
      poly([[x + s, y], [x + s + e, y - e], [x + s + e, y - e + h], [x + s, y + h]], C.green, pale(C.green), 2);
    body +=
      ln(x + h, y, x + h, y + s, "#2b5797", 1) + ln(x, y + h, x + s, y + h, "#2b5797", 1) +
      ln(x + h, y, x + h + d, y - d, "#2b5797", 1) + ln(x + e, y - e, x + s + e, y - e, "#2b5797", 1) +
      ln(x + s + e, y - e, x + s + e, y + s - e, "#2b5797", 1) + ln(x + s, y + h, x + s + d, y + h - d, "#2b5797", 1);
  }
  return body;
}
function net(): RenderedSvg {
  const s = 52;
  const cells = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
  let body = "";
  for (const [c, r] of cells) body += box(20 + c * s, 14 + r * s, s, s, C.blue, pale(C.blue), 2) + tex("\\tfrac14", 20 + c * s + s / 2, 14 + r * s + s / 2, C.blue);
  body += `<path d="M${20 + s},${14 + 3 * s + 8} v6 h${s} v-6" fill="none" stroke="${C.green}" stroke-width="2.5"/>` + txt(20 + 1.5 * s, 14 + 3 * s + 28, "0.5 cm", C.green, 14);
  body += txt(330, 60, "6 equal faces", C.ink, 14) + tex("1{,}5:6=\\tfrac14", 330, 92, C.blue) + tex("a^2=\\tfrac14\\Rightarrow a=\\tfrac12", 330, 130, C.green);
  return svgOf(440, 14 + 3 * s + 44, body);
}

// Item 14: the distance–time graph; the paper gives no numbers on the axes.
function distTime(points?: { t: number; d: number; ok: boolean }[]): RenderedSvg {
  if (!points) {
    let body = arrow(70, 250, 70, 14, "#4472c4", 1.5) + arrow(70, 250, 360, 250, "#4472c4", 1.5);
    body += ln(70, 250, 198, 82, "#2b5797", 2) + dotAt(70, 250, "#2b5797", 3.5) + dotAt(198, 82, "#2b5797", 3.5) + txt(212, 78, "A", C.ink, 15, "start", 400);
    body += `<g transform="rotate(-90 48 140)">${txt(48, 140, "distance in kilometres", C.ink, 13, "middle", 400)}</g>` + txt(360, 272, "time in minutes", C.ink, 13, "end", 400);
    return svgOf(380, 290, body);
  }
  return plane({ x: [0, 16], y: [0, 20], ux: 24, uy: 13, step: 2, nums: true, xName: "min", yName: "km" }, (sx, sy) => {
    let b = ln(sx(0), sy(0), sx(15), sy(20), C.blue, 2.5) + txt(sx(15) - 6, sy(20) - 10, "80 km/h", C.blue, 12, "end");
    for (const p of points) b += dotAt(sx(p.t), sy(p.d), p.ok ? C.green : C.red, 6) + txt(sx(p.t) + (p.ok ? -9 : 9), sy(p.d) + (p.ok ? -10 : 12), `(${p.t};${p.d})`, p.ok ? C.green : C.red, 11, p.ok ? "end" : "start");
    return b;
  });
}

// Item 15: the road, A on it, and a walk drawn as arrows at three heights.
function walkRoad(cases: number[] = []): RenderedSvg {
  const u = 40;
  const sx = (v: number) => 270 + v * u;
  if (!cases.length) {
    let body = ln(60, 90, 520, 90, C.ink, 1.2) + dotAt(sx(0), 90, C.red, 5) + txt(sx(0), 72, "A", C.red, 15);
    body += arrow(160, 64, 90, 64, C.blue, 1.4) + arrow(440, 64, 510, 64, C.blue, 1.4);
    body += txt(120, 18, "left", C.blue, 13, "middle", 400) + txt(120, 38, "direction", C.blue, 13, "middle", 400);
    body += txt(470, 18, "right", C.blue, 13, "middle", 400) + txt(470, 38, "direction", C.blue, 13, "middle", 400);
    return svgOf(560, 104, body);
  }
  let body = "";
  cases.forEach((b, i) => {
    const y = 130 + i * 140;
    body += ln(sx(-5.5), y, sx(3.5), y, C.grey, 1.5);
    for (let v = -5; v <= 3; v++) body += ln(sx(v), y - 4, sx(v), y + 4, C.grey, 1) + txt(sx(v), y + 16, String(v), C.grey, 11, "middle", 400);
    body += arrow(sx(0), y - 80, sx(1), y - 80, C.blue, 2.4) + txt(sx(0.5), y - 92, "1", C.blue, 13);
    body += arrow(sx(1), y - 56, sx(-4), y - 56, C.orange, 2.4) + txt(sx(-1.5), y - 68, "5", C.orange, 13);
    body += arrow(sx(-4), y - 32, sx(b), y - 32, C.green, 2.6) + txt(sx((b - 4) / 2), y - 44, String(b + 4), C.green, 13);
    body += dotAt(sx(0), y, C.red) + txt(sx(0), y + 30, "A", C.red, 13) + dotAt(sx(b), y, C.green) + txt(sx(b), y + 30, "B", C.green, 13);
    body += txt(sx(3.5) + 10, y - 56, `total 1+5+${b + 4} = ${b + 10}`, C.ink, 14, "start");
  });
  return svgOf(560, 130 + (cases.length - 1) * 140 + 44, body);
}

// Item 16: rectangle ABCD (AB = 4 cm), circle of radius 2 cm at O, segments from O to the corners.
function rectO(x0: number, L: number, s: number, mark: "fig" | "diam" | "cod" | "aob"): string {
  const y0 = 24;
  const P = (x: number, y: number) => [x0 + x * s, y0 + (4 - y) * s];
  const [A, B, Cc, D, O] = [P(0, 0), P(0, 4), P(L, 4), P(L, 0), P(2, 2)];
  let body = box(A[0], B[1], L * s, 4 * s, "#1f4e9a", "#ffffff", 1.5) + circ(O[0], O[1], 2 * s, "#1f4e9a", "none", 1.5);
  if (mark === "cod") body += poly([Cc, O, D], C.green, pale(C.green), 2.5);
  if (mark === "aob") body += poly([A, O, B], C.orange, pale(C.orange), 2.5) + rightMark(O[0], O[1], [-Math.SQRT1_2, Math.SQRT1_2], [-Math.SQRT1_2, -Math.SQRT1_2], 11, C.orange);
  for (const Q of [A, B, Cc, D]) body += ln(O[0], O[1], Q[0], Q[1], "#1f4e9a", 1.5);
  body += dotAt(O[0], O[1], "#1f4e9a", 3);
  if (mark === "diam") body += ln(P(2, 0)[0], P(2, 0)[1], P(2, 4)[0], P(2, 4)[1], C.green, 3) + txt(P(2, 1)[0] + 8, P(2, 1)[1], "4 cm", C.green, 14, "start");
  if (mark === "cod") body += ln(O[0], O[1], D[0], O[1], C.green, 2, true) + txt((O[0] + D[0]) / 2, O[1] - 12, "2√3", C.green, 13) + txt(O[0] + 34, O[1] + 10, "60°", C.green, 12, "start");
  body += txt(A[0] - 10, A[1] + 12, "A", C.ink, 14) + txt(B[0] - 10, B[1] - 10, "B", C.ink, 14) + txt(Cc[0] + 10, Cc[1] - 10, "C", C.ink, 14) + txt(D[0] + 10, D[1] + 12, "D", C.ink, 14) + txt(O[0], O[1] + 18, "O", C.ink, 13);
  return body;
}

// Item 19: the plane with A(1; 2).
const plane19 = (draw: (sx: (v: number) => number, sy: (v: number) => number) => string) =>
  plane({ x: [-1, 4], y: [-1, 4], ux: 56, nums: true }, (sx, sy) => dotAt(sx(1), sy(2), C.blue) + txt(sx(1) + 10, sy(2) - 12, "A(1;2)", C.blue, 13, "start") + draw(sx, sy));
const circle19 = (sx: (v: number) => number, sy: (v: number) => number, color: string) => circ(sx(1), sy(2), sx(1) - sx(0), color, "none", 2.5);
const line19 = (sx: (v: number) => number, sy: (v: number) => number) => ln(sx(-1), sy(3), sx(3.6), sy(-1.6), C.orange, 2.5) + txt(sx(3) + 8, sy(-1) + 4, "x+y=2", C.orange, 12, "start");

export const QUANT2: Paper = {
  id: "quant2",
  kind: "quant",
  variant: 2,
  minutes: 75,
  items: [
    {
      n: 1,
      q: "$x$ and $y$ are numbers such that the following equality holds: $1+3x-5y=3-6y+2x$. Find $x+y$.",
      options: ["2", "3", "4", "5", "6"],
      answer: 0,
      topic: "linear equation",
      steps: [
        {
          pic: tilesEq(
            [...T("1", 1), ...T("x", 1), ...T("x", 2, { out: true }), ...T("y", 5, { neg: true, out: true })],
            [...T("1", 3), ...T("y", 1, { neg: true }), ...T("y", 5, { neg: true, out: true }), ...T("x", 2, { out: true })],
          ),
          say: "Both sides have $2x$ and $-5y$. Take the red tiles away from both sides.",
          tex: "1+x=3-y",
        },
        {
          pic: tilesEq([...T("x", 1, { color: C.green }), ...T("y", 1, { color: C.green })], T("1", 2, { color: C.green })),
          say: "Move $y$ to the left and 1 to the right: $x+y=2$. Answer (A).",
          tex: "x+y=3-1=2",
        },
      ],
    },
    {
      n: 2,
      q: "Men make up $\\frac{7}{12}$ of the participants at a conference, and women make up the rest. How many men take part in the conference if the number of women taking part is 30?",
      options: ["28", "35", "42", "48", "56"],
      answer: 2,
      topic: "fractions, bar model",
      steps: [
        {
          pic: bars([
            { name: "all", parts: [...Array.from({ length: 7 }, () => ({ size: 1, color: C.blue, label: "M" })), ...Array.from({ length: 5 }, () => ({ size: 1, color: C.orange, label: "W" }))], under: "women: 5 parts = 30" },
          ]),
          say: "Of 12 parts, 7 are men. The other 5 parts are women, that is 30 people.",
          tex: "1-\\frac{7}{12}=\\frac{5}{12}",
        },
        {
          pic: bars([
            { name: "all", parts: [...Array.from({ length: 7 }, () => ({ size: 1, color: C.green, label: "6" })), ...Array.from({ length: 5 }, () => ({ size: 1, color: C.orange, label: "6" }))], under: "men: 7 · 6 = 42" },
          ]),
          say: "One part = 30 : 5 = 6. Men: 7 parts = 42. Answer (C).",
          tex: "30:5=6,\\quad 7\\cdot 6=42",
        },
      ],
    },
    {
      n: 3,
      q: "Three statements, I, II and III, are made about natural numbers $m$ and $n$. Which of them is necessarily true?\n\nI. If $m$ is a multiple of 5 and $n$ is a multiple of 10, then $m+n$ is a multiple of 5.\nII. If $m$ is a multiple of 5 and $n$ is a multiple of 10, then $m+n$ is a multiple of 15.\nIII. If $m$ is a multiple of 5 and $n$ is a multiple of 10, then $m+n$ is a multiple of 50.\n\nReminder: a natural number $p$ is called a multiple of a natural number $q$ if $p$ is divisible by $q$ with no remainder.",
      options: ["only I", "only II", "only III", "only I and II", "only I and III"],
      answer: 0,
      topic: "multiples",
      steps: [
        {
          pic: bars([
            { name: "m = 15", parts: Array.from({ length: 3 }, () => ({ size: 5, color: C.blue, label: "5" })) },
            { name: "n = 20", parts: Array.from({ length: 4 }, () => ({ size: 5, color: C.orange, label: "5" })) },
            { name: "m + n", parts: Array.from({ length: 7 }, () => ({ size: 5, color: C.green, label: "5" })), under: "made entirely of 5s" },
          ]),
          say: "$m$ is made of 5s. $n$ is made of 10s, so it is made of 5s too. The sum is also made of 5s: I is always true.",
          tex: "m+n=5a+10b=5(a+2b)",
        },
        {
          pic: checkTable(
            ["m", "n", "m+n", "mult. of 5?", "mult. of 15?", "mult. of 50?"],
            [
              ["5", "10", "15", "✓", "✓", "✗"],
              ["5", "20", "25", "✓", "✗", "✗"],
            ],
            { colW: [60, 60, 70, 90, 90, 90] },
          ),
          say: "One example is enough to break a statement. 25 is a multiple of neither 15 nor 50. II and III are false. Answer (A).",
        },
      ],
    },
    {
      n: 4,
      q: "The mass of planet A is 500 times less than the mass of planet B. What percentage of the mass of planet B is the mass of planet A?",
      options: ["0.05 %", "0.1 %", "0.2 %", "0.5 %", "0.8 %"],
      answer: 2,
      topic: "percentages",
      steps: [
        {
          pic: percentGrid(),
          say: "B holds 500 A's. 1 % of B (one cell of 100) = 5 A's, so one A = a fifth of 1 %.",
          tex: "\\frac{1}{500}\\cdot 100\\%=\\frac{100}{500}\\%=0{,}2\\%",
        },
        {
          pic: numberLine({ from: 0, to: 1, step: 0.1, marks: [{ x: 0.2, color: C.green, above: "A = 0.2 %" }] }),
          say: "A is 0.2 % of B. Answer (C).",
        },
      ],
    },
    {
      n: 5,
      q: "The chart shows the ratio of the numbers of registered voters in three polling districts, A, B and C. Using the chart, find how many more voters are registered in district B than in district C, if 1200 voters are registered in district A.",
      fig: gridChart({ labels: ["District A", "District B", "District C"], values: [4, 7, 2], max: 8 }),
      options: ["by 1300", "by 1400", "by 1500", "by 1800", "by 2000"],
      answer: 2,
      topic: "chart, ratio",
      steps: [
        {
          pic: gridChart({ labels: ["District A", "District B", "District C"], values: [4, 7, 2], max: 8, cell: (i) => (i === 0 ? { color: C.orange, text: "300" } : { color: C.blue }) }),
          say: "Cut the columns into grid cells: A = 4 cells, B = 7, C = 2. A's 4 cells = 1200, so one cell = 300.",
          tex: "1200:4=300",
        },
        {
          pic: gridChart({
            labels: ["District A", "District B", "District C"],
            values: [4, 7, 2],
            max: 8,
            cell: (i, k) => (i === 1 && k >= 2 ? { color: C.green, text: "300" } : { color: C.grey }),
            extra: (cx, sy) => ln(cx(1), sy(2), cx(2) + 20, sy(2), C.red, 2, true),
          }),
          say: "B has 7 − 2 = 5 more cells than C (green): 5 · 300 = 1500. Answer (C).",
          tex: "(7-2)\\cdot 300=1500",
        },
      ],
    },
    {
      n: 6,
      q: "How many three-digit natural numbers are there in which every digit is the square of some integer?",
      options: ["6", "12", "18", "36", "48"],
      answer: 4,
      topic: "combinatorics",
      steps: [
        {
          pic: digitRow(),
          say: "The only digits that are perfect squares are 0, 1, 4 and 9.",
        },
        {
          pic: digitSlots(),
          say: "The first digit cannot be 0 (3 choices). The other two have 4 choices each. Answer (E).",
          tex: "3\\cdot 4\\cdot 4=48",
        },
      ],
    },
    {
      n: 7,
      q: "Three boxes held equal numbers of sweets. The number of sweets in each box was not more than 100.\nIt is known that:\n• the sweets in the first box were shared out fully and equally by Ana, Andro and Eka;\n• the sweets in the second box were shared out fully and equally by Dimitri, Mariam, Giorgi and Otar;\n• the sweets in the third box were shared out fully and equally by Sopho, Vazha, Kote, Neli and Maka.\nAfter the sharing, how many sweets did Ana, Dimitri and Sopho get in total?\n\nNote: all the sweets in the boxes are the same, and none were broken up during the sharing.",
      fig: svgOf(
        540,
        206,
        [
          ["Ana", "Andro", "Eka"],
          ["Dimitri", "Mariam", "Giorgi", "Otar"],
          ["Sopho", "Vazha", "Kote", "Neli", "Maka"],
        ]
          .map(
            (names, i) =>
              box(70 + i * 180, 8, 40, 36, C.red, "#ffe3e3", 2) + ln(90 + i * 180, 8, 90 + i * 180, 44, C.red, 4) +
              txt(90 + i * 180, 58, "shared out fully", C.ink, 12, "middle", 400) + txt(90 + i * 180, 76, "and equally by:", C.ink, 12, "middle", 400) +
              names.map((n, k) => txt(90 + i * 180, 98 + k * 21, n, C.ink, 13, "middle", k === 0 ? 700 : 400)).join(""),
          )
          .join(""),
      ),
      options: ["25", "32", "40", "47", "63"],
      answer: 3,
      topic: "divisibility, LCM",
      steps: [
        {
          pic: numberLine({ from: 0, to: 120, step: 10, spans: [{ a: 0, b: 100, color: C.blue, label: "up to 100" }], marks: [{ x: 60, color: C.green, above: "60" }, { x: 120, color: C.red, above: "120" }] }),
          say: "Each box holds the same number. It divides by 3, by 4 and by 5, so it is a multiple of 60. Up to 100, the only one is 60.",
          tex: "\\text{LCM}(3,4,5)=60",
        },
        {
          pic: bars([
            { name: "Ana", parts: [{ size: 20, color: C.green, label: "20" }, ...Array.from({ length: 2 }, () => ({ size: 20, color: C.grey, label: "20" }))] },
            { name: "Dimitri", parts: [{ size: 15, color: C.green, label: "15" }, ...Array.from({ length: 3 }, () => ({ size: 15, color: C.grey, label: "15" }))] },
            { name: "Sopho", parts: [{ size: 12, color: C.green, label: "12" }, ...Array.from({ length: 4 }, () => ({ size: 12, color: C.grey, label: "12" }))], under: "60 in each box" },
          ]),
          say: "Ana gets 60 : 3 = 20, Dimitri 60 : 4 = 15, Sopho 60 : 5 = 12. The total is 47. Answer (D).",
          tex: "20+15+12=47",
        },
      ],
    },
    {
      n: 8,
      q: "Four points, A, B, C and D, are given in a plane. It is known that:\n• the length of segment AB is 9 cm.\n• the length of segment BC is 3 cm.\n• the length of segment CD is 4 cm.\nWhich of the following can be true?\nI. The length of segment AD is 2 cm.\nII. The length of segment AD is 16 cm.\nIII. The length of segment AD is 17 cm.",
      options: ["only II", "only I and II", "only I and III", "only II and III", "each of them"],
      answer: 1,
      topic: "distances, inequalities",
      steps: [
        {
          pic: chain([0, 9, 12, 16], "AD = 9 + 3 + 4 = 16"),
          say: "D is farthest away when all three steps go the same way: AD = 16. II is possible.",
        },
        {
          pic: chain([0, 9, 6, 2], "AD = 9 − 3 − 4 = 2"),
          say: "D is nearest when BC and CD turn back towards A: AD = 2. I is possible.",
        },
        {
          pic: numberLine({ from: 0, to: 18, step: 1, spans: [{ a: 2, b: 16, color: C.green, label: "AD can be" }], marks: [{ x: 2, color: C.green, label: "2" }, { x: 16, color: C.green, label: "16" }, { x: 17, color: C.red, label: "17" }] }),
          say: "AD is from 2 to 16. 17 > 9 + 3 + 4, so III is impossible. Answer (B).",
          tex: "AD\\le AB+BC+CD=16",
        },
      ],
    },
    {
      n: 9,
      q: "The drawing is a sketch of three straight roads, a, b and c. Roads a and b cross at junction O, and road c crosses roads a and b at junctions A and B respectively. It is known that roads a and b are at right angles to each other, and junctions A and B are 3 kilometres and 4 kilometres from junction O respectively.\nHow far is junction O from road c?\n\nNote: the widths of the roads are not taken into account.",
      fig: roads({}),
      options: ["1 kilometre and 750 metres", "1 kilometre and 800 metres", "2 kilometres and 100 metres", "2 kilometres and 180 metres", "2 kilometres and 400 metres"],
      answer: 4,
      topic: "Pythagorean theorem, area",
      steps: [
        {
          pic: roads({ tri: true }),
          say: "AOB is a right triangle with legs 3 and 4. The hypotenuse is AB = 5 km.",
          tex: "AB=\\sqrt{3^2+4^2}=5",
        },
        {
          pic: roads({ tri: true, h: true }),
          say: "Find the triangle's area two ways: from the legs, and from the height to AB. The height = 2.4 km = 2 km and 400 m. Answer (E).",
          tex: "\\tfrac12\\cdot 3\\cdot 4=\\tfrac12\\cdot 5\\cdot h\\Rightarrow h=\\tfrac{12}{5}=2{,}4",
        },
      ],
    },
    {
      n: 10,
      q: "A purse holds only 20-tetri and 50-tetri coins. There are 3 more 20-tetri coins than 50-tetri coins. How many coins are in the purse in total if their total value is 4 GEL 80 tetri?",
      options: ["12", "13", "14", "15", "16"],
      answer: 3,
      topic: "word problem",
      steps: [
        {
          pic: bars([{ name: "480 tetri", parts: [...Array.from({ length: 3 }, () => ({ size: 20, color: C.orange, label: "20" })), { size: 420, color: C.blue, label: "pairs: 420", hatch: true }] }], { nameW: 90, w: 640 }),
          say: "Set aside the 3 extra 20-tetri coins (60 tetri). The remaining 420 tetri is in pairs: one 20 + one 50.",
          tex: "480-3\\cdot 20=420",
        },
        {
          pic: bars([{ name: "480 tetri", parts: [...Array.from({ length: 3 }, () => ({ size: 20, color: C.orange, label: "20" })), ...Array.from({ length: 6 }, () => ({ size: 70, color: C.green, label: "20+50" }))] }], { nameW: 90, w: 640 }),
          say: "A pair = 70 tetri, and 420 : 70 = 6 pairs. Coins: 6 + 6 + 3 = 15. Answer (D).",
          tex: "420:70=6,\\quad 2\\cdot 6+3=15",
        },
      ],
    },
    {
      n: 11,
      q: "On a facade with an area of 100 m², three squares with areas 16 m², 4 m² and 1 m² were drawn in any position. Then all three squares drawn on the facade were painted blue, and the rest of the facade yellow (the drawings below show one possible arrangement of the squares on the facade, before and after painting).\nWhich of the following cannot be the area of the yellow part of the facade for any possible arrangement of the squares?\nI. 74 m²\nII. 80 m²\nIII. 84 m²",
      fig: (() => {
        const sq = [
          { x: 2.2, y: 4.6, s: 4, rot: -8 },
          { x: 4.9, y: 3.3, s: 2, rot: 45 },
          { x: 3.6, y: 6.1, s: 1, rot: 30 },
        ];
        return svgOf(370, 168, `<g transform="translate(4,4)">${facade(sq, false)}</g><g transform="translate(200,4)">${facade(sq, true)}</g>`);
      })(),
      options: ["only I", "only II", "only III", "only I and II", "only I and III"],
      answer: 0,
      topic: "area, bounds",
      steps: [
        {
          pic: svgOf(
            430,
            226,
            `<g transform="translate(10,4)">${facade([{ x: 1, y: 1, s: 4 }, { x: 1.5, y: 1.5, s: 2 }, { x: 3.5, y: 3.5, s: 1 }], true, ["blue 16 (the least)", "yellow 100 − 16 = 84"])}</g>` +
              `<g transform="translate(250,4)">${facade([{ x: 1, y: 1, s: 4 }, { x: 6.5, y: 2, s: 2 }, { x: 3, y: 7, s: 1 }], true, ["blue 21 (the most)", "yellow 100 − 21 = 79"])}</g>`,
          ),
          say: "Blue is least when the small squares are inside the big one (16). It is most when they do not touch (21). Sliding the squares gives any area in between.",
          tex: "100-21=79\\le \\text{yellow}\\le 100-16=84",
        },
        {
          pic: numberLine({ from: 72, to: 86, step: 1, spans: [{ a: 79, b: 84, color: C.green, label: "possible" }], marks: [{ x: 74, color: C.red, label: "74" }, { x: 80, color: C.green, label: "80" }, { x: 84, color: C.green, label: "84" }] }),
          say: "80 and 84 are in the range, but 74 is not: yellow cannot be less than 79. Answer (A).",
        },
      ],
    },
    {
      n: 12,
      q: "A cube has a total surface area of 1.5 cm². Find the volume of this cube.",
      fig: svgOf(240, 200, cube(30, 58, 136)),
      options: ["$\\frac{1}{8}$ cm³", "$\\frac{1}{4}$ cm³", "$\\frac{1}{2}$ cm³", "2 cm³", "4 cm³"],
      answer: 0,
      topic: "surface area and volume of a cube",
      steps: [
        {
          pic: net(),
          say: "Unfold the cube: 6 equal squares, each $\\frac14$ cm², so the edge is 0.5 cm.",
        },
        {
          pic: svgOf(420, 200, cube(30, 58, 136, true) + txt(330, 80, "A 1 cm cube", C.ink, 13) + txt(330, 102, "holds 8 of these", C.ink, 13) + tex("\\left(\\tfrac12\\right)^3=\\tfrac18", 330, 140, C.green)),
          say: "A cube with a 0.5 cm edge is an eighth of a 1 cm³ cube (green). Answer (A).",
          tex: "V=a^3=\\left(\\tfrac12\\right)^3=\\tfrac18\\ \\text{cm}^3",
        },
      ],
    },
    {
      n: 13,
      q: "Aircraft parts are made in four workshops of a factory, I, II, III and IV. The column chart shows the number of parts made in each workshop on one day.\nUsing the chart, find what percentage of the total number of parts made in all four workshops that day was made in workshop II alone.",
      fig: gridChart({ labels: ["Workshop I", "Workshop II", "Workshop III", "Workshop IV"], values: [5, 12, 4, 9], max: 13, nums: true, w: 480, h: 320 }),
      options: ["28 %", "30 %", "32 %", "36 %", "40 %"],
      answer: 4,
      topic: "chart, percentages",
      steps: [
        {
          pic: bars([{ name: "all four", parts: [{ size: 5, color: C.grey, label: "5" }, { size: 12, color: C.green, label: "II: 12" }, { size: 4, color: C.grey, label: "4" }, { size: 9, color: C.grey, label: "9" }], under: "total 5 + 12 + 4 + 9 = 30" }]),
          say: "Lay the columns end to end in one bar: 30 parts in total, 12 of them from workshop II.",
        },
        {
          pic: bars([
            { name: "parts", parts: [{ size: 12, color: C.green, label: "12" }, { size: 18, color: C.grey, label: "18" }] },
            { name: "percent", parts: [{ size: 12, color: C.green, label: "40 %" }, { size: 18, color: C.grey, label: "60 %" }] },
          ]),
          say: "12 out of 30 is the same as 4 out of 10, or 40 out of 100. Answer (E).",
          tex: "\\frac{12}{30}=\\frac{4}{10}=40\\%",
        },
      ],
    },
    {
      n: 14,
      q: "A car covered the distance between two points at a constant speed of 80 km/h. The drawing shows, in a rectangular coordinate system, the graph of the distance the car covered against time during this journey. One end of the graph is the origin, and the other end is point $A$.\nWhich of the following can be the coordinates of point $A$?",
      fig: distTime(),
      options: ["$A(10;8)$", "$A(10;12)$", "$A(12;8)$", "$A(12;16)$", "$A(15;12)$"],
      answer: 3,
      topic: "speed, graph",
      steps: [
        {
          pic: table(["time (min)", "distance (km)"], [["60", "80"], ["15", "20"], ["3", "4"], ["12", "16"]], { mark: (r) => (r === 3 ? C.green : undefined), colW: 130 }),
          say: "Time is in minutes: 80 km in 60 minutes, so 4 km every 3 minutes. In 12 minutes, 16 km.",
          tex: "80:60=\\tfrac43\\ \\text{km/min}",
        },
        {
          pic: distTime([
            { t: 10, d: 8, ok: false },
            { t: 10, d: 12, ok: false },
            { t: 12, d: 8, ok: false },
            { t: 12, d: 16, ok: true },
            { t: 15, d: 12, ok: false },
          ]),
          say: "Plot all five points: only (12; 16) lies on the 80 km/h line. Answer (D).",
          tex: "\\tfrac43\\cdot 12=16",
        },
      ],
    },
    {
      n: 15,
      q: "The drawing shows a straight road with two directions, called \"left\" and \"right\" for short (see the sketch).\nA tourist set off from point A on this road. First he walked 1 km along the road to the right, then 5 km to the left, and finally some distance to the right again, after which he was at point B, which is 2 km from point A.\nConsider the following two conditions:\nI. The distance the tourist walked over the whole trip is more than 7 km.\nII. The distance the tourist walked over the whole trip is less than 9 km.\nTo find the total distance the tourist walked over the whole trip,",
      fig: walkRoad(),
      options: [
        "condition I is sufficient, but condition II is not sufficient.",
        "condition II is sufficient, but condition I is not sufficient.",
        "conditions I and II together are sufficient, but neither one alone is sufficient.",
        "each condition alone is sufficient.",
        "conditions I and II together are not sufficient; more conditions are needed.",
      ],
      answer: 1,
      topic: "sufficiency, number line",
      steps: [
        {
          pic: walkRoad([-2, 2]),
          say: "Let A be 0. +1, then −5: the tourist is at −4. B is 2 km from A, so B = −2 (2 km more) or B = 2 (6 km more). The total is 8 or 12 km.",
        },
        {
          pic: numberLine({ from: 6, to: 13, step: 1, spans: [{ a: 7, b: 13, color: C.red, label: "I: more than 7" }], marks: [{ x: 8, color: C.red, label: "8" }, { x: 12, color: C.red, label: "12" }] }),
          say: "Both 8 and 12 satisfy condition I: the answer is not unique ✗.",
        },
        {
          pic: numberLine({ from: 6, to: 13, step: 1, spans: [{ a: 6, b: 9, color: C.green, label: "II: less than 9" }], marks: [{ x: 8, color: C.green, label: "8" }, { x: 12, color: C.red, label: "12", hollow: true }] }),
          say: "Only 8 satisfies condition II: the tourist walked 8 km ✓. Answer (B).",
        },
      ],
    },
    {
      n: 16,
      q: "A circle with centre $O$ and radius 2 cm touches three sides, $AB$, $BC$ and $AD$, of rectangle $ABCD$ (see the drawing). Point $O$ is joined by segments to each vertex of the rectangle.\nConsider the following two conditions:\nI. Angle $COD$ is $60^\\circ$.\nII. Angle $AOB$ is $90^\\circ$.\nTo find the area of the rectangle,",
      fig: svgOf(300, 210, rectO(30, 2 + 2 * Math.sqrt(3), 40, "fig")),
      options: [
        "condition I is sufficient, but condition II is not sufficient.",
        "condition II is sufficient, but condition I is not sufficient.",
        "conditions I and II together are sufficient, but neither one alone is sufficient.",
        "each condition alone is sufficient.",
        "conditions I and II together are not sufficient; more conditions are needed.",
      ],
      answer: 0,
      topic: "sufficiency, geometry",
      steps: [
        {
          pic: svgOf(300, 210, rectO(30, 2 + 2 * Math.sqrt(3), 40, "diam")),
          say: "The circle touches AD and BC, so the width AB = the diameter = 4 cm. Only the length AD is unknown.",
        },
        {
          pic: svgOf(300, 210, rectO(30, 2 + 2 * Math.sqrt(3), 40, "cod")),
          say: "I: COD is isosceles (OC = OD) with a 60° angle, so it is equilateral with side CD = 4. Its height is $2\\sqrt3$, so AD = $2+2\\sqrt3$ ✓.",
          tex: "S=4\\cdot(2+2\\sqrt3)",
        },
        {
          pic: svgOf(540, 210, rectO(30, 4.5, 34, "aob") + rectO(250, 7, 34, "aob")),
          say: "II: AOB is always a right angle (O is 2 cm from both sides), however long the rectangle is ✗. Answer (A).",
        },
      ],
    },
    {
      n: 17,
      q: "There are balls in two boxes. The second box holds at least 50 balls. Consider the following two conditions about them:\nI. The first box holds 150 balls in total.\nII. If we move 50 balls from the second box to the first, both boxes will hold the same number of balls.\nTo find how many more balls the second box holds than the first,",
      options: [
        "condition I is sufficient, but condition II is not sufficient.",
        "condition II is sufficient, but condition I is not sufficient.",
        "conditions I and II together are sufficient, but neither one alone is sufficient.",
        "each condition alone is sufficient.",
        "conditions I and II together are not sufficient; more conditions are needed.",
      ],
      answer: 1,
      topic: "sufficiency",
      steps: [
        {
          pic: bars([
            { name: "box I", parts: [{ size: 150, color: C.blue, label: "150" }] },
            { name: "box II", parts: [{ size: 220, color: C.red, label: "? (any)", hatch: true }] },
          ]),
          say: "I: we know the first box has 150, but nothing about the second. The difference is unknown ✗.",
        },
        {
          pic: bars([
            { name: "box I", parts: [{ size: 100, color: C.blue, label: "x" }] },
            { name: "box II", parts: [{ size: 100, color: C.blue, label: "x" }, { size: 40, color: C.orange, label: "50" }, { size: 40, color: C.green, label: "50" }], under: "II − I = 50 + 50 = 100" },
          ]),
          say: "II: moving the orange 50 makes the boxes equal. So the second box has 50 + 50 = 100 more ✓. Answer (B).",
          tex: "y-50=x+50\\Rightarrow y-x=100",
        },
      ],
    },
    {
      n: 18,
      q: "Non-zero numbers $a$, $b$ and $c$ are such that $\\frac{b}{a}=\\frac{c}{b}$.\nA statement about them is given with two fragments missing:\n\"If ----------, then ----------.\"\nFrom the following three fragments:\n(1) $a>0$\n(2) $b>1$\n(3) $c>2$\nchoose two and put them in the gaps so that the resulting statement is true.",
      options: ["$(1)\\to(2)$", "$(2)\\to(1)$", "$(1)\\to(3)$", "$(3)\\to(1)$", "$(2)\\to(3)$"],
      answer: 3,
      topic: "inequalities, logic",
      steps: [
        {
          pic: checkTable(["a", "c", "a · c = b² > 0 ?"], [["+", "+", "✓"], ["−", "−", "✓"], ["+", "−", "✗"], ["−", "+", "✗"]], { colW: [70, 70, 170] }),
          say: "Cross-multiplying gives $b^2=ac$. $b^2$ is positive, so $a$ and $c$ always have the same sign.",
          tex: "\\frac{b}{a}=\\frac{c}{b}\\Rightarrow ac=b^2>0",
        },
        {
          pic: checkTable(
            ["", "example (a; b; c)", "true?"],
            [
              ["(1) → (2)", "(1; 1; 1)", "✗"],
              ["(2) → (1)", "(−1; 2; −4)", "✗"],
              ["(1) → (3)", "(1; 1; 1)", "✗"],
              ["(3) → (1)", "c > 0 ⇒ a > 0", "✓"],
              ["(2) → (3)", "(−1; 2; −4)", "✗"],
            ],
            { colW: [100, 170, 100], mark: (r) => (r === 3 ? C.green : undefined) },
          ),
          say: "One example breaks each of four options. $c>2$ means $c>0$, so $a$ is positive too: (3)→(1) is always true. Answer (D).",
        },
      ],
    },
    {
      n: 19,
      q: "A rectangular coordinate system $OXY$ is given in a plane, and point $A$ with coordinates $x=1$ and $y=2$ is marked.\nWhich two of the following four conditions, I, II, III and IV, are sufficient to find the coordinates of a point $P$ in the same plane?\nI. Point $P$ is at a distance of 1 unit from point $A$.\nII. The sum of the coordinates of point $P$ is 2.\nIII. Point $P$ does not lie on the $OX$ axis.\nIV. Point $P$ lies on one of the coordinate axes.",
      fig: plane({ x: [0, 3], y: [0, 3], ux: 60 }, (sx, sy) => dotAt(sx(1), sy(2), C.blue, 4) + txt(sx(1) + 10, sy(2), "A(1;2)", C.ink, 14, "start", 400)),
      options: ["I and II", "I and IV", "II and III", "II and IV", "III and IV"],
      answer: 1,
      topic: "coordinates, sufficiency",
      steps: [
        {
          pic: plane19((sx, sy) => circle19(sx, sy, C.blue) + line19(sx, sy) + dotAt(sx(0), sy(2), C.red, 6) + dotAt(sx(1), sy(1), C.red, 6) + dotAt(sx(2), sy(0), C.red, 6)),
          say: "I is a circle (1 from A), II is the line $x+y=2$. They cross at two points, $(0;2)$ and $(1;1)$ ✗. II and IV: $(2;0)$ and $(0;2)$, again two ✗.",
        },
        {
          pic: checkTable(
            ["pair", "places for P", ""],
            [
              ["I and II", "2", "✗"],
              ["I and IV", "1: (0; 2)", "✓"],
              ["II and III", "infinitely many", "✗"],
              ["II and IV", "2: (2; 0), (0; 2)", "✗"],
              ["III and IV", "infinitely many (OY axis)", "✗"],
            ],
            { colW: [110, 190, 60], mark: (r) => (r === 1 ? C.green : undefined) },
          ),
          say: "Pairs with III leave infinitely many points. Only one pair gives a single answer.",
        },
        {
          pic: plane19((sx, sy) => circle19(sx, sy, C.blue) + ln(sx(0), sy(-1), sx(0), sy(4), C.orange, 3) + ln(sx(-1), sy(0), sx(4), sy(0), C.orange, 3) + dotAt(sx(0), sy(2), C.green, 7) + txt(sx(0) - 10, sy(2) - 14, "P(0;2)", C.green, 13, "end")),
          say: "I and IV: the circle touches the $OY$ axis only at $(0;2)$ and does not reach $OX$ (A is 2 from it). P is unique ✓. Answer (B).",
        },
      ],
    },
  ],
};
