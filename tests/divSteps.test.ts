// Divisibility rules: the step-by-step piece's chain of steps, and the practice skill on 2, 3, 4, 5, 6 and 8.
import assert from "node:assert/strict";
import test from "node:test";
import { en } from "../src/locales/en.ts";
import { DIV_STEP_DIVISORS, divSteps, readNumber } from "../src/math/divSteps.ts";
import { exercise } from "../src/math/practice.ts";
import { DIV_RULES } from "../src/math/skills/divRules.ts";

test("every chain ends in the right verdict, for every divisor", () => {
  for (const n of [1, 7, 35, 760, 7524, 7525, 4003, 123456, 99_999_999])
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
  assert.deepEqual(divSteps(7525, 6).map((s) => s.key), ["six", "six2No", "six3No", "sixNo"]);
});

test("a number typed in threes is read; anything else is not", () => {
  assert.equal(readNumber("7 524"), 7524);
  assert.equal(readNumber("1,000,000"), 1_000_000);
  assert.equal(readNumber("12a"), null);
  assert.equal(readNumber("0"), null);
});

test("the practice skill offers 2, 3, 4, 5, 6 and 8 only, the number growing with the level", () => {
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
