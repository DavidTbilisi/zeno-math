// Practice: Fractions as decimals, which fractions can be written as a decimal that ends. A fraction in lowest terms
// can exactly when its bottom is made of 2s and 5s only, because those are the only primes in a power of ten. Easy:
// fractions already in lowest terms, yes or no. Medium: fractions to cancel first, where 18/45 is 2/5 and can, and
// 10/45 is 2/9 and cannot. Hard: the one of three that cannot, and the decimal itself for a bottom such as 8, 40 or
// 125, also for a mixed number. Judging before cancelling, and overlooking a prime other than 2 and 5 in the bottom,
// are the slips.
import { pickText } from "../mulDivKit";
import { fracTex, gcd, mixedTex, num, tidy } from "../practiceKit";
import type { MistakeId } from "../mistakes";
import type { Gen, Part, Rng } from "../practiceTypes";

/** Bottoms made of 2s and 5s only, past the ones known by heart. */
const ENDS = [4, 8, 20, 25, 40, 50, 125];
/** Bottoms with another prime in them. */
const GOES_ON = [3, 6, 7, 9, 12, 15, 30, 35, 45, 75];

/** d's prime factors, smallest first. */
function primes(d: number): number[] {
  const out: number[] = [];
  let rest = d;
  for (let p = 2; rest > 1; p++)
    while (rest % p === 0) {
      out.push(p);
      rest /= p;
    }
  return out;
}
/** A top below the bottom that shares no factor with it. */
const top = (r: Rng, d: number) => r.pick(Array.from({ length: Math.min(d, 60) - 1 }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1));
/** The smallest power of ten the bottom divides, for a bottom made of 2s and 5s. */
const tenPower = (d: number) => {
  let t = 10;
  while (t % d !== 0) t *= 10;
  return t;
};
const product = (d: number) => `${d} = ${primes(d).join(" \\times ")}`;

/** A fraction as asked, with what it is in lowest terms. */
type F = { n: number; d: number; low: { n: number; d: number }; ends: boolean };
const frac = (n: number, d: number): F => {
  const g = gcd(n, d);
  const low = { n: n / g, d: d / g };
  return { n, d, low, ends: primes(low.d).every((p) => p === 2 || p === 5) };
};
const txt = (f: { n: number; d: number }) => `${f.n}/${f.d}`;

const gen: Gen = (r, L, w) => {
  const W = w.finiteDecimal;
  const { yes, no } = w.productSum;
  /** A fraction in lowest terms that ends as a decimal, or one that goes on. */
  const lowest = (ends: boolean) => {
    const d = r.pick(ends ? ENDS : GOES_ON);
    return frac(top(r, d), d);
  };
  /** A fraction that is not in lowest terms: a factor that hides what the bottom is made of. */
  const hidden = (ends: boolean): F => {
    for (;;) {
      const f = lowest(ends);
      const k = r.pick(ends ? [3, 7, 9] : [2, 5]);
      if (f.low.d * k <= 100) return frac(f.low.n * k, f.low.d * k);
    }
  };
  /** The decimal a fraction that ends is equal to, with the lines that reach it by a power of ten. */
  const decimal = (f: F) => {
    const t = tenPower(f.low.d);
    const k = t / f.low.d;
    const v = (f.low.n * k) / t;
    const cancel = f.n === f.low.n ? [] : [`${fracTex(f.n, f.d)} = ${fracTex(f.low.n, f.low.d)}`];
    const widen = k === 1 ? `${fracTex(f.low.n, t)} = ${tidy(v)}` : `${fracTex(f.low.n, f.low.d)} = ${fracTex(f.low.n * k, t)} = ${tidy(v)}`;
    return { v, steps: [...cancel, widen] };
  };
  /** Why a fraction goes on: the prime in its bottom that no power of ten has. */
  const other = (f: F) => primes(f.low.d).find((p) => p !== 2 && p !== 5)!;
  /** For one that goes on: the bottom in primes, and ten itself not a multiple of the odd one out. */
  const goesOn = (f: F) => {
    const p = other(f);
    return [...(f.n === f.low.n ? [] : [`${fracTex(f.n, f.d)} = ${fracTex(f.low.n, f.low.d)}`]), ...(f.low.d === p ? [] : [product(f.low.d)]), `10 = ${p} \\times ${Math.floor(10 / p)} + ${10 % p}`];
  };
  const why = (f: F) => (f.ends ? decimal(f).steps : goesOn(f));
  const slipOf = (f: F): { id: MistakeId; vars: Record<string, string | number> } =>
    f.ends
      ? { id: "notReducedFirst", vars: { f: txt(f), low: txt(f.low), d: f.low.d, v: tidy(decimal(f).v) } }
      : { id: "otherPrimeInBottom", vars: { low: txt(f.low), d: f.low.d, p: other(f) } };
  /** Can it be written as a decimal: yes or no. Saying no to one that only has to be cancelled, and yes to one with
   *  another prime in its bottom, are named. */
  const canIt = (f: F): Part => {
    const [right, wrong] = f.ends ? [yes, no] : [no, yes];
    const named = !f.ends || f.n !== f.low.n;
    return pickText(r, W.canIt, right, named ? [{ text: wrong, ...slipOf(f) }] : [], named ? [] : [wrong], { q: fracTex(f.n, f.d), steps: why(f) });
  };

  if (L === 1) return canIt(lowest(r.next() < 0.5));
  if (L === 2) return canIt(r.next() < 0.25 ? lowest(r.next() < 0.5) : hidden(r.next() < 0.55));

  if (r.next() < 0.45) {
    // The one of three that cannot: beside it one that plainly can and one that can once it is cancelled.
    const [bad, masked] = [r.next() < 0.5 ? lowest(false) : hidden(false), hidden(true)];
    let plain = lowest(true);
    while (txt(plain) === txt(masked.low)) plain = lowest(true);
    return pickText(r, W.which, txt(bad), [{ text: txt(masked), ...slipOf(masked) }], [txt(plain)], { steps: [...why(masked), ...why(plain), ...why(bad)] });
  }
  // The decimal itself: the bottom widened to a power of ten. A mixed number keeps its whole part.
  const f = r.next() < 0.3 ? hidden(true) : lowest(true);
  const whole = r.next() < 0.3 ? r.int(1, 9) : 0;
  const { v, steps } = decimal(f);
  const value = whole + v;
  return {
    prompt: W.write,
    q: whole ? mixedTex(whole, f.n, f.d) : fracTex(f.n, f.d),
    answer: num(value, 1e-9, { form: "decimal" }),
    show: tidy(value),
    plain: tidy(value),
    format: "number",
    steps: whole ? [...steps, `${whole} + ${tidy(v)} = ${tidy(value)}`] : steps,
  };
};

export default gen;
