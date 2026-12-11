// Equal bars: a target bar (½, or ¾ as three quarter tiles, or 4/8) and up to five empty bars of the same whole beneath.
// The player fills each bar with tiles of one size until it is as long as the target, so each bar shows a fraction equal
// to it written another way (½ = 2/4 = 3/6 = 4/8 = 5/10 = 6/12). A bar counts when it is one size, exactly the target,
// and a size no bar above it (nor the target) already used. Three stars when no tile was ever taken out, two otherwise.
import { Frac } from "./fraction";
import { rng } from "./random";
import type { EndlessGame, GameMode } from "./ladder";
import { sumOf } from "./fractionWall";

export type EqBarsLevel = 1 | 2 | 3;
/** The tray: the sizes of the fraction wall, named by their bottoms. */
export const BAR_SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12];
/** Each size's bright colour, and the ink its label is written in (dark only on yellow). */
export const BAR_COLORS: Record<number, string> = { 1: "#e03131", 2: "#e64980", 3: "#f08c00", 4: "#fcc419", 5: "#40c057", 6: "#1c9fe8", 8: "#3b3b98", 10: "#9c36b5", 12: "#495057" };
export const barInk = (den: number) => (den === 4 ? "#1e1e1e" : "#ffffff");
/** The target as `n` tiles of 1/`d`; `rows` are as many bars as there are other sizes that make it, five at most. */
export type EqBarsTask = { n: number; d: number; rows: number };
/** Level 1 a unit fraction, 2 one in lowest terms, 3 one that is not (so a smaller bottom also makes it). */
const POOLS: Record<EqBarsLevel, [number, number][]> = {
  1: [[1, 2], [1, 3], [1, 4]],
  2: [[3, 4], [2, 3], [1, 1]],
  3: [[4, 8], [4, 6], [3, 12], [6, 8], [2, 10]],
};

/** The other sizes whose tiles make exactly n/d. */
export const answersOf = (n: number, d: number) => BAR_SIZES.filter((s) => s !== d && (n * s) % d === 0);
export const eqBarsTask = (n: number, d: number): EqBarsTask => ({ n, d, rows: Math.min(5, answersOf(n, d).length) });

export const EQBARS_LADDER: [number, number][] = [[1, 2], [1, 4], [1, 3], [3, 4], [2, 3], [1, 1], [4, 8], [4, 6], [6, 8]];

/** Each bar against the target: empty, not yet, past it, two sizes, a size used above, or right. */
export type RowState = "empty" | "short" | "over" | "mixed" | "same" | "right";
export function rowStates(t: EqBarsTask, rows: number[][]): RowState[] {
  const target = new Frac(t.n, t.d);
  const used = new Set([t.d]);
  return rows.map((row) => {
    if (!row.length) return "empty";
    const s = sumOf(row).sub(target);
    if (s.isNeg()) return "short";
    if (!s.isZero()) return "over";
    if (new Set(row).size > 1) return "mixed";
    if (used.has(row[0])) return "same";
    used.add(row[0]);
    return "right";
  });
}
/** A tile of size `den` can go in a bar while the bar holds no more than one whole. */
export const fits = (row: number[], den: number) => !Frac.ONE.sub(sumOf([...row, den])).isNeg();

/** The next tray size up or down from `from` (free play's bottom skips 7, 9 and 11, which have no tiles). */
export const nextSize = (from: number, to: number) =>
  to > from ? BAR_SIZES.find((s) => s > from) ?? from : [...BAR_SIZES].reverse().find((s) => s < from) ?? from;
/** A size's colour for writing on white: the yellow is too pale, so a darker orange. */
export const barText = (den: number) => (den === 4 ? "#e67700" : BAR_COLORS[den]);

export type EqBarsNotice = "smaller" | "whole" | "streak10";
export const EQBARS_NOTICES: EqBarsNotice[] = ["smaller", "whole", "streak10"];
/** What a finished board shows: ten in a row, a bar with a smaller bottom than the target's, or a whole as tiles. */
export function eqBarsNotice(t: EqBarsTask, rows: number[][], streak: number): EqBarsNotice | null {
  if (streak === 10) return "streak10";
  if (rows.some((r) => r.length && r[0] < t.d)) return "smaller";
  if (t.n === t.d) return "whole";
  return null;
}

export type LiveEqBars = Omit<EndlessGame<EqBarsNotice, EqBarsLevel>, "mode"> & {
  mode: GameMode;
  /** Free play's top bar, n tiles of 1/d, and how many bars beneath it: the teacher's choice. */
  n: number;
  d: number;
  bars: number;
  /** The tiles in each bar, top to bottom. */
  rows: number[][];
  /** Tiles taken out on this board; any at all costs the third star. */
  outs: number;
  /** The best stars this board has earned so far. */
  best: number;
};
export const EQBARS_START: LiveEqBars = { mode: "puzzle", stage: 0, level: 1, seed: 1, rows: [], outs: 0, best: 0, streak: 0, said: null, n: 1, d: 2, bars: 5 };

export function eqBarsNow(d: Pick<LiveEqBars, "mode" | "stage" | "level" | "seed" | "n" | "d" | "bars">): EqBarsTask {
  if (d.mode === "free") return { n: d.n, d: d.d, rows: d.bars };
  if (d.mode === "puzzle") return eqBarsTask(...EQBARS_LADDER[d.stage]);
  const pool = POOLS[d.level];
  return eqBarsTask(...pool[Math.floor(rng(d.seed)() * pool.length)]);
}
