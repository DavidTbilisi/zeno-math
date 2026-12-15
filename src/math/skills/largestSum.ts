// Practice: The largest sum from a table: one number from each row, chosen so the sum is as big as it can be, which
// means the biggest number in each row, found by comparing values written as fractions, improper fractions and mixed
// numbers. Easy: two rows of four. Medium: two rows of five. Hard: the largest difference, the number taken away from
// one column and taken from the other, so the smallest is taken away. Going by the biggest numerator and taking away
// the biggest number are the slips.
import { fill } from "../chart";
import type { Frac } from "../fraction";
import { fr, gcd } from "../practiceKit";
import type { Gen, Rng } from "../practiceTypes";
import { shown, story } from "./fractionStories";

/** A number as written in the table: its value, the numerator a hasty reader goes by, and how it is written. */
type Cell = { f: Frac; top: number; tex: string; txt: string };

function cell(r: Rng): Cell {
  const d = r.pick([2, 3, 4, 5, 6, 8, 10, 12]);
  const n = () => r.pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((k) => gcd(k, d) === 1));
  const kind = r.int(0, 2);
  if (kind === 0) {
    const t = n();
    return { f: fr(t, d), top: t, tex: `\\frac{${t}}{${d}}`, txt: `${t}/${d}` };
  }
  const whole = r.int(1, 6);
  const k = n();
  const s = shown(fr(whole * d + k, d));
  // An improper fraction is read by its big numerator; a mixed number by the small one of its fraction part.
  return kind === 1 ? { f: s.f, top: whole * d + k, tex: `\\frac{${whole * d + k}}{${d}}`, txt: `${whole * d + k}/${d}` } : { f: s.f, top: k, tex: s.tex, txt: s.txt };
}

/** k cells of different values. */
function line(r: Rng, k: number): Cell[] {
  const out: Cell[] = [];
  while (out.length < k) {
    const c = cell(r);
    if (out.every((o) => !o.f.sub(c.f).isZero())) out.push(c);
  }
  return out;
}

const big = (cs: Cell[], by: (c: Cell) => number) => cs.reduce((m, c) => (by(c) > by(m) ? c : m));

const gen: Gen = (r, L, w) => {
  const W = w.largestSum;
  if (L === 3) {
    const [left, right] = [line(r, 4), line(r, 4)];
    const a = big(left, (c) => c.f.toNumber());
    const b = big(right, (c) => -c.f.toNumber());
    if (a.f.sub(b.f).n <= 0) return gen(r, L, w);
    const res = a.f.sub(b.f);
    const q = `\\begin{array}{|c|c|} \\hline ${left.map((c, i) => `${c.tex} & ${right[i].tex}`).join(" \\\\ \\hline ")} \\\\ \\hline \\end{array}`;
    const work = `${a.txt} − ${b.txt} = ${shown(res).txt}`;
    const bigRight = big(right, (c) => c.f.toNumber());
    return { ...story(W.diff, res, [`\\text{${fill(W.pickDiff, { a: a.txt, b: b.txt })}}`, `${a.tex} - ${b.tex} = ${shown(res).tex}`], [
      ["largestBothTaken", a.f.sub(bigRight.f), { work }],
      ["numeratorsCompared", big(left, (c) => c.top).f.sub(big(right, (c) => -c.top).f), { work }],
    ]), q };
  }
  const rows = [line(r, L === 1 ? 4 : 5), line(r, L === 1 ? 4 : 5)];
  const picks = rows.map((cs) => big(cs, (c) => c.f.toNumber()));
  const res = picks[0].f.add(picks[1].f);
  const q = `\\begin{array}{|${"c|".repeat(rows[0].length)}} \\hline ${rows.map((cs) => cs.map((c) => c.tex).join(" & ")).join(" \\\\ \\hline ")} \\\\ \\hline \\end{array}`;
  const work = `${picks[0].txt} + ${picks[1].txt} = ${shown(res).txt}`;
  const hasty = rows.map((cs) => big(cs, (c) => c.top));
  return { ...story(W.sum, res, [`\\text{${fill(W.pickSum, { a: picks[0].txt, b: picks[1].txt })}}`, `${picks[0].tex} + ${picks[1].tex} = ${shown(res).tex}`], [["numeratorsCompared", hasty[0].f.add(hasty[1].f), { work }]]), q };
};

export default gen;
