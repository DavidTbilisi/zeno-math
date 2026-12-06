// Divisibility rules, a step at a time: a number, one of 2, 3, 4, 5, 6, 7, 8, 11 and 12, and the test worked slowly with why it
// works. For 2, 5, 4 and 8 the number is split into a whole number of tens, hundreds or thousands and the last one, two
// or three digits; 10, 100 and 1000 divide by the divisor, so the end alone decides. For 3 each place is a run of nines
// and one more (1000 = 999 + 1), so the number leaves the remainder of its digit sum. For 6 the tests for 2 and 3 are
// worked one after the other: 6 = 2 × 3, and for 12 those for 3 and 4 (not 2 and 6, which share a 2). For 7 the last
// digit is cut off and twice it taken from the rest, again and again until the number is under 70; 10 × (a − 2b) is
// 10a + b − 21b, so each new number divides by 7 exactly when the one before did. For 11 each place is a multiple of 11
// and one more or one less (100 = 99 + 1, 1000 = 1001 − 1), so the digits are added and taken away in turn. The tests
// for 7 and 11 are the mental-maths tool's (src/math/mental.ts). The last step says yes or no. The board piece is
// src/live/DivSteps.tsx.

export const DIV_STEP_DIVISORS = [2, 3, 4, 5, 6, 7, 8, 11, 12] as const;
export type StepDivisor = (typeof DIV_STEP_DIVISORS)[number];
export type LiveDivSteps = { n: number; d: StepDivisor; step: number };
export const DIV_STEPS_START: LiveDivSteps = { n: 7524, d: 4, step: 0 };
export const DIV_STEPS_MAX = 99_999_999;

/** What a step shows on the digits: plain, the last k split off, every digit added up, or added and taken away in turn. */
export type Look = { by: "plain" } | { by: "end"; k: number } | { by: "sum" } | { by: "alt" };
/**
 * A step: the locale key of its sentence, the numbers it fills in, and how the digits are drawn. `ok` marks a verdict;
 * `on` is the number the tiles show when it is not the one typed (the test for 7 shrinks it).
 */
export type DivStep = { key: DivStepKey; vars: Record<string, string | number>; look: Look; ok?: boolean; on?: number };
export type DivStepKey =
  | "split" | "why" | "lastDigit" | "short" | "endCheck"
  | "places" | "nines" | "sum" | "sumCheck"
  | "six" | "twelve" | "six2Yes" | "six2No" | "six3Yes" | "six3No" | "test4Yes" | "test4No"
  | "seven" | "sevenCut" | "smallCheck" | "elevens" | "altSum"
  | "yes" | "no" | "bothYes" | "bothNo";

const END_K: Partial<Record<StepDivisor, number>> = { 2: 1, 5: 1, 4: 2, 8: 3 };
/** The endings that make a number divide by 2 or 5. */
export const DIGIT_ENDS: Partial<Record<StepDivisor, string>> = { 2: "0, 2, 4, 6, 8", 5: "0, 5" };
export const digitSum = (n: number) => String(n).split("").reduce((s, c) => s + Number(c), 0);
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
/** a = d × q, or a = d × q + r when something is left over; a below 0 as −(d × q + r). */
const divided = (a: number, d: number): string => {
  if (a < 0) return `${minus(a)} = −(${divided(-a, d).split(" = ")[1]})`;
  return `${a} = ${d} × ${Math.floor(a / d)}${a % d ? ` + ${a % d}` : ""}`;
};

/** The steps for 2, 5, 4 or 8: split off the end, why the rest divides, the end checked. */
function endSteps(n: number, d: StepDivisor, k: number): DivStep[] {
  const p = 10 ** k;
  const [head, t] = [Math.floor(n / p), n % p];
  const end = String(n).slice(-k);
  const look: Look = { by: "end", k };
  const check: DivStep = k === 1
    ? { key: "lastDigit", vars: { t, ends: DIGIT_ENDS[d]!, d }, look }
    : { key: "endCheck", vars: { end, line: divided(t, d), d }, look };
  // A number no longer than its end is the end: nothing to split off.
  if (head === 0) return [{ key: "short", vars: { n }, look: { by: "plain" } }, check];
  return [
    { key: "split", vars: { line: `${n} = ${head} × ${p} + ${end}` }, look },
    { key: "why", vars: { p, d, q: p / d, end }, look },
    check,
  ];
}

/** The steps for 3: the places as nines and one more, the digit sum, the sum checked. */
function sumSteps(n: number): DivStep[] {
  const ds = String(n).split("").map(Number);
  const places = ds.map((x, i) => {
    const p = 10 ** (ds.length - 1 - i);
    return p === 1 ? `${x}` : `${x} × ${p}`;
  });
  const nines = ds.slice(0, -1).map((_, i) => {
    const p = 10 ** (ds.length - 1 - i);
    return `${p} = ${p - 1} + 1`;
  });
  const s = digitSum(n);
  const sumLook: Look = { by: "sum" };
  if (ds.length === 1) return [{ key: "sumCheck", vars: { s, line: divided(s, 3) }, look: sumLook }];
  return [
    { key: "places", vars: { n, line: places.join(" + ") }, look: { by: "plain" } },
    { key: "nines", vars: { line: nines.slice(0, 3).join(", ") }, look: { by: "plain" } },
    { key: "sum", vars: { n, line: `${ds.join(" + ")} = ${s}` }, look: sumLook },
    { key: "sumCheck", vars: { s, line: divided(s, 3) }, look: sumLook },
  ];
}

