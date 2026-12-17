// The cake (ladder) method for the gcf and lcm of two numbers. Write both on top; each layer divides both by a prime
// they share, the prime on the left and the quotients under them. When the bottom pair shares no factor, the left side
// multiplies to the gcf and the "L" (left side and bottom row) to the lcm.
import { factorize } from "./numtheory";

export type LiveCake = { a: number; b: number; /** The prime each layer divided by, top first. */ cuts: number[] };

export const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);

/** The rows of the cake: [a, b], then each pair after one more cut. */
export function rowsOf(d: LiveCake): [number, number][] {
  const rows: [number, number][] = [[d.a, d.b]];
  for (const p of d.cuts) {
    const [x, y] = rows[rows.length - 1];
    rows.push([x / p, y / p]);
  }
  return rows;
}

/** Whether p cuts the bottom row: a prime that divides both. */
export function cuts(d: LiveCake, p: number): boolean {
  const [x, y] = rowsOf(d).at(-1)!;
  return x % p === 0 && y % p === 0;
}

/** The primes to offer: 2, 3, 5 and 7, and any prime of the bottom row, so a big shared one can be cut too. */
export function offered(d: LiveCake): number[] {
  const [x, y] = rowsOf(d).at(-1)!;
  const ps = new Set([2, 3, 5, 7, ...factorize(x).map(([p]) => p), ...factorize(y).map(([p]) => p)]);
  return [...ps].sort((m, n) => m - n);
}

/** Done when the bottom pair shares no factor; then the gcf is the left side's product and the lcm the L's. */
export function readCake(d: LiveCake) {
  const [x, y] = rowsOf(d).at(-1)!;
  const gcf = d.cuts.reduce((m, p) => m * p, 1);
  return { done: gcd(x, y) === 1, gcf, lcm: gcf * x * y, x, y };
}
