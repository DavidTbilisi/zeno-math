// Practice: Lowest common multiple in stories: buses and lights that repeat, met together again after the lcm of their
// times. Easy: two times. Medium: three runners on a track. Hard: a pile shared among three groups with 1 left over each
// time, so one more than the lcm. Multiplying the times, a common multiple but not the first one, and forgetting the
// 1 left over are the slips.
import { fill } from "../chart";
import { gcd } from "../practiceKit";
import type { Gen, Trap } from "../practiceTypes";

const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

const gen: Gen = (r, L, w) => {
  const W = w.lcmStories;
  const k = L === 1 ? 2 : 3;
  const [lo, hi, top] = L === 1 ? [4, 20, 120] : L === 2 ? [2, 15, 180] : [2, 12, 120];
  for (;;) {
    const ns = Array.from({ length: k }, () => r.int(lo, hi)).sort((x, y) => x - y);
    const m = ns.reduce(lcm);
    const p = ns.reduce((s, n) => s * n, 1);
    // Different times, none a multiple of another, and some shared divisor so the product overshoots.
    if (new Set(ns).size < k || ns.some((a) => ns.some((b) => a !== b && b % a === 0)) || m > top || p === m) continue;
    const pairs = ns.slice(1).map((n, i) => [i === 0 ? ns[0] : ns.slice(0, i + 1).reduce(lcm), n]);
    const steps = pairs.map(([a, b]) => `\\text{${W.lcm}}(${a}, ${b}) = \\frac{${a} \\cdot ${b}}{${gcd(a, b)}} = ${lcm(a, b)}`);
    const v = L === 3 ? m + 1 : m;
    if (L === 3) steps.push(`${m} + 1 = ${v}`);
    const vars = { ns: ns.join(", "), pt: ns.join(" · "), p, v: m, y: v };
    const traps: Trap[] = [
      { id: "productNotLcm", a: { k: "num", v: L === 3 ? p + 1 : p, tol: 0 }, vars: { x: L === 3 ? p + 1 : p, ...vars } },
      ...(L === 3 ? [{ id: "remainderForgotten" as const, a: { k: "num" as const, v: m, tol: 0 }, vars: { x: m, ...vars } }] : []),
    ];
    const [a, b, c] = ns;
    const prompt = L === 3 ? fill(W.nuts, { a, b, c }) : L === 2 ? fill(W.laps, { a, b, c }) : fill(r.pick([W.buses, W.lights]), { a, b });
    return { prompt, q: "", answer: { k: "num", v, tol: 0, traps }, show: String(v), plain: String(v), format: "number", steps };
  }
};

export default gen;
