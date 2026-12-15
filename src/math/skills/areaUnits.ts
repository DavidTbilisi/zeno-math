// Practice: Units of area. A square metre is 10 dm by 10 dm, so 100 dm²; 100 cm by 100 cm, so 10 000 cm²; a hectare
// is a square 100 m on a side, so 10 000 m²; a square kilometre is 1 000 000 m², or 100 ha. Easy: whole numbers
// from one unit to the next. Medium: decimals and units two steps apart (86.7 dm², 0.06 ha, 2500 cm² in m²). Hard:
// the textbook's stories, a field shared out, seed sown per square metre and a crowd standing on a square. Using the
// step between the lengths (100 for a hectare, 10 for dm²) in place of its square is the slip.
import { fill } from "../chart";
import type { Frac } from "../fraction";
import { fr, tidy } from "../practiceKit";
import type { Gen, Part, Rng, Trap } from "../practiceTypes";

type Unit = "cm2" | "dm2" | "m2" | "ha" | "km2";
/** Each unit in square metres, and the length of the square's side in metres. */
const IN_M2: Record<Unit, Frac> = { cm2: fr(1, 10000), dm2: fr(1, 100), m2: fr(1), ha: fr(10000), km2: fr(1000000) };
const SIDE: Record<Unit, Frac> = { cm2: fr(1, 100), dm2: fr(1, 10), m2: fr(1), ha: fr(100), km2: fr(1000) };
/** Whole numbers with a space every three digits, as they are printed: 32 000. */
const big = (v: number) => {
  const [whole, dec] = tidy(v).split(".");
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") + (dec ? `.${dec}` : "");
};
const plain = (v: number) => tidy(v);

