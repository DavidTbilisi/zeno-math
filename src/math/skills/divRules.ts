// Practice: Divisibility rules. Which of 2, 3, 4, 5, 6, 7, 8, 11 and 12 divide a number, the same nine at every level;
// the number grows: three digits, then four or five, then six or seven, so the tests read off the end, the digit sum,
// the shrinking chain for 7 and the digits in turn for 11 beat dividing. The question, check, slips (an even number
// taken for a multiple of 4, an odd multiple of 3 for one of 6, a multiple of 6 for one of 12) and worked picture are
// those of "Divisible by?" (src/math/divisible.ts).
import { fill } from "../chart";
import { divSlips, divTask } from "../divisible";
import type { Gen, Trap } from "../practiceTypes";

export const DIV_RULES = [2, 3, 4, 5, 6, 7, 8, 11, 12];
const RANGE: Record<1 | 2 | 3, [number, number]> = { 1: [100, 999], 2: [1_000, 99_999], 3: [100_000, 9_999_999] };

const gen: Gen = (r, L, w) => {
  const t = divTask(L, r.next, DIV_RULES, RANGE[L]);
  const traps: Trap[] = divSlips(t).map((s) => ({ id: s.id, a: { k: "divisors", n: t.n, offered: t.offered, right: s.right }, vars: s.vars }));
  return {
    prompt: fill(w.prompts.divisibility, { divs: t.offered.join(", ") }),
    q: String(t.n),
    answer: { k: "divisors", n: t.n, offered: t.offered, right: t.right, traps },
    show: t.right.join(", "),
    plain: t.right.join(", "),
    format: "divisors",
    solution: { kind: "divisible", spec: { n: t.n, offered: t.offered } },
  };
};

export default gen;
