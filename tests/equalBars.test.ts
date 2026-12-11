// Equal bars: the ladder's boards have the bars their answers allow, a bar is right only when it is one size, exactly
// the target and a size not used above, a tile never overfills the whole, and the notices follow the rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { answersOf, EQBARS_LADDER, eqBarsNotice, eqBarsNow, eqBarsTask, fits, rowStates } from "../src/math/equalBars.ts";

test("a half has five other sizes, and every board's answers fill its bars right", () => {
  assert.deepEqual(answersOf(1, 2), [4, 6, 8, 10, 12]);
  assert.deepEqual(answersOf(4, 8), [2, 4, 6, 10, 12]);
  for (const [n, d] of EQBARS_LADDER) {
    const t = eqBarsTask(n, d);
    assert.ok(t.rows >= 1 && t.rows <= 5, `${n}/${d}`);
    const rows = answersOf(n, d).slice(0, t.rows).map((s) => Array<number>((n * s) / d).fill(s));
    assert.ok(rowStates(t, rows).every((s) => s === "right"), `${n}/${d}`);
  }
});

test("each bar is empty, short, over, mixed, a size used above, or right", () => {
  const t = eqBarsTask(1, 2);
  assert.deepEqual(rowStates(t, [[], [4], [4, 4, 4], [4, 8, 8], [4, 4], [4, 4], [2]]), ["empty", "short", "over", "mixed", "right", "same", "same"]);
});

test("a tile goes in only while the bar holds no more than one whole", () => {
  assert.ok(fits([2], 2));
  assert.ok(!fits([2, 2], 12));
  assert.ok(!fits([3, 3], 2));
});

test("the endless run keeps to its level, and the notices", () => {
  for (let seed = 1; seed < 50; seed++) assert.ok(eqBarsNow({ mode: "endless", stage: 0, level: 1, seed }).n === 1);
  assert.equal(eqBarsNow({ mode: "puzzle", stage: 0, level: 1, seed: 1 }).rows, 5);
  assert.equal(eqBarsNotice(eqBarsTask(4, 8), [[2]], 3), "smaller");
  assert.equal(eqBarsNotice(eqBarsTask(1, 1), [[2, 2]], 3), "whole");
  assert.equal(eqBarsNotice(eqBarsTask(1, 2), [[4, 4]], 10), "streak10");
  assert.equal(eqBarsNotice(eqBarsTask(1, 2), [[4, 4]], 3), null);
});
