// Practice: Fractions and decimals in one sum. Easy: a decimal and a fraction that ends as a decimal, so the fraction
// is written as a decimal (0.75 + 3 1/4 = 0.75 + 3.25 = 4). Medium: a fraction that never ends as a decimal, so the
// decimal is written as a fraction instead (2.5 − 1 1/6 = 2 1/2 − 1 1/6 = 1 1/3). Hard: brackets and a division, as
// in (2 1/4 − 1.25) : 0.05 and 3.8 : (1.6 + 2/5). Rounding a fraction such as 1/6 to a decimal and carrying on is the
// slip: the answer comes out near, not equal.
import type { Frac } from "../fraction";
import { fr, gcd, num, tidy } from "../practiceKit";
import type { Gen, Part, Rng } from "../practiceTypes";
import { mixed, shown, story } from "./fractionStories";

const ENDS = [2, 4, 5, 8, 10, 20, 25] as const;
const GOES_ON = [3, 6, 7, 9, 12, 15] as const;

/** A decimal with one or two places, from lo to hi, as a fraction and as text. */
function decimal(r: Rng, lo: number, hi: number, places = r.pick([1, 2])): Frac {
  for (;;) {
    const t = 10 ** places;
    const f = fr(r.int(Math.ceil(lo * t), Math.floor(hi * t)), t);
    if (f.d !== 1) return f;
  }
}
const dec = (f: Frac) => tidy(f.toNumber());
/** a − b or a + b with the two fractions over their lowest common bottom: 5/2 − 7/6 = 15/6 − 7/6 = 8/6. */
function overCommon(a: Frac, b: Frac, plus: boolean): string {
  const l = (a.d * b.d) / gcd(a.d, b.d);
  const [x, y] = [a.n * (l / a.d), b.n * (l / b.d)];
  const raw = plus ? x + y : x - y;
  const res = plus ? a.add(b) : a.sub(b);
  const lowest = res.d === l ? "" : ` = \\frac{${raw}}{${l}}`;
  return `\\frac{${a.n}}{${a.d}} ${plus ? "+" : "-"} \\frac{${b.n}}{${b.d}} = \\frac{${x}}{${l}} ${plus ? "+" : "-"} \\frac{${y}}{${l}}${lowest} = ${shown(res).tex}`;
}

const gen: Gen = (r, L, w) => {
  const W = w.fracDecMix;
  const plus = r.next() < 0.5;

  if (L === 1) {
    // A decimal and a fraction that ends: the fraction goes over to a decimal.
    const f = mixed(r, 0, 4, ENDS);
    const a = decimal(r, plus ? 0 : f.f.toNumber() + 0.1, plus ? 6 : f.f.toNumber() + 6);
    const res = plus ? a.add(f.f) : a.sub(f.f);
    const first = plus && r.next() < 0.5;
    const q = first ? `${f.tex} + ${dec(a)}` : `${dec(a)} ${plus ? "+" : "-"} ${f.tex}`;
    const steps = [`${f.tex} = ${dec(f.f)}`, first ? `${dec(f.f)} + ${dec(a)} = ${dec(res)}` : `${dec(a)} ${plus ? "+" : "-"} ${dec(f.f)} = ${dec(res)}`];
    return { prompt: W.calc, q, answer: num(res.toNumber()), show: dec(res), plain: dec(res), format: "number", steps };
  }

  if (L === 2) {
    // A fraction that never ends: the decimal goes over to a fraction.
    for (;;) {
      const f = mixed(r, 0, 3, GOES_ON);
      // Decimals a child turns into fractions at sight: tenths, halves and quarters.
      const a = fr(r.int(plus ? 0 : Math.ceil(f.f.toNumber()), plus ? 4 : Math.ceil(f.f.toNumber()) + 4) * 100 + r.pick([10, 20, 30, 40, 50, 60, 70, 80, 90, 25, 75]), 100);
      const res = plus ? a.add(f.f) : a.sub(f.f);
      if (res.n <= 0 || res.d === 1) continue;
      const first = r.next() < 0.4;
      const [x, y] = first ? [f.f, a] : [a, f.f];
      if (!plus && first) continue;
      const q = first ? `${f.tex} + ${dec(a)}` : `${dec(a)} ${plus ? "+" : "-"} ${f.tex}`;
      const steps = [`${dec(a)} = ${shown(a).tex}`, overCommon(x, y, plus)];
      // The fraction rounded to hundredths and the sum done in decimals.
      const rounded = Math.round(f.f.toNumber() * 100) / 100;
      const near = plus ? a.toNumber() + rounded : a.toNumber() - rounded;
      const slip = fr(Math.round(near * 100), 100);
      const part: Part = story(W.calcFraction, res, steps, [["roundedForever", slip, { x: tidy(slip.toNumber()), f: f.txt, r: tidy(rounded), d: dec(a), a: shown(a).txt }]]);
      return { ...part, q };
    }
  }

  // Brackets and a division, every number ending, the answer a decimal.
  for (;;) {
    const f = mixed(r, 0, 3, [2, 4, 5, 20, 25]);
    const a = decimal(r, plus ? 0 : f.f.toNumber() + 0.1, plus ? 5 : f.f.toNumber() + 5);
    const inner = plus ? a.add(f.f) : a.sub(f.f);
    if (inner.n <= 0) continue;
    const bracket = `\\left(${dec(a)} ${plus ? "+" : "-"} ${f.tex}\\right)`;
    const innerLine = `${f.tex} = ${dec(f.f)},\\quad ${dec(a)} ${plus ? "+" : "-"} ${dec(f.f)} = ${dec(inner)}`;
    if (r.next() < 0.5) {
      // (A ± f) : c, by a decimal divisor that leaves at most three places.
      const c = fr(r.pick([5, 25, 4, 2, 5, 125]), r.pick([10, 100]));
      const res = inner.div(c);
      if (c.isOne() || res.toNumber() * 1000 !== Math.round(res.toNumber() * 1000) || res.toNumber() > 500) continue;
      return { prompt: W.calc, q: `${bracket} : ${dec(c)}`, answer: num(res.toNumber()), show: dec(res), plain: dec(res), format: "number", steps: [innerLine, `${dec(inner)} : ${dec(c)} = ${dec(res)}`] };
    }
    // c : (A ± f), c made from the answer so the division comes out.
    const res = decimal(r, 0, 4, 1);
    const c = inner.mul(res);
    if (c.toNumber() * 1000 !== Math.round(c.toNumber() * 1000) || c.d === 1 && c.n > 99) continue;
    return { prompt: W.calc, q: `${dec(c)} : ${bracket}`, answer: num(res.toNumber()), show: dec(res), plain: dec(res), format: "number", steps: [innerLine, `${dec(c)} : ${dec(inner)} = ${dec(res)}`] };
  }
};

export default gen;
