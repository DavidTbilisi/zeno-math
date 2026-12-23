// Venn counting by hand: two or three sets, a number in every region (the outside, "neither", is region 0), and the
// given facts, each a sum over the regions it covers. Each fact checks itself as the regions fill, so a number that
// counts the overlap twice shows at once. Regions are bitmasks over the sets, as in sets.ts.

/** A fact: the regions inside every set of `inn` and outside every set of `out`; value null = what is asked. */
export type VennFact = { inn: number; out: number; value: number | null; text: string };
/** `tries`: the asked totals to reach (an item's options I, II, III); `answer`: the item's answer, as text. */
export type VennSpec = { ask: string; sets: string[]; facts: VennFact[]; tries: number[]; answer: string };
/** The piece: a number per region ("" not filled yet), the region tapped (-1: none), the fact lit, totals reached. */
export type LiveVenn = { spec: VennSpec; vals: string[]; sel: number; lit: number; reached: number[]; double: boolean; answer: boolean };

export const vennOf = (spec: VennSpec): LiveVenn => ({ spec, vals: Array(1 << spec.sets.length).fill(""), sel: -1, lit: -1, reached: [], double: false, answer: false });

export const covers = (f: VennFact, r: number) => (r & f.inn) === f.inn && (r & f.out) === 0;
const regionsOf = (n: number) => Array.from({ length: 1 << n }, (_, r) => r);

export type FactMark = "ok" | "bad" | "open" | "asked";
/** A fact as the regions stand: its parts (null = not filled), the sum of the filled ones, and its mark. */
export function factNow(s: LiveVenn, f: VennFact): { parts: (number | null)[]; sum: number; mark: FactMark } {
  const parts = regionsOf(s.spec.sets.length).filter((r) => covers(f, r)).map((r) => (s.vals[r] === "" ? null : Number(s.vals[r])));
  const sum = parts.reduce<number>((a, v) => a + (v ?? 0), 0);
  const full = parts.every((v) => v !== null);
  // Over the target is wrong already, before every part is in.
  const mark = f.value === null ? "asked" : full ? (sum === f.value ? "ok" : "bad") : sum > f.value ? "bad" : "open";
  return { parts, sum, mark };
}

/** Every given fact holds and every region is filled: what is asked can be read off. */
export const solved = (s: LiveVenn) => s.vals.every((v) => v !== "") && s.spec.facts.every((f) => factNow(s, f).mark !== "bad" && factNow(s, f).mark !== "open");

/** Put a region's number; a filled picture where every fact holds records the asked total if it is one to reach. */
export function setValue(s: LiveVenn, r: number, v: string): LiveVenn {
  const next = { ...s, vals: s.vals.map((x, k) => (k === r ? v : x)) };
  const asked = s.spec.facts.find((f) => f.value === null);
  if (!asked || !solved(next)) return next;
  const got = factNow(next, asked).sum;
  return s.spec.tries.includes(got) && !next.reached.includes(got) ? { ...next, reached: [...next.reached, got] } : next;
}

/**
 * Adding the circles' totals counts a region once per circle it is in. With every region inside filled: the circle
 * totals, their plain sum, how many of that are counted too often, and the true number inside the circles.
 */
export function doubleCount(s: LiveVenn): { totals: number[]; naive: number; over: number; union: number } | null {
  const n = s.spec.sets.length;
  const inside = regionsOf(n).filter((r) => r > 0);
  if (inside.some((r) => s.vals[r] === "")) return null;
  const v = (r: number) => Number(s.vals[r]);
  const totals = s.spec.sets.map((_, i) => inside.filter((r) => (r >> i) % 2).reduce((a, r) => a + v(r), 0));
  const naive = totals.reduce((a, b) => a + b, 0);
  const union = inside.reduce((a, r) => a + v(r), 0);
  return { totals, naive, over: naive - union, union };
}

/** How many circles a region is in. */
export const depth = (r: number) => r.toString(2).replace(/0/g, "").length;
