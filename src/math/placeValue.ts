// Base-ten blocks on a place-value mat (Thousands | Hundreds | Tens | Ones): layout, trading rules and SVG.
// Shared by the interactive mat (drag & drop) and the image placed on the board.
import type { RenderedSvg } from "./latex";

export type PVKind = "h" | "t" | "o"; // the blocks the sharing and division games use
export type MatKind = "th" | PVKind; // the mat adds the thousand cube
export const PV_KINDS: MatKind[] = ["th", "h", "t", "o"]; // left → right on the mat
export const PV_VALUE: Record<MatKind, number> = { th: 1000, h: 100, t: 10, o: 1 };
/** Max blocks per column (the mat's space). Thousands stop at 9: there is no ten-thousands column. */
export const PV_CAP: Record<MatKind, number> = { th: 9, h: 12, t: 30, o: 30 };

export type PlaceValueSpec = {
  type: "placeValue";
  th?: number; // absent on mats saved before the thousands column
  h: number;
  t: number;
  o: number;
  showTotal: boolean;
  labels?: string[]; // column titles in the UI language at insert time (three on mats without thousands)
};

export const PV_COLORS: Record<MatKind, { fill: string; stroke: string }> = {
  th: { fill: "#d0bfff", stroke: "#6741d9" },
  h: { fill: "#a5d8ff", stroke: "#1971c2" },
  t: { fill: "#b2f2bb", stroke: "#2f9e44" },
  o: { fill: "#ffd8a8", stroke: "#e8590c" },
};

/** Negative blocks (taking away): red, whatever their place, so a +1 and a −1 read as a pair that makes 0. */
export const PV_NEG = { fill: "#ffc9c9", stroke: "#e03131" };

// ---------- Blocks ----------

export const BLOCK: Record<MatKind, { w: number; h: number }> = {
  th: { w: 50, h: 50 }, // cube drawn in oblique projection, same footprint as a flat
  h: { w: 50, h: 50 }, // flat: 10 × 10 units of 5px (three fit across a column)
  t: { w: 8, h: 80 }, // rod: 1 × 10 units of 8px
  o: { w: 15, h: 15 }, // cube
};

const r2 = (v: number) => Math.round(v * 100) / 100;

/** The thousand cube: a 10 × 10 front face, with top and side faces shaded and ruled into tenths along the edges. */
function cubeSvg(c: { fill: string; stroke: string }): string {
  const { w } = BLOCK.th;
  const o = 0.75;
  const d = 12; // depth offset of the back faces
  const f = w - d - 2 * o; // front face side
  const x0 = o;
  const y0 = o + d;
  const pt = (x: number, y: number) => `${r2(x)},${r2(y)}`;
  const top = [pt(x0, y0), pt(x0 + d, o), pt(x0 + d + f, o), pt(x0 + f, y0)].join(" ");
  const side = [pt(x0 + f, y0), pt(x0 + f + d, o), pt(x0 + f + d, o + f), pt(x0 + f, y0 + f)].join(" ");
  const lines: string[] = [];
  for (let i = 1; i < 10; i++) {
    const u = (f * i) / 10;
    lines.push(`M${r2(x0 + u)},${r2(y0)}V${r2(y0 + f)}M${r2(x0)},${r2(y0 + u)}H${r2(x0 + f)}`); // front grid
    lines.push(`M${r2(x0 + u)},${r2(y0)}l${d},${-d}`); // top face, front to back
    lines.push(`M${r2(x0 + f)},${r2(y0 + u)}l${d},${-d}`); // side face, front to back
  }
  const face = `fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.5" stroke-linejoin="round"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">` +
    `<polygon points="${top}" ${face}/><polygon points="${top}" fill="#ffffff" opacity="0.4"/>` +
    `<polygon points="${side}" ${face}/><polygon points="${side}" fill="#000000" opacity="0.12"/>` +
    `<rect x="${x0}" y="${y0}" width="${r2(f)}" height="${r2(f)}" ${face}/>` +
    `<path d="${lines.join("")}" stroke="${c.stroke}" stroke-width="0.5" opacity="0.6"/>` +
    `</svg>`
  );
}

