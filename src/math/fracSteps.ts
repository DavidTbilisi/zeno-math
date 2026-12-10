// A sum with fractions, worked out one sign at a time: (1/2 + 1/3 + 1/4) × 24 becomes (5/6 + 1/4) × 24, then
// 13/12 × 24, then 26, each on a line of its own. The pupil taps the sign to work out next (brackets first, × and ÷
// before + and −, and a − or ÷ before what follows it), then taps that sign's answer among a few tiles: the right one
// and the numbers the usual mistakes give, each with its reason (the rule cards' reasons, src/math/ruleCard.ts).
// Typed sums may be written plainly (3/4, ×, *, x, ÷, :) or in LaTeX (\frac{3}{4}, \times, \div, \left( … \right)).
import { gcd, type RuleWhy } from "./ruleCard";
import { rng } from "./random";

export type FsOp = "+" | "-" | "×" | "÷";
export type Q = { n: number; d: number };
export type Tok = { k: "num"; q: Q } | { k: "op"; op: FsOp } | { k: "(" } | { k: ")" };
/** A wrong tap's reason: the order of the signs, or one of the rule cards' mistakes. */
export type FsWhy = "brackets" | "timesFirst" | "leftFirst" | "bothTimes" | "slip" | RuleWhy;

/** `picks`: the sign worked out at each step, as its place in that line; `at`: the sign tapped, its answer not yet. */
export type LiveFracSteps = { src: string; seed: number; picks: number[]; at: number | null; miss: FsWhy | null };
export const FRAC_STEPS_START: LiveFracSteps = { src: "(1/2 + 1/3 + 1/4) × 24", seed: 1, picks: [], at: null, miss: null };
/** Most signs a sum may have: one line each, so the card stays on the board. */
export const FRAC_STEPS_MAX = 5;

const lcm = (x: number, y: number) => (x / gcd(x, y)) * y;
export const q = (n: number, d: number): Q => {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
};
export const qText = (x: Q) => `${x.n < 0 ? "−" : ""}${Math.abs(x.n)}${x.d === 1 ? "" : `/${x.d}`}`;
const level = (op: FsOp) => (op === "×" || op === "÷" ? 2 : 1);

/** What a sign gives for two numbers. */
export function apply(op: FsOp, x: Q, y: Q): Q | null {
  if (op === "+") return q(x.n * y.d + y.n * x.d, x.d * y.d);
  if (op === "-") return q(x.n * y.d - y.n * x.d, x.d * y.d);
  if (op === "×") return q(x.n * y.n, x.d * y.d);
  return y.n === 0 ? null : q(x.n * y.d, x.d * y.n);
}

/** A typed sum as tokens, or null when it can't be read, has a 0 at the bottom, or has more than FRAC_STEPS_MAX signs. */
export function readSum(src: string): Tok[] | null {
  const s = src
    .replace(/\\left|\\right|\\,|\\;|\\!|\s/g, "")
    .replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, "$1/$2")
    .replace(/\\times|\\cdot|[*x·]/g, "×")
    .replace(/\\div|:/g, "÷")
    .replace(/[−–]/g, "-");
  const parts = s.match(/\d+\/\d+|\d+|[-+×÷()]/g) ?? [];
  if (!parts.length || parts.join("") !== s) return null;
  const out: Tok[] = [];
  for (const p of parts) {
    const prev = out[out.length - 1];
    const num = /^\d/.test(p);
    // 2(…) and (…)(…) mean times.
    if (prev && (num || p === "(") && (prev.k === "num" || prev.k === ")")) out.push({ k: "op", op: "×" });
    if (num) {
      const [n, d = "1"] = p.split("/");
      if (n.length > 3 || d.length > 3 || Number(d) === 0) return null;
      out.push({ k: "num", q: q(Number(n), Number(d)) });
    } else if (p === "(" || p === ")") out.push({ k: p });
    else out.push({ k: "op", op: p as FsOp });
  }
  // A number or a bracketed sum, then a sign and another, and so on: no sign at either end, none twice.
  let depth = 0;
  let want: "num" | "op" = "num";
  for (const t of out) {
    if (t.k === "(") { if (want !== "num") return null; depth++; }
    else if (t.k === ")") { if (want !== "op" || --depth < 0) return null; }
    else if (t.k !== want) return null;
    else want = want === "num" ? "op" : "num";
  }
  if (depth || want !== "op" || out.filter((t) => t.k === "op").length > FRAC_STEPS_MAX) return null;
  return tidy(out).toks;
}

