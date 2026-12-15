// Fraction word problems: every question's answer is what its story works out to, each slip is named, and the words
// of every language have a place for each number.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Frac } from "../src/math/fraction.ts";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;
/** The numbers of a story in the order written: wholes, fractions and mixed numbers. */
const numbers = (s: string) => [...s.matchAll(/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|(\d+)/g)].map((m) => (m[1] ? new Frac(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3])) : m[4] ? new Frac(Number(m[4]), Number(m[5])) : new Frac(Number(m[6]))));
const same = (a: Frac, b: Frac) => a.sub(b).isZero();

test("each story's answer is worked out from its numbers", () => {
  const S = w.fracStories;
  // The whole sentence with any number in each place: two stories may begin and end alike (with and against the current).
  const shape = (text: string) => new RegExp(`^${text.replace(/[.*+?^$()[\]\\|]/g, "\\$&").replace(/\{\w+\}/g, "[\\d /]+")}$`);
  let seen = 0;
  for (const L of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("fractionStories", L, seed, w);
      const right = Frac.parse(ex.plain)!;
      const n = numbers(ex.prompt);
      const is = (key: keyof typeof S) => shape(S[key]).test(ex.prompt);
      if (is("boatDown")) assert.ok(same(right, n[0].add(n[1])), ex.prompt);
      else if (is("boatUp")) assert.ok(same(right, n[0].sub(n[1])), ex.prompt);
      else if (is("partLeft")) assert.ok(same(right, new Frac(1).sub(n[0]).sub(n[1])), ex.prompt);
      else if (is("cloth")) assert.ok(same(right, n[0].mul(n[1])), ex.prompt);
      else if (is("jars")) assert.ok(same(right, n[0].div(n[1])), ex.prompt);
      else if (is("walkFar")) assert.ok(same(right, n[0].mul(n[1])), ex.prompt);
      else if (is("walkFast")) assert.ok(same(right, n[0].div(n[1])), ex.prompt);
      else if (is("timesAs")) assert.ok(same(right, n[0].add(n[0].mul(n[1]))), ex.prompt);
      else if (is("boatFarDown")) assert.ok(same(right, n[0].add(n[1]).mul(n[2])), ex.prompt);
      else if (is("boatFarUp")) assert.ok(same(right, n[0].sub(n[1]).mul(n[2])), ex.prompt);
      else if (is("apart")) assert.ok(same(right, n[0].add(n[1]).mul(n[2])), ex.prompt);
      else if (is("together")) assert.ok(same(right, n[0].mul(n[1]).div(n[0].add(n[1]))), ex.prompt);
      else assert.fail(`a story no key matches: ${ex.prompt}`);
      seen++;
      assert.ok(right.n > 0, "the boat is faster than the river and something is left of the book");
      assert.equal(check(ex, ex.plain, w).ok, true);
    }
  assert.equal(seen, 900);
});

test("the slips are named: the current the wrong way, the part read, times as much added on, the times of a job added", () => {
  const find = (L: 1 | 2 | 3, id: string) => {
    for (let seed = 1; seed <= 200; seed++) {
      const ex = exercise("fractionStories", L, seed, w);
      const trap = ex.answer.traps?.find((t) => t.id === id);
      if (trap && trap.a.k === "num") return { ex, v: trap.a.v };
    }
    throw new Error(`no ${id} at level ${L}`);
  };
  const typed = (v: number) => {
    for (let d = 1; d <= 200; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return d === 1 ? String(Math.round(v)) : `${Math.round(v * d)}/${d}`;
    throw new Error(`${v} is no small fraction`);
  };
  for (const [L, id] of [[1, "boatWrongWay"], [3, "boatWrongWay"], [1, "partReadNotLeft"], [2, "timesAsAdded"], [2, "addedForTimes"], [3, "jobTimesAdded"]] as const) {
    const { ex, v } = find(L, id);
    const res = check(ex, typed(v), w);
    assert.equal(res.ok, false);
    assert.equal(res.mistake, id, ex.prompt);
  }
  // Two diggers together are faster than the faster one alone.
  const { ex } = find(3, "jobTimesAdded");
  const [a, b] = numbers(ex.prompt);
  assert.ok(Frac.parse(ex.plain)!.toNumber() < Math.min(a.toNumber(), b.toNumber()));
});

test("every language has the same places in each story", () => {
  const places = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const key of Object.keys(w.fracStories) as (keyof typeof w.fracStories)[])
    for (const other of [ka, ru]) assert.equal(places(other.pracWords.fracStories[key]), places(w.fracStories[key]), key);
});
