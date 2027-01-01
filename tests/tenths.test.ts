// Tenths and hundredths of a square: the decimal keeps a digit for every place, the cut can change without changing the
// amount (or says what it rounded), and a point of the square shades up to it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decimalText, places, recut, shade, shadedTo, TRIES } from "../src/math/tenths.ts";

test("the decimal has one digit for tenths and two for hundredths", () => {
  assert.deepEqual(TRIES.map(decimalText), ["0.1", "0.10", "0.37", "1.0"]);
  assert.equal(decimalText(shade(100, 7)), "0.07");
  assert.equal(decimalText(shade(10, 0)), "0.0");
  for (let n = 0; n <= 100; n++) assert.equal(Number(decimalText(shade(100, n))), n / 100);
});

test("shading stays between nothing and the whole", () => {
  assert.equal(shade(10, -3).n, 0);
  assert.equal(shade(10, 14).n, 10);
  assert.equal(shade(100, 36.6).n, 37);
});

test("cutting the other way keeps the amount, or says what was rounded", () => {
  assert.deepEqual(recut(shade(10, 3), 100), { parts: 100, n: 30 });
  assert.deepEqual(recut(shade(100, 30), 10), { parts: 10, n: 3 });
  assert.deepEqual(recut(shade(100, 37), 10), { parts: 10, n: 4, from: 37 });
  const s = shade(100, 37);
  assert.equal(recut(s, 100), s);
  assert.equal(recut(recut(s, 10), 100).from, undefined);
});

test("full tenths and the hundredths over", () => {
  assert.deepEqual(places(shade(100, 37)), { tenths: 3, hundredths: 7 });
  assert.deepEqual(places(shade(10, 4)), { tenths: 4, hundredths: 0 });
});

test("a point of the square shades up to it, column by column", () => {
  assert.equal(shadedTo(10, 0.05, 0.9), 1);
  assert.equal(shadedTo(10, 0.95, 0.1), 10);
  assert.equal(shadedTo(100, 0.35, 0.65), 37);
  assert.equal(shadedTo(100, -1, -1), 1);
  assert.equal(shadedTo(100, 2, 2), 100);
});
