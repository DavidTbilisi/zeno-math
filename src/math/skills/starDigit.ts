// Practice: The missing digit in a decimal inequality, as in 2.□1 > 2.81: every digit that makes it true. Decimals
// are compared place by place from the left, so the digit in the box against the digit in the same place decides,
// and only where the two are equal do the places after it. Easy: the box in the tenths of numbers with two decimals.
// Medium: three decimals, the box in the tenths or hundredths, on either side. Hard: numbers of different lengths
// (0.7□5 < 0.72) and the box in the units. Counting the digit that makes the two places equal when the rest then
// fails is the slip.
import type { Gen, Part, Rng } from "../practiceTypes";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** A decimal written as text, as thousandths: "2.81" is 2810. */
const value = (s: string) => {
  const [whole, dec = ""] = s.split(".");
  return Number(whole) * 1000 + Number(dec.padEnd(3, "0"));
};
const holds = (a: number, rel: "<" | ">", b: number) => (rel === "<" ? a < b : a > b);

/** A decimal with `places` decimals, the whole part from 0 to 9, the last decimal not 0. */
function decimal(r: Rng, places: number): string {
  const digits = Array.from({ length: places }, (_, i) => (i === places - 1 ? r.int(1, 9) : r.int(0, 9)));
  return `${r.int(0, 9)}.${digits.join("")}`;
}

const gen: Gen = (r, L, w) => {
  const W = w.starDigit;
  for (;;) {
    // The number the box is in, as text with "□" at the box; the other number in full.
    const places = L === 1 ? 2 : 3;
    const other = decimal(r, L === 3 && r.next() < 0.5 ? 2 : places);
    let boxed: string;
    if (L === 3 && r.next() < 0.35) {
      // The box in the units: □.35 > 4.4.
      boxed = `□.${decimal(r, r.pick([1, 2])).split(".")[1]}`;
    } else {
      // A copy of the other number with the box in one decimal place and the places after it drawn anew; at the hard
      // level the two have different lengths.
      const len = L === 3 ? (other.split(".")[1].length === 2 ? 3 : 2) : places;
      const at = L === 1 ? 0 : r.int(0, Math.min(len, 3) - 2);
      const [whole, dec] = other.split(".");
      const tail = Array.from({ length: len - at - 1 }, (_, i) => (i === len - at - 2 ? r.int(1, 9) : r.int(0, 9))).join("");
      boxed = `${whole}.${dec.padEnd(3, "0").slice(0, at)}□${tail}`;
    }
    const rel: "<" | ">" = r.next() < 0.5 ? "<" : ">";
    const boxLeft = L === 1 || r.next() < 0.6;
    const fit = (d: number) => {
      const a = value(boxed.replace("□", String(d)));
      return boxLeft ? holds(a, rel, value(other)) : holds(value(other), rel, a);
    };
    const right = DIGITS.filter(fit);
    if (right.length < 1 || right.length > 8) continue;
    // The digit that makes the boxed place equal to the other number's: whether it fits is decided by what follows.
    const [at, dot] = [boxed.indexOf("□"), boxed.indexOf(".")];
    const same = Number(at < dot ? other.split(".")[0] : other.split(".")[1].padEnd(3, "0")[at - dot - 1]);
    const [left, rightSide] = boxLeft ? [boxed, other] : [other, boxed];
    const tex = (s: string) => s.replace("□", "\\square ");
    const shown = (d: number) => boxed.replace("□", `{\\color{#1c7ed6}${d}}`);
    const line = (d: number) => {
      const [a, b] = boxLeft ? [shown(d), other] : [other, shown(d)];
      const [x, y] = boxLeft ? [value(boxed.replace("□", String(d))), value(other)] : [value(other), value(boxed.replace("□", String(d)))];
      return `${a} ${x < y ? "<" : x > y ? ">" : "="} ${b}`;
    };
    const lo = Math.min(...right);
    const hi = Math.max(...right);
    // The two ends of the digits that fit and the first one past each end that doesn't: where the answer stops.
    const edge = [lo - 1, lo, hi, hi + 1].filter((d, k, all) => d >= 0 && d <= 9 && all.indexOf(d) === k);
    const steps = [`\\text{${W.place}}`, ...edge.map(line)];
    const slip = !right.includes(same) && (right.includes(same + 1) || right.includes(same - 1));
    const traps = slip ? [{ id: "starEqualCounted" as const, a: { k: "divisors" as const, n: 0, offered: DIGITS, right: [...right, same].sort((a, b) => a - b), digits: true as const }, vars: { d: same, eq: line(same).replace(/\{\\color\{#1c7ed6\}(\d)\}/, "$1") } }] : [];
    const part: Part = {
      prompt: W.which,
      q: `${tex(left)} ${rel} ${tex(rightSide)}`,
      answer: { k: "divisors", n: 0, offered: DIGITS, right, digits: true, traps },
      show: right.join(", "),
      plain: right.join(", "),
      format: "digits",
      steps,
    };
    return part;
  }
};

export default gen;
