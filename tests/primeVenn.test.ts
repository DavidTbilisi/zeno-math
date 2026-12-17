// Prime Venn: pairing moves one prime from each side into the middle, only when both sides have it; when done, the
// middle multiplies to the gcd and everything to the lcm, written as powers.
import assert from "node:assert/strict";
import test from "node:test";
import { pair, partsOf, powers, primesOf, product, unpair } from "../src/math/primeVenn.ts";

test("18 and 24: pair a 2 and a 3, the middle is the gcd and the whole the lcm", () => {
  let d = { a: 18, b: 24, both: [] as number[] };
  assert.deepEqual(primesOf(24), [2, 2, 2, 3]);
  assert.equal(partsOf(d).done, false);
  d = pair(d, 2)!;
  d = pair(d, 3)!;
  const { left, both, right, done } = partsOf(d);
  assert.deepEqual([left, both, right, done], [[3], [2, 3], [2, 2], true]);
  assert.equal(product(both), 6);
  assert.equal(product([...left, ...both, ...right]), 72);
  assert.equal(powers([...left, ...both, ...right]), "2³ × 3²");
  assert.equal(pair(d, 3), null); // 24 has no 3 left
  assert.deepEqual(partsOf(unpair(d, 2)).both, [3]);
});

test("coprime numbers are done at once, gcd 1", () => {
  const p = partsOf({ a: 8, b: 9, both: [] });
  assert.equal(p.done, true);
  assert.equal(powers(p.both), "1");
});
