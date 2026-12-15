// Largest sum from a table: the table is read back from the question's LaTeX and the best choice found by trying
// every pair, and the two slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const value = (tex: string) => {
  const m = tex.trim().match(/^(\d*)\\frac\{(\d+)\}\{(\d+)\}$/)!;
  return Number(m[1] || 0) + Number(m[2]) / Number(m[3]);
};
const rows = (q: string) => q.replace(/\\begin\{array\}\{[|c]+\}|\\end\{array\}|\\hline/g, "").split("\\\\").map((r) => r.trim()).filter(Boolean).map((r) => r.split("&").map(value));

test("the answer is the best of every pair the table allows", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 200; seed++) {
      const ex = exercise("largestSum", L, seed, w);
      const t = rows(ex.q);
      // Sums: one from each of the two rows. Differences: left column less right column.
      const [a, b] = L === 3 ? [t.map((r) => r[0]), t.map((r) => r[1])] : t;
      const best = Math.max(...a.flatMap((x) => b.map((y) => (L === 3 ? x - y : x + y))));
      assert.ok(ex.answer.k === "num" && Math.abs(ex.answer.v - best) < 1e-9, ex.q);
    }
});

test("the biggest numerator and the biggest number taken away are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 60; seed++) {
      const ex = exercise("largestSum", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        assert.equal(check(ex, String(t.vars!.x), w).mistake, t.id, ex.q);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["largestBothTaken", "numeratorsCompared"]);
});
