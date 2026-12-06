// Divisibility rules, a step at a time: a number, one of 2, 3, 4, 5, 6 and 8, and the test worked slowly with why it
// works. For 2, 5, 4 and 8 the number is split into a whole number of tens, hundreds or thousands and the last one, two
// or three digits; 10, 100 and 1000 divide by the divisor, so the end alone decides. For 3 each place is a run of nines
// and one more (1000 = 999 + 1), so the number leaves the remainder of its digit sum. For 6 the tests for 2 and 3 are
// worked one after the other: 6 = 2 × 3. The last step says yes or no. The board piece is src/live/DivSteps.tsx.

export const DIV_STEP_DIVISORS = [2, 3, 4, 5, 6, 8] as const;
export type StepDivisor = (typeof DIV_STEP_DIVISORS)[number];
export type LiveDivSteps = { n: number; d: StepDivisor; step: number };
export const DIV_STEPS_START: LiveDivSteps = { n: 7524, d: 4, step: 0 };
export const DIV_STEPS_MAX = 99_999_999;

/** What a step shows on the digits: plain, the last k split off, or every digit added up. */
export type Look = { by: "plain" } | { by: "end"; k: number } | { by: "sum" };
/** A step: the locale key of its sentence, the numbers it fills in, and how the digits are drawn. `ok` marks a verdict. */
export type DivStep = { key: DivStepKey; vars: Record<string, string | number>; look: Look; ok?: boolean };
export type DivStepKey =
  | "split" | "why" | "lastDigit" | "short" | "endCheck"
  | "places" | "nines" | "sum" | "sumCheck"
  | "six" | "six2Yes" | "six2No" | "six3Yes" | "six3No"
  | "yes" | "no" | "sixYes" | "sixNo";

const END_K: Partial<Record<StepDivisor, number>> = { 2: 1, 5: 1, 4: 2, 8: 3 };
/** The endings that make a number divide by 2 or 5. */
export const DIGIT_ENDS: Partial<Record<StepDivisor, string>> = { 2: "0, 2, 4, 6, 8", 5: "0, 5" };
export const digitSum = (n: number) => String(n).split("").reduce((s, c) => s + Number(c), 0);
/** a = d × q, or a = d × q + r when something is left over. */
const divided = (a: number, d: number) => `${a} = ${d} × ${Math.floor(a / d)}${a % d ? ` + ${a % d}` : ""}`;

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

export function divSteps(n: number, d: StepDivisor): DivStep[] {
  const yes = n % d === 0;
  if (d === 6) {
    const [by2, by3] = [n % 2 === 0, n % 3 === 0];
    return [
      { key: "six", vars: { n }, look: { by: "plain" } },
      { key: by2 ? "six2Yes" : "six2No", vars: { t: n % 10 }, look: { by: "end", k: 1 }, ok: by2 },
      { key: by3 ? "six3Yes" : "six3No", vars: { line: `${String(n).split("").join(" + ")} = ${digitSum(n)}` }, look: { by: "sum" }, ok: by3 },
      { key: yes ? "sixYes" : "sixNo", vars: { n }, look: { by: "plain" }, ok: yes },
    ];
  }
  const work = d === 3 ? sumSteps(n) : endSteps(n, d, END_K[d]!);
  return [...work, { key: yes ? "yes" : "no", vars: { n, d }, look: work[work.length - 1].look, ok: yes }];
}

/** A number typed: digits, with spaces, dots or commas between threes; null if not a whole number from 1 to the most. */
export function readNumber(src: string): number | null {
  const t = src.replace(/[\s.,'’\u202f]/g, "");
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= DIV_STEPS_MAX ? n : null;
}
