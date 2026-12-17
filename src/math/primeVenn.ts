// Prime Venn: two numbers' prime factors in two circles. A prime both numbers have, paired into the overlap, counts
// once; when no prime is left on both sides, the overlap multiplies to the gcd (each prime to its smaller power) and the
// whole picture to the lcm (each prime to its larger power). 18/24 then cancels by the overlap, and the lcm is the
// common denominator.
import { factorize } from "./numtheory";

export type LivePrimeVenn = { a: number; b: number; /** The primes paired into the overlap, with repeats. */ both: number[] };

/** Every prime factor of n, smallest first, with repeats: 12 → [2, 2, 3]. */
export const primesOf = (n: number) => factorize(n).flatMap(([p, k]) => Array<number>(k).fill(p));

/** Takes one of each of `take` out of `from` (both sorted lists of primes with repeats). */
function minus(from: number[], take: number[]): number[] {
  const out = [...from];
  for (const p of take) {
    const i = out.indexOf(p);
    if (i >= 0) out.splice(i, 1);
  }
  return out;
}

/** What each part of the picture holds: a's primes alone, the paired ones, b's alone. */
export function partsOf(d: LivePrimeVenn) {
  const left = minus(primesOf(d.a), d.both);
  const right = minus(primesOf(d.b), d.both);
  const both = [...d.both].sort((x, y) => x - y);
  return { left, both, right, done: !left.some((p) => right.includes(p)) };
}

export const product = (ps: number[]) => ps.reduce((m, p) => m * p, 1);

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Primes with repeats as powers: [2, 2, 2, 3] → "2³ × 3"; none → "1". */
export function powers(ps: number[]): string {
  const counts = new Map<number, number>();
  for (const p of [...ps].sort((x, y) => x - y)) counts.set(p, (counts.get(p) ?? 0) + 1);
  if (!counts.size) return "1";
  return [...counts].map(([p, k]) => (k > 1 ? `${p}${[...String(k)].map((c) => SUP[+c]).join("")}` : `${p}`)).join(" × ");
}

/** Pairs one p from each side into the overlap, if both sides still have one; else null. */
export function pair(d: LivePrimeVenn, p: number): LivePrimeVenn | null {
  const { left, right } = partsOf(d);
  return left.includes(p) && right.includes(p) ? { ...d, both: [...d.both, p] } : null;
}

/** Takes one p out of the overlap, back to both sides. */
export const unpair = (d: LivePrimeVenn, p: number): LivePrimeVenn => ({ ...d, both: minus(d.both, [p]) });
