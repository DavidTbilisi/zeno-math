// "If … then" by hand, for the master's exam's conditional items: each rule is drawn as arrows "if all of these, then
// that" (s ∧ a → z), the learner flips an arrow round one of its "if"s (the contrapositive: s ∧ ¬z → ¬a, the same rule)
// and links two arrows when the end of one is a start of the other (a → b and b ∧ c → d give a ∧ c → d). Each answer
// option is then tested against the rules by truth table: it follows, or a row of values is shown where every rule
// holds and the claim fails. An option that only turns an arrow round, or negates both ends, is named as that trap.
// "x ↔ y" gives its arrows both ways, so "s exactly when b ∧ ¬d" can be linked like any rule.
import { evalNode, parseFormula, rowsFor, varsOf, type LogicWords, type Node } from "./logic";

export type CondSpec = {
  /** One letter a line: "s = the photographer uses a fast shutter". */
  names: string;
  /** The rules, one formula a line, in logic.ts syntax ("s -> (a -> z)"). */
  rules: string;
  /** The answer options as formulas, one a line. */
  claims: string;
  /** An "equivalent statement" item: an option must say the same as the rule, not only follow from it. */
  same?: boolean;
};

export type Lit = { v: string; neg: boolean };
/** "If every one of `ifs`, then `then`". */
export type Arrow = { ifs: Lit[]; then: Lit };
export type Card = Arrow & { made?: boolean };

export type LiveCondChain = { spec: CondSpec; cards: Card[]; test: number };

const lit = (n: Node): Lit | null =>
  n.t === "var" ? { v: n.name, neg: false } : n.t === "not" ? ((l) => l && { ...l, neg: !l.neg })(lit(n.a)) : null;
/** The letters of an "and" of letters, or null when it is anything else. */
function conj(n: Node): Lit[] | null {
  if (n.t === "bin" && n.op === "and") {
    const [a, b] = [conj(n.a), conj(n.b)];
    return a && b ? [...a, ...b] : null;
  }
  const l = lit(n);
  return l && [l];
}
const same = (a: Lit, b: Lit) => a.v === b.v && a.neg === b.neg;
const neg = (l: Lit): Lit => ({ ...l, neg: !l.neg });
const uniq = (ls: Lit[]) => ls.filter((l, i) => ls.findIndex((m) => same(l, m)) === i);

/** A formula as arrows, or null when it is not an arrow, an arrow of arrows, or an "exactly when" of letters. */
export function arrowsOf(n: Node): Arrow[] | null {
  if (n.t === "bin" && n.op === "iff") {
    const [ab, ba] = [arrowsOf({ t: "bin", op: "imp", a: n.a, b: n.b }), arrowsOf({ t: "bin", op: "imp", a: n.b, b: n.a })];
    return ab && ba ? [...ab, ...ba] : null;
  }
  if (n.t !== "bin" || n.op !== "imp") return null;
  const ifs = conj(n.a);
  if (!ifs) return null;
  // "s → (a → z)" is "s ∧ a → z"; "x → b ∧ c" is two arrows, one to each.
  const rest = n.b.t === "bin" && n.b.op === "imp" ? arrowsOf(n.b) : conj(n.b)?.map((then) => ({ ifs: [], then }));
  return rest?.map((r) => ({ ifs: uniq([...ifs, ...r.ifs]), then: r.then })) ?? null;
}

/** The contrapositive round the k-th "if": that one and the "then" swap places, both negated. The same rule. */
export const flip = (a: Arrow, k: number): Arrow => ({ ifs: a.ifs.map((l, i) => (i === k ? neg(a.then) : l)), then: neg(a.ifs[k]) });

/** `x` then `y`: x's end is one of y's starts, so x's starts lead to y's end. Null when they do not meet. */
export function link(x: Arrow, y: Arrow): Arrow | null {
  const k = y.ifs.findIndex((l) => same(l, x.then));
  if (k < 0) return null;
  return { ifs: uniq([...x.ifs, ...y.ifs.filter((_, i) => i !== k)]), then: y.then };
}

/** Same arrow: the same "then" and the same "if"s in any order. */
export const sameArrow = (a: Arrow, b: Arrow) =>
  same(a.then, b.then) && a.ifs.length === b.ifs.length && a.ifs.every((l) => b.ifs.some((m) => same(l, m)));

export const litText = (l: Lit) => (l.neg ? "¬" : "") + l.v;
export const arrowText = (a: Arrow) => `${a.ifs.map(litText).join(" ∧ ")} → ${litText(a.then)}`;

export type CondRead = {
  names: Record<string, string>;
  rules: Node[];
  /** Each rule's arrows, or null for a rule that is no arrow (it still counts in the test). */
  ruleArrows: (Arrow[] | null)[];
  claims: { node: Node; arrow?: Arrow }[];
  vars: string[];
};

export function readCond(spec: CondSpec, w: LogicWords): CondRead {
  const names: Record<string, string> = {};
  for (const line of spec.names.split("\n")) {
    const m = line.match(/^\s*(\w+)\s*=\s*(.+?)\s*$/);
    if (m) names[m[1]] = m[2];
  }
  const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
  const rules = lines(spec.rules).map((r) => parseFormula(r, w));
  const claims = lines(spec.claims).map((c) => {
    const node = parseFormula(c, w);
    const as = arrowsOf(node);
    return { node, arrow: as?.length === 1 ? as[0] : undefined };
  });
  return { names, rules, ruleArrows: rules.map(arrowsOf), claims, vars: varsOf([...rules, ...claims.map((c) => c.node)]) };
}

/** The cards a fresh piece starts with: every rule's arrows. */
export const cardsOf = (r: CondRead): Card[] => r.ruleArrows.flatMap((as) => as ?? []);

export const condChainOf = (spec: CondSpec, w: LogicWords): LiveCondChain => ({ spec, cards: cardsOf(readCond(spec, w)), test: -1 });

export type Trap = "converse" | "inverse";
export type Verdict = {
  holds: boolean;
  /** Values that keep every rule and break the claim (or, for "says the same", where the two differ). */
  counter?: Record<string, boolean>;
  /** The card the claim already is, −1 when none. */
  card: number;
  /** A turned-round or both-negated card, when the claim is one. */
  trap?: { kind: Trap; card: number };
};

/** Does claim `i` follow from the rules (or say the same as the rule)? Checked on every row of the truth table. */
export function verdict(r: CondRead, cards: Card[], i: number, sameAsRule = false): Verdict {
  const c = r.claims[i];
  let counter: Record<string, boolean> | undefined;
  for (const env of rowsFor(r.vars, true)) {
    const rules = r.rules.every((n) => evalNode(n, env));
    const claim = evalNode(c.node, env);
    if (sameAsRule ? rules !== claim : rules && !claim) {
      counter = env;
      break;
    }
  }
  const a = c.arrow;
  const card = a ? cards.findIndex((k) => sameArrow(k, a)) : -1;
  let trap: Verdict["trap"];
  if (a && counter) {
    cards.some((k, j) =>
      k.ifs.some((l, m) => {
        const turned: Arrow = { ifs: k.ifs.map((x, n) => (n === m ? k.then : x)), then: l };
        const negated: Arrow = { ifs: k.ifs.map((x, n) => (n === m ? neg(x) : x)), then: neg(k.then) };
        trap = sameArrow(a, turned) ? { kind: "converse", card: j } : sameArrow(a, negated) ? { kind: "inverse", card: j } : undefined;
        return !!trap;
      }),
    );
  }
  return { holds: !counter, counter, card, trap };
}
