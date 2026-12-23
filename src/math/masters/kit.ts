// The master's exam papers (NAEC 2025): what an item is, and the few pictures its worked solution is drawn with.
// The items are the exam's own, in Georgian, the language it is sat in; the solution leads with a picture and says
// one short line under it. Pictures are plain SVG built here or with chart.ts, or a Logic tool picture (a spec).
import { arrow, C, esc, FONT, r2, texAt, wrap } from "../chart";
import type { RenderedSvg } from "../latex";
import type { LogicSpec } from "../logic";

/** A picture: SVG drawn here, or a Logic tool spec the page draws in the reader's language. */
export type Pic = RenderedSvg | { logic: LogicSpec };

/**
 * One step of a solution: the picture first, then one short line, then (if it helps) the sum as TeX. A reading item's
 * step can quote its text: paragraph `para` (0-based) of the item's passage, with `mark` (words copied exactly from it)
 * highlighted, so the evidence is seen where it stands.
 */
export type Step = { pic?: Pic; say: string; tex?: string; quote?: { para: number; mark: string } };

/** A reading passage as printed: a title (ტექსტი №1) and its paragraphs, numbered ones keeping their I, II, … */
export type Passage = { title: string; paras: string[] };

export type ExamItem = {
  n: number;
  /** The question as printed; maths inside $…$ is TeX. */
  q: string;
  /** The paper's own drawing or chart, redrawn. */
  fig?: Pic;
  /** (ა) to (ე), maths inside $…$. */
  options: string[];
  /** 0 = (ა) … 4 = (ე). */
  answer: number;
  /** What the item tests, a few words (Georgian), shown as a tag. */
  topic: string;
  steps: Step[];
  /** A reading item: which of the paper's passages it asks about (0-based). */
  text?: number;
};

/**
 * A writing task: no options, the learner writes, then opens a guide (pictures of how to take the prompt apart and plan
 * the text, one step at a time), a model answer and a list to check their own text against.
 */
export type Essay = {
  n: number;
  /** The task's heading as printed, e.g. "დავალება I − მსჯელობის ანალიზი". */
  title: string;
  /** The passage or statement to write about. */
  prompt: string;
  /** What to do, as printed. */
  task: string;
  minWords: number;
  steps: Step[];
  model: string;
  check: string[];
};

export type PaperId = `${"quant" | "logic" | "read" | "write"}${1 | 2 | 3}`;
export type Paper = {
  id: PaperId;
  kind: "quant" | "logic" | "read" | "write";
  variant: 1 | 2 | 3;
  /** Written for Zeno in the exam's format, not an official NAEC paper. */
  own?: true;
  minutes: number;
  items: ExamItem[];
  texts?: Passage[];
  essays?: Essay[];
};

export const LETTERS = ["ა", "ბ", "გ", "დ", "ე"];
export const LETTERS_EN = ["A", "B", "C", "D", "E"];
export const lettersIn = (lang: string) => (lang === "en" ? LETTERS_EN : LETTERS);

export const svgOf = (w: number, h: number, body: string): RenderedSvg => ({
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
  width: w,
  height: h,
});

/** Plain text (no halo), for labels inside shapes. */
export const txt = (x: number, y: number, s: string, color: string = C.ink, size = 14, anchor = "middle", weight = 600) =>
  `<text x="${r2(x)}" y="${r2(y)}" ${FONT} font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" dominant-baseline="middle">${esc(s)}</text>`;

/** TeX placed in a picture, centred on (x, y). */
export const tex = (s: string, x: number, y: number, color?: string, scale = 1) => texAt(s, x, y, "middle", scale, color).svg;

const PALE: Record<string, string> = { [C.blue]: "#d0ebff", [C.red]: "#ffe3e3", [C.green]: "#d3f9d8", [C.orange]: "#ffe8cc", [C.purple]: "#f3d9fa", [C.grey]: "#e9ecef" };
/** The light fill that goes with one of chart.ts's colours. */
export const pale = (color: string) => PALE[color] ?? "#f1f3f5";

export type Mark = { x: number; label?: string; color?: string; hollow?: boolean; above?: string };

/**
 * A number line from `from` to `to` with a tick at every `step`, marks (a dot with a label under it and a word above),
 * and spans shaded between two values.
 */
