// Practice: How many divisors a number has. Easy: numbers to 50, found in pairs (1 · 40, 2 · 20, 4 · 10, 5 · 8).
// Medium: numbers to 100, and how many of the divisors are prime (18 has two: 2 and 3). Hard: numbers to 300 from
// their prime factors: 72 = 2³ · 3² has (3 + 1)(2 + 1) = 12. A square's root counted twice, the number itself left
// out, a prime counted once for each time it appears and the powers multiplied without the 1 added are the slips.
import { fill } from "../chart";
import type { Gen, Part, Trap } from "../practiceTypes";

const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** The prime factors as [prime, power] pairs: 72 → [[2, 3], [3, 2]]. */
function factors(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let p = 2, m = n; m > 1; p++)
    for (; m % p === 0; m /= p) out.at(-1)?.[0] === p ? out.at(-1)![1]++ : out.push([p, 1]);
  return out;
}
const factorTex = (fs: [number, number][]) => fs.map(([p, k]) => (k > 1 ? `${p}^{${k}}` : String(p))).join(" \\cdot ");
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const factorText = (fs: [number, number][]) => fs.map(([p, k]) => (k > 1 ? `${p}${[...String(k)].map((c) => SUP[Number(c)]).join("")}` : String(p))).join(" · ");

const gen: Gen = (r, L, w) => {
  const W = w.divisorCount;
  const ask = (prompt: string, v: number, steps: string[], slips: [Trap["id"], number, Record<string, string | number>][]): Part => {
    const traps: Trap[] = slips.filter(([, x]) => x !== v && x > 0).map(([id, x, vars]) => ({ id, a: { k: "num", v: x, tol: 0 }, vars: { x, v, ...vars } }));
    return { prompt, q: "", answer: { k: "num", v, tol: 0, traps }, show: String(v), plain: String(v), format: "number", steps };
  };

  if (L === 3) {
    // From the prime factors, with at least two different primes and one of them to a power.
    let n: number;
    do n = r.int(40, 300);
    while (factors(n).length < 2 || factors(n).every(([, k]) => k === 1) || divisors(n).length < 8);
    const fs = factors(n);
    const v = divisors(n).length;
    const work = `${fs.map(([, k]) => `(${k} + 1)`).join("")} = ${v}`;
    return ask(fill(W.count, { n }), v, [`${n} = ${factorTex(fs)}`, `\\text{${W.rule}}`, work], [["powersNotPlusOne", fs.reduce((s, [, k]) => s * k, 1), { work: `${fs.map(([, k]) => `(${k} + 1)`).join("")} = ${v}` }]]);
  }

  if (L === 2 && r.next() < 0.4) {
    // How many of the divisors are prime: each different prime once.
    let n: number;
    do n = r.int(12, 100);
    while (factors(n).length < 2 || factors(n).every(([, k]) => k === 1));
    const fs = factors(n);
    const ps = fs.map(([p]) => p);
    return ask(fill(W.prime, { n }), ps.length, [`${n} = ${factorTex(fs)}`, `\\text{${fill(W.primes, { ps: ps.join(", "), k: ps.length })}}`], [["primeFactorsRepeated", fs.reduce((s, [, k]) => s + k, 0), { f: `${n} = ${factorText(fs)}`, ps: ps.join(", ") }]]);
  }

  // In pairs, the small one going up until the pairs turn round.
  const n = L === 1 ? r.pick([r.int(4, 50), r.pick([4, 9, 16, 25, 36, 49]), r.pick([12, 18, 20, 24, 30, 36, 40, 48])]) : r.pick([r.int(50, 100), r.pick([64, 81, 100]), r.pick([60, 72, 84, 90, 96])]);
  const ds = divisors(n);
  const pairs = ds.filter((d) => d * d <= n).map((d) => `${d} \\cdot ${n / d}`).join(",\\ ");
  const root = Math.round(Math.sqrt(n));
  return ask(fill(W.count, { n }), ds.length, [pairs, `\\text{${fill(W.list, { ds: ds.join(", "), k: ds.length })}}`], [
    ...(root * root === n ? [["squareRootTwice", ds.length + 1, { s: root, n }] as [Trap["id"], number, Record<string, number>]] : []),
    ["selfLeftOut", ds.length - 1, { n }],
  ]);
};

export default gen;
