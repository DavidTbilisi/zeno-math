// Practice: Egyptian numerals: a sign for each power of ten (a stroke 1, a heel bone 10, a coil of rope 100, a lotus
// 1 000, a finger 10 000, a tadpole 100 000), repeated as often as the digit says, with no sign for zero. Easy: read a
// number to 999. Medium: to 99 999, often with a place left empty. Hard: how many signs a number takes, or the sum of
// two numbers drawn. Counting the signs for the number, closing up an empty place and counting the digits for the
// signs are the slips.
import { C, r2 } from "../chart";
import type { Gen, Part, Trap } from "../practiceTypes";

type Pic = NonNullable<Part["pic"]>;
const [SW, SH] = [16, 24];
const stroke = `fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"`;
/** The six signs in a 16 × 24 cell, 1 first. */
const SIGNS = [
  `<path d="M8 2V22" ${stroke}/>`,
  `<path d="M3 22V10a5 6 0 0 1 10 0V22" ${stroke}/>`,
  `<path d="M8 13a1.5 1.5 0 1 1 1.5 1.5a3 3 0 1 1-3-3a4.5 4.5 0 1 1 4.5 4.5M8 17.5V22" ${stroke}/>`,
  `<path d="M8 22V10M8 18q4-1 5-5M3 2q1 7 5 8q4-1 5-8q-3 3-5 0q-2 3-5 0z" ${stroke}/>`,
  `<path d="M6 22V6a3 3 0 0 1 6 0V9l-3 2" ${stroke}/>`,
  `<ellipse cx="8" cy="7" rx="4" ry="5" fill="${C.ink}"/><path d="M8 12q-4 5 1 10" ${stroke}/>`,
];
const sign = (p: number, x: number, y: number) => `<g transform="translate(${r2(x)} ${r2(y)})">${SIGNS[p]}</g>`;
const digits = (n: number) => [...String(n)].map(Number).reverse(); // ones first

/** A number in signs, the biggest place first, each place's signs in columns of three. */
function strip(n: number, x0: number, y0: number): { svg: string; w: number } {
  let [svg, x] = ["", x0];
  for (const [p, k] of digits(n).map((k, p) => [p, k]).reverse()) {
    if (k === 0) continue;
    for (let i = 0; i < k; i++) svg += sign(p, x + Math.floor(i / 3) * (SW + 2), y0 + (i % 3) * (SH + 2));
    x += Math.ceil(k / 3) * (SW + 2) + 8;
  }
  return { svg, w: x - x0 };
}

/** The key (each sign over its value) and below it one or two numbers in signs, the second marked +. */
function pic(top: number, ns: number[]): Pic {
  let body = "";
  for (let p = 0; p <= top; p++) {
    body += sign(p, 4 + p * 52 + 14, 2);
    body += `<text x="${4 + p * 52 + 22}" y="${SH + 16}" font-size="11" text-anchor="middle" fill="${C.grey}">${(10 ** p).toLocaleString("en").replace(/,/g, " ")}</text>`;
  }
  let [y, w] = [SH + 30, (top + 1) * 52 + 8];
  ns.forEach((n, i) => {
    if (i > 0) body += `<text x="4" y="${y + 3 * (SH + 2) / 2 + 6}" font-size="20" fill="${C.ink}">+</text>`;
    const s = strip(n, 22, y);
    body += s.svg;
    w = Math.max(w, 22 + s.w);
    y += 3 * (SH + 2) + 10;
  });
  return { svg: (x, yy) => `<g transform="translate(${r2(x)} ${r2(yy)})">${body}</g>`, w, h: y };
}

const signsIn = (n: number) => digits(n).reduce((s, k) => s + k, 0);

const gen: Gen = (r, L, w) => {
  const W = w.hieroglyphs;
  /** steps[0] is the working; the hints repeat it in plain text. */
  const ask = (prompt: string, q: string, v: number, p: Pic | undefined, steps: string[], slips: [Trap["id"], number][]): Part => {
    const work = steps[0].replace(/ \\cdot /g, " · ").replace(/\\ /g, " ");
    const traps: Trap[] = slips.filter(([, x], i) => x !== v && slips.findIndex(([, y]) => y === x) === i).map(([id, x]) => ({ id, a: { k: "num", v: x, tol: 0 }, vars: { x, v, work } }));
    return { prompt, q, answer: { k: "num", v, tol: 0, traps }, show: String(v), plain: String(v), format: "number", steps, ...(p ? { pic: p } : {}) };
  };
  const parts = (n: number) => digits(n).map((k, p) => [k, 10 ** p]).filter(([k]) => k > 0).reverse().map(([k, u]) => `${k} \\cdot ${u}`).join(" + ");

  if (L === 3 && r.next() < 0.5) {
    // The number written, the signs counted: one sign for each unit of each digit.
    const n = r.int(1000, 999999);
    return ask(W.howMany, String(n).replace(/\B(?=(\d{3})+$)/g, "\\ "), signsIn(n), pic(5, []), [`${digits(n).reverse().join(" + ")} = ${signsIn(n)}`], [["digitsForSigns", String(n).length]]);
  }
  if (L === 3) {
    const [a, b] = [r.int(1000, 4999), r.int(100, 4999)];
    return ask(W.sum, "", a + b, pic(3, [a, b]), [`${a} + ${b} = ${a + b}`], [["signsCounted", signsIn(a) + signsIn(b)]]);
  }
  // Medium: a place left empty half the time, the zero the reader must put in.
  let n = L === 1 ? r.int(111, 999) : r.int(10101, 99999);
  if (L === 2 && r.next() < 0.6) {
    const ds = digits(n);
    ds[r.int(1, ds.length - 2)] = 0;
    n = Number(ds.reverse().join(""));
  }
  const closed = Number(String(n).replace(/0/g, ""));
  return ask(W.read, "", n, pic(L === 1 ? 2 : 4, [n]), [`${parts(n)} = ${n}`], [["signsCounted", signsIn(n)], ...(closed !== n ? [["zeroPlaceClosed", closed] as [Trap["id"], number]] : [])]);
};

export default gen;