const gen: Gen = (r, L, w) => {
  const W = w.areaUnits;
  const name = (u: Unit) => W[u];
  const tex = (u: Unit) => `\\text{ ${name(u)}}`;
  /** Every way the units may be typed after the number. */
  const units = [...(["cm2", "dm2", "m2", "ha", "km2"] as const).map(name), "m2", "cm2", "dm2", "km2"];
  const answer = (v: Frac, steps: string[], slip?: Frac, vars?: Record<string, string | number>): Pick<Part, "answer" | "show" | "plain" | "format" | "steps"> => {
    const traps: Trap[] = slip && slip.sub(v).toNumber() !== 0 ? [{ id: "areaLinearFactor", a: { k: "num", v: slip.toNumber(), tol: 1e-9 }, vars: { x: plain(slip.toNumber()), ...vars } }] : [];
    return { answer: { k: "num", v: v.toNumber(), tol: 1e-9, units, traps }, show: big(v.toNumber()), plain: plain(v.toNumber()), format: "number", steps };
  };
  /** From one unit to another, with the line that names how many of the smaller fit in the larger. */
  const convert = (amount: Frac, from: Unit, to: Unit): Part => {
    const k = IN_M2[from].div(IN_M2[to]);
    const v = amount.mul(k);
    const side = SIDE[from].div(SIDE[to]);
    const up = k.toNumber() >= 1;
    const [many, one] = up ? [k, from] : [fr(1).div(k), to];
    const other = one === from ? to : from;
    const rule = `1${tex(one)} = ${big(many.toNumber())}${tex(other)}`;
    const why = `${big((up ? side : fr(1).div(side)).toNumber())} \\times ${big((up ? side : fr(1).div(side)).toNumber())} = ${big(many.toNumber())}`;
    const work = `${big(amount.toNumber())} ${up ? "\\times" : "\\div"} ${big(many.toNumber())} = ${big(v.toNumber())}`;
    const slip = amount.mul(side);
    const s = up ? side : fr(1).div(side);
    return {
      prompt: fill(W.convert, { to: name(to) }),
      q: `${big(amount.toNumber())}${tex(from)}`,
      ...answer(v, [why, rule, work], slip, { s: plain(s.toNumber()), k: plain(many.toNumber()), one: name(one), other: name(other), v: plain(v.toNumber()) }),
    };
  };

  if (L === 1) {
    // Whole numbers, one step: ha and m², m² and dm², km² and ha, dm² and cm².
    const [big1, small] = r.pick([["ha", "m2"], ["m2", "dm2"], ["km2", "ha"], ["dm2", "cm2"]] as [Unit, Unit][]);
    const n = r.int(2, 9) * r.pick([1, 1, 10]);
    return r.next() < 0.6 ? convert(fr(n), big1, small) : convert(fr(n).mul(IN_M2[big1].div(IN_M2[small])), small, big1);
  }
  if (L === 2) {
    // Decimals, or units two steps apart, to and from square metres.
    const [from, to, amount] = r.pick([
      () => ["ha", "m2", decimal(r, 0, 9, r.pick([1, 2]))],
      () => ["dm2", "m2", decimal(r, 10, 99, 1)],
      () => ["cm2", "m2", fr(r.int(5, 95) * 100)],
      () => ["km2", "m2", decimal(r, 1, 9, r.pick([2, 3]))],
      () => ["m2", "ha", fr(r.int(5, 95) * 100)],
    ] as (() => [Unit, Unit, Frac])[])();
    return convert(amount, from, to);
  }

  // The textbook's stories, every one through the hectare.
  const kind = r.int(0, 2);
  if (kind === 0) {
    // A field shared out equally: each share is a whole number of square metres.
    const n = r.int(2, 6);
    const each = r.int(5, 90) * 100;
    const a = fr(each * n, 10000);
    const total = a.mul(fr(10000));
    return {
      prompt: fill(W.share, { a: tidy(a.toNumber()), n }),
      q: "",
      ...answer(fr(each), [`${tidy(a.toNumber())}${tex("ha")} = ${tidy(a.toNumber())} \\times 10\\,000 = ${big(total.toNumber())}${tex("m2")}`, `${big(total.toNumber())} \\div ${n} = ${big(each)}`], a.mul(fr(100)).div(fr(n)), { s: 100, k: "10 000", one: name("ha"), other: name("m2"), v: big(each).replace(/\\,/g, " ") }),
    };
  }
  if (kind === 1) {
    // Seed sown per square metre on a field of so many hectares, in kilograms.
    const g = r.pick([15, 20, 25, 30, 40]);
    const a = r.pick([fr(r.int(2, 12)), fr(r.int(3, 19), 2)]);
    const m2 = a.mul(fr(10000));
    const kg = m2.mul(fr(g)).div(fr(1000));
    return {
      prompt: fill(W.seed, { g, a: tidy(a.toNumber()) }),
      q: "",
      ...answer(kg, [`${tidy(a.toNumber())}${tex("ha")} = ${big(m2.toNumber())}${tex("m2")}`, `${big(m2.toNumber())} \\times ${g} = ${big(m2.toNumber() * g)}\\text{ g} = ${big(kg.toNumber())}\\text{ kg}`], a.mul(fr(100 * g, 1000)), { s: 100, k: "10 000", one: name("ha"), other: name("m2"), v: big(m2.toNumber()).replace(/\\,/g, " ") }),
    };
  }
  // A square full of people, so many to a square metre.
  const k = r.int(2, 5);
  const a = fr(r.int(12, 95), 100);
  const m2 = a.mul(fr(10000));
  return {
    prompt: fill(W.crowd, { a: tidy(a.toNumber()), k }),
    q: "",
    ...answer(m2.mul(fr(k)), [`${tidy(a.toNumber())}${tex("ha")} = ${big(m2.toNumber())}${tex("m2")}`, `${big(m2.toNumber())} \\times ${k} = ${big(m2.toNumber() * k)}`], a.mul(fr(100 * k)), { s: 100, k: "10 000", one: name("ha"), other: name("m2"), v: big(m2.toNumber()).replace(/\\,/g, " ") }),
  };
};

/** A decimal from lo to hi with so many places, never a whole number. */
function decimal(r: Rng, lo: number, hi: number, places: number): Frac {
  for (;;) {
    const t = 10 ** places;
    const f = fr(r.int(lo * t + 1, hi * t), t);
    if (f.d !== 1) return f;
  }
}

export default gen;
