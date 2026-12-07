// Long division done by hand as grouping: "how many lots of b fit?". The dividend's blocks sit in a pool; the pupil
// fills a lot with b blocks of one place, and a full lot closes and counts. A lot of b tens is worth ten lots of b,
// so the closed lots of each place are that digit of the answer, exactly as the groups of a sharing are. A place
// with too few for a lot is changed for ten of the next place, and what stays in the pool at the end is the remainder.
// Unlike sharing it needs one lot on the board, not b groups, so it works for divisors past 9.
import type { DivisionPlan } from "./division";
import { blocksState } from "./divisionBlocks";
import type { MatCounts, MatKind } from "./placeValue";
import { countsValue, stepsShared, tradeBlock } from "./sharing";

/** The pool, the lot being filled (one place only), and how many full lots of each place are made. */
export type Grouping = { pool: MatCounts; open: { kind: MatKind; n: number } | null; lots: MatCounts };

const KINDS: MatKind[] = ["th", "h", "t", "o"];
const VALUE: Record<MatKind, number> = { th: 1000, h: 100, t: 10, o: 1 };

/** What the blocks are worth all together: the dividend, whatever the pupil has done with them. */
export const groupingValue = (g: Grouping, b: number) =>
  countsValue(g.pool) + (g.open ? g.open.n * VALUE[g.open.kind] : 0) + b * countsValue(g.lots);

/** The arrangement after the first k steps of the written division: the same pool as sharing, the group's share as lots. */
export function groupingAt(plan: DivisionPlan, b: number, k: number): Grouping {
  const st = blocksState(plan, b, k);
  return { pool: { ...st.pool }, open: null, lots: { ...st.group } };
}

/** How many steps of the written division the lots show. */
export const stepsGrouped = (plan: DivisionPlan, b: number, g: Grouping) => stepsShared(plan, b, { pool: g.pool, groups: [g.lots] });

/**
 * Pool blocks of a kind into the open lot: one (a tap) or as many as the lot still needs (a drag). A lot holds one
 * place only, and closes into the count when it has b. Null when nothing can move.
 */
export function fillLot(g: Grouping, kind: MatKind, b: number, many: boolean): Grouping | null {
  if (g.open && g.open.kind !== kind) return null;
  const have = g.open?.n ?? 0;
  const n = Math.min(g.pool[kind], many ? b - have : 1);
  if (n < 1) return null;
  const pool = { ...g.pool, [kind]: g.pool[kind] - n };
  if (have + n < b) return { pool, open: { kind, n: have + n }, lots: g.lots };
  return { pool, open: null, lots: { ...g.lots, [kind]: g.lots[kind] + 1 } };
}

/** One block from the open lot back to the pool (all of them with `all`). */
export function emptyLot(g: Grouping, all: boolean): Grouping | null {
  if (!g.open) return null;
  const { kind, n } = g.open;
  const back = all ? n : 1;
  return { pool: { ...g.pool, [kind]: g.pool[kind] + back }, open: n > back ? { kind, n: n - back } : null, lots: g.lots };
}

/** A full lot of a kind broken back into its b blocks in the pool. */
export function breakLot(g: Grouping, kind: MatKind, b: number): Grouping | null {
  if (g.lots[kind] < 1) return null;
  return { pool: { ...g.pool, [kind]: g.pool[kind] + b }, open: g.open, lots: { ...g.lots, [kind]: g.lots[kind] - 1 } };
}

/** A pool block changed for ten of the next place down. */
export function tradeGroupBlock(g: Grouping, kind: MatKind): Grouping | null {
  const s = tradeBlock({ pool: g.pool, groups: [] }, kind);
  return s && { ...g, pool: s.pool };
}

export type GroupStatus =
  | { kind: "filling"; place: MatKind; n: number }
  | { kind: "more"; place: MatKind }
  | { kind: "trade"; place: MatKind; n: number }
  | { kind: "done"; lots: number; left: number };

/** What to do next, from the thousands down as in the written division: finish the lot, make more, change the rest, or done. */
export function groupStatus(g: Grouping, b: number): GroupStatus {
  if (g.open) return { kind: "filling", place: g.open.kind, n: g.open.n };
  for (const k of KINDS) {
    if (g.pool[k] >= b) return { kind: "more", place: k };
    if (k !== "o" && g.pool[k] > 0) return { kind: "trade", place: k, n: g.pool[k] };
  }
  return { kind: "done", lots: countsValue(g.lots), left: countsValue(g.pool) };
}
