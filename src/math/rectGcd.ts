// GCD and LCM with rectangles. An a × b rectangle (a wide, b tall): the biggest square that tiles it has side gcd(a, b);
// the smallest square built from copies of it, all the same way round, has side lcm(a, b); and cut into strips gcd high
// and laid end to end it is ab / gcd long, which is the lcm: in gcd-sized pieces a and b share no factor, so their first
// common multiple is their product.
export type RectView = "gcd" | "lcm" | "strips";
export type LiveRectGcd = { a: number; b: number; view: RectView; /** The square side tried. */ s: number; across: number; down: number; laid: boolean };

export const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
export const lcm = (x: number, y: number) => (x / gcd(x, y)) * y;

/** Squares of side s on an a × b rectangle: "gap" when s misses a side, "fits" when it tiles, "biggest" when it is gcd. */
export function squareVerdict(a: number, b: number, s: number): "gap" | "fits" | "biggest" {
  if (a % s || b % s) return "gap";
  return s === gcd(a, b) ? "biggest" : "fits";
}

/** Copies of a × b, `across` by `down`: "open" when not a square, "square" when one but not the smallest, "smallest". */
export function copyVerdict(a: number, b: number, across: number, down: number): "open" | "square" | "smallest" {
  if (across * a !== down * b) return "open";
  return across * a === lcm(a, b) ? "smallest" : "square";
}
