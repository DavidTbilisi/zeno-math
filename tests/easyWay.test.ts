// Calculating the easy way: every answer is the value of the sum as written, the lines of working end in it, the
// slips are named, and the sums are the kind where the easy way exists.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Frac } from "../src/math/fraction.ts";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const LEVELS = [1, 2, 3] as const;

/** The value of a sum written in TeX: whole numbers, fractions, mixed numbers, + − × ÷ and brackets. */
function value(tex: string): number {
  const s = tex
    .replace(/\\left|\\right|\s/g, "")
    .replace(/(\d+)\\frac\{(\d+)\}\{(\d+)\}/g, "($1+$2/$3)")
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "($1/$2)")
    .replace(/\\times/g, "*")
    .replace(/\\div/g, "/");
  let i = 0;
  const atom = (): number => {
    if (s[i] === "(") {
      i++;
      const v = sum();
      i++;
      return v;
    }
    const m = /^\d+/.exec(s.slice(i));
    assert.ok(m, `a number at ${i} of ${s}`);
    i += m[0].length;
    return Number(m[0]);
  };
  const term = (): number => {
    let v = atom();
    while (s[i] === "*" || s[i] === "/") v = s[i++] === "*" ? v * atom() : v / atom();
    return v;
  };
  const sum = (): number => {
    let v = term();
    while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + term() : v - term();
    return v;
  };
  const v = sum();
  assert.equal(i, s.length, `all of ${s} read`);
  return v;
}

test("the reader of sums works: mixed numbers, brackets, × before +", () => {
  assert.equal(value("3\\frac{3}{4} \\times 3\\frac{3}{4} + 3\\frac{3}{4} \\times \\frac{1}{4}"), 15);
  assert.ok(Math.abs(value("\\left(40 - 38\\frac{4}{5}\\right) \\div \\frac{1}{5}") - 6) < 1e-9);
  assert.ok(Math.abs(value("\\left(\\frac{5}{6} - \\frac{2}{3}\\right) \\times 30") - 5) < 1e-9);
  assert.equal(value("2 + 3 \\times 4 - 6 \\div 3"), 12);
});

test("each answer is the value of the sum as written, and the last line of working ends in it", () => {
  for (const L of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("easyWay", L, seed, w);
      const right = Frac.parse(ex.plain)!;
      assert.ok(Math.abs(value(ex.q) - right.toNumber()) < 1e-9, `${ex.q} = ${ex.plain}`);
      assert.ok(right.n > 0, ex.q);
      assert.equal(check(ex, ex.plain, w).ok, true, ex.q);
      const last = ex.steps!.at(-1)!;
      assert.ok(Math.abs(value(last.slice(last.lastIndexOf("=") + 1)) - right.toNumber()) < 1e-9, `${last} for ${ex.plain}`);
      // Each line of working that is an equality is a true one.
      for (const line of ex.steps!) {
        const sides = line.split("=").map(value);
        for (const side of sides) assert.ok(Math.abs(side - sides[0]) < 1e-9, line);
      }
    }
});

test("the easy way is there: the answer of a medium or a hard sum is a whole number or the common factor", () => {
  for (let seed = 1; seed <= 300; seed++) {
    assert.equal(Frac.parse(exercise("easyWay", 2, seed, w).plain)!.d, 1);
    const hard = exercise("easyWay", 3, seed, w);
    const right = Frac.parse(hard.plain)!;
    assert.ok(right.d === 1 || hard.q.includes(hard.show), hard.q);
  }
});

test("only the whole part multiplied and only the first number in the brackets multiplied are named", () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 200; seed++) {
    const ex = exercise("easyWay", 2, seed, w);
    for (const t of ex.answer.traps ?? []) {
      if (t.a.k !== "num" || seen.has(t.id)) continue;
      seen.add(t.id);
      const res = check(ex, String(t.vars!.x), w);
      assert.equal(res.ok, false);
      assert.equal(res.mistake, t.id, ex.q);
    }
  }
  assert.deepEqual([...seen].sort(), ["bracketTimesOnce", "mixedTimesWholeOnly"]);
});
