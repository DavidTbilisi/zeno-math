// The practice number pad: every answer shown with one can be typed on its keys alone and is marked right.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { check, exercise, LEVELS } from "../src/math/practice.ts";
import { ALL_SKILLS } from "../src/math/practiceSkills.ts";
import { PAD_BASE, PAD_KEYS } from "../src/math/numberPad.ts";

test("each answer with a number pad can be typed on its keys and is right", () => {
  const w = en.pracWords;
  let tried = 0;
  for (const skill of ALL_SKILLS)
    for (const level of LEVELS)
      for (let seed = 1; seed <= 20; seed++) {
        const ex = exercise(skill, level, seed, w);
        const extra = PAD_KEYS[ex.format];
        if (!extra || ex.play) continue;
        const keys = new Set([..."0123456789", ...PAD_BASE, ...extra]);
        // As a learner would tap it: √ and π for sqrt( ) and pi, a plain minus, no % (the answer is the number).
        let typed = ex.plain.replace(/sqrt\((\d+)\)/g, "√$1").replace(/pi/g, "π").replace(/−/g, "-").replace(/%$/, "");
        if (!keys.has(" ")) typed = typed.replace(/ /g, "");
        assert.ok([...typed].every((c) => keys.has(c)), `${skill} ${level} ${seed}: "${typed}" needs a key the pad lacks`);
        assert.ok(check(ex, typed, w).ok, `${skill} ${level} ${seed}: "${typed}" is marked wrong`);
        tried++;
      }
  assert.ok(tried > 1000, `only ${tried} answers had a pad`);
});
