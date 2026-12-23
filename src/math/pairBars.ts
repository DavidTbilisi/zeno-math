// Word problems of one kind, by a bar model: two kinds of thing with a price or weight each, one kind d more than the
// other, and a total. Lay the d extras first (they have no partner), then pairs of one of each, until the bar of the
// total is full: the pairs and the extras are the counts. The same as the sum (total − d · value) : (a + b).
export type PairKind = { name: string; value: number };
/** `more`: which kind has the d extra; `asked`: the kind whose count is asked, or −1 for both together. */
export type PairSpec = { ask: string; kinds: PairKind[]; more: number; d: number; total: number; unit: string; asked: number; answer: string };
export type LivePair = { spec: PairSpec; extra: number; pairs: number; work: boolean; answer: boolean };

export const pairsOf = (spec: PairSpec): LivePair => ({ spec, extra: 0, pairs: 0, work: false, answer: false });

const pairValue = (s: PairSpec) => s.kinds[0].value + s.kinds[1].value;

/** What the laid blocks add up to. */
export const laid = (s: LivePair) => s.extra * s.spec.kinds[s.spec.more].value + s.pairs * pairValue(s.spec);

/** How many of each kind the bar holds now. */
export const countsOf = (s: LivePair) => s.spec.kinds.map((_, i) => s.pairs + (i === s.spec.more ? s.extra : 0));

/** Where the bar is: not full yet, past the total, full but with the wrong difference, or solved. */
export function stateOf(s: LivePair): "short" | "over" | "skew" | "done" {
  const sum = laid(s);
  if (sum < s.spec.total) return "short";
  if (sum > s.spec.total) return "over";
  return s.extra === s.spec.d ? "done" : "skew";
}

/** The calculation the bar stands for: the total less the extras, shared into pairs. */
export function workOf(spec: PairSpec) {
  const rest = spec.total - spec.d * spec.kinds[spec.more].value;
  const pair = pairValue(spec);
  return { rest, pair, pairs: rest / pair };
}
