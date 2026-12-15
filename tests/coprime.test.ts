// Coprime numbers: the list is found again from the numbers in the question by Euclid's hcf, any order is accepted,
// and taking every odd number for coprime with an even one is named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const hcf = (a: number, b: number): number => (b === 0 ? a : hcf(b, a % b));

test("the numbers listed are exactly those coprime with the given one", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("coprime", L, seed, w);
      const a = Number(ex.prompt.match(/coprime with (\d+)/)![1]);
      const right = ex.q.split(",\\ ").map(Number).filter((n) => hcf(a, n) === 1);
      assert.ok(right.length > 0);
      assert.equal(ex.plain, right.join(", "), `${a}: ${ex.q}`);
      assert.equal(check(ex, [...right].reverse().join(", "), w).ok, true, "any order");
    }
});

test("only the factor 2 checked is named", () => {
  let seen = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const ex = exercise("coprime", 1, seed, w);
    for (const t of ex.answer.traps ?? []) {
      assert.equal(check(ex, String(t.vars!.x), w).mistake, "onlyTwoChecked", ex.q);
      seen++;
    }
  }
  assert.ok(seen > 0);
});
