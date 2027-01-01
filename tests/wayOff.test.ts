// A wrong answer far too big or too small is told so, when there is no mistake to name; never where a number isn't a size.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { verdictOf } from "../src/learner.ts";
import { check, exercise, LEVELS, type Exercise } from "../src/math/practice.ts";
import { SIZED, wayOff } from "../src/math/wayOff.ts";

const w = en.pracWords;
const { tooBig, tooSmall } = w.reasons.wayOff;
/** A question of a skill with a number for its answer, changed to the answer a test needs. */
const asking = (v: number, more: Partial<Exercise> = {}): Exercise => ({ ...exercise("times", 1, 1, w), answer: { k: "num", v, tol: 1e-9 }, plain: String(v), ...more });

test("way off is five times or more, either way", () => {
  assert.equal(wayOff(1.8, 0.18), "tooBig");
  assert.equal(wayOff(39, 390), "tooSmall");
  assert.equal(wayOff(50, 10), "tooBig");
  assert.equal(wayOff(49, 10), null);
  assert.equal(wayOff(0.5, 0.25), null);
});

test("small whole numbers, zero and numbers below zero are left alone", () => {
  assert.equal(wayOff(6, 1), null);
  assert.equal(wayOff(1, 10), null);
  assert.equal(wayOff(1, 11), "tooSmall");
  assert.equal(wayOff(0, 40), null);
  assert.equal(wayOff(40, 0), null);
  assert.equal(wayOff(-400, 4), null);
  assert.equal(wayOff(-400, -4), null);
});

test("the checker says it, and the answer still counts as plainly wrong", () => {
  const big = check(asking(390), "3900", w);
  assert.deepEqual(big, { ok: false, hint: tooBig });
  assert.equal(verdictOf(big), "wrong");
  assert.deepEqual(check(asking(390), "39", w), { ok: false, hint: tooSmall });
  assert.deepEqual(check(asking(390), "380", w), { ok: false });
});

test("a mistake with a name is named instead", () => {
  const ex = asking(390, { answer: { k: "num", v: 390, tol: 1e-9, traps: [{ id: "placeLost", a: { k: "num", v: 39, tol: 1e-9 } }] } });
  assert.equal(check(ex, "39", w).mistake, "placeLost");
  assert.notEqual(check(ex, "39", w).hint, tooSmall);
});

test("nothing is said where a number isn't a size", () => {
  // The inverse of a number modulo 51: 41 is as good a guess as 7.
  assert.ok(!SIZED.has("congruences"));
  assert.deepEqual(check(asking(7, { skill: "congruences" }), "41", w), { ok: false });
});

test("a percentage for a fraction is not too big", () => {
  assert.deepEqual(check(asking(0.5), "50%", w), { ok: false });
  assert.equal(check(asking(87.5, { plain: "87.5%" }), "875%", w).hint, tooBig);
});

test("standard form is compared by its size", () => {
  const ex = asking(4.85e7, { answer: { k: "num", v: 4.85e7, tol: 1e-9, std: true } });
  assert.equal(check(ex, "4.85 * 10^11", w).hint, tooBig);
  assert.equal(check(ex, "4.85 × 10^-7", w).hint, tooSmall);
});

test("on every skill listed, an answer a hundred times out is explained one way or the other", () => {
  for (const skill of SIZED) {
    let asked = 0;
    for (const level of LEVELS)
      for (let seed = 1; seed <= 8; seed++) {
        const ex = exercise(skill, level, seed, w);
        if (ex.answer.k !== "num" || !(ex.answer.v > 0)) continue;
        asked++;
        const v = check(ex, `${(ex.answer.v * 100).toFixed(4)}${ex.plain.includes("%") ? "%" : ""}`, w);
        assert.ok(!v.ok && v.hint && (v.mistake || v.hint === tooBig), `${skill} ${level} ${seed}: ${JSON.stringify(v)}`);
      }
    assert.ok(asked, `${skill} never asks for a number`);
  }
});
