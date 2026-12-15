// On the river: every answer is recomputed from the numbers in the question (in tenths, so nothing is lost), the
// speeds are decimals a boat could have, and the four slips are named at the levels they belong to.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;
/** The numbers of a question in tenths, in the order they are read. */
const tenths = (prompt: string) => (prompt.match(/\d+(?:\.\d+)?/g) ?? []).map((n) => Math.round(Number(n) * 10));

/** What a question asks for, in hundredths, worked out again from its own sentence. */
function expected(prompt: string): number {
  const n = tenths(prompt);
  const [a, b] = n;
  if (/^Against the current .* own speed/.test(prompt)) return (a + b) * 10;
  if (/^With the current .* own speed/.test(prompt)) return (a - b) * 10;
  if (/^Against the current .* with the current/.test(prompt)) return (a + 2 * b) * 10;
  if (/in all\?$/.test(prompt)) return (a + b) * n[2] + (a - b) * n[3];
  if (/with the current and at .* own speed/.test(prompt)) return ((a + b) / 2) * 10;
  if (/How fast does the river flow/.test(prompt)) return ((a - b) / 2) * 10;
  const speed = /against the current/.test(prompt) ? a - b : a + b;
  return n.length === 3 ? speed * n[2] : speed * 10;
}

test("every answer is the one its own sentence gives", () => {
  const kinds = new Set<string>();
  for (const L of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("riverSpeed", L, seed, w);
      assert.equal(Math.round(Number(ex.plain) * 100), expected(ex.prompt), ex.prompt);
      assert.equal(check(ex, ex.plain, w).ok, true);
      assert.equal(check(ex, `${ex.plain} ${/kilometres/.test(ex.prompt) ? "km" : "km/h"}`, w).ok, true, "the unit may be typed");
      assert.ok(Number(ex.plain) > 0);
      assert.ok((ex.plain.split(".")[1] ?? "").length <= 2, `to hundredths at most: ${ex.plain}`);
      kinds.add(`${L} ${ex.prompt.replace(/\d+(\.\d+)?/g, "#")}`);
    }
  // Easy: four sentences; medium: three; hard: three.
  assert.equal(kinds.size, 10, [...kinds].join("\n"));
});

test("the boat is faster than the river, and against the current it still moves", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const ex = exercise("riverSpeed", 1, seed, w);
    const [a, b] = tenths(ex.prompt);
    // The boat's own speed: given, or got back from the speed with or against the current.
    const own = /^Against/.test(ex.prompt) ? a + b : /^With/.test(ex.prompt) ? a - b : a;
    assert.ok(own - b >= 30, ex.prompt);
  }
});

test("the current taken the wrong way, put back once, and the difference left unhalved are named", () => {
  const seen = new Set<string>();
  for (const L of LEVELS)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("riverSpeed", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.ok, false);
        assert.equal(res.mistake, t.id, ex.prompt);
        seen.add(`${t.id} ${L}`);
      }
    }
  assert.deepEqual([...seen].sort(), ["boatWrongWay 1", "boatWrongWay 2", "currentAddedOnce 2", "currentNotHalved 3", "ownSpeedWrongWay 1"]);
});

test("every language has the same places in each sentence", () => {
  const places = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const key of Object.keys(w.river) as (keyof typeof w.river)[])
    for (const other of [ka, ru]) assert.equal(places(other.pracWords.river[key]), places(w.river[key]), key);
});