/** The steps for 7: why the cut keeps the answer, then cut after cut until the number is under 70, then divide. */
function sevenSteps(n: number): DivStep[] {
  const out: DivStep[] = [];
  let x = n;
  if (x >= 70) out.push({ key: "seven", vars: { n, a: Math.floor(n / 10), b: n % 10 }, look: { by: "end", k: 1 } });
  // Below 70 the 7 times table answers (the mental-maths table stops there too); a − 2b < 0 only when a < 18, so a
  // minus sign comes only at the end.
  while (x >= 70) {
    const [a, b] = [Math.floor(x / 10), x % 10];
    const m = a - 2 * b;
    out.push({ key: "sevenCut", vars: { b, a, two: 2 * b, m: minus(m) }, look: { by: "end", k: 1 }, on: x });
    x = m;
  }
  out.push({ key: "smallCheck", vars: { m: minus(x), d: 7, line: divided(x, 7) }, look: { by: "plain" }, on: Math.abs(x) });
  return out;
}

/** The steps for 11: the places as multiples of 11 and one more or one less, the digits in turn, the result divided. */
/** The digits from the right, added and taken away in turn: 7524 → 4 − 2 + 5 − 7 = 0. */
export function altSum(n: number): { alt: number; line: string } {
  const ds = String(n).split("").map(Number).reverse();
  const alt = ds.reduce((s, x, i) => s + (i % 2 ? -x : x), 0);
  return { alt, line: `${ds.map((x, i) => (i === 0 ? `${x}` : `${i % 2 ? "−" : "+"} ${x}`)).join(" ")} = ${minus(alt)}` };
}

function altSteps(n: number): DivStep[] {
  const ds = String(n).split("").map(Number).reverse();
  const { alt, line } = altSum(n);
  const check: DivStep = { key: "smallCheck", vars: { m: minus(alt), d: 11, line: divided(alt, 11) }, look: { by: "alt" } };
  if (ds.length === 1) return [check];
  const places = ds.map((x, i) => (i === 0 ? `${x}` : `${x} × ${10 ** i}`)).reverse();
  const near = ds.slice(1, 4).map((_, j) => {
    const p = 10 ** (j + 1);
    return j % 2 ? `${p} = ${p - 1} + 1` : `${p} = ${p + 1} − 1`;
  });
  return [
    { key: "places", vars: { n, line: places.join(" + ") }, look: { by: "plain" } },
    { key: "elevens", vars: { line: near.join(", ") }, look: { by: "plain" } },
    { key: "altSum", vars: { n, line }, look: { by: "alt" } },
    check,
  ];
}

const DIGITS_LINE = (n: number) => `${String(n).split("").join(" + ")} = ${digitSum(n)}`;

/** 6 and 12: the two tests whose divisors multiply to it, one after the other. */
function bothSteps(n: number, d: 6 | 12): DivStep[] {
  const [by2, by3, by4] = [n % 2 === 0, n % 3 === 0, n % 4 === 0];
  const three: DivStep = { key: by3 ? "six3Yes" : "six3No", vars: { line: DIGITS_LINE(n) }, look: { by: "sum" }, ok: by3 };
  const tests: DivStep[] = d === 6
    ? [{ key: by2 ? "six2Yes" : "six2No", vars: { t: n % 10 }, look: { by: "end", k: 1 }, ok: by2 }, three]
    : [three, { key: by4 ? "test4Yes" : "test4No", vars: { line: divided(n % 100, 4) }, look: { by: "end", k: Math.min(2, String(n).length) }, ok: by4 }];
  const yes = n % d === 0;
  return [
    { key: d === 6 ? "six" : "twelve", vars: { n }, look: { by: "plain" } },
    ...tests,
    { key: yes ? "bothYes" : "bothNo", vars: { n, d }, look: { by: "plain" }, ok: yes },
  ];
}

export function divSteps(n: number, d: StepDivisor): DivStep[] {
  if (d === 6 || d === 12) return bothSteps(n, d);
  const yes = n % d === 0;
  const work = d === 3 ? sumSteps(n) : d === 7 ? sevenSteps(n) : d === 11 ? altSteps(n) : endSteps(n, d, END_K[d]!);
  const last = work[work.length - 1];
  // The verdict is about the number typed, so after the shrinking for 7 the tiles go back to it.
  const look = last.on === undefined ? last.look : { by: "plain" as const };
  return [...work, { key: yes ? "yes" : "no", vars: { n, d }, look, ok: yes }];
}

/** A number typed: digits, with spaces, dots or commas between threes; null if not a whole number from 1 to the most. */
export function readNumber(src: string): number | null {
  const t = src.replace(/[\s.,'’\u202f]/g, "");
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= DIV_STEPS_MAX ? n : null;
}
