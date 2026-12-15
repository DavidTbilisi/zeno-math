// Practice: A digit for a divisor, as in 142□ : 6: every digit in the box that makes the number divisible. Easy: one
// divisor with a test of its own (2, 3, 4, 5, 9, 10, 25). Medium: a divisor tested as two that share no factor, 6 as
// 2 and 3, 18 as 2 and 9. Hard: divisible by one number but not by others, as in 34□ by 3 but neither by 5 nor 9.
// Checking only one of the two tests, and forgetting the "not", are the slips.
import { fill } from "../chart";
import type { Gen, Rng, Trap } from "../practiceTypes";

/** A divisor tested as two that share no factor. */
const SPLIT: Record<number, [number, number]> = { 6: [2, 3], 12: [4, 3], 15: [5, 3], 18: [2, 9], 36: [4, 9], 45: [5, 9] };
/** Divisible by the first and by none of the rest. */
const NOT: [number, ...number[]][] = [[3, 5, 9], [3, 2], [2, 4], [3, 9], [5, 2, 3], [4, 3], [9, 2], [2, 3, 5]];

/** A number of 3 or 4 digits as text with "□" in one place; the box is never the first digit at the easy level. */
function boxed(r: Rng, L: number): string {
  const len = r.int(3, 4);
  const digits = Array.from({ length: len }, (_, i) => String(i === 0 ? r.int(1, 9) : r.int(0, 9)));
  digits[L === 1 ? r.pick([len - 1, len - 1, r.int(1, len - 1)]) : r.int(0, len - 1)] = "□";
  return digits.join("");
}

const gen: Gen = (r, L, w) => {
  const W = w.starDivisible;
  for (;;) {
    const n = boxed(r, L);
    const offered = n.startsWith("□") ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const at = (d: number) => Number(n.replace("□", String(d)));
    const by = (k: number) => offered.filter((d) => at(d) % k === 0);
    const list = (ds: number[]) => (ds.length ? ds.join(", ") : "–");
    let cond: string;
    let right: number[];
    let steps: string[];
    let traps: Trap[] = [];
    if (L === 1) {
      const k = r.pick([2, 3, 4, 5, 9, 10, 25, 3, 9, 4]);
      cond = fill(W.by, { d: k });
      right = by(k);
      steps = [`\\text{${cond}:}\\ ${list(right)}`];
    } else if (L === 2) {
      const k = r.pick(Object.keys(SPLIT).map(Number));
      const [a, b] = SPLIT[k];
      cond = fill(W.by, { d: k });
      right = by(k);
      steps = [`${k} = ${a} \\cdot ${b}`, `\\text{${fill(W.by, { d: a })}:}\\ ${list(by(a))}`, `\\text{${fill(W.by, { d: b })}:}\\ ${list(by(b))}`, `\\text{${W.both}:}\\ ${list(right)}`];
      // Only the test for one of the two: more digits than fit.
      for (const [c, f] of [[b, a], [a, b]]) {
        const bad = by(c).find((d) => !right.includes(d));
        if (bad !== undefined && !traps.length) traps = [{ id: "oneTestOnly", a: { k: "divisors", n: 0, offered, right: by(c), digits: true }, vars: { x: by(c).join(", "), k: c, f, m: at(bad) } }];
      }
    } else {
      const [a, ...not] = r.pick(NOT);
      cond = not.length === 1 ? fill(W.byNot, { a, b: not[0] }) : fill(W.byNeither, { a, b: not[0], c: not[1] });
      right = by(a).filter((d) => not.every((k) => at(d) % k !== 0));
      steps = [`\\text{${fill(W.by, { d: a })}:}\\ ${list(by(a))}`, ...not.map((k) => `\\text{${fill(W.by, { d: k })}:}\\ ${list(by(k))}`), `\\text{${W.keep}:}\\ ${list(right)}`];
      // The "not" forgotten: every digit that passes the first test.
      const bad = by(a).find((d) => !right.includes(d));
      if (bad !== undefined) traps = [{ id: "notForgotten", a: { k: "divisors", n: 0, offered, right: by(a), digits: true }, vars: { x: by(a).join(", "), k: a, f: not.find((k) => at(bad) % k === 0)!, m: at(bad) } }];
    }
    if (right.length < 1 || right.length === offered.length) continue;
    return {
      prompt: fill(W.which, { cond }),
      q: n.replace("□", "\\square "),
      answer: { k: "divisors", n: 0, offered, right, digits: true, traps },
      show: right.join(", "),
      plain: right.join(", "),
      format: "digits",
      steps,
    };
  }
};

export default gen;
