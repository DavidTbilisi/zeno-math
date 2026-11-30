// Times facts from the easy ones, one column of n at a time so what is added or taken away stays under 10: 9 × n is
// 10 × n take away one n and 8 × n is 9 × n take away one more; 6 × n is 5 × n and one n more and 7 × n is 6 × n and
// one more; 4 × n is 5 × n take away one n. The live piece (src/live/TimesNear.tsx) draws n rows of dots in columns, one column per group of n: the
// easy fact's columns first, then one column crossed out (kept in sight, crossed) or one dashed column filled in.

export type NearTable = 9 | 8 | 6 | 7 | 4;
/** In teaching order: down from 10, up from 5, down from 5. */
export const NEAR_TABLES: NearTable[] = [9, 8, 6, 7, 4];
/** The fact each table starts from (an easy one, or one just built from it), and whether one column is taken away or added. */
export const NEAR_FROM: Record<NearTable, { from: number; d: -1 | 1 }> = {
  9: { from: 10, d: -1 },
  8: { from: 9, d: -1 },
  6: { from: 5, d: 1 },
  7: { from: 6, d: 1 },
  4: { from: 5, d: -1 },
};
export const NEAR_N: [number, number] = [1, 10];

/** `done`: the column has been crossed out or filled in. */
export type LiveTimesNear = { table: NearTable; n: number; done: boolean };
export const TIMES_NEAR_START: LiveTimesNear = { table: 9, n: 7, done: false };

/** What the piece writes: the easy fact alone, then the whole chain "9 × 7 = 10 × 7 − 7 = 70 − 7 = 63". */
export function nearLine(s: LiveTimesNear): string {
  const { from, d } = NEAR_FROM[s.table];
  const base = from * s.n;
  if (!s.done) return `${from} × ${s.n} = ${base}`;
  const op = d < 0 ? "−" : "+";
  return `${s.table} × ${s.n} = ${from} × ${s.n} ${op} ${s.n} = ${base} ${op} ${s.n} = ${base + d * s.n}`;
}
