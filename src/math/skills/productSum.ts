// Practice: Divisibility of a product and a sum, decided without working the product or the sum out. Easy (products):
// is 69 × 25 a multiple of 3 (one factor that is one is enough; for a prime, none means no), and a product divided by
// a number by dividing one factor. Medium (sums): is 24 + 21 a multiple of 3 (every part has to be one, and a single
// part that is not spoils it), also as stories: books on shelves, apples on plates, classes in buses. Hard: sums of
// products such as 6 × 22 + 9 × 4 + 33, two numbers neither of which is a multiple though their sum may be, a product
// that is a multiple of 6 with no factor that is, and a fraction of products cancelled before multiplying. One factor
// thought not enough, a product called a multiple with no factor that is, both factors divided, one part that is not
// a multiple overlooked, and "neither is, so no" are the slips.
import { fill } from "../chart";
import type { MistakeId } from "../mistakes";
import { pickText } from "../mulDivKit";
import { fr, num } from "../practiceKit";
import type { Gen, Part, Rng, Trap } from "../practiceTypes";
import { story } from "./fractionStories";

/** A multiple of d from lo to hi. */
const multiple = (r: Rng, d: number, lo: number, hi: number) => d * r.int(Math.ceil(lo / d), Math.floor(hi / d));
/** A number from lo to hi that is not a multiple of d. */
const other = (r: Rng, d: number, lo: number, hi: number) => {
  for (;;) {
    const n = r.int(lo, hi);
    if (n % d !== 0) return n;
  }
};
/** n as so many d and what is left: 23 = 3 × 7 + 2. */
const split = (n: number, d: number) => `${n} = ${d} \\times ${Math.floor(n / d)}${n % d ? ` + ${n % d}` : ""}`;
const times = (factors: number[]) => factors.join(" \\times ");
type Slip = { id: MistakeId; vars: Record<string, string | number> } | null;