export function numberLine(o: { from: number; to: number; step?: number; marks?: Mark[]; spans?: { a: number; b: number; color: string; label?: string }[]; w?: number }): RenderedSvg {
  const w = o.w ?? 560;
  const [left, right, y] = [30, w - 30, 62];
  const sx = (v: number) => left + ((v - o.from) / (o.to - o.from)) * (right - left);
  let body = "";
  for (const s of o.spans ?? []) {
    body += `<rect x="${r2(sx(s.a))}" y="${y - 12}" width="${r2(sx(s.b) - sx(s.a))}" height="24" rx="4" fill="${pale(s.color)}" stroke="${s.color}"/>`;
    if (s.label) body += txt((sx(s.a) + sx(s.b)) / 2, y - 24, s.label, s.color, 13);
  }
  body += `<line x1="${left - 12}" y1="${y}" x2="${right + 12}" y2="${y}" stroke="${C.ink}" stroke-width="2"/>`;
  const step = o.step ?? 1;
  for (let v = o.from; v <= o.to + 1e-9; v += step) {
    body += `<line x1="${r2(sx(v))}" y1="${y - 6}" x2="${r2(sx(v))}" y2="${y + 6}" stroke="${C.ink}" stroke-width="1.5"/>`;
    if (!(o.marks ?? []).some((m) => Math.abs(m.x - v) < 1e-9 && m.label !== undefined)) body += txt(sx(v), y + 20, String(+v.toFixed(6)), C.grey, 12, "middle", 400);
  }
  for (const m of o.marks ?? []) {
    const color = m.color ?? C.blue;
    body += `<circle cx="${r2(sx(m.x))}" cy="${y}" r="6" fill="${m.hollow ? "#ffffff" : color}" stroke="${color}" stroke-width="2.5"/>`;
    if (m.label !== undefined) body += m.label.includes("\\") ? tex(m.label, sx(m.x), y + 26, color) : txt(sx(m.x), y + 22, m.label, color, 14);
    if (m.above) body += m.above.includes("\\") ? tex(m.above, sx(m.x), y - 28, color) : txt(sx(m.x), y - 24, m.above, color, 13);
  }
  return svgOf(w, 100, body);
}

/**
 * A distance–time graph: lines through (time, distance) corners, marks with a label (a meeting, a point to test), the
 * axes' names in the reader's language.
 */
export function dtGraph(o: {
  tMax: number; dMax: number; tStep: number; dStep: number; time: string; dist: string;
  lines: { pts: [number, number][]; color: string; label?: string }[]; marks?: { t: number; d: number; color: string; label: string }[]; w?: number;
}): RenderedSvg {
  const w = o.w ?? 520;
  const [ox, oy, gw, gh] = [60, 250, w - 110, 220];
  const X = (t: number) => ox + (t / o.tMax) * gw;
  const Y = (d: number) => oy - (d / o.dMax) * gh;
  let body = "";
  for (let t = o.tStep; t <= o.tMax + 1e-9; t += o.tStep) body += `<line x1="${r2(X(t))}" y1="${oy}" x2="${r2(X(t))}" y2="${oy - gh}" stroke="#e9ecef"/>` + txt(X(t), oy + 14, String(t), C.grey, 12, "middle", 400);
  for (let d = o.dStep; d <= o.dMax + 1e-9; d += o.dStep) body += `<line x1="${ox}" y1="${r2(Y(d))}" x2="${ox + gw}" y2="${r2(Y(d))}" stroke="#e9ecef"/>` + txt(ox - 8, Y(d), String(d), C.grey, 12, "end", 400);
  body += arrow(ox, oy, ox + gw + 20, oy, C.ink, 1.6) + arrow(ox, oy, ox, oy - gh - 16, C.ink, 1.6);
  body += txt(ox + gw + 20, oy + 32, o.time, C.ink, 13, "end", 400) + txt(ox + 8, oy - gh - 14, o.dist, C.ink, 13, "start", 400);
  for (const l of o.lines) {
    body += `<polyline points="${l.pts.map(([t, d]) => `${r2(X(t))},${r2(Y(d))}`).join(" ")}" fill="none" stroke="${l.color}" stroke-width="3" stroke-linejoin="round"/>`;
    const [t, d] = l.pts[l.pts.length - 1];
    // Near the right edge the label goes to the left of the end, so it stays in the picture.
    if (l.label) body += X(t) > w - 120 ? txt(X(t) - 6, Y(d) - 12, l.label, l.color, 13, "end") : txt(X(t) + 6, Y(d) - 12, l.label, l.color, 13, "start");
  }
  for (const m of o.marks ?? []) body += `<circle cx="${r2(X(m.t))}" cy="${r2(Y(m.d))}" r="7" fill="none" stroke="${m.color}" stroke-width="3"/>` + txt(X(m.t) + 12, Y(m.d) + 18, m.label, m.color, 13, "start");
  return svgOf(w, 290, body);
}

