// Practice: Is the money enough? A shopping list with prices and how many of each, and a sum of money. To be sure the
// money is enough every price is rounded up, so the estimate can only be too high; if even the prices rounded down
// come to more, it is not enough. Easy: one kind of thing; medium: two. Each asks either for the estimate with every
// price rounded up to a whole number, or whether the money is enough. Hard: three things, the cheap ones rounded to
// tenths, and lists where rounding down says yes though the exact cost is more. Prices rounded to the nearest whole
// number for the estimate, and trusting prices rounded down, are the slips.
import { fill } from "../chart";
import { pickText } from "../mulDivKit";
import { money, num, tidy } from "../practiceKit";
import type { Gen, Rng, Trap } from "../practiceTypes";

/** Things that cost more than one unit of money, and things that cost less: the keys of their names. */
const DEAR = ["pad", "compasses", "pencils", "chocolate", "biscuits", "water", "cola"] as const;
const CHEAP = ["ruler", "eraser", "pins", "cake", "lemonade"] as const;
type Thing = { key: (typeof DEAR)[number] | (typeof CHEAP)[number]; cents: number; n: number };

/** A price up or down to its first digit: whole units above 1, tenths below. In hundredths, so nothing is lost. */
const step = (cents: number) => (cents >= 100 ? 100 : 10);
const up = (cents: number) => Math.ceil(cents / step(cents)) * step(cents);
const down = (cents: number) => Math.floor(cents / step(cents)) * step(cents);
const total = (things: Thing[], price: (cents: number) => number) => things.reduce((s, t) => s + t.n * price(t.cents), 0);
const units = (cents: number) => tidy(cents / 100);

/** k different things with prices that are never round. */
function basket(r: Rng, k: number, cheap: boolean): Thing[] {
  const keys: Thing["key"][] = [];
  while (keys.length < k) {
    const key = r.pick(cheap && keys.length > 0 ? [...CHEAP] : [...DEAR]);
    if (!keys.includes(key)) keys.push(key);
  }
  return keys.map((key) => ({ key, n: r.int(2, 6), cents: (CHEAP as readonly string[]).includes(key) ? r.pick([15, 25, 35, 45, 65, 75, 85]) : r.int(1, 5) * 100 + r.pick([10, 20, 30, 40, 60, 70, 80, 90]) }));
}

const gen: Gen = (r, L, w) => {
  const W = w.enoughMoney;
  const { yes, no } = w.productSum;
  const things = basket(r, L, L === 3);
  const list = things.map((t) => fill(W.entry, { item: W[t.key], p: money(w, t.cents / 100), n: t.n })).join("; ");
  /** The cost with every price replaced: 2 × 5 + 5 × 2 = 20. */
  const sum = (price: (cents: number) => number) => `${things.map((t) => `${units(price(t.cents))} \\times ${t.n}`).join(" + ")} = ${units(total(things, price))}`;
  const rounding = (price: (cents: number) => number) => things.map((t) => `${units(t.cents)} \\approx ${units(price(t.cents))}`).join(",\\quad ");
  const [T, U, D] = [total(things, (c) => c), total(things, up), total(things, down)];
  const enough = (m: number, right: boolean, steps: string[], traps: Parameters<typeof pickText>[3] = []) => pickText(r, fill(W.enough, { list, m: money(w, m) }), right ? yes : no, traps, traps.length ? [] : [right ? no : yes], { steps });

  if (L < 3 && r.next() < 0.5) {
    // The estimate itself. Rounding to the nearest whole number is the slip, where it gives another total.
    const nearest = total(things, (c) => Math.round(c / 100) * 100);
    const plainSum = (price: (cents: number) => number) => sum(price).replace(/\\times/g, "×");
    const traps: Trap[] = nearest === U ? [] : [{ id: "roundedNearestNotUp", a: num(nearest / 100), vars: { x: units(nearest), work: plainSum(up) } }];
    return { prompt: fill(W.roundUp, { list }), q: "", answer: { ...num(U / 100), traps }, show: units(U), plain: units(U), format: "number", steps: [rounding(up), sum(up)] };
  }
  if (L === 3 && r.next() < 0.45) {
    // Between the two estimates: rounded down it seems enough, rounded up it seems not. Only the exact cost tells.
    const m = Math.ceil(D / 100);
    if (m * 100 < T && m * 100 >= D) {
      const slip = { text: yes, id: "roundedDownToCheck" as const, vars: { d: money(w, D / 100), t: money(w, T / 100), m: money(w, m) } };
      return enough(m, false, [sum(down), sum((c) => c), `${units(T)} > ${m}`], [slip]);
    }
  }
  // The estimate decides: rounded up it still fits, or rounded down it is already too much.
  if (r.next() < 0.5) {
    const m = Math.ceil(U / 100) + r.pick([0, 0, 1, 2]);
    return enough(m, true, [rounding(up), sum(up), `${units(U)} \\le ${m}`]);
  }
  const m = Math.max(1, Math.ceil(D / 100) - 1 - r.pick([0, 0, 1]));
  return enough(m, false, [rounding(down), sum(down), `${units(D)} > ${m}`]);
};

export default gen;