const gen: Gen = (r, L, w) => {
  const W = w.productSum;
  /** A yes or no question about the sum or product in q; the slip is the other answer, when it has a name. */
  const ask = (prompt: string, q: string, yes: boolean, slip: Slip, steps: string[]): Part => {
    const [right, wrong] = yes ? [W.yes, W.no] : [W.no, W.yes];
    return pickText(r, prompt, right, slip ? [{ text: wrong, ...slip }] : [], slip ? [] : [wrong], { q, steps });
  };
  const isMultiple = (d: number) => fill(W.isMultiple, { d });

  /** A product of two or three factors and a prime d: a multiple of d exactly when one factor is. */
  const product = (): Part => {
    const d = r.pick([3, 5, 7, 11]);
    const yes = r.next() < 0.5;
    const factors = Array.from({ length: r.next() < 0.7 ? 2 : 3 }, () => other(r, d, 12, 60));
    if (yes) factors[r.int(0, factors.length - 1)] = multiple(r, d, 12, 99);
    const f = factors.find((n) => n % d === 0);
    const slip: Slip = f ? { id: "oneFactorEnough", vars: { f, d, q: f / d } } : { id: "noFactorDivides", vars: { d, list: factors.join(", ") } };
    return ask(isMultiple(d), times(factors), yes, slip, f ? [split(f, d), `${times(factors)} = ${d} \\times ${times(factors.map((n) => (n === f ? f / d : n)))}`] : factors.map((n) => split(n, d)));
  };

  /** A sum of two or three parts, numbers or products: a multiple of d when every part is, and not when just one is not. */
  const sum = (d: number, n: number, make: (i: number) => { tex: string; ok: boolean; why: string }): Part => {
    const draw = () => Array.from({ length: n }, (_, i) => make(i));
    let parts = draw();
    // No part twice: 36 + 36 + 36 asks nothing new of the second and third.
    while (new Set(parts.map((p) => p.tex)).size < n) parts = draw();
    const bad = parts.find((p) => !p.ok);
    return ask(isMultiple(d), parts.map((p) => p.tex).join(" + "), !bad, bad ? { id: "oneAddendSpoils", vars: { a: bad.tex.replace(/\\times/g, "×"), d } } : null, parts.map((p) => p.why));
  };
  const number = (d: number, ok: boolean) => {
    const n = ok ? multiple(r, d, 10, 60) : other(r, d, 10, 60);
    return { tex: String(n), ok, why: split(n, d) };
  };

  if (L === 1) {
    if (r.next() < 0.6) return product();
    // A product divided by d: one factor is divided, the other stays. When both could be, dividing both is the slip.
    const d = r.pick([3, 4, 5, 6, 7, 9, 15]);
    const a = multiple(r, d, 3 * d, 99);
    const b = r.next() < 0.4 ? multiple(r, d, 2 * d, 45) : other(r, d, 11, 35);
    const res = (a / d) * b;
    const [first, second] = r.next() < 0.5 ? [a, b] : [b, a];
    const work = `${a} ÷ ${d} = ${a / d}, ${a / d} × ${b} = ${res}`;
    const traps: Trap[] = b % d === 0 ? [{ id: "dividedBothFactors", a: num((a / d) * (b / d)), vars: { x: (a / d) * (b / d), d, work } }] : [];
    return { prompt: fill(W.divide, { d }), q: times([first, second]), answer: { ...num(res), traps }, show: String(res), plain: String(res), format: "number", steps: [`${a} \\div ${d} = ${a / d}`, `${a / d} \\times ${b} = ${res}`] };
  }

  if (L === 2) {
    const yes = r.next() < 0.5;
    if (r.next() < 0.55) {
      const d = r.pick([3, 4, 5, 6, 7, 9]);
      const n = r.next() < 0.65 ? 2 : 3;
      const spoiled = yes ? -1 : r.int(0, n - 1);
      return sum(d, n, (i) => number(d, i !== spoiled));
    }
    // The same as a story: everything together is shared out equally.
    const kind = r.pick(["shelves", "plates", "buses"] as const);
    const d = r.pick(kind === "shelves" ? [3, 4, 5, 6] : kind === "plates" ? [4, 5, 6, 8] : [2, 3, 4]);
    const n = kind === "buses" ? 3 : 2;
    const spoiled = yes ? -1 : r.int(0, n - 1);
    const parts = Array.from({ length: n }, (_, i) => (kind === "buses" ? (i === spoiled ? other(r, d, 18, 32) : multiple(r, d, 18, 32)) : i === spoiled ? other(r, d, 12, 48) : multiple(r, d, 12, 48)));
    const total = parts.reduce((s, x) => s + x, 0);
    const bad = parts.find((x) => x % d !== 0);
    const prompt = fill(W[kind], { a: parts[0], b: parts[1], c: parts[2] ?? "", d });
    return ask(prompt, "", !bad, bad ? { id: "oneAddendSpoils", vars: { a: bad, d } } : null, [...parts.map((x) => split(x, d)), `${parts.join(" + ")} = ${split(total, d)}`]);
  }

  const kind = r.int(0, 3);
  if (kind === 0) {
    // Numbers and products added: a product is a multiple of the prime d when one of its factors is.
    const d = r.pick([3, 5, 7]);
    const spoiled = r.next() < 0.5 ? -1 : r.int(0, 2);
    return sum(d, 3, (i) => {
      const ok = i !== spoiled;
      if (r.next() < 0.3) return number(d, ok);
      const [m, k] = [ok ? multiple(r, d, d, 9 * d > 30 ? 30 : 9 * d) : other(r, d, 4, 16), other(r, d, 2, 12)];
      const factors = r.next() < 0.5 ? [m, k] : [k, m];
      return { tex: times(factors), ok, why: ok ? `${times(factors)} = ${d} \\times ${times([m / d, k])}` : `${times(factors)} = ${split(m * k, d).split(" = ")[1]}` };
    });
  }
  if (kind === 1) {
    // Neither number is a multiple of d: what is left over from each decides.
    const d = r.pick([3, 4, 5, 6, 7, 9]);
    const a = other(r, d, 11, 60);
    const yes = r.next() < 0.5;
    let b = other(r, d, 11, 60);
    while (b === a || ((a + b) % d === 0) !== yes) b = other(r, d, 11, 60);
    const work = `${a} + ${b} = ${a + b} = ${d} × ${Math.floor((a + b) / d)}`;
    return ask(isMultiple(d), `${a} + ${b}`, yes, yes ? { id: "neitherSoNo", vars: { d, work } } : null, [split(a, d), split(b, d), `${a} + ${b} = ${split(a + b, d)}`]);
  }
  if (kind === 2) {
    // d = p × q, two primes: one factor brings p and the other q, and neither is a multiple of d. Two that both bring p
    // and no q make no multiple of d.
    const [p, q] = r.pick([[2, 3], [2, 5], [2, 7], [3, 5], [3, 7]] as const);
    const d = p * q;
    const yes = r.next() < 0.6;
    const only = (m: number, not: number) => {
      for (;;) {
        const n = m * r.int(2, 9);
        if (n % not !== 0 && n % d !== 0) return n;
      }
    };
    const a = only(p, q);
    let b = yes ? only(q, p) : only(p, q);
    while (b === a) b = only(p, q);
    const work = `${a} × ${b} = ${a * b} = ${d} × ${(a * b) / d}`;
    return ask(isMultiple(d), times([a, b]), yes, yes ? { id: "neitherSoNo", vars: { d, work } } : null, [`${d} = ${p} \\times ${q}`, split(a, yes ? p : q), split(b, q), ...(yes ? [`${times([a, b])} = ${d} \\times ${(a * b) / d}`] : [])]);
  }
  // A fraction of products: each top factor is cancelled with a bottom one before anything is multiplied.
  for (;;) {
    const pair = () => {
      const [g, p, q] = [r.int(2, 9), r.int(1, 9), r.int(1, 9)];
      return { top: p * g, bottom: q * g, f: fr(p, q) };
    };
    const [one, two] = [pair(), pair()];
    const res = one.f.mul(two.f);
    const all = [one.top, one.bottom, two.top, two.bottom];
    if (res.d === 1 || one.f.isOne() || two.f.isOne() || all.some((n) => n < 2 || n > 99) || new Set(all).size < 4) continue;
    const frac = (n: number, d: number) => `\\frac{${n}}{${d}}`;
    const steps = [`${frac(one.top, one.bottom)} = ${one.f.tex()}`, `${frac(two.top, two.bottom)} = ${two.f.tex()}`, `${one.f.tex()} \\times ${two.f.tex()} = ${res.tex()}`];
    return { ...story(w.prompts.fracLowest, res, steps), q: `\\frac{${one.top} \\times ${two.top}}{${two.bottom} \\times ${one.bottom}}` };
  }
};

export default gen;
