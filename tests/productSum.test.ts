// Divisibility of a product and a sum: every yes or no is checked by working the sum or product out, the divided
// product and the cancelled fraction are recomputed, and the slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Frac } from "../src/math/fraction.ts";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** A sum of numbers and products as written in TeX, each part as its factors. */
const parts = (tex: string) => tex.split(" + ").map((p) => p.split(" \\times ").map(Number));
const product = (factors: number[]) => factors.reduce((x, y) => x * y, 1);

test("yes and no are what working it out gives; the divided product and the cancelled fraction are right", () => {
  const seen = { product: 0, sum: 0, story: 0, divide: 0, cancel: 0 };
  for (const L of LEVELS)
    for (let seed = 1; seed <= 400; seed++) {
      const ex = exercise("productSum", L, seed, w);
      assert.equal(check(ex, ex.plain, w).ok, true, ex.prompt + ex.q);
      if (ex.answer.k === "pick") {
        const yes = ex.plain === w.productSum.yes;
        assert.ok(yes || ex.plain === w.productSum.no);
        assert.equal(ex.answer.options.length, 2);
        if (ex.q) {
          const d = ints(ex.prompt)[0];
          const terms = parts(ex.q);
          assert.equal(terms.reduce((s, t) => s + product(t), 0) % d === 0, yes, `${ex.q} by ${d}`);
          assert.equal(new Set(ex.q.split(" + ")).size, terms.length, `no part twice: ${ex.q}`);
          if (terms.length === 1) seen.product++;
          else seen.sum++;
          // "Neither is, so no" is only said where neither number is a multiple.
          if (ex.answer.traps?.some((t) => t.id === "neitherSoNo")) for (const n of terms.flat()) assert.ok(n % d !== 0, `${n} in ${ex.q} by ${d}`);
        } else {
          const n = ints(ex.prompt);
          const d = n.pop()!;
          assert.equal(n.reduce((s, x) => s + x, 0) % d === 0, yes, ex.prompt);
          seen.story++;
        }
      } else if (ex.q.startsWith("\\frac")) {
        const [a, b, c, d] = ints(ex.q);
        const right = Frac.parse(ex.plain)!;
        assert.ok(right.sub(new Frac(a * b, c * d)).isZero(), `${ex.q} = ${ex.plain}`);
        assert.ok(right.d > 1, "a fraction, not a whole number");
        assert.equal(check(ex, `${a * b}/${c * d}`, w).ok, false, "the fraction not cancelled is sent back");
        seen.cancel++;
      } else {
        const [a, b] = ints(ex.q);
        assert.equal(Number(ex.plain), (a * b) / ints(ex.prompt)[0], ex.q);
        seen.divide++;
      }
    }
  for (const [kind, n] of Object.entries(seen)) assert.ok(n >= 40, `${kind}: ${n}`);
});

test("the slips are named at the levels they belong to", () => {
  const seen = new Set<string>();
  for (const L of LEVELS)
    for (let seed = 1; seed <= 200; seed++) {
      const ex = exercise("productSum", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.ok, false);
        assert.equal(res.mistake, t.id, ex.prompt + ex.q);
        seen.add(`${t.id} ${L}`);
      }
    }
  assert.deepEqual([...seen].sort(), ["dividedBothFactors 1", "neitherSoNo 3", "noFactorDivides 1", "oneAddendSpoils 2", "oneAddendSpoils 3", "oneFactorEnough 1"]);
});

test("every language has the same places in each sentence", () => {
  const places = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const key of Object.keys(w.productSum) as (keyof typeof w.productSum)[])
    for (const other of [ka, ru]) assert.equal(places(other.pracWords.productSum[key]), places(w.productSum[key]), key);
});
