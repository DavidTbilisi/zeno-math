// Practice: Fraction word problems, the stories a grade 6 textbook sets on the four operations with fractions and
// mixed numbers. Easy (one sum or difference): a boat's speed with the current and against it, and the part of a book
// left after two parts are read. Medium (one product or quotient): cloth for so many dresses, juice shared among jars,
// a walk's distance or speed, and two cans when one holds so many times as much. Hard (two steps): how far the boat
// goes with or against the current, how far apart two walkers started who met, and two diggers on one job. The
// current taken the wrong way, the part read given for the part left, the two numbers added for a product, "times as
// much" added on, and the two times of a job added are the slips.
import { fill } from "../chart";
import type { Frac } from "../fraction";
import type { MistakeId } from "../mistakes";
import { fr, gcd, mixedTex, num, plainFrac } from "../practiceKit";
import type { Gen, Part, Rng, Trap } from "../practiceTypes";

/** A number as the story says it ("2 1/4") and as the working writes it. */
type N = { f: Frac; txt: string; tex: string };

/** A value as a whole number, a fraction below 1 or a mixed number: the way the book writes its numbers. */
export function shown(f: Frac): N {
  const w = Math.trunc(f.n / f.d);
  const n = f.n - w * f.d;
  if (n === 0) return { f, txt: String(w), tex: String(w) };
  return w === 0 ? { f, txt: `${n}/${f.d}`, tex: f.tex() } : { f, txt: `${w} ${n}/${f.d}`, tex: mixedTex(w, n, f.d) };
}

/** A mixed number from lo to hi wholes (0: a fraction below 1) with a fraction part over one of the bottoms, in lowest terms. */
export function mixed(r: Rng, lo: number, hi: number, bottoms: readonly number[]): N {
  const d = r.pick([...bottoms]);
  const n = r.pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((k) => gcd(k, d) === 1));
  return shown(fr(r.int(lo, hi) * d + n, d));
}

/** The question: its answer in lowest terms, the slips that give another number, and the lines of working. */
export function story(prompt: string, res: Frac, steps: string[], slips: [MistakeId, Frac, Record<string, string | number>][] = []): Part {
  const seen = [res];
  const traps: Trap[] = [];
  for (const [id, v, vars] of slips) {
    if (v.n <= 0 || seen.some((s) => s.sub(v).isZero())) continue;
    seen.push(v);
    traps.push({ id, a: num(v.toNumber()), vars: { x: shown(v).txt, ...vars } });
  }
  const out = shown(res);
  return { prompt, q: "", answer: { ...num(res.toNumber(), 1e-9, { lowest: true }), traps }, show: out.tex, plain: res.d === 1 ? String(res.n) : plainFrac(res), format: "fraction", steps };
}

