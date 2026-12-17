// The cake method: 18 and 24 cut by 2 then 3 leave 3 and 4, so the gcf is 6 and the lcm 6 × 3 × 4 = 72; 5 does not cut.
import assert from "node:assert/strict";
import test from "node:test";
import { cuts, offered, readCake, rowsOf } from "../src/math/cake.ts";

test("18 and 24 by layers", () => {
  const d = { a: 18, b: 24, cuts: [2, 3] };
  assert.deepEqual(rowsOf(d), [[18, 24], [9, 12], [3, 4]]);
  assert.deepEqual(readCake(d), { done: true, gcf: 6, lcm: 72, x: 3, y: 4 });
  assert.equal(readCake({ ...d, cuts: [2] }).done, false);
  assert.equal(cuts({ ...d, cuts: [2] }, 5), false);
  assert.equal(cuts({ ...d, cuts: [2] }, 3), true);
});

test("a big shared prime is offered", () => {
  assert.ok(offered({ a: 34, b: 51, cuts: [] }).includes(17));
});
