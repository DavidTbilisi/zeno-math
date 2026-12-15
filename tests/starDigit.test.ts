// The missing digit: the digits given are exactly the ones that make the inequality true, worked out again here by
// putting each digit in the box, and the equal-place slip is named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

test("the digits given are the ones that make it true, and only those", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("starDigit", L, seed, w);
      const m = /^(.+) ([<>]) (.+)$/.exec(ex.q.replace(/\\square /g, "□"))!;
      const [, a, rel, b] = m;
      const fits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => {
        const [x, y] = [Number(a.replace("□", String(d))), Number(b.replace("□", String(d)))];
        return rel === "<" ? x < y : x > y;
      });
      assert.equal(ex.plain, fits.join(", "), ex.q);
      assert.ok(fits.length >= 1 && fits.length <= 8);
      assert.equal(check(ex, ex.plain, w).ok, true);
      assert.equal(check(ex, [...fits].reverse().join(" "), w).ok, true, "any order, spaces too");
      if (fits.length > 1) assert.equal(check(ex, String(fits[0]), w).hint, w.reasons.digits.more);
      assert.match(check(ex, "12", w).why ?? "", /not a digit/);
    }
});

test("counting the digit that makes the places equal is named", () => {
  let named = 0;
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("starDigit", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        if (t.a.k !== "divisors") throw new Error("a list of digits");
        const res = check(ex, t.a.right.join(", "), w);
        assert.equal(res.mistake, "starEqualCounted", ex.q);
        named++;
      }
    }
  assert.ok(named > 60, `${named}`);
});