/** Brackets round a lone number dropped, and where the number at `at` ends up after that. */
function tidy(toks: Tok[], at = -1): { toks: Tok[]; at: number } {
  const t = [...toks];
  for (let i = 0; i + 2 < t.length; ) {
    if (t[i].k === "(" && t[i + 1].k === "num" && t[i + 2].k === ")") {
      t.splice(i + 2, 1);
      t.splice(i, 1);
      if (at > i) at--;
      i = Math.max(0, i - 1);
    } else i++;
  }
  return { toks: t, at };
}

/** The tokens from the bracket round `i` (or the start) to its closing one (or the end), brackets not included. */
function group(toks: Tok[], i: number): [number, number] {
  let [lo, hi, depth] = [i, i, 0];
  while (lo > 0) {
    const t = toks[lo - 1];
    if (t.k === ")") depth++;
    if (t.k === "(" && depth-- === 0) break;
    lo--;
  }
  depth = 0;
  while (hi < toks.length - 1) {
    const t = toks[hi + 1];
    if (t.k === "(") depth++;
    if (t.k === ")" && depth-- === 0) break;
    hi++;
  }
  return [lo, hi];
}

/**
 * Whether the sign at `i` may be worked out now, and if not why: it has to be inside brackets with none inside them,
 * × and ÷ go before + and −, and a − or ÷ just before it at the same level goes first (a − b + c is not a − (b + c)).
 */
export function mayDo(toks: Tok[], i: number): FsWhy | null {
  const t = toks[i];
  if (t?.k !== "op") return "brackets";
  const [lo, hi] = group(toks, i);
  const inside = toks.slice(lo, hi + 1);
  if (inside.some((x) => x.k === "(" || x.k === ")")) return "brackets";
  if (level(t.op) === 1 && inside.some((x) => x.k === "op" && level(x.op) === 2)) return "timesFirst";
  // Only the run of same-level signs just before it counts: in a ÷ b + c ÷ d the second ÷ may go first.
  for (let k = i - 1; k >= lo; k--) {
    const x = toks[k];
    if (x.k !== "op") continue;
    if (level(x.op) < level(t.op)) break;
    if (x.op === "-" || x.op === "÷") return "leftFirst";
  }
  return null;
}

/** The sign at `i` worked out: its two numbers become one, and where that one stands. */
export function doSign(toks: Tok[], i: number): { toks: Tok[]; at: number } | null {
  const [x, t, y] = [toks[i - 1], toks[i], toks[i + 1]];
  if (x?.k !== "num" || t?.k !== "op" || y?.k !== "num") return null;
  const r = apply(t.op, x.q, y.q);
  if (!r) return null;
  return tidy([...toks.slice(0, i - 1), { k: "num", q: r }, ...toks.slice(i + 2)], i - 1);
}

export type FsLine = { toks: Tok[]; worked: number | null; made: number | null };
/** Every line of the working so far: each with the sign worked out in it, and where the number it made stands. */
export function fsLines(s: LiveFracSteps): FsLine[] | null {
  const first = readSum(s.src);
  if (!first) return null;
  const lines: FsLine[] = [{ toks: first, worked: null, made: null }];
  for (const p of s.picks) {
    const last = lines[lines.length - 1];
    const next = mayDo(last.toks, p) ? null : doSign(last.toks, p);
    if (!next) break;
    last.worked = p;
    lines.push({ toks: next.toks, worked: null, made: next.at });
  }
  return lines;
}

export type FsChoice = { text: string; why: FsWhy | null; vars?: Record<string, number> };
export type FsAsk = { x: Q; op: FsOp; y: Q; right: Q; how: string; choices: FsChoice[] };

