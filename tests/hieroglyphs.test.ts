// Egyptian numerals: the number is read back from the drawing itself, each sign's value times how often it is drawn
// (less the one in the key), and the three slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
// A piece of each sign's path that no other sign has, 1 first.
const MARKS = ['d="M8 2V22"', 'd="M3 22V10', 'd="M8 13a1.5', 'd="M8 22V10M8 18', 'd="M6 22V6', 'cy="7" rx="4" ry="5"'];

test("the answer is what the signs drawn under the key add up to, or how many signs the number takes", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 200; seed++) {
      const ex = exercise("hieroglyphs", L, seed, w);
      const svg = ex.pic!.svg(0, 0);
      const drawn = MARKS.map((m) => svg.split(m).length - 1);
      if (ex.q) {
        const n = ex.q.replace(/\D/g, "");
        assert.equal(ex.plain, String([...n].reduce((s, d) => s + Number(d), 0)), ex.q);
        continue;
      }
      // Every sign up to the biggest in the key appears in it once.
      const v = drawn.reduce((s, k, p) => s + Math.max(0, k - 1) * 10 ** p, 0);
      assert.equal(ex.plain, String(v), ex.prompt);
    }
});

test("the signs counted, an empty place closed up and the digits counted are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 60; seed++) {
      const ex = exercise("hieroglyphs", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        assert.equal(check(ex, String(t.vars!.x), w).mistake, t.id, ex.prompt);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["digitsForSigns", "signsCounted", "zeroPlaceClosed"]);
});
