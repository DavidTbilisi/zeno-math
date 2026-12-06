// Long division with base-ten blocks: at every step the blocks still add up to the dividend
// (b groups + the pool), and at the end each group holds the quotient and the pool the remainder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { planDivision, renderDivision } from "../src/math/division.ts";
import { blocksFit, blocksState } from "../src/math/divisionBlocks.ts";

const value = (c: { th: number; h: number; t: number; o: number }) => c.th * 1000 + c.h * 100 + c.t * 10 + c.o;
// Every number to 999, then a spread of thousands (all 9 000 of them times 9 groups is too slow for the suite).
const DIVIDENDS = [...Array.from({ length: 1000 }, (_, a) => a), ...Array.from({ length: 244 }, (_, i) => 1000 + 37 * i), 9999];

test("blocks: nothing is lost at any step, and the end is quotient and remainder", () => {
  for (const a of DIVIDENDS)
    for (let b = 1; b <= 9; b++) {
      const plan = planDivision(a, b, 0);
      for (let k = 0; k <= plan.steps.length; k++) {
        const st = blocksState(plan, b, k);
        assert.equal(b * value(st.group) + value(st.pool), a, `${a} ÷ ${b}, step ${k}`);
        for (const n of [...Object.values(st.group), ...Object.values(st.pool)]) assert.ok(n >= 0 && Number.isInteger(n));
        for (const n of Object.values(st.group)) assert.ok(n <= 9);
      }
      const end = blocksState(plan, b, plan.steps.length);
      assert.equal(value(end.group), Math.floor(a / b));
      assert.equal(value(end.pool), a % b);
    }
});

test("blocks: 405 ÷ 3 shares a hundred, trades the hundred left for ten tens, then shares those", () => {
  const plan = planDivision(405, 3, 0);
  assert.deepEqual(blocksState(plan, 3, 0), { pool: { th: 0, h: 4, t: 0, o: 5 }, group: { th: 0, h: 0, t: 0, o: 0 }, fresh: null, trades: [] });
  assert.deepEqual(blocksState(plan, 3, 1), { pool: { th: 0, h: 0, t: 10, o: 5 }, group: { th: 0, h: 1, t: 0, o: 0 }, fresh: "h", trades: [{ kind: "h", n: 1 }] });
  assert.deepEqual(blocksState(plan, 3, 2), { pool: { th: 0, h: 0, t: 0, o: 15 }, group: { th: 0, h: 1, t: 3, o: 0 }, fresh: "t", trades: [{ kind: "t", n: 1 }] });
  assert.deepEqual(blocksState(plan, 3, 3), { pool: { th: 0, h: 0, t: 0, o: 0 }, group: { th: 0, h: 1, t: 3, o: 5 }, fresh: "o", trades: [] });
});

test("blocks: a first step on a prefix trades the places before it (125 ÷ 3 starts on 12 tens)", () => {
  const st = blocksState(planDivision(125, 3, 0), 3, 1);
  assert.deepEqual(st.trades, [{ kind: "h", n: 1 }]);
  assert.deepEqual(st.group, { th: 0, h: 0, t: 4, o: 0 });
});

test("blocks: 1000 ÷ 4 changes the thousand cube for ten hundreds, then shares 2 hundreds and 5 tens each", () => {
  const plan = planDivision(1000, 4, 0);
  const first = blocksState(plan, 4, 1);
  assert.deepEqual(first.trades, [{ kind: "th", n: 1 }, { kind: "h", n: 2 }], "the 2 hundreds left over go to tens");
  assert.deepEqual(first.group, { th: 0, h: 2, t: 0, o: 0 });
  const end = blocksState(plan, 4, plan.steps.length);
  assert.equal(value(end.group), 250);
});

test("blocks: the panel is drawn only for small whole-number divisions, and stays put while stepping", () => {
  assert.ok(blocksFit(999, 9, 0) && blocksFit(9999, 9, 0));
  assert.ok(!blocksFit(10000, 3, 0) && !blocksFit(405, 12, 0) && !blocksFit(7, 8, 2));
  const svg = (a: number, b: number, decimals: number, step: number, blocks = true) =>
    renderDivision({ type: "division", style: "corner", a, b, decimals, step, blocks }).svg;
  assert.ok(svg(405, 3, 0, 999).includes("translate("));
  assert.ok(!svg(405, 3, 0, 999, false).includes("translate("));
  assert.ok(svg(4050, 3, 0, 999).includes("translate("));
  assert.ok(!svg(40500, 3, 0, 999).includes("translate("));
  const at = (step: number) => svg(899, 7, 0, step).match(/translate\(([\d.]+),/)![1];
  assert.equal(new Set([0, 1, 2, 999].map(at)).size, 1);
  for (let a = 0; a <= 9999; a += 137)
    for (let b = 1; b <= 9; b++)
      for (const step of [0, 1, 999]) assert.doesNotMatch(svg(a, b, 0, step), /NaN|undefined|Infinity/);
});