/** The written help for a sign: over the common bottom for + and −, tops and bottoms for ×, × the flip for ÷. */
function how(op: FsOp, x: Q, y: Q): string {
  const [a, b] = [qText(x), qText(y)];
  if (op === "+" || op === "-") {
    if (x.d === y.d) return x.d === 1 ? "" : `(${x.n} ${op === "-" ? "−" : "+"} ${y.n})/${x.d}`;
    const L = lcm(x.d, y.d);
    return `${a} ${op === "-" ? "−" : "+"} ${b} = ${(x.n * L) / x.d}/${L} ${op === "-" ? "−" : "+"} ${(y.n * L) / y.d}/${L}`;
  }
  if (op === "×") return `(${x.n} × ${y.n}) / (${x.d} × ${y.d})`;
  return `${a} ÷ ${b} = ${a} × ${qText(q(y.d, y.n))}`;
}

/** The sign at `i` asked: its numbers, the help, and the tiles in an order fixed by the sum and the step. */
export function fsAsk(toks: Tok[], i: number, seed: number): FsAsk | null {
  const [x, t, y] = [toks[i - 1], toks[i], toks[i + 1]];
  if (x?.k !== "num" || t?.k !== "op" || y?.k !== "num") return null;
  const right = apply(t.op, x.q, y.q);
  if (!right) return null;
  const [a, b] = [x.q, y.q];
  const L = lcm(a.d, b.d);
  const traps: FsChoice[] = [];
  const trap = (n: number, d: number, why: FsWhy, vars?: Record<string, number>) => {
    if (d) traps.push({ text: qText(q(n, d)), why, vars });
  };
  if (t.op === "+" || t.op === "-") {
    const pm = t.op === "+" ? 1 : -1;
    if (a.d !== b.d) {
      trap(a.n + pm * b.n, a.d + pm * b.d, t.op === "+" ? "addBottoms" : "bottomAdded", { b: a.d, d: b.d, L });
      trap(a.n + pm * b.n, L, "oldTops", { L });
    }
    if (t.op === "-") trap(a.n * b.d + b.n * a.d, a.d * b.d, "sign");
  } else if (t.op === "×") {
    const whole = a.d === 1 ? a.n : b.d === 1 ? b.n : 0;
    const f = a.d === 1 ? b : a;
    if (a.d === 1 && b.d === 1) {
      // Two whole numbers: only slips.
    } else if (whole) trap(whole * f.n, whole * f.d, "bothTimes", { k: whole });
    else {
      trap(a.n + b.n, a.d + b.d, "added", { x: a.n, y: b.n });
      trap(a.n * b.d, a.d * b.n, "across");
    }
  } else {
    trap(a.n * b.n, a.d * b.d, "noFlip", { c: b.n, d: b.d });
    trap(a.d * b.n, a.n * b.d, "flipFirst");
  }
  // Whole numbers make few mistakes of their own: one off either way is a slip.
  trap(right.n + right.d, right.d, "slip");
  trap(right.n - right.d, right.d, "slip");
  const choices: FsChoice[] = [{ text: qText(right), why: null }];
  for (const c of traps) if (!choices.some((o) => o.text === c.text) && choices.length < 4) choices.push(c);
  const next = rng(seed * 31 + i + 1);
  for (let k = choices.length - 1; k > 0; k--) {
    const j = Math.floor(next() * (k + 1));
    [choices[k], choices[j]] = [choices[j], choices[k]];
  }
  return { x: a, op: t.op, y: b, right, how: how(t.op, a, b), choices };
}

/** A tap on a sign of the last line. */
export function fsTapSign(s: LiveFracSteps, i: number): LiveFracSteps {
  const lines = fsLines(s);
  if (!lines || s.at !== null) return s;
  const why = mayDo(lines[lines.length - 1].toks, i);
  return why ? { ...s, miss: why } : { ...s, at: i, miss: null };
}

/** The step being answered, if a sign has been tapped. */
export function fsNow(s: LiveFracSteps, lines: FsLine[]): FsAsk | null {
  return s.at === null ? null : fsAsk(lines[lines.length - 1].toks, s.at, s.seed + s.picks.length);
}

/** A tap on an answer tile: the right one writes the next line, a wrong one keeps the step and says why. */
export function fsTapTile(s: LiveFracSteps, text: string): LiveFracSteps {
  const lines = fsLines(s);
  const pick = lines && fsNow(s, lines)?.choices.find((c) => c.text === text);
  if (!pick || s.at === null) return s;
  return pick.why ? { ...s, miss: pick.why } : { ...s, picks: [...s.picks, s.at], at: null, miss: null };
}

