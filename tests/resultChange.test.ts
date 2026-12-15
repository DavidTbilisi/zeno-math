// How the result changes: the answer is worked out again from the changes the question names, the two slips are
// named, and the options to pick from are all different.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Frac } from "../src/math/fraction.ts";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;
/** An amount as written: 45, 3/10, 2 1/5 or 1.05. */
const amount = (s: string) => {
  const m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
  return m ? new Frac(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3])) : Frac.parse(s)!;
};
/** One number's change as the question says it: up, down or none. */
const change = (s: string) => (s === "left as it is" ? new Frac(0) : s.startsWith("increased by ") ? amount(s.slice(13)) : amount(s.slice(13)).neg());
const shown = (f: Frac, level: number) => {
  const a = f.abs();
  if (level === 3) return String(Number((a.n / a.d).toFixed(10)));
  const whole = Math.trunc(a.n / a.d);
  const top = a.n - whole * a.d;
  return top === 0 ? String(whole) : whole === 0 ? `${top}/${a.d}` : `${whole} ${top}/${a.d}`;
};

test("the answer is the change of the sum or of the difference, worked out from the two changes", () => {
  let [sums, differences] = [0, 0];
  for (const L of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("resultChange", L, seed, w);
      const m = /^In the (sum a \+ b|difference a − b), a is (.+) and b is (.+)\. How does the (?:sum|difference) change\?$/.exec(ex.prompt);
      assert.ok(m, ex.prompt);
      const isSum = m[1].startsWith("sum");
      if (isSum) sums++;
      else differences++;
      const [da, db] = [change(m[2]), change(m[3])];
      const net = isSum ? da.add(db) : da.sub(db);
      assert.ok(!net.isZero(), ex.prompt);
      assert.equal(ex.plain, `${net.n > 0 ? "increases" : "decreases"} by ${shown(net, L)}`, ex.prompt);
      assert.equal(check(ex, ex.plain, w).ok, true);
      assert.ok(ex.answer.k === "pick");
      const options = ex.answer.options.map((o) => o.plain);
      assert.equal(new Set(options).size, options.length, `the options differ: ${options.join(" | ")}`);
      assert.ok(options.length >= 3 && options.length <= 4, options.join(" | "));
      // Levels 2 and 3 never leave a number as it is.
      if (L > 1) assert.ok(!da.isZero() && !db.isZero(), ex.prompt);
    }
  assert.ok(sums > 300 && differences > 300, `${sums} sums, ${differences} differences`);
});

test("the slips are named: the changes added in a sum, b's change taken a's way in a difference", () => {
  const seen = new Set<string>();
  for (const L of LEVELS)
    for (let seed = 1; seed <= 120; seed++) {
      const ex = exercise("resultChange", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.ok, false);
        assert.equal(res.mistake, t.id, ex.prompt);
        assert.ok(ex.prompt.includes(t.id === "changesJustAdded" ? "sum" : "difference"), ex.prompt);
        seen.add(`${t.id} ${L}`);
      }
    }
  for (const L of LEVELS) for (const id of ["changesJustAdded", "subtrahendSameWay"]) assert.ok(seen.has(`${id} ${L}`), `${id} at level ${L}`);
});

test("every language has the same places in each sentence", () => {
  const places = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
  for (const key of Object.keys(w.resultChange) as (keyof typeof w.resultChange)[])
    for (const other of [ka, ru]) assert.equal(places(other.pracWords.resultChange[key]), places(w.resultChange[key]), key);
});