export type BarPart = { size: number; label?: string; color?: string; hatch?: boolean };

/**
 * A bar model: rows of parts drawn to one scale (the longest row fills the width), each part labelled inside, a word
 * before the row and a brace label under the whole row if given.
 */
export function bars(rows: { name?: string; parts: BarPart[]; under?: string }[], o: { w?: number; nameW?: number } = {}): RenderedSvg {
  const w = o.w ?? 560;
  const nameW = rows.some((r) => r.name) ? (o.nameW ?? 110) : 10;
  const total = Math.max(...rows.map((r) => r.parts.reduce((s, p) => s + p.size, 0)));
  const unit = (w - nameW - 20) / total;
  const rowH = 40;
  let body = "";
  let y = 14;
  for (const r of rows) {
    if (r.name) body += txt(nameW - 10, y + rowH / 2, r.name, C.ink, 13, "end");
    let x = nameW;
    for (const p of r.parts) {
      const color = p.color ?? C.blue;
      const pw = p.size * unit;
      body += `<rect x="${r2(x)}" y="${y}" width="${r2(pw)}" height="${rowH}" fill="${p.hatch ? "#ffffff" : pale(color)}" stroke="${color}" stroke-width="2"${p.hatch ? ` stroke-dasharray="5 4"` : ""}/>`;
      if (p.label) body += p.label.includes("\\") || p.label.includes("^") ? tex(p.label, x + pw / 2, y + rowH / 2, color) : txt(x + pw / 2, y + rowH / 2, p.label, color, 14);
      x += pw;
    }
    if (r.under) {
      const x1 = x;
      body += `<path d="M${nameW},${y + rowH + 6} q0,8 8,8 H${r2(x1 - 8)} q8,0 8,-8" fill="none" stroke="${C.grey}" stroke-width="1.5"/>`;
      body += r.under.includes("\\") ? tex(r.under, (nameW + x1) / 2, y + rowH + 28, C.ink) : txt((nameW + x1) / 2, y + rowH + 28, r.under, C.ink, 13);
      y += 30;
    }
    y += rowH + 14;
  }
  return svgOf(w, y + 4, body);
}

/** Two overlapping sets with the count (or a word) in each region and the set names above. */
export function venn(o: { a: string; b: string; onlyA: string; both: string; onlyB: string; outside?: string; w?: number }): RenderedSvg {
  const w = o.w ?? 420;
  const [cy, r] = [110, 80];
  const [ax, bx] = [w / 2 - 55, w / 2 + 55];
  let body = `<rect x="4" y="4" width="${w - 8}" height="212" rx="10" fill="#ffffff" stroke="${C.grey}"/>`;
  body += `<circle cx="${ax}" cy="${cy}" r="${r}" fill="${C.blue}" fill-opacity="0.15" stroke="${C.blue}" stroke-width="2.5"/>`;
  body += `<circle cx="${bx}" cy="${cy}" r="${r}" fill="${C.orange}" fill-opacity="0.15" stroke="${C.orange}" stroke-width="2.5"/>`;
  body += txt(ax - 30, 22, o.a, C.blue, 14) + txt(bx + 30, 22, o.b, C.orange, 14);
  body += txt(ax - 38, cy, o.onlyA, C.blue, 18) + txt(w / 2, cy, o.both, C.purple, 18) + txt(bx + 38, cy, o.onlyB, C.orange, 18);
  if (o.outside) body += txt(w - 40, 196, o.outside, C.grey, 15);
  return svgOf(w, 220, body);
}

