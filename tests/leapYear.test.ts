// Leap years: the days and the 29 February checked against the calendar's own rule, the weekdays against JavaScript's
// calendar, five of a weekday in February against every leap year's February, and the two slips named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;
const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekday = (y: number, m: number, d: number) => NAMES[(new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7];
const leap = (y: number) => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1;

test("each answer agrees with the calendar", () => {
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 300; seed++) {
      const ex = exercise("leapYear", L, seed, w);
      const ys = [...ex.prompt.matchAll(/\b(\d{4})\b/g)].map((m) => Number(m[1]));
      if (ex.prompt.startsWith("How many days")) assert.equal(ex.plain, leap(ys[0]) ? "366" : "365", ex.prompt);
      else if (ex.prompt.startsWith("Was there")) assert.equal(ex.plain, leap(ys[0]) ? "Yes" : "No", ex.prompt);
      else if (ex.prompt.startsWith("1 January")) {
        assert.ok(ex.prompt.includes(`was a ${weekday(ys[0], 0, 1)}.`), ex.prompt);
        assert.equal(ex.plain, weekday(ys[1], 0, 1), ex.prompt);
      } else {
        // Five of the day named: true of the leap years whose 1 February is that day, and 3 February two days on.
        const d = NAMES.find((n) => ex.prompt.includes(`five ${n}s`))!;
        const y = Array.from({ length: 28 }, (_, i) => 2000 + 4 * i).find((x) => weekday(x, 1, 1) === d)!;
        assert.equal(ex.plain, weekday(y, 1, 3), ex.prompt);
      }
      assert.equal(check(ex, ex.plain, w).ok, true);
    }
});

test("the rule of 4 on a year ending in 00 and the leap day forgotten are named", () => {
  const seen = new Set<string>();
  for (const L of [2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("leapYear", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, t.id, ex.prompt);
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["centuryRule", "leapDayMissed"]);
});
