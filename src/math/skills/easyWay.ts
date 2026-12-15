// Practice: Calculating the easy way, the properties of the operations used on fractions and mixed numbers so that a
// sum which looks long takes two lines. Easy (the order changed): the two numbers whose fraction parts make a whole
// are added first, however the brackets stand, and the two factors whose product is a whole number are multiplied
// first. Medium (brackets opened): a mixed number times a multiple of its bottom, a sum or a difference of two
// fractions times a common multiple of their bottoms, and a difference divided by a unit fraction. Hard (a common
// factor taken out): a × x + b × x where a + b is a whole number, a × x − b × x, and x × x + x × b. Only the whole part
// multiplied and only the first number in the brackets multiplied are the slips.
import { fr, fracTex, gcd } from "../practiceKit";
import type { Gen, Rng } from "../practiceTypes";
import { mixed, shown, story } from "./fractionStories";

/** A top for the bottom d that shares no factor with it. */
const top = (r: Rng, d: number) => r.pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((k) => gcd(k, d) === 1));
/** w and n/d as one number. */
const num = (w: number, n = 0, d = 1) => shown(fr(w * d + n, d));
const br = (s: string) => `\\left(${s}\\right)`;
/** Two factors whose product is a whole number: the pair to multiply first. */
const PAIRS = [[5, 2, 4], [5, 4, 8], [3, 2, 6], [3, 4, 8], [2, 5, 10], [6, 5, 5], [4, 3, 3], [2, 3, 6], [5, 2, 2]] as const;

