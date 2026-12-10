// The rule cards for fractions: one card per operation, the rule in a sentence and the working in colour, tops blue,
// bottoms red, the answer green. The working goes a step at a time, and each step is answered by tapping one of a few
// tiles: the right number and the numbers the usual mistakes give (adding the tops when the rule says times, flipping
// the first fraction, adding the bottoms), each wrong one with the reason it is wrong. The die deals new numbers.
// Worked out here; the board's piece (src/live/RuleCard.tsx) only draws it.
import { rng } from "./random";

export type RuleOp = "×" | "÷" | "+" | "-";
export const RULE_OPS: readonly RuleOp[] = ["×", "÷", "+", "-"];

export type LiveRuleCard = { op: RuleOp; seed: number; done: number; miss: RuleWhy | null };
export const RULE_START: LiveRuleCard = { op: "×", seed: 1, done: 0, miss: null };

/** The reason a wrong tile is wrong, a locale key. */
export type RuleWhy = "added" | "across" | "flipFirst" | "noFlip" | "addBottoms" | "notCommon" | "sameTop" | "addedToBoth" | "oldTops" | "bottomAdded" | "notDone" | "oneSide" | "sign";
/** What a step asks, a locale key. */
export type RuleAsk = "tops" | "bottoms" | "flip" | "common" | "renameA" | "renameB" | "sum" | "lowest";

export type RuleChoice = { text: string; why: RuleWhy | null };
export type RuleStep = { ask: RuleAsk; right: string; choices: RuleChoice[]; vars: Record<string, number> };
export type RuleTask = { a: number; b: number; c: number; d: number; steps: RuleStep[]; answer: [number, number] };

export const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
const lcm = (x: number, y: number) => (x / gcd(x, y)) * y;
const frac = (n: number, d: number) => (d === 1 ? `${n}` : `${n}/${d}`);

/** The right tile and the mistakes' tiles, without repeats and without any that would read as right. */
function step(ask: RuleAsk, right: string, traps: RuleChoice[], vars: Record<string, number>, next: () => number): RuleStep {
  const choices: RuleChoice[] = [{ text: right, why: null }];
  for (const t of traps) if (!choices.some((c) => c.text === t.text) && !/^-|^0(\/|$)|\/(-|0$)/.test(t.text)) choices.push(t);
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { ask, right, choices, vars };
}

/** The last step when the answer is not in lowest terms: divide top and bottom by their gcd. */
function lowest(n: number, d: number, next: () => number): RuleStep | null {
  const g = gcd(n, d);
  if (g === 1) return null;
  const p = [2, 3, 5, 7].find((f) => g % f === 0 && f < g);
  const traps: RuleChoice[] = [{ text: frac(n, d / g), why: "oneSide" }];
  if (p) traps.push({ text: frac(n / p, d / p), why: "notDone" });
  return step("lowest", frac(n / g, d / g), traps, { n, d, g, f: p ?? g }, next);
}

/** A card's numbers and steps: proper fractions in lowest terms with bottoms 2–9, the first the larger for −. */
export function ruleTask(op: RuleOp, seed: number): RuleTask {
  const next = rng(seed * 7 + RULE_OPS.indexOf(op) + 1);
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  let [a, b, c, d] = [0, 0, 0, 0];
  for (;;) {
    [b, d] = [int(2, 9), int(2, 9)];
    [a, c] = [int(1, b - 1), int(1, d - 1)];
    if (gcd(a, b) > 1 || gcd(c, d) > 1) continue;
    if (op === "-" && a * d <= c * b) continue;
    if ((op === "+" || op === "-") && lcm(b, d) > 36) continue;
    if (op === "÷" && a === c && b === d) continue;
    break;
  }
  const steps: RuleStep[] = [];
  let n: number;
  let m: number;
  if (op === "×" || op === "÷") {
    // ÷ is × by the second fraction flipped; after that both are "times the top, times the bottom".
    const [p, q] = op === "÷" ? [d, c] : [c, d];
    if (op === "÷") steps.push(step("flip", frac(d, c), [{ text: frac(c, d), why: "noFlip" }, { text: frac(b, a), why: "flipFirst" }], { c, d }, next));
    [n, m] = [a * p, b * q];
    steps.push(step("tops", String(n), [{ text: String(a + p), why: "added" }, { text: String(a * q), why: "across" }], { x: a, y: p, r: n }, next));
    steps.push(step("bottoms", String(m), [{ text: String(b + q), why: "added" }, { text: String(b * p), why: "across" }], { x: b, y: q, r: m }, next));
  } else {
    const L = lcm(b, d);
    const [ka, kc] = [L / b, L / d];
    const [A, C] = [a * ka, c * kc];
    if (b !== d) {
      const traps: RuleChoice[] = [{ text: String(b + d), why: "addBottoms" }, { text: String(Math.min(b, d)), why: "notCommon" }];
      if (Math.max(b, d) !== L) traps.push({ text: String(Math.max(b, d)), why: "notCommon" });
      steps.push(step("common", String(L), traps, { b, d, L }, next));
      if (ka > 1) steps.push(step("renameA", frac(A, L), [{ text: frac(a, L), why: "sameTop" }, { text: frac(a + L - b, L), why: "addedToBoth" }], { n: a, d: b, k: ka, L }, next));
      if (kc > 1) steps.push(step("renameB", frac(C, L), [{ text: frac(c, L), why: "sameTop" }, { text: frac(c + L - d, L), why: "addedToBoth" }], { n: c, d, k: kc, L }, next));
    }
    const plus = op === "+";
    [n, m] = [plus ? A + C : A - C, L];
    const old = plus ? a + c : a - c;
    // Tops and bottoms both added (or both taken away) is the classic slip; so is using the tops from before renaming.
    steps.push(step("sum", frac(n, L), [
      { text: frac(old, plus ? b + d : b - d), why: "bottomAdded" },
      { text: frac(n, plus ? 2 * L : 0), why: "bottomAdded" },
      { text: frac(old, L), why: "oldTops" },
      ...(plus ? [] : [{ text: frac(A + C, L), why: "sign" as const }]),
    ], { x: A, y: C, r: n, L }, next));
  }
  const last = lowest(n, m, next);
  if (last) steps.push(last);
  const g = gcd(n, m);
  return { a, b, c, d, steps, answer: [n / g, m / g] };
}

/** A tile tapped: the right one moves the card on a step, a wrong one keeps it and says why. */
export function ruleTap(s: LiveRuleCard, text: string): LiveRuleCard {
  const t = ruleTask(s.op, s.seed);
  const cur = t.steps[s.done];
  if (!cur) return s;
  const pick = cur.choices.find((c) => c.text === text);
  if (!pick) return s;
  return pick.why ? { ...s, miss: pick.why } : { ...s, done: s.done + 1, miss: null };
}
