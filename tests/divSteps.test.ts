// Divisibility rules: the step-by-step piece's chain of steps, and the practice skill on 2 to 8, 11 and 12.
import assert from "node:assert/strict";
import test from "node:test";
import { en } from "../src/locales/en.ts";
import { DIV_STEP_DIVISORS, divSteps, readNumber } from "../src/math/divSteps.ts";
import { exercise } from "../src/math/practice.ts";
import { DIV_RULES } from "../src/math/skills/divRules.ts";

test("every chain ends in the right verdict, for every divisor", () => {
  for (const n of [1, 7, 35, 79, 98, 760, 7524, 7525, 4003, 1001, 9240, 123456, 918_082, 99_999_999])
    for (const d of DIV_STEP_DIVISORS) {
      const steps = divSteps(n, d);
      assert.equal(steps.at(-1)!.ok, n % d === 0, `${n} ÷ ${d}`);
      for (const s of steps) assert.ok(en.live.divSteps[s.key], s.key);
    }
});

test("the end is split off and checked; a short number is divided whole", () => {
  assert.deepEqual(divSteps(7524, 8).map((s) => s.key), ["split", "why", "endCheck", "no"]);
  assert.equal(divSteps(7524, 8)[0].vars.line, "7524 = 7 × 1000 + 524");
  assert.equal(divSteps(7524, 8)[2].vars.line, "524 = 8 × 65 + 4");
  assert.deepEqual(divSteps(760, 8).map((s) => s.key), ["short", "endCheck", "yes"]);
  assert.equal(divSteps(7524, 3)[2].vars.line, "7 + 5 + 2 + 4 = 18");
  assert.deepEqual(divSteps(7525, 6).map((s) => s.key), ["six", "six2No", "six3No", "bothNo"]);
  assert.deepEqual(divSteps(7524, 12).map((s) => s.key), ["twelve", "six3Yes", "test4Yes", "bothYes"]);
  assert.deepEqual(divSteps(1830, 12).map((s) => s.key), ["twelve", "six3Yes", "test4No", "bothNo"]);
});

test("7 shrinks the number to under 70; 11 adds and takes away the digits in turn", () => {
  const seven = divSteps(7524, 7);
  assert.deepEqual(seven.map((s) => s.key), ["seven", "sevenCut", "sevenCut", "smallCheck", "no"]);
  assert.deepEqual(seven.filter((s) => s.key === "sevenCut").map((s) => [s.on, s.vars.m]), [[7524, "744"], [744, "66"]]);
  assert.equal(seven[3].vars.line, "66 = 7 × 9 + 3");
  assert.equal(seven.at(-1)!.ok, false);
  // 98 → 9 − 16 = −7: the minus sign does not change the answer.
  assert.equal(divSteps(98, 7).at(-2)!.vars.line, "−7 = −(7 × 1)");
  const eleven = divSteps(7524, 11);
  assert.deepEqual(eleven.map((s) => s.key), ["places", "elevens", "altSum", "smallCheck", "yes"]);
  assert.equal(eleven[1].vars.line, "10 = 11 − 1, 100 = 99 + 1, 1000 = 1001 − 1");
  assert.equal(eleven[2].vars.line, "4 − 2 + 5 − 7 = 0");
});

test("a number typed in threes is read; anything else is not", () => {
  assert.equal(readNumber("7 524"), 7524);
  assert.equal(readNumber("1,000,000"), 1_000_000);
  assert.equal(readNumber("12a"), null);
  assert.equal(readNumber("0"), null);
});

test("the practice skill offers 2 to 8, 11 and 12 only, the number growing with the level", () => {
  for (const level of [1, 2, 3] as const)
    for (let seed = 1; seed <= 30; seed++) {
      const ex = exercise("divRules", level, seed, en.pracWords);
      const a = ex.answer as { k: "divisors"; n: number; offered: number[]; right: number[] };
      assert.deepEqual(a.offered, DIV_RULES);
      assert.deepEqual(a.right, DIV_RULES.filter((d) => a.n % d === 0));
      assert.ok(a.right.length > 0);
      assert.equal(String(a.n).length >= [3, 4, 6][level - 1], true, `${a.n} at level ${level}`);
    }
});