const gen: Gen = (r, L, w) => {
  const prompt = w.prompts.easyWay;
  if (L === 1) {
    // The third number has a bottom that fits neither of the others, so the long way is long.
    if (r.next() < 0.6) {
      const d = r.pick([6, 8, 9, 12, 15]);
      const p = top(r, d);
      const odd = mixed(r, 1, 9, [7, 11, 13, 17, 23]);
      if (r.next() < 0.3) {
        // (a + odd) − c, where a and c end in the same fraction.
        const c = num(r.int(1, 4), p, d);
        const a = shown(c.f.add(fr(r.int(1, 5))));
        const [whole, res] = [shown(a.f.sub(c.f)), shown(a.f.sub(c.f).add(odd.f))];
        return { ...story(prompt, res.f, [`${a.tex} - ${c.tex} = ${whole.tex}`, `${whole.tex} + ${odd.tex} = ${res.tex}`]), q: `${br(`${a.tex} + ${odd.tex}`)} - ${c.tex}` };
      }
      const [a, c] = [num(r.int(1, 9), p, d), num(r.int(1, 9), d - p, d)];
      const [whole, res] = [shown(a.f.add(c.f)), shown(a.f.add(c.f).add(odd.f))];
      const q = r.pick([`${a.tex} + ${br(`${odd.tex} + ${c.tex}`)}`, `${br(`${a.tex} + ${odd.tex}`)} + ${c.tex}`, `${a.tex} + ${odd.tex} + ${c.tex}`]);
      return { ...story(prompt, res.f, [`${a.tex} + ${c.tex} = ${whole.tex}`, `${whole.tex} + ${odd.tex} = ${res.tex}`]), q };
    }
    const [n, d, k] = r.pick([...PAIRS]);
    const [x, odd] = [shown(fr(n, d)), mixed(r, 0, 4, [7, 9, 11, 13])];
    const [whole, res] = [shown(x.f.mul(fr(k))), shown(x.f.mul(fr(k)).mul(odd.f))];
    const q = r.next() < 0.5 ? `${x.tex} \\times ${odd.tex} \\times ${k}` : `${k} \\times ${odd.tex} \\times ${x.tex}`;
    return { ...story(prompt, res.f, [`${x.tex} \\times ${k} = ${whole.tex}`, `${whole.tex} \\times ${odd.tex} = ${res.tex}`]), q };
  }

  if (L === 2) {
    const kind = r.int(0, 2);
    if (kind === 0) {
      // A mixed number times a multiple of its bottom: the whole part and the fraction part are each multiplied.
      const d = r.pick([7, 9, 11, 13, 15, 17, 19]);
      const [wh, n, k] = [r.int(2, 9), top(r, d), r.int(2, 4)];
      const [x, m] = [num(wh, n, d), d * k];
      const res = wh * m + n * k;
      const sum = `${wh * m} + ${n * k} = ${res}`;
      const steps = [`${br(`${wh} + ${fracTex(n, d)}`)} \\times ${m} = ${wh} \\times ${m} + ${fracTex(n, d)} \\times ${m}`, sum];
      const q = r.next() < 0.5 ? `${x.tex} \\times ${m}` : `${m} \\times ${x.tex}`;
      return { ...story(prompt, fr(res), steps, [["mixedTimesWholeOnly", fr(wh * m), { w: wh, m, work: `${wh} × ${m} + ${n}/${d} × ${m} = ${sum}` }]]), q };
    }
    if (kind === 1) {
      // (a/b ± c/d) × n, where n is a common multiple of the two bottoms.
      const bottoms = [2, 3, 4, 5, 6, 8, 10];
      const b = r.pick(bottoms);
      const d = r.pick(bottoms.filter((e) => e !== b));
      let [f, g] = [num(0, top(r, b), b), num(0, top(r, d), d)];
      const plus = r.next() < 0.4;
      if (!plus && f.f.toNumber() < g.f.toNumber()) [f, g] = [g, f];
      const n = (b / gcd(b, d)) * d * r.int(1, 3);
      const [u, v] = [f.f.mul(fr(n)), g.f.mul(fr(n))];
      const res = plus ? u.add(v) : u.sub(v);
      const sign = plus ? "+" : "-";
      const steps = [`${f.tex} \\times ${n} ${sign} ${g.tex} \\times ${n}`, `${u.n} ${sign} ${v.n} = ${res.n}`];
      const work = `${f.txt} × ${n} ${plus ? "+" : "−"} ${g.txt} × ${n} = ${u.n} ${plus ? "+" : "−"} ${v.n} = ${res.n}`;
      return { ...story(prompt, res, steps, [["bracketTimesOnce", plus ? u.add(g.f) : u.sub(g.f), { work }]]), q: `${br(`${f.tex} ${sign} ${g.tex}`)} \\times ${n}` };
    }
    // (N − a mixed number) ÷ 1/q: each is divided, and dividing by 1/q is multiplying by q.
    const q = r.pick([3, 4, 5, 6, 8]);
    const [wh, p, over] = [r.int(10, 40), top(r, q), r.int(1, 3)];
    const [N, m, unit] = [wh + over, num(wh, p, q), fracTex(1, q)];
    const res = N * q - (wh * q + p);
    const steps = [`${N} \\div ${unit} - ${m.tex} \\div ${unit}`, `${N} \\times ${q} - ${m.tex} \\times ${q} = ${N * q} - ${wh * q + p} = ${res}`];
    return { ...story(prompt, fr(res), steps), q: `${br(`${N} - ${m.tex}`)} \\div ${unit}` };
  }

  // A common factor taken out: what is left in the brackets is a whole number.
  const d = r.pick([2, 3, 4, 5]);
  const kind = r.int(0, 2);
  if (kind === 0) {
    // x × x + x × b, where b fills x up to the next whole number.
    const n = top(r, d);
    const whole = d * r.int(1, d === 2 ? 3 : 2);
    const [x, b] = [num(whole - 1, n, d), num(0, d - n, d)];
    const res = shown(x.f.mul(fr(whole)));
    return { ...story(prompt, res.f, [`${x.tex} \\times ${br(`${x.tex} + ${b.tex}`)}`, `${x.tex} \\times ${whole} = ${res.tex}`]), q: `${x.tex} \\times ${x.tex} + ${x.tex} \\times ${b.tex}` };
  }
  const x = mixed(r, 1, 6, [d]);
  const plus = kind === 1;
  const e = r.pick([3, 4, 5, 7, 8, 9]);
  const p = top(r, e);
  // For a difference the brackets may leave just 1, and the answer is the common factor itself.
  const whole = !plus && r.next() < 0.35 ? 1 : d * r.int(1, 2);
  const lower = plus ? r.int(0, whole - 1) : r.int(1, 4);
  const [a, b] = plus ? [num(lower, p, e), num(whole - 1 - lower, e - p, e)] : [num(lower + whole, p, e), num(lower, p, e)];
  const res = shown(x.f.mul(fr(whole)));
  const sign = plus ? "+" : "-";
  const times = (y: { tex: string }) => (r.next() < 0.5 ? `${y.tex} \\times ${x.tex}` : `${x.tex} \\times ${y.tex}`);
  const q = `${times(a)} ${sign} ${times(b)}`;
  return { ...story(prompt, res.f, [`${x.tex} \\times ${br(`${a.tex} ${sign} ${b.tex}`)}`, `${x.tex} \\times ${whole} = ${res.tex}`]), q };
};

export default gen;
