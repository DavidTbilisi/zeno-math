// A logic game by hand (schedules, groupings, orderings, as in the master's exam): the places, the people or things to
// put in them, and the rules, in the notation of logicPuzzles.ts. The learner drags each one into a place; every rule
// is true, false or not yet known from what is placed so far (unplaced = unknown, so "A@1 ∨ A@7" is not red before A
// is down), and the count of ways the rest can still be filled says at once when a placement has led nowhere. A
// question's "if …" is a supposition switched on and off, and each answer option can be tried on the board.
// logic.ts first: it and logicPuzzles.ts import each other, and logicPuzzles.ts must finish before logic.ts reads its presets.
import "./logic";
import { holds, low, parseRule, readBoard, readOptions, show, solve, type Board, type BoardSpec, type BoardWords, type CNode } from "./logicPuzzles";
export { BOARD_PRESETS, tw } from "./logicPuzzles";

export type LiveRuleBoard = {
  spec: BoardSpec;
  /** The place index of each item, −1 while it is in the pool. */
  pos: number[];
  /** The question's "if …" (spec.ask) counts as a rule. */
  suppose: boolean;
  /** The option being tried, −1 for none. */
  test: number;
};

export type Tri = boolean | null;

/** A rule against a part-filled board: null while an item it names is still unplaced and the rest does not decide it. */
export function tri(n: CNode, pos: number[], b: Board): Tri {
  switch (n.t) {
    case "atom": {
      const a = n.a;
      const xs = a.k === "at" ? [a.x] : [a.x, a.y];
      return xs.some((x) => pos[x] < 0) ? null : holds(n, pos, b);
    }
    case "not": {
      const v = tri(n.a, pos, b);
      return v === null ? null : !v;
    }
    case "and": {
      const [x, y] = [tri(n.a, pos, b), tri(n.b, pos, b)];
      return x === false || y === false ? false : x && y ? true : null;
    }
    case "or": {
      const [x, y] = [tri(n.a, pos, b), tri(n.b, pos, b)];
      return x === true || y === true ? true : x === false && y === false ? false : null;
    }
    case "imp":
      return tri({ t: "or", a: { t: "not", a: n.a }, b: n.b }, pos, b);
    case "iff": {
      const [x, y] = [tri(n.a, pos, b), tri(n.b, pos, b)];
      return x === null || y === null ? null : x === y;
    }
  }
}

/** "Item i is in place p" as a rule, so the solver counts only the ways that keep what is already placed. */
const pinned = (b: Board, i: number, p: number): CNode => ({ t: "atom", a: { k: "at", x: i, tag: low(b.places[p].name) } });

export type RuleLine = { text: string; node: CNode; now: Tri };
export type TryOption = { label: string; text: string; pos?: number[]; node?: CNode };

export type BoardNow = {
  b: Board;
  rules: RuleLine[];
  ask?: RuleLine;
  options: TryOption[];
  /** The positions shown: the learner's, or the option being tried when it is a whole arrangement. */
  shown: number[];
  /** How many items each place holds now. */
  filled: number[];
  /** Ways to place the rest so every rule (and the supposition, and the statement tried) holds. */
  ways: number;
};

export function boardNow(s: LiveRuleBoard, w: BoardWords): BoardNow {
  const b = readBoard(s.spec, w);
  const nodes = s.spec.rules.split("\n").map((r) => r.trim()).filter(Boolean).map((r) => parseRule(r, b, w));
  const { arrangements, statements } = readOptions(s.spec.options, b, w);
  const options: TryOption[] = [...arrangements.map((o) => ({ label: o.label, text: o.text, pos: o.pos })), ...statements.map((st) => ({ label: st.label, text: show(st.node, b), node: st.node }))];
  // Options are listed as written: arrangements and statements are never mixed in one item, so the order holds.
  const tried = options[s.test];
  const shown = tried?.pos ? tried.pos.map((p) => (p < 0 ? -1 : p)) : fit(s.pos, b);
  const line = (node: CNode): RuleLine => ({ text: show(node, b), node, now: tri(node, shown, b) });
  const askNode = s.spec.ask.trim() ? parseRule(s.spec.ask, b, w) : undefined;
  const extra = [...(s.suppose && askNode ? [askNode] : []), ...(tried?.node ? [tried.node] : [])];
  const pins = shown.flatMap((p, i) => (p >= 0 ? [pinned(b, i, p)] : []));
  const filled = b.places.map((_, p) => shown.filter((q) => q === p).length);
  return { b, rules: nodes.map(line), ask: askNode && line(askNode), options, shown, filled, ways: solve(b, [...nodes, ...extra, ...pins], w).count };
}

/** Where item `i` could go, the others staying put: the places with at least one way left. */
export function placesFor(s: LiveRuleBoard, i: number, w: BoardWords): boolean[] {
  const now = boardNow({ ...s, test: -1 }, w);
  const { b } = now;
  const nodes = now.rules.map((r) => r.node);
  const extra = s.suppose && now.ask ? [now.ask.node] : [];
  const pins = now.shown.flatMap((p, k) => (p >= 0 && k !== i ? [pinned(b, k, p)] : []));
  return solve(b, [...nodes, ...extra, ...pins], w).possible[i];
}

/** The positions sized to the pool (a board's spec can change under saved positions), each in range. */
export function fit(pos: number[], b: Board): number[] {
  return b.items.map((_, i) => (Number.isInteger(pos[i]) && pos[i] >= 0 && pos[i] < b.places.length ? pos[i] : -1));
}

/** Puts item `i` in place `p` (−1: back to the pool), unless that place is full. */
export function place(s: LiveRuleBoard, b: Board, i: number, p: number): LiveRuleBoard {
  const pos = fit(s.pos, b);
  if (p >= 0 && pos[i] !== p && pos.filter((q) => q === p).length >= b.places[p].max) return s;
  pos[i] = p;
  return { ...s, pos, test: -1 };
}

/** A fresh board for a spec: nothing placed, no supposition, nothing tried. */
export const ruleBoardOf = (spec: BoardSpec): LiveRuleBoard => ({ spec, pos: [], suppose: false, test: -1 });
