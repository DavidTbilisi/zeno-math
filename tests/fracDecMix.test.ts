// Fractions and decimals together: each answer is the value of its own sum, worked out again here from the question;
// easy and hard answers are decimals, medium ones are fractions that never end, and the rounded slip is named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

/** The question's TeX as arithmetic JavaScript can work out. */
const value = (tex: string): number =>
  Function(
    `return ${tex
      .replace(/\\left\(|\\right\)/g, (m) => (m === "\\left(" ? "(" : ")"))
      .replace(/(\d+)\s*(?:\\,)?\s*\\frac\{(\d+)\}\{(\d+)\}/g, "($1+$2/$3)")
      .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "($1/$2)")
      .replace(/:/g, "/")}`,
  )();

test("every answer is the value of its question", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("fracDecMix", L, seed, w);
      const v = value(ex.q);
      assert.ok(ex.answer.k === "num" && Math.abs(ex.answer.v - v) < 1e-9, `${ex.q} = ${v}, not ${ex.plain}`);
      assert.ok(v > 0, ex.q);
      assert.equal(check(ex, ex.plain, w).ok, true);
      // Easy and hard: a decimal that ends; medium: a fraction that never does, so a decimal can't be typed exactly.
      const ends = Math.abs(Math.round(v * 1000) - v * 1000) < 1e-6;
      assert.equal(ends, L !== 2, `${ex.q} = ${ex.plain}`);
      assert.match(ex.q, /\\frac/, "a fraction in every question");
      assert.match(ex.q, /\d\.\d/, "and a decimal");
    }
});

test("rounding a fraction that never ends is named", () => {
  let named = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const ex = exercise("fracDecMix", 2, seed, w);
    for (const t of ex.answer.traps ?? []) {
      const res = check(ex, String(t.vars!.x), w);
      assert.equal(res.mistake, "roundedForever", ex.q);
      named++;
    }
  }
  assert.ok(named > 120, `${named}`);
});
