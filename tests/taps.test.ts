// Taps filling a pool: the answer is found again from the story's two times by adding (or, with a drain, taking away)
// the parts filled in an hour, and the three slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

test("parts in an hour add, a drain's is taken away, and the time is 1 over the part", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("taps", L, seed, w);
      const [a, b] = ex.prompt.match(/\d+/g)!.map(Number);
      const hour = L === 3 ? 1 / a - 1 / b : 1 / a + 1 / b;
      assert.ok(hour > 0, ex.prompt);
      const want = L === 1 ? hour : 1 / hour;
      assert.ok(Math.abs(ex.answer.k === "num" ? ex.answer.v - want : 1) < 1e-9, ex.prompt);
      if (L === 3) assert.ok(want <= 24 + 1e-9, ex.prompt);
    }
});

test("the times added or taken away and the drain as a tap are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 50; seed++) {
      const ex = exercise("taps", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        assert.equal(check(ex, String(t.vars!.x), w).mistake, t.id, ex.prompt);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["drainAdded", "tapTimesAdded", "tapTimesSubtracted"]);
});
