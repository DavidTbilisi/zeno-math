// One amount three ways: part of a square shaded, the fraction it is and the decimal that writes it, with its place
// between 0 and 1. The square is one whole, cut into 10 columns (tenths) or 100 small squares (hundredths) and shaded
// a column at a time from the left, so 10/100 and 1/10 shade the same area. src/live/Tenths.tsx draws it; everything
// here is plain data.

export type Parts = 10 | 100;
export type LiveTenths = {
  parts: Parts;
  /** How many parts are shaded. */
  n: number;
  /** The hundredths there were before a change to tenths that had to round them, until the next move. */
  from?: number;
};
export const TENTHS_START: LiveTenths = { parts: 10, n: 1 };

/** The amounts offered to try: a tenth, the same in hundredths, both places at once, and a whole. */
export const TRIES: readonly LiveTenths[] = [
  { parts: 10, n: 1 },
  { parts: 100, n: 10 },
  { parts: 100, n: 37 },
  { parts: 10, n: 10 },
];

export const shade = (parts: Parts, n: number): LiveTenths => ({ parts, n: Math.max(0, Math.min(parts, Math.round(n))) });

/** The same amount cut the other way; hundredths that are no whole number of tenths go to the nearest one. */
export function recut(s: LiveTenths, parts: Parts): LiveTenths {
  if (parts === s.parts) return s;
  if (parts === 100) return shade(100, s.n * 10);
  return { ...shade(10, s.n / 10), ...(s.n % 10 ? { from: s.n } : {}) };
}

/** The decimal with a digit for every place the cut has: 1/10 → "0.1", 10/100 → "0.10". */
export const decimalText = ({ parts, n }: LiveTenths) => (n / parts).toFixed(parts === 10 ? 1 : 2);

/** The full tenths shaded and the hundredths over. */
export const places = ({ parts, n }: LiveTenths) => (parts === 10 ? { tenths: n, hundredths: 0 } : { tenths: Math.floor(n / 10), hundredths: n % 10 });

/** How many parts are shaded when the pointer is at (u, v) of the square, each 0 to 1 from its top left corner. */
export function shadedTo(parts: Parts, u: number, v: number): number {
  const at = (t: number) => Math.max(0, Math.min(9, Math.floor(t * 10)));
  return parts === 10 ? at(u) + 1 : 10 * at(u) + at(v) + 1;
}
