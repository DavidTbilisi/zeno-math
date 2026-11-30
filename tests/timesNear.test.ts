// Times facts from 5 and 10: the chain the piece writes ends on the table's product, for every table and n.
import { test } from "node:test";
import assert from "node:assert/strict";
import { NEAR_FROM, NEAR_N, NEAR_TABLES, nearLine } from "../src/math/timesNear.ts";

test("every table comes out of its starting fact by one column of n, so the step stays under 10", () => {
  for (const table of NEAR_TABLES)
    for (let n = NEAR_N[0]; n <= NEAR_N[1]; n++) {
      const { from, d } = NEAR_FROM[table];
      assert.equal(from + d, table);
      assert.ok(nearLine({ table, n, done: true }).endsWith(`= ${table * n}`), `${table} × ${n}`);
    }
  assert.equal(nearLine({ table: 9, n: 7, done: false }), "10 × 7 = 70");
  assert.equal(nearLine({ table: 9, n: 7, done: true }), "9 × 7 = 10 × 7 − 7 = 70 − 7 = 63");
  assert.equal(nearLine({ table: 6, n: 8, done: true }), "6 × 8 = 5 × 8 + 8 = 40 + 8 = 48");
  assert.equal(nearLine({ table: 4, n: 6, done: true }), "4 × 6 = 5 × 6 − 6 = 30 − 6 = 24");
  assert.equal(nearLine({ table: 8, n: 7, done: true }), "8 × 7 = 9 × 7 − 7 = 63 − 7 = 56");
  assert.equal(nearLine({ table: 7, n: 8, done: true }), "7 × 8 = 6 × 8 + 8 = 48 + 8 = 56");
});
