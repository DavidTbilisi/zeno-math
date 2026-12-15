// LCM stories: the answer is found again from the story's own numbers by counting up to the first common multiple,
// and the product and the forgotten 1 left over are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

test("the first time all meet again, plus 1 when 1 is left over", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("lcmStories", L, seed, w);
      const ns = ex.prompt.match(/\d+/g)!.map(Number).filter((n) => n > 1); // the "1 left over" is not a time
      let m = 1;
      while (!ns.every((n) => m % n === 0)) m++;
      assert.equal(ex.plain, String(L === 3 ? m + 1 : m), ex.prompt);
    }
});

test("the product and the forgotten 1 are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 50; seed++) {
      const ex = exercise("lcmStories", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        assert.equal(check(ex, String(t.vars!.x), w).mistake, t.id, ex.prompt);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["productNotLcm", "remainderForgotten"]);
});
