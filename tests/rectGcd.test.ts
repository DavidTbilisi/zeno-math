// GCD and LCM with rectangles: on 4 × 6 a 3-square leaves a gap, a 1-square fits, a 2-square is the biggest; copies
// 2 by 2 are not square, 6 by 4 is a square but not the smallest, 3 by 2 is the smallest (12).
import assert from "node:assert/strict";
import test from "node:test";
import { copyVerdict, gcd, lcm, squareVerdict } from "../src/math/rectGcd.ts";

test("4 × 6: squares and copies", () => {
  assert.equal(gcd(4, 6), 2);
  assert.equal(lcm(4, 6), 12);
  assert.deepEqual([3, 1, 2].map((s) => squareVerdict(4, 6, s)), ["gap", "fits", "biggest"]);
  assert.equal(copyVerdict(4, 6, 2, 2), "open");
  assert.equal(copyVerdict(4, 6, 6, 4), "square");
  assert.equal(copyVerdict(4, 6, 3, 2), "smallest");
});