/** A column chart: one column per label, the value on top, chosen columns in another colour. */
export function columns(o: { labels: string[]; values: number[]; max?: number; mark?: (i: number) => string | undefined; yName?: string; w?: number; h?: number }): RenderedSvg {
  const w = o.w ?? 560;
  const h = o.h ?? 240;
  const [left, top, bottom] = [40, 20, h - 34];
  const max = o.max ?? Math.max(...o.values);
  const slot = (w - left - 10) / o.labels.length;
  const sy = (v: number) => bottom - (v / max) * (bottom - top);
  let body = `<line x1="${left}" y1="${bottom}" x2="${w - 6}" y2="${bottom}" stroke="${C.ink}" stroke-width="1.5"/><line x1="${left}" y1="${top - 8}" x2="${left}" y2="${bottom}" stroke="${C.ink}" stroke-width="1.5"/>`;
  if (o.yName) body += txt(left + 4, top - 12, o.yName, C.grey, 11, "start", 400);
  o.values.forEach((v, i) => {
    const color = o.mark?.(i) ?? C.blue;
    const x = left + i * slot + slot * 0.18;
    body += `<rect x="${r2(x)}" y="${r2(sy(v))}" width="${r2(slot * 0.64)}" height="${r2(bottom - sy(v))}" fill="${pale(color)}" stroke="${color}" stroke-width="2"/>`;
    body += txt(x + slot * 0.32, sy(v) - 10, String(v), color, 13);
    body += txt(left + i * slot + slot / 2, bottom + 16, o.labels[i], C.ink, 11, "middle", 400);
  });
  return svgOf(w, h, body);
}

/** Rows of a small table: a header row, then the rows, a row picked out in a colour. */
export function table(head: string[], rows: string[][], o: { mark?: (r: number) => string | undefined; colW?: number } = {}): RenderedSvg {
  const colW = o.colW ?? 96;
  const rowH = 32;
  const w = head.length * colW + 8;
  let body = "";
  const cell = (r: number, c: number, s: string, color: string, fill: string) => {
    const [x, y] = [4 + c * colW, 4 + r * rowH];
    return `<rect x="${x}" y="${y}" width="${colW}" height="${rowH}" fill="${fill}" stroke="${C.grey}"/>` + (s.includes("\\") ? tex(s, x + colW / 2, y + rowH / 2, color) : txt(x + colW / 2, y + rowH / 2, s, color, 13));
  };
  head.forEach((s, c) => (body += cell(0, c, s, C.ink, "#f1f3f5")));
  rows.forEach((row, r) => {
    const color = o.mark?.(r);
    row.forEach((s, c) => (body += cell(r + 1, c, s, color ?? C.ink, color ? pale(color) : "#ffffff")));
  });
  return svgOf(w, (rows.length + 1) * rowH + 8, body);
}

export const LH = 18;
// wrap() counts Latin letter widths; one is about 0.55 of the font size.
export const linesOf = (s: string, w: number, size = 13) => wrap(s, Math.floor((w - 28) / (0.55 * size)));

export type Tone = "ok" | "bad" | "mid";
/** The options, one row each: the letter, why, and ✓ / ✗ / –. */
export function verdicts(rows: { l: string; text: string; tone: Tone }[], w = 560): RenderedSvg {
  let y = 4;
  let body = "";
  for (const r of rows) {
    const color = r.tone === "ok" ? C.green : r.tone === "bad" ? C.red : C.grey;
    const ls = linesOf(r.text, w - 96);
    const h = Math.max(36, 14 + ls.length * LH);
    body += `<rect x="4" y="${y}" width="${w - 8}" height="${h}" rx="6" fill="${r.tone === "ok" ? pale(C.green) : "#ffffff"}" stroke="${color}" stroke-width="${r.tone === "ok" ? 2.5 : 1.5}"/>`;
    body += txt(28, y + h / 2, `(${r.l})`, color, 14);
    ls.forEach((l, k) => (body += txt(54, y + (h - ls.length * LH) / 2 + LH / 2 + k * LH, l, C.ink, 13, "start", 500)));
    body += txt(w - 26, y + h / 2, r.tone === "ok" ? "✓" : r.tone === "bad" ? "✗" : "–", color, 20, "middle", 700);
    y += h + 6;
  }
  return svgOf(w, y, body);
}