/** Standalone SVG for one block (also used inline by the interactive mat); `neg` draws the negative block. */
export function blockSvg(kind: MatKind, neg = false): string {
  const c = neg ? PV_NEG : PV_COLORS[kind];
  if (kind === "th") return cubeSvg(c);
  const { w, h } = BLOCK[kind];
  const lines: string[] = [];
  if (kind === "h") for (let i = 1; i < 10; i++) lines.push(`M${i * 5},0V50M0,${i * 5}H50`);
  if (kind === "t") for (let i = 1; i < 10; i++) lines.push(`M0,${i * 8}H8`);
  const grid = lines.length ? `<path d="${lines.join("")}" stroke="${c.stroke}" stroke-width="0.6" opacity="0.7"/>` : "";
  const shine = kind === "o" ? `<rect x="2.5" y="2.5" width="5" height="5" rx="1" fill="#ffffff" opacity="0.55"/>` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="${kind === "o" ? 2.5 : 1.5}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.5"/>` +
    grid +
    shine +
    `</svg>`
  );
}

// ---------- Layout ----------

export const COL_W = 196; // column width on the mat
export const COL_PAD = 12;

/** Top-left positions of n blocks inside a column's content area (width COL_W − 2·COL_PAD). */
export function blockPositions(kind: MatKind, n: number): { x: number; y: number }[] {
  const inner = COL_W - 2 * COL_PAD;
  return Array.from({ length: n }, (_, i) => {
    if (kind === "th" || kind === "h") {
      const x0 = (inner - (3 * 58 - 8)) / 2;
      return { x: x0 + (i % 3) * 58, y: Math.floor(i / 3) * 58 };
    }
    if (kind === "t") {
      // Two groups of five per row, split by a gap, so tens are counted in fives.
      const x0 = (inner - (10 * 12 - 4 + TEN_GAP)) / 2;
      return { x: x0 + (i % 10) * 12 + (i % 10 >= 5 ? TEN_GAP : 0), y: Math.floor(i / 10) * 90 };
    }
    // Ones sit in ten-frames (2 rows of 5), two frames per row, so tens are easy to spot.
    const f = Math.floor(i / 10);
    const r = Math.floor((i % 10) / 5);
    const c = i % 5;
    const x0 = (inner - (2 * 80 + 12)) / 2;
    return { x: x0 + (f % 2) * 92 + c * 16, y: Math.floor(f / 2) * 44 + r * 16 };
  });
}

const TEN_GAP = 12; // extra space between the 5th and 6th rod of a row

/** Dashed dividers between the two groups of five in each row of ten-rods that reaches a 6th rod. */
export function tenDividers(n: number): { x: number; y: number; h: number }[] {
  const pos = blockPositions("t", n);
  const out: { x: number; y: number; h: number }[] = [];
  for (let i = 5; i < n; i += 10) out.push({ x: pos[i].x - (4 + TEN_GAP) / 2, y: pos[i].y - 2, h: BLOCK.t.h + 4 });
  return out;
}

/** Height a column's blocks need. */
export function columnHeight(kind: MatKind, n: number): number {
  if (n === 0) return 0;
  const pos = blockPositions(kind, Math.abs(n)); // a column below zero (subtract, then borrow) holds red blocks
  return Math.max(...pos.map((p) => p.y)) + BLOCK[kind].h;
}

export type Counts = { h: number; t: number; o: number };
export type MatCounts = Counts & { th: number };

/** A spec's block counts; mats saved before the thousands column have none. */
export const matCounts = (s: Counts & { th?: number }): MatCounts => ({ th: s.th ?? 0, h: s.h, t: s.t, o: s.o });

export const pvTotal = (s: Counts & { th?: number }) => (s.th ?? 0) * 1000 + s.h * 100 + s.t * 10 + s.o;

/** "125 = 100 + 10 + 15" — shows un-regrouped columns honestly, and a column below zero as "25 = 30 − 5". */
export function expanded(s: Counts & { th?: number }): string {
  const parts = [(s.th ?? 0) * 1000, s.h * 100, s.t * 10, s.o].filter((v) => v !== 0);
  const total = pvTotal(s);
  const terms = parts.map((v, i) => (i === 0 ? String(v).replace("-", "−") : v < 0 ? `− ${-v}` : `+ ${v}`));
  return parts.length > 1 ? `${total} = ${terms.join(" ")}` : String(total).replace("-", "−");
}

// ---------- Trading rules ----------

export type DropResult = { counts: MatCounts; message?: "wrong" | "need10" | "full" };

const idx = (k: MatKind) => PV_KINDS.indexOf(k);

/**
 * Applies a drop. `from` is where the block came from; `to` is the column it was dropped on
 * (null = off the mat). Rules: tray → own column adds; mat → off the mat removes;
 * mat → next column right breaks 1 into 10; mat → next column left regroups 10 into 1.
 */
export function applyDrop(counts: MatCounts, kind: MatKind, from: "tray" | "mat", to: MatKind | null): DropResult {
  const c = { ...counts };
  if (from === "tray") {
    if (to === null) return { counts: c };
    if (to !== kind) return { counts: c, message: "wrong" };
    if (c[kind] >= PV_CAP[kind]) return { counts: c, message: "full" };
    c[kind]++;
    return { counts: c };
  }
  if (to === null) {
    c[kind]--;
    return { counts: c };
  }
  if (to === kind) return { counts: c };
  const d = idx(to) - idx(kind);
  if (d === 1) return breakDown(c, kind);
  if (d === -1) return regroup(c, kind);
  return { counts: c, message: "wrong" };
}

/** 1 block → 10 of the next smaller kind. */
export function breakDown(counts: MatCounts, kind: MatKind): DropResult {
  const c = { ...counts };
  const lower = PV_KINDS[idx(kind) + 1];
  if (!lower || c[kind] < 1) return { counts: c };
  if (c[lower] + 10 > PV_CAP[lower]) return { counts: c, message: "full" };
  c[kind]--;
  c[lower] += 10;
  return { counts: c };
}

/** 10 blocks → 1 of the next bigger kind. */
export function regroup(counts: MatCounts, kind: MatKind): DropResult {
  const c = { ...counts };
  const higher = PV_KINDS[idx(kind) - 1];
  if (!higher) return { counts: c };
  if (c[kind] < 10) return { counts: c, message: "need10" };
  if (c[higher] + 1 > PV_CAP[higher]) return { counts: c, message: "full" };
  c[kind] -= 10;
  c[higher]++;
  return { counts: c };
}

// ---------- Adding and taking away with blocks ----------

export type PVOp = "add" | "sub";
/**
 * An exercise on the mat: a's blocks start on the mat, and the zone under each column holds b's blocks still to move
 * up: positive when adding, negative when taking away (a negative block cancels one positive block of its place).
 * Trading on the mat works as always. `late` takes away first and borrows later (vinculum digits): a negative block
 * with nothing to cancel goes onto the mat anyway, so 52 − 27 reads 3 tens and −5 ones until 1 ten is broken.
 * `neg` counts those blocks per column, so the pairs they make with the borrowed blocks stay visible.
 */
export type BlockSum = { op: PVOp; a: number; b: number; zone: MatCounts; late: boolean; neg: MatCounts };
export type SumVerdict = "correct" | "placeAll" | "takeExact" | "negative" | "regroup" | "restart";
export const SUM_MAX = 999;

/** n as one block per unit of each digit: 1234 → 1 thousand, 2 hundreds, 3 tens, 4 ones. */
export const placeDigits = (n: number): MatCounts => ({ th: Math.floor(n / 1000) % 10, h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, o: n % 10 });

export const sumAnswer = (s: { op: PVOp; a: number; b: number }) => (s.op === "add" ? s.a + s.b : s.a - s.b);

/** Whole numbers up to SUM_MAX, and never taking away more than there is. */
export const validSum = (op: PVOp, a: number, b: number) =>
  [a, b].every((n) => Number.isInteger(n) && n >= 0 && n <= SUM_MAX) && (op === "add" || b <= a);

/** Two- and three-digit numbers; a difference takes away at most a. */
export function randomSum(op: PVOp, rnd: () => number = Math.random): { a: number; b: number } {
  const a = 10 + Math.floor(rnd() * (SUM_MAX - 9));
  const b = op === "add" ? 10 + Math.floor(rnd() * (SUM_MAX - 9)) : 1 + Math.floor(rnd() * a);
  return { a, b };
}

export function startSum(op: PVOp, a: number, b: number, late = false): { counts: MatCounts; sum: BlockSum } {
  return { counts: placeDigits(a), sum: { op, a, b, zone: placeDigits(b), late: op === "sub" && late, neg: placeDigits(0) } };
}

export type SumMove = { counts: MatCounts; zone: MatCounts; neg: MatCounts; message?: "full" | "short" };

/** Cancelled pairs on the mat: negative blocks that went up with nothing to cancel and met a borrowed block since. */
export const matPairs = (counts: MatCounts, sum: BlockSum, k: MatKind) => sum.neg[k] - Math.max(0, -counts[k]);

/**
 * Moves one of b's blocks from the zone up into its column. Adding puts it on the mat; taking away, it is a negative
 * block and cancels one positive block there (+1 and −1 make 0), so a column with none left has to break 1 from the left.
 */
export function sumMove(counts: MatCounts, sum: BlockSum, kind: MatKind): SumMove {
  const c = { ...counts };
  const z = { ...sum.zone };
  const n = { ...sum.neg };
  if (z[kind] < 1) return { counts: c, zone: z, neg: n };
  if (sum.op === "sub" && c[kind] < 1 && !sum.late) return { counts: c, zone: z, neg: n, message: "short" };
  if (sum.op === "add" && c[kind] >= PV_CAP[kind]) return { counts: c, zone: z, neg: n, message: "full" };
  if (sum.op === "sub" && c[kind] < 1) n[kind]++; // late: nothing to cancel, so it stays on the mat below zero
  c[kind] += sum.op === "add" ? 1 : -1;
  z[kind]--;
  return { counts: c, zone: z, neg: n };
}

/** Done when every block of b has moved up (put in or cancelled) and no column holds 10 or more. */
export function sumVerdict(counts: MatCounts, sum: BlockSum): SumVerdict {
  if (PV_KINDS.some((k) => sum.zone[k] > 0)) return sum.op === "add" ? "placeAll" : "takeExact";
  if (PV_KINDS.some((k) => counts[k] < 0)) return "negative";
  if (PV_KINDS.some((k) => counts[k] >= 10)) return "regroup";
  return pvTotal(counts) === sumAnswer(sum) ? "correct" : "restart";
}

/**
 * One column of the written sum: what a trade wrote above it, and its answer digit once the column is finished.
 * Taking away late, `diff` is the column subtracted before any borrowing (a_k − b_k, a vinculum digit when negative),
 * once all its blocks are moved.
 */
export type WrittenCol = { carry: number; top: number; digit: number | null; diff: number | null };

/**
 * The written column method, read off the mat. The trades are not stored: column k holds
 * a_k ± (b's blocks moved so far) + (net trades up from the column on its right) − 10 · (net trades up out of it),
 * so the net trade over each boundary follows from the counts, ones first. Adding writes a carry over the column it
 * reaches; taking away writes the regrouped top digit (`top` ≠ a's digit). A column's digit shows once its blocks are
 * all moved, it holds under 10, and every column to its right is finished too.
 */
export function writtenSum(counts: MatCounts, sum: BlockSum): Record<MatKind, WrittenCol> {
  const a = placeDigits(sum.a);
  const b = placeDigits(sum.b);
  const out = {} as Record<MatKind, WrittenCol>;
  let up = 0; // net trades into this column from the one on its right
  let done = true;
  for (const k of [...PV_KINDS].reverse()) {
    const moved = (b[k] - sum.zone[k]) * (sum.op === "add" ? 1 : -1);
    const outUp = (a[k] + moved + up - counts[k]) / 10;
    done &&= sum.zone[k] === 0 && counts[k] >= 0 && counts[k] < 10;
    const diff = sum.late && sum.zone[k] === 0 ? a[k] - b[k] : null;
    out[k] = { carry: up, top: a[k] + up - 10 * outUp, digit: done ? counts[k] : null, diff };
    up = outUp;
  }
  return out;
}

// ---------- Board image ----------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderPlaceValue(spec: PlaceValueSpec): RenderedSvg {
  const labels = spec.labels?.length === 4 ? spec.labels : ["Thousands", ...(spec.labels ?? ["Hundreds", "Tens", "Ones"])];
  const counts = matCounts(spec);
  const cols = PV_KINDS.length;
  const PAD = 12;
  const HEAD = 34;
  const FOOT = 36;
  const body = Math.max(90, ...PV_KINDS.map((k) => columnHeight(k, counts[k]))) + 2 * COL_PAD;
  const width = cols * COL_W + 2 * PAD;
  const matH = HEAD + body + FOOT;
  const height = PAD + matH + (spec.showTotal ? 44 : 0) + PAD;
  const font = `font-family="Segoe UI, Helvetica, Arial, 'Noto Sans Georgian', Sylfaen, sans-serif"`;

  const parts: string[] = [`<rect x="${PAD}" y="${PAD}" width="${cols * COL_W}" height="${matH}" rx="10" fill="#ffffff" stroke="#adb5bd" stroke-width="1.5"/>`];
  PV_KINDS.forEach((k, i) => {
    const x = PAD + i * COL_W;
    const c = PV_COLORS[k];
    if (i > 0) parts.push(`<line x1="${x}" y1="${PAD}" x2="${x}" y2="${PAD + matH}" stroke="#adb5bd" stroke-width="1.5"/>`);
    parts.push(`<rect x="${x + 6}" y="${PAD + 6}" width="${COL_W - 12}" height="${HEAD - 10}" rx="6" fill="${c.fill}" opacity="0.6"/>`);
    parts.push(`<text x="${x + COL_W / 2}" y="${PAD + 24}" text-anchor="middle" font-size="15" font-weight="600" fill="${c.stroke}" ${font}>${esc(labels[i])}</text>`);
    if (k === "t")
      for (const d of tenDividers(Math.abs(spec.t))) {
        const lx = x + COL_PAD + d.x;
        const ly = PAD + HEAD + COL_PAD + d.y;
        parts.push(`<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${ly + d.h}" stroke="${c.stroke}" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.6"/>`);
      }
    const n = counts[k];
    for (const p of blockPositions(k, Math.abs(n))) {
      parts.push(blockSvg(k, n < 0).replace("<svg ", `<svg x="${x + COL_PAD + p.x}" y="${PAD + HEAD + COL_PAD + p.y}" `));
    }
    parts.push(
      `<text x="${x + COL_W / 2}" y="${PAD + matH - 11}" text-anchor="middle" font-size="22" font-weight="700" fill="${n >= 10 || n < 0 ? "#e03131" : "#1e1e1e"}" ${font}>${Math.abs(n)}</text>`,
    );
    // A column below zero is written as a vinculum digit: the digit with a bar over it.
    if (n < 0) parts.push(`<line x1="${x + COL_W / 2 - 7}" y1="${PAD + matH - 31}" x2="${x + COL_W / 2 + 7}" y2="${PAD + matH - 31}" stroke="#e03131" stroke-width="2"/>`);
  });
  if (spec.showTotal)
    parts.push(`<text x="${PAD + 4}" y="${PAD + matH + 32}" font-size="22" font-weight="700" fill="#1e1e1e" ${font}>${expanded(spec)}</text>`);

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join("")}</svg>`,
    width,
    height,
  };
}
