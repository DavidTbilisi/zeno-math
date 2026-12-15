// Fractions as decimals: yes and no are checked against the bottom in lowest terms, the one of three that cannot is
// the only one, the decimal written is the fraction's value, and the two slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Whether n/d is a decimal that ends: in lowest terms its bottom divides a power of ten. */
const ends = (n: number, d: number) => 10 ** 9 % (d / gcd(n, d)) === 0;
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

test("the reader of fractions knows the book's three examples", () => {
  assert.equal(ends(18, 45), true);
  assert.equal(ends(9, 35), false);
  assert.equal(ends(3, 8), true);
});

test("yes or no is what the bottom in lowest terms says, at the easy and the medium level", () => {
  for (const L of [1, 2] as const) {
    let [yes, hidden] = [0, 0];
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("finiteDecimal", L, seed, w);
      const [n, d] = ints(ex.q);
      assert.equal(ex.plain === w.productSum.yes, ends(n, d), ex.q);
      assert.equal(check(ex, ex.plain, w).ok, true);
      if (ends(n, d)) yes++;
      if (gcd(n, d) > 1) hidden++;
      if (L === 1) assert.equal(gcd(n, d), 1, `${ex.q} is in lowest terms`);
    }
    assert.ok(yes > 100 && yes < 200, `level ${L}: ${yes} of 300 can`);
    if (L === 2) assert.ok(hidden > 150, `${hidden} of 300 are to cancel first`);
  }
});

test("the hard level: the one that cannot is the only one, and the decimal written is the fraction's value", () => {
  let [which, write] = [0, 0];
  for (let seed = 1; seed <= 300; seed++) {
    const ex = exercise("finiteDecimal", 3, seed, w);
    assert.equal(check(ex, ex.plain, w).ok, true);
    if (ex.answer.k === "pick") {
      const options = ex.answer.options.map((o) => o.plain);
      assert.equal(options.length, 3);
      const cannot = options.filter((o) => !ends(...(ints(o) as [number, number])));
      assert.deepEqual(cannot, [ex.plain], options.join(" | "));
      const values = options.map((o) => ints(o)).map(([n, d]) => n / d);
      assert.equal(new Set(values).size, 3, `three different numbers: ${options.join(" | ")}`);
      which++;
    } else {
      const n = ints(ex.q);
      // A mixed number is written whole, top, bottom.
      const value = n.length === 3 ? n[0] + n[1] / n[2] : n[0] / n[1];
      assert.ok(Math.abs(Number(ex.plain) - value) < 1e-12, `${ex.q} = ${ex.plain}`);
      assert.ok(ex.plain.split(".")[1].length <= 3, "to thousandths at most");
      // The fraction typed back is not the decimal asked for.
      const typed = n.length === 3 ? `${n[0]} ${n[1]}/${n[2]}` : `${n[0]}/${n[1]}`;
      assert.equal(check(ex, typed, w).ok, false, typed);
      write++;
    }
  }
  assert.ok(which > 80 && write > 80, `${which} picks, ${write} decimals`);
});

test("judging before cancelling and a prime other than 2 and 5 overlooked are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("finiteDecimal", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.ok, false);
        assert.equal(res.mistake, t.id, ex.q);
        seen.add(`${t.id} ${L}`);
      }
    }
  assert.deepEqual([...seen].sort(), ["notReducedFirst 2", "notReducedFirst 3", "otherPrimeInBottom 1", "otherPrimeInBottom 2"]);
});
