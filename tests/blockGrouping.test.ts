import { test } from "node:test";
import assert from "node:assert/strict";
import { planDivision } from "../src/math/division.ts";
import { breakLot, emptyLot, fillLot, groupingAt, groupingValue, groupStatus, stepsGrouped, tradeGroupBlock, type Grouping } from "../src/math/grouping.ts";

// Plays a division as a pupil would: change what can't make a lot, then fill lots by drag, place by place.
function play(a: number, b: number): Grouping {
  const plan = planDivision(a, b, 0);
  let g = groupingAt(plan, b, 0);
  for (let guard = 0; guard < 100_000; guard++) {
    const st = groupStatus(g, b);
    if (st.kind === "done") return g;
    const next = st.kind === "more" ? fillLot(g, st.place, b, true) : st.kind === "trade" ? tradeGroupBlock(g, st.place) : null;
    assert.ok(next, `${a} ÷ ${b}: stuck at ${JSON.stringify(st)}`);
    assert.equal(groupingValue(next, b), a);
    g = next;
  }
  throw new Error("never done");
}

test("grouping ends in the quotient and the remainder, and the working reaches its last step", () => {
  for (const [a, b] of [[624, 12], [9999, 99], [1000, 7], [5, 12], [0, 3], [4321, 10], [987, 1], [100, 25]]) {
    const plan = planDivision(a, b, 0);
    const g = play(a, b);
    const st = groupStatus(g, b);
    assert.deepEqual(st, { kind: "done", lots: Math.floor(a / b), left: a % b }, `${a} ÷ ${b}`);
    assert.equal(stepsGrouped(plan, b, g), plan.steps.length, `${a} ÷ ${b}`);
  }
});

test("624 ÷ 12: hundreds changed first, then 5 lots of 12 tens, then 2 lots of 12 ones", () => {
  const plan = planDivision(624, 12, 0);
  let g = groupingAt(plan, 12, 0);
  assert.deepEqual(groupStatus(g, 12), { kind: "trade", place: "h", n: 6 });
  for (let i = 0; i < 6; i++) g = tradeGroupBlock(g, "h")!;
  assert.equal(g.pool.t, 62);
  for (let i = 0; i < 5; i++) g = fillLot(g, "t", 12, true)!;
  assert.equal(g.lots.t, 5);
  assert.equal(stepsGrouped(plan, 12, g), 1, "the tens digit is written");
  assert.deepEqual(groupingAt(plan, 12, 1).lots, g.lots);
});

test("a tap adds one block, a full lot closes, and lots and blocks go back", () => {
  const plan = planDivision(36, 3, 0);
  let g = groupingAt(plan, 3, 0);
  g = fillLot(g, "t", 3, false)!;
  assert.deepEqual(g.open, { kind: "t", n: 1 });
  assert.equal(fillLot(g, "o", 3, false), null, "a lot holds one place");
  assert.deepEqual(groupStatus(g, 3), { kind: "filling", place: "t", n: 1 });
  g = fillLot(fillLot(g, "t", 3, false)!, "t", 3, false)!;
  assert.equal(g.open, null);
  assert.equal(g.lots.t, 1);
  g = breakLot(g, "t", 3)!;
  assert.equal(g.pool.t, 3);
  assert.equal(breakLot(g, "t", 3), null);
  g = fillLot(g, "o", 3, true)!;
  assert.equal(emptyLot(g, false), null, "a full lot of 3 ones has closed");
  g = fillLot(g, "t", 3, false)!;
  assert.deepEqual(emptyLot(g, true)!.pool, { th: 0, h: 0, t: 3, o: 3 });
});

test("a lot can't be filled from blocks that aren't there", () => {
  const plan = planDivision(5, 12, 0);
  const g = groupingAt(plan, 12, 0);
  const one = fillLot(g, "o", 12, true)!;
  assert.deepEqual(one.open, { kind: "o", n: 5 }, "all five go in, and the lot stays open");
  assert.equal(fillLot(one, "o", 12, true), null);
  assert.equal(tradeGroupBlock(g, "o"), null);
});

test("grouping draws blocks for divisors to 99, sharing only to 9", async () => {
  const { blocksFit, groupFit } = await import("../src/math/divisionBlocks.ts");
  assert.ok(groupFit(624, 12, 0) && groupFit(9999, 99, 0) && !blocksFit(624, 12, 0));
  assert.ok(!groupFit(624, 100, 0) && !groupFit(10000, 12, 0) && !groupFit(7, 8, 2));
});
