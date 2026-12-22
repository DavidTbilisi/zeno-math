// Data sufficiency by hand: hunt cases. A case is one world the story allows (numbers, a point, a triangle) and the
// answer to the question in it. A case fits a row (I alone, II alone, I and II together, or a pair of conditions)
// when it meets every condition of the row. Two fitting cases with different answers prove the row ✗; a row is
// claimed ✓ by the reader and checked against the item. The rows fill in the exam's order: I, then II, then
// together only when both alone are ✗, and that gives the letter.

export type SuffCase = { show: string; value: string; fits: boolean[] };
export type SuffSpec = {
  ask: string;
  conds: string[];
  /** The rows as condition indices: [[0], [1], [0, 1]] for the I/II items, the option pairs for "which two". */
  rows: number[][];
  /** Row names; empty for I/II items, whose names come from the locale. */
  labels: string[];
  /** Whether each row really is sufficient, from the item's answer. */
  enough: boolean[];
  /** Why a sufficient row gives one answer; "" for the others. */
  why: string[];
  cases: SuffCase[];
};
export type SuffNote = { k: "pick" | "in" | "out" | "nofit" | "two" | "locked" | "claimNo" | "claimYes"; row: number; c: number };
export type LiveSuff = { spec: SuffSpec; placed: number[][]; claims: number[]; sel: number; note: SuffNote | null; answer: boolean };
export type RowMark = "x" | "ok" | "skip" | "open";

/** I/II items: the exam's five options, by which rows are sufficient. */
export const STANDARD_ROWS = [[0], [1], [0, 1]];
const ENOUGH: boolean[][] = [[true, false, true], [false, true, true], [false, false, true], [true, true, true], [false, false, false]];
export const enoughOf = (answer: number) => ENOUGH[answer];

export const suffOf = (spec: SuffSpec): LiveSuff => ({ spec, placed: spec.rows.map(() => []), claims: [], sel: -1, note: null, answer: false });

const standard = (s: SuffSpec) => s.labels.length === 0;
export const fitsRow = (s: SuffSpec, c: number, row: number) => s.rows[row].every((k) => s.cases[c].fits[k]);
/** The first two placed cases with different answers, if any. */
export const clash = (st: LiveSuff, row: number): [number, number] | undefined => {
  const p = st.placed[row];
  for (const a of p) for (const b of p) if (st.spec.cases[a].value !== st.spec.cases[b].value) return [a, b];
  return undefined;
};

export function markOf(st: LiveSuff, row: number): RowMark {
  if (clash(st, row)) return "x";
  if (st.claims.includes(row)) return "ok";
  if (standard(st.spec) && row === 2) {
    const a = markOf(st, 0), b = markOf(st, 1);
    if (a === "ok" || b === "ok") return "skip";
  }
  return "open";
}

/** Together is tried only once I and II alone are both ✗. */
export const isOpen = (st: LiveSuff, row: number) => !standard(st.spec) || row < 2 || (markOf(st, 0) === "x" && markOf(st, 1) === "x");

/** The option the rows decide, or -1 while some row is still open. */
export function letterOf(st: LiveSuff): number {
  if (!standard(st.spec)) return st.spec.rows.findIndex((_, r) => markOf(st, r) === "ok");
  const [a, b, c] = [0, 1, 2].map((r) => markOf(st, r));
  if (a === "open" || b === "open") return -1;
  if (a === "ok") return b === "ok" ? 3 : 0;
  if (b === "ok") return 1;
  return c === "ok" ? 2 : c === "x" ? 4 : -1;
}

/** Drop case c on a row: it stays only if it fits. */
export function place(st: LiveSuff, c: number, row: number): LiveSuff {
  if (!isOpen(st, row)) return { ...st, sel: -1, note: { k: "locked", row, c } };
  if (!fitsRow(st.spec, c, row)) return { ...st, sel: -1, note: { k: "nofit", row, c } };
  if (st.placed[row].includes(c)) return { ...st, sel: -1 };
  const placed = st.placed.map((p, r) => (r === row ? [...p, c] : p));
  const next = { ...st, placed, sel: -1, claims: st.claims.filter((r) => r !== row || st.spec.enough[r]) };
  return { ...next, note: { k: clash(next, row) ? "two" : "in", row, c } };
}

export const unplace = (st: LiveSuff, c: number, row: number): LiveSuff => ({
  ...st,
  placed: st.placed.map((p, r) => (r === row ? p.filter((x) => x !== c) : p)),
  note: { k: "out", row, c },
});

/** Claim a row gives one answer: right only if the item says so. */
export function claim(st: LiveSuff, row: number): LiveSuff {
  if (!isOpen(st, row)) return { ...st, note: { k: "locked", row, c: -1 } };
  if (markOf(st, row) === "x") return { ...st, note: { k: "two", row, c: clash(st, row)![0] } };
  if (st.claims.includes(row)) return { ...st, claims: st.claims.filter((r) => r !== row), note: null };
  if (!st.spec.enough[row]) return { ...st, note: { k: "claimNo", row, c: -1 } };
  return { ...st, claims: [...st.claims, row], note: { k: "claimYes", row, c: -1 } };
}

/** The item's own answer, from what is really sufficient. */
export const answerOf = (s: SuffSpec) => (standard(s) ? ENOUGH.findIndex((e) => e.every((v, i) => v === s.enough[i])) : s.enough.indexOf(true));