/**
 * A passage's map: one box per paragraph with its label (I, II, … or ¶1) and what it does in a few words, the
 * paragraphs a step is about in colour, the rest grey; `link` draws an arrow from one paragraph to another with a word.
 */
export function paraMap(paras: { label: string; gist: string }[], o: { mark?: number[]; color?: string; links?: { from: number; to: number; word: string }[]; w?: number } = {}): RenderedSvg {
  const w = o.w ?? 560;
  const color = o.color ?? C.blue;
  const boxW = w - (o.links?.length ? 150 : 8);
  let y = 4;
  let body = "";
  const mids: number[] = [];
  paras.forEach((p, i) => {
    const on = o.mark?.includes(i);
    const c = on ? color : C.grey;
    const ls = linesOf(p.gist, boxW - 56);
    const h = Math.max(36, 14 + ls.length * LH);
    body += `<rect x="4" y="${y}" width="${boxW}" height="${h}" rx="6" fill="${on ? pale(color) : "#ffffff"}" stroke="${c}" stroke-width="${on ? 2.5 : 1.2}"/>`;
    body += txt(26, y + h / 2, p.label, c, 13, "middle", 700);
    ls.forEach((l, k) => (body += txt(50, y + (h - ls.length * LH) / 2 + LH / 2 + k * LH, l, on ? C.ink : C.grey, 13, "start", on ? 600 : 400)));
    mids.push(y + h / 2);
    y += h + 8;
  });
  (o.links ?? []).forEach((l, k) => {
    const x = boxW + 16 + k * 30;
    body += `<path d="M${boxW + 4},${r2(mids[l.from])} H${x} V${r2(mids[l.to])} H${boxW + 10}" fill="none" stroke="${C.purple}" stroke-width="2"/>`;
    body += arrow(x, mids[l.to], boxW + 6, mids[l.to], C.purple, 2);
    body += txt(x + 6, (mids[l.from] + mids[l.to]) / 2, l.word, C.purple, 12, "start", 600);
  });
  return svgOf(w, y, body);
}

export type Box = { text: string; color?: string; title?: string; f?: string; dashed?: boolean; mark?: "✓" | "✗" };
const boxH = (b: Box, w: number) => 14 + (b.title ? 20 : 0) + linesOf(b.text, w).length * LH + (b.f ? 32 : 0);

function boxAt(x: number, y: number, w: number, h: number, b: Box): string {
  const color = b.color ?? C.blue;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${pale(color)}" stroke="${color}" stroke-width="2"${b.dashed ? ` stroke-dasharray="6 4"` : ""}/>`;
  let cy = y + 9;
  if (b.title) (s += txt(x + 12, cy + 8, b.title, color, 12, "start", 700)), (cy += 20);
  for (const l of linesOf(b.text, w)) (s += txt(x + 12, cy + 8, l, C.ink, 13, "start", 500)), (cy += LH);
  if (b.f) s += tex(b.f, x + w / 2, cy + 15, color);
  if (b.mark) s += txt(x + w - 16, y + 15, b.mark, b.mark === "✓" ? C.green : C.red, 18, "middle", 700);
  return s;
}

/** Rows of boxes, top to bottom, an arrow (with a word beside it) leading into each row after the first. */
export function flow(rows: { boxes: Box[]; label?: string; color?: string }[], w = 560): RenderedSvg {
  let y = 4;
  let body = "";
  rows.forEach((r, i) => {
    if (i > 0) {
      const color = r.color ?? C.grey;
      body += arrow(w / 2, y + 2, w / 2, y + 26, color, 2.2);
      if (r.label) body += txt(w / 2 + 12, y + 14, r.label, color, 12, "start", 600);
      y += 32;
    }
    const gap = 14;
    const bw = (w - 8 - gap * (r.boxes.length - 1)) / r.boxes.length;
    const h = Math.max(...r.boxes.map((b) => boxH(b, bw)));
    r.boxes.forEach((b, k) => (body += boxAt(4 + k * (bw + gap), y, bw, h, b)));
    y += h + 2;
  });
  return svgOf(w, y + 4, body);
}

export { C };
