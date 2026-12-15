// How many divisors: every count is found again by trying every number up to n, the prime divisors by testing each
// divisor for primality, and the four slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const prime = (n: number) => divisors(n).length === 2;

test("each count is the number of divisors, or of prime divisors, asked for", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("divisorCount", L, seed, w);
      const n = Number(/(\d+) have/.exec(ex.prompt)![1]);
      const want = ex.prompt.includes("prime") ? divisors(n).filter(prime).length : divisors(n).length;
      assert.equal(Number(ex.plain), want, ex.prompt);
      assert.equal(check(ex, ex.plain, w).ok, true);
    }
});

test("a root counted twice, the number left out, primes repeated and the powers multiplied are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("divisorCount", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, t.id, ex.prompt);
        assert.ok(res.hint && !/\{\w+\}/.test(res.hint));
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["powersNotPlusOne", "primeFactorsRepeated", "selfLeftOut", "squareRootTwice"]);
});