/**
 * The picture for a sign, or null when it would be too fine to read or there is nothing to see (two whole numbers
 * times, a value below 0). + and −: one bar in pieces of the common bottom, the second number after the first or
 * taken off its end. Whole × fraction: p/q of N as N in q groups when q goes into N, else N lots of p/q on a bar.
 * Fraction × fraction (both under 1): the square cut both ways. ÷: both in small pieces of 1/(bd), to see how many of
 * the second fit in the first.
 */
export type FsPic =
  | { kind: "add"; L: number; wholes: number; X: number; Y: number }
  | { kind: "sub"; L: number; wholes: number; X: number; Y: number }
  | { kind: "lots"; N: number; p: number; q: number; wholes: number }
  | { kind: "of"; N: number; p: number; q: number; g: number }
  | { kind: "area"; a: number; b: number; c: number; d: number }
  | { kind: "fit"; per: number; wholes: number; n: number; m: number };
/** Most pieces a bar is cut into before they get too thin to see. */
export const PIC_PIECES = 96;

export function fsPicture(op: FsOp, x: Q, y: Q): FsPic | null {
  if (x.n < 0 || y.n < 0) return null;
  const fits = (wholes: number, per: number) => wholes * per <= PIC_PIECES;
  if (op === "+" || op === "-") {
    const L = lcm(x.d, y.d);
    const [X, Y] = [(x.n * L) / x.d, (y.n * L) / y.d];
    if (op === "-" && X < Y) return null;
    const wholes = Math.max(1, Math.ceil((op === "+" ? X + Y : X) / L));
    if (!fits(wholes, L)) return null;
    return op === "+" ? { kind: "add", L, wholes, X, Y } : { kind: "sub", L, wholes, X, Y };
  }
  if (op === "×") {
    if (x.d === 1 && y.d === 1) return null;
    if (x.d === 1 || y.d === 1) {
      const [N, f] = x.d === 1 ? [x.n, y] : [y.n, x];
      const g = N / f.d;
      if (N > 0 && Number.isInteger(g) && g <= 12 && Math.max(f.n, f.d) <= 24) return { kind: "of", N, p: f.n, q: f.d, g };
      const wholes = Math.max(1, Math.ceil((N * f.n) / f.d));
      return N > 0 && fits(wholes, f.d) ? { kind: "lots", N, p: f.n, q: f.d, wholes } : null;
    }
    return x.n < x.d && y.n < y.d ? { kind: "area", a: x.n, b: x.d, c: y.n, d: y.d } : null;
  }
  if (y.n === 0) return null;
  const per = x.d * y.d;
  const [n, m] = [x.n * y.d, y.n * x.d];
  const wholes = Math.max(1, Math.ceil(Math.max(n, m) / per));
  return fits(wholes, per) ? { kind: "fit", per, wholes, n, m } : null;
}

/** A sum the die deals: a few fractions with bottoms 2–9 and a whole number that clears them, no answer below 0. */
export function dealSum(seed: number): string {
  const next = rng(seed * 13 + 5);
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const frac = (): Q => {
    for (;;) {
      const d = int(2, 9);
      const n = int(1, d - 1);
      if (gcd(n, d) === 1) return { n, d };
    }
  };
  const shapes = ["(A + B) × N", "(A + B + C) × N", "A + B × C", "A × (B + C)", "(A - B) ÷ C", "A + B ÷ C", "N × A - B"];
  for (;;) {
    const [A, B, C] = [frac(), frac(), frac()];
    const N = lcm(lcm(A.d, B.d), C.d) * int(1, 2);
    if (N > 120) continue;
    const src = shapes[int(0, shapes.length - 1)]
      .replace("A", qText(A)).replace("B", qText(B)).replace("C", qText(C)).replace("N", String(N))
      .replace("-", "−");
    const v = fsValue(src);
    if (v && v.n >= 0) return src;
  }
}

/** The value of a sum worked out the right way, or null when it can't be read. */
export function fsValue(src: string): Q | null {
  let toks = readSum(src);
  while (toks && toks.length > 1) {
    const i = toks.findIndex((t, k) => t.k === "op" && !mayDo(toks as Tok[], k));
    const next = i < 0 ? null : doSign(toks, i);
    toks = next ? next.toks : null;
  }
  return toks?.[0]?.k === "num" ? toks[0].q : null;
}
