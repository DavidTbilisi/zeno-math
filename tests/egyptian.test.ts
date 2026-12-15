// Egyptian fractions: every sum is worked out again from its unit fractions, every missing part is a unit fraction
// that makes the sum come true, the parts are all different, and the two slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** The fractions written in a question's TeX, in order; the box is null. */
const parts = (q: string) => [...q.matchAll(/\\frac\{(\d+)\}\{(\d+)\}|\\square/g)].map((m) => (m[1] ? [Number(m[1]), Number(m[2])] : null));
const add = ([a, b]: number[], [c, d]: number[]) => {
  const [n, m] = [a * d + c * b, b * d];
  const g = gcd(n, m);
  return [n / g, m / g];
};

test("each sum and each missing part is right, the parts all different unit fractions", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("egyptian", L, seed, w);
      const fs = parts(ex.q);
      const [n, d] = ex.plain.split("/").map(Number);
      if (!ex.q.includes("=")) {
        // The sum: every part a unit fraction, the answer their sum in lowest terms.
        assert.ok(fs.every((f) => f![0] === 1), ex.q);
        assert.deepEqual(fs.reduce((s, f) => add(s!, f!), [0, 1]), [n, d], ex.q);
      } else {
        // The missing part: a unit fraction, different from the others, that makes the sum come true.
        const [sum, ...rest] = fs;
        assert.equal(n, 1, ex.plain);
        const filled = rest.map((f) => f ?? [n, d]);
        assert.deepEqual(filled.reduce((s, f) => add(s, f), [0, 1]), sum, `${ex.q}: ${ex.plain}`);
        assert.equal(new Set(filled.map((f) => f[1])).size, filled.length, "all different");
      }
      assert.equal(check(ex, ex.plain, w).ok, true);
    }
});

test("adding across and taking away across are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("egyptian", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, t.id, ex.q);
        seen.add(`${t.id} ${L}`);
      }
    }
  assert.deepEqual([...seen].sort(), ["addAcross 1", "addAcross 2", "subtractAcross 2", "subtractAcross 3"]);
});
