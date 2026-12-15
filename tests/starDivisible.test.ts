// A digit for a divisor: the digits are found again by putting each one in the box and dividing, read from the
// question's own words, and the two slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

test("the digits listed are exactly those that make the number divisible as asked", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("starDivisible", L, seed, w);
      const [yes, ...no] = [...ex.prompt.matchAll(/by (\d+)/g)].map((m) => Number(m[1]));
      const n = ex.q.replace("\\square ", "□");
      const fits = (d: number) => {
        const v = Number(n.replace("□", String(d)));
        return v % yes === 0 && no.every((k) => v % k !== 0);
      };
      const digits = (n.startsWith("□") ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).filter(fits);
      assert.equal(ex.plain, digits.join(", "), `${ex.prompt} ${n}`);
      assert.ok(digits.length > 0);
      assert.equal(check(ex, [...digits].reverse().join(", "), w).ok, true, "any order");
    }
});

test("one test only and the forgotten \"not\" are named", () => {
  const seen = new Set<string>();
  for (const L of [2, 3] as const)
    for (let seed = 1; seed <= 100; seed++) {
      const ex = exercise("starDivisible", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, t.id, ex.prompt);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["notForgotten", "oneTestOnly"]);
});