const gen: Gen = (r, L, w) => {
  const W = w.fracStories;
  /** A boat's own speed and the river's, on bottoms that share a small common one. */
  const boat = () => {
    const bottoms = r.pick([[2, 4], [2, 10], [5, 10], [2, 5], [4, 4]] as const);
    return { v: mixed(r, 8, 15, [bottoms[0]]), c: mixed(r, 1, 3, [bottoms[1]]), down: r.next() < 0.5 };
  };
  /** The boat's speed over the ground, and the line that works it out. */
  const ground = (v: N, c: N, down: boolean) => {
    const s = shown(down ? v.f.add(c.f) : v.f.sub(c.f));
    return { s, line: `${v.tex} ${down ? "+" : "-"} ${c.tex} = ${s.tex}`, work: `${v.txt} ${down ? "+" : "−"} ${c.txt} = ${s.txt}` };
  };

  if (L === 1) {
    if (r.next() < 0.6) {
      const { v, c, down } = boat();
      const { s, line, work } = ground(v, c, down);
      return story(fill(down ? W.boatDown : W.boatUp, { v: v.txt, c: c.txt }), s.f, [line], [["boatWrongWay", down ? v.f.sub(c.f) : v.f.add(c.f), { work }]]);
    }
    // Two parts of a book read, on different bottoms, with something left.
    for (;;) {
      const [a, b] = [mixed(r, 0, 0, [2, 3, 4, 5, 6]), mixed(r, 0, 0, [3, 4, 5, 6, 8, 10])];
      const read = a.f.add(b.f);
      if (a.f.d === b.f.d || read.toNumber() >= 1) continue;
      const left = fr(1).sub(read);
      const [rd, lf] = [shown(read), shown(left)];
      return story(fill(W.partLeft, { a: a.txt, b: b.txt }), left, [`${a.tex} + ${b.tex} = ${rd.tex}`, `1 - ${rd.tex} = ${lf.tex}`], [["partReadNotLeft", read, { v: lf.txt }]]);
    }
  }

  if (L === 2) {
    const kind = r.int(0, 3);
    if (kind === 0) {
      // So much cloth for one dress, so n dresses take n times as much. From 5 dresses up, so the words agree in every language.
      const [a, n] = [mixed(r, 1, 3, [2, 3, 4, 5]), r.int(5, 9)];
      const v = shown(a.f.mul(fr(n)));
      return story(fill(W.cloth, { a: a.txt, n }), v.f, [`${a.tex} \\times ${n} = ${v.tex}`], [["addedForTimes", a.f.add(fr(n)), { k: n, f: a.txt, v: v.txt }]]);
    }
    if (kind === 1) {
      const [each, n] = [mixed(r, 1, 5, [2, 4, 5, 10]), r.int(5, 9)];
      const t = shown(each.f.mul(fr(n)));
      return story(fill(W.jars, { t: t.txt, n }), each.f, [`${t.tex} \\div ${n} = ${each.tex}`]);
    }
    if (kind === 2) {
      const [v, t] = [mixed(r, 3, 5, [2, 4]), mixed(r, 1, 3, [2, 3])];
      const d = shown(v.f.mul(t.f));
      return r.next() < 0.5
        ? story(fill(W.walkFar, { v: v.txt, t: t.txt }), d.f, [`${v.tex} \\times ${t.tex} = ${d.tex}`])
        : story(fill(W.walkFast, { d: d.txt, t: t.txt }), v.f, [`${d.tex} \\div ${t.tex} = ${v.tex}`]);
    }
    // One can, and another holding k times as much: the second can first, then both.
    const [a, k] = [mixed(r, 6, 18, [2, 5]), mixed(r, 1, 2, [2, 3, 4])];
    const second = shown(a.f.mul(k.f));
    const both = shown(a.f.add(second.f));
    return story(fill(W.timesAs, { a: a.txt, k: k.txt }), both.f, [`${a.tex} \\times ${k.tex} = ${second.tex}`, `${a.tex} + ${second.tex} = ${both.tex}`], [
      ["timesAsAdded", a.f.add(a.f.add(k.f)), { a: a.txt, k: k.txt, s: second.txt, v: both.txt }],
    ]);
  }

  const kind = r.int(0, 2);
  if (kind === 0) {
    const { v, c, down } = boat();
    const t = shown(r.pick([fr(2), fr(3), fr(3, 2), fr(5, 2)]));
    const { s, line, work } = ground(v, c, down);
    const wrong = down ? v.f.sub(c.f) : v.f.add(c.f);
    const far = shown(s.f.mul(t.f));
    return story(fill(down ? W.boatFarDown : W.boatFarUp, { v: v.txt, c: c.txt, t: t.txt }), far.f, [line, `${s.tex} \\times ${t.tex} = ${far.tex}`], [["boatWrongWay", wrong.mul(t.f), { work }]]);
  }
  if (kind === 1) {
    const [a, b, t] = [mixed(r, 3, 5, [2, 4]), mixed(r, 3, 5, [2, 4]), mixed(r, 1, 2, [2, 3])];
    const both = shown(a.f.add(b.f));
    const d = shown(both.f.mul(t.f));
    return story(fill(W.apart, { a: a.txt, b: b.txt, t: t.txt }), d.f, [`${a.tex} + ${b.tex} = ${both.tex}`, `${both.tex} \\times ${t.tex} = ${d.tex}`]);
  }
  // Two diggers: the parts of the job done in a day add, so together they take less than the faster one alone.
  let [a, b] = [r.int(2, 12), r.int(2, 12)];
  while (a === b) b = r.int(2, 12);
  const day = shown(fr(1, a).add(fr(1, b)));
  const days = shown(fr(a * b, a + b));
  return story(fill(W.together, { a, b }), days.f, [`\\frac{1}{${a}} + \\frac{1}{${b}} = ${day.tex}`, `1 \\div ${day.tex} = ${days.tex}`], [["jobTimesAdded", fr(a + b), { a, b, p: day.txt, v: days.txt }]]);
};

export default gen;
