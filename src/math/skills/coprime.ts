// Practice: Coprime numbers, two numbers whose only common divisor is 1: which of the numbers offered are coprime
// with a given one. Easy: numbers to 30. Medium: two-digit numbers, as the book's 68, 34, 87 and 63. Hard: none of
// the numbers prime, so each needs its divisors compared, up to 150. Checking only for the factor 2, so that every
// odd number passes for coprime with an even one, is the slip.
import { fill } from "../chart";
import { gcd } from "../practiceKit";
import type { Gen, Rng, Trap } from "../practiceTypes";

const prime = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);

/** k different numbers from lo to hi, not a itself, composite at the hard level. */
function offer(r: Rng, a: number, k: number, lo: number, hi: number, composite: boolean): number[] {
  const out = new Set<number>();
  while (out.size < k) {
    const n = r.int(lo, hi);
    if (n !== a && !(composite && prime(n))) out.add(n);
  }
  return [...out].sort((x, y) => x - y);
}

const gen: Gen = (r, L, w) => {
  const W = w.coprime;
  const [lo, hi] = L === 1 ? [2, 30] : L === 2 ? [12, 99] : [20, 150];
  for (;;) {
    const a = r.int(L === 1 ? 6 : lo, L === 1 ? 30 : hi);
    if (prime(a) || (L === 3 && new Set(Array.from({ length: a }, (_, i) => i + 1).filter((d) => a % d === 0 && prime(d))).size < 2)) continue;
    const offered = offer(r, a, 5, lo, hi, L === 3);
    const right = offered.filter((n) => gcd(a, n) === 1);
    if (right.length < 1 || right.length > 3) continue;
    // Every odd number taken for coprime with an even one: only the factor 2 checked.
    const odd = offered.filter((n) => n % 2 === 1);
    const shared = odd.find((n) => gcd(a, n) > 1);
    const traps: Trap[] = a % 2 === 0 && shared ? [{ id: "onlyTwoChecked", a: { k: "divisors", n: a, offered, right: odd, numbers: true }, vars: { x: odd.join(", "), a, m: shared, p: gcd(a, shared) } }] : [];
    return {
      prompt: fill(W.which, { a }),
      q: offered.join(",\\ "),
      answer: { k: "divisors", n: a, offered, right, numbers: true, traps },
      show: right.join(", "),
      plain: right.join(", "),
      format: "numbers",
      steps: [...offered.map((n) => `\\text{${W.hcf}}(${a}, ${n}) = ${gcd(a, n)}`), `\\text{${fill(W.list, { a, ns: right.join(", ") })}}`],
    };
  }
};

export default gen;
