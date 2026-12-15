// Practice: Egyptian fractions. The Egyptians wrote every fraction as a sum of different unit fractions, fractions
// with 1 on top: 23/40 was 1/4 + 1/5 + 1/8, which they read as 23 loaves shared among 40 people, each getting a
// quarter, a fifth and an eighth of a loaf. Easy: two unit fractions as one fraction. Medium: three of them, and the
// unit fraction missing from a sum of two. Hard: the part missing from a sum of three, also as the loaves shared out.
// Adding tops and bottoms, and taking them from each other, are the slips.
import { fill } from "../chart";
import type { Frac } from "../fraction";
import { fr } from "../practiceKit";
import type { Gen, Rng } from "../practiceTypes";
import { shown, story } from "./fractionStories";

const unit = (d: number) => `\\frac{1}{${d}}`;
const lcm = (ds: number[]) => ds.reduce((l, d) => (l * d) / gcdOf(l, d), 1);
const gcdOf = (a: number, b: number): number => (b ? gcdOf(b, a % b) : a);

/** k different bottoms from 2 to hi, smallest first, whose unit fractions add up to less than 1 over a bottom ≤ cap. */
function bottoms(r: Rng, k: number, hi: number, cap: number): number[] {
  for (;;) {
    const ds = new Set<number>();
    while (ds.size < k) ds.add(r.int(2, hi));
    const sorted = [...ds].sort((a, b) => a - b);
    const sum = sorted.reduce((s, d) => s.add(fr(1, d)), fr(0));
    if (sum.toNumber() < 1 && sum.n > 1 && lcm(sorted) <= cap) return sorted;
  }
}
/** The result over the common bottom l, when that is not already its lowest terms: = 5/35. */
const raw = (f: Frac, l: number) => (f.d === l ? "" : ` = \\frac{${(f.n * l) / f.d}}{${l}}`);
const total = (ds: number[]): Frac => ds.reduce((s, d) => s.add(fr(1, d)), fr(0));
/** The sum over the lowest common bottom: 1/4 + 1/5 + 1/8 = 10/40 + 8/40 + 5/40 = 23/40. */
const working = (ds: number[]) => {
  const l = lcm(ds);
  return `${ds.map(unit).join(" + ")} = ${ds.map((d) => `\\frac{${l / d}}{${l}}`).join(" + ")}${raw(total(ds), l)} = ${shown(total(ds)).tex}`;
};

const gen: Gen = (r, L, w) => {
  const W = w.egyptian;

  if (L === 1 || (L === 2 && r.next() < 0.45)) {
    // The sum of unit fractions as one fraction; adding across gives k over the sum of the bottoms.
    const ds = bottoms(r, L === 1 ? 2 : 3, L === 1 ? 10 : 12, L === 1 ? 60 : 120);
    const across = fr(ds.length, ds.reduce((s, d) => s + d, 0));
    return { ...story(W.sum, total(ds), [working(ds)], [["addAcross", across, { r: `${ds.length}/${ds.reduce((s, d) => s + d, 0)}`, big: `1/${ds[0]}` }]]), q: ds.map(unit).join(" + ") };
  }

  // The unit fraction missing from a sum: the sum less the parts that are given.
  const ds = bottoms(r, L === 2 ? 2 : 3, L === 2 ? 12 : 15, L === 2 ? 72 : 240);
  const missing = r.int(L === 2 ? 1 : 0, ds.length - 1);
  const given = ds.filter((_, i) => i !== missing);
  const sum = total(ds);
  const res = fr(1, ds[missing]);
  const left = sum.sub(total(given));
  // Taking the tops from each other and the bottoms from each other, part by part.
  const across = given.reduce((s: Frac | null, d) => (s && s.n > 1 && s.d > d ? fr(s.n - 1, s.d - d) : null), sum as Frac | null);
  const l = lcm([sum.d, ...given]);
  const steps = [
    `${shown(sum).tex} - ${given.map(unit).join(" - ")} = \\frac{${(sum.n * l) / sum.d}}{${l}} - ${given.map((d) => `\\frac{${l / d}}{${l}}`).join(" - ")}${raw(left, l)} = ${shown(left).tex}`,
  ];
  const slips: Parameters<typeof story>[3] = across && across.n > 0 ? [["subtractAcross", across, { work: `${shown(sum).txt} − ${given.map((d) => `1/${d}`).join(" − ")} = ${shown(left).txt}` }]] : [];
  if (L === 3 && r.next() < 0.5) {
    // The loaves: so many shared among so many people, each share written the Egyptian way.
    const prompt = fill(W.loaves, { t: sum.n, p: sum.d, parts: given.map((d) => `1/${d}`).join(" + ") });
    return { ...story(prompt, res, [`${sum.n} : ${sum.d} = ${shown(sum).tex}`, ...steps], slips), q: `${shown(sum).tex} = ${given.map(unit).join(" + ")} + \\square` };
  }
  return { ...story(W.missing, res, steps, slips), q: `${shown(sum).tex} = ${ds.map((d, i) => (i === missing ? "\\square" : unit(d))).join(" + ")}` };
};

export default gen;
