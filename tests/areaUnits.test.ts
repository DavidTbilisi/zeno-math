// Units of area: every conversion is worked out again from the units' sizes in square metres, the stories from their
// numbers, and using the step between the lengths for the step between the areas is named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const IN_M2: Record<string, number> = { "cm²": 1e-4, "dm²": 1e-2, "m²": 1, ha: 1e4, "km²": 1e6 };
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

test("each answer is the area in the unit asked for", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("areaUnits", L, seed, w);
      if (ex.answer.k !== "num") throw new Error("a number");
      const v = ex.answer.v;
      const nums = (ex.prompt.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
      if (L < 3) {
        const [, amount, unit] = /^(.+)\\text\{ (.+)\}$/.exec(ex.q)!;
        const to = /How many (\S+) is it\?/.exec(ex.prompt)![1];
        assert.ok(near(v, (Number(amount.replace(/\\,/g, "")) * IN_M2[unit]) / IN_M2[to]), `${ex.q} in ${to}: ${ex.plain}`);
      } else if (/brothers/.test(ex.prompt)) assert.ok(near(v, (nums[1] * 1e4) / nums[0]), ex.prompt);
      else if (/seed/.test(ex.prompt)) assert.ok(near(v, (nums[0] * nums[1] * 1e4) / 1000), ex.prompt);
      else assert.ok(near(v, nums[0] * 1e4 * nums[1]), ex.prompt);
      assert.ok(Number.isInteger(v) || L > 1, `whole numbers at the easy level: ${ex.plain}`);
      assert.equal(check(ex, ex.plain, w).ok, true);
    }
});

test("the step between the lengths is named", () => {
  const seen = new Set<number>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("areaUnits", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, "areaLinearFactor", `${ex.q} ${ex.prompt}`);
        assert.ok(res.hint && !/\{\w+\}/.test(res.hint));
        seen.add(L);
      }
    }
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
});
