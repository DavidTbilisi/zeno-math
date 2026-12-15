// Is the money enough? Yes and no are checked against the exact cost, the estimate against every price rounded up,
// and a yes or no is one the estimate can decide, or the named case where only the exact cost tells.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;
/** The shopping list of a question in hundredths: price and how many. */
const list = (prompt: string) => [...prompt.matchAll(/\$(\d+(?:\.\d+)?) × (\d+)/g)].map((m) => ({ cents: Math.round(Number(m[1]) * 100), n: Number(m[2]) }));
const step = (cents: number) => (cents >= 100 ? 100 : 10);
const cost = (things: { cents: number; n: number }[], price: (cents: number) => number) => things.reduce((s, t) => s + t.n * price(t.cents), 0);
const up = (c: number) => Math.ceil(c / step(c)) * step(c);
const down = (c: number) => Math.floor(c / step(c)) * step(c);

test("yes, no and the estimate are right, and each yes or no can be decided", () => {
  const seen = { estimate: 0, yes: 0, no: 0, exact: 0 };
  for (const L of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("enoughMoney", L, seed, w);
      const things = list(ex.prompt);
      assert.equal(things.length, L, ex.prompt);
      for (const t of things) assert.ok(t.cents % step(t.cents) !== 0, `no round price: ${ex.prompt}`);
      assert.equal(check(ex, ex.plain, w).ok, true);
      const [T, U, D] = [cost(things, (c) => c), cost(things, up), cost(things, down)];
      if (ex.answer.k !== "pick") {
        assert.ok(L < 3, "the estimate to whole numbers is asked where every price is above 1");
        assert.equal(Number(ex.plain) * 100, cost(things, (c) => Math.ceil(c / 100) * 100), ex.prompt);
        seen.estimate++;
        continue;
      }
      const m = Number(/Is \$(\d+) enough/.exec(ex.prompt)![1]) * 100;
      const yes = ex.plain === w.productSum.yes;
      assert.equal(yes, T <= m, ex.prompt);
      if (yes) {
        assert.ok(U <= m, `rounded up it still fits: ${ex.prompt}`);
        seen.yes++;
      } else if (ex.answer.traps?.length) {
        assert.ok(D <= m && m < T, `only the exact cost tells: ${ex.prompt}`);
        assert.equal(L, 3);
        seen.exact++;
      } else {
        assert.ok(D > m, `rounded down it is already too much: ${ex.prompt}`);
        seen.no++;
      }
    }
  for (const [kind, n] of Object.entries(seen)) assert.ok(n >= 40, `${kind}: ${n}`);
});

test("rounding to the nearest for the estimate and trusting prices rounded down are named", () => {
  const seen = new Set<string>();
  for (const L of LEVELS)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("enoughMoney", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.ok, false);
        assert.equal(res.mistake, t.id, ex.prompt);
        seen.add(`${t.id} ${L}`);
      }
    }
  assert.deepEqual([...seen].sort(), ["roundedDownToCheck 3", "roundedNearestNotUp 1", "roundedNearestNotUp 2"]);
});

test("every language has the same places in each sentence", () => {
  const places = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const key of Object.keys(w.enoughMoney) as (keyof typeof w.enoughMoney)[])
    for (const other of [ka, ru]) assert.equal(places(other.pracWords.enoughMoney[key]), places(w.enoughMoney[key]), key);
});
