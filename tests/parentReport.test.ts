// The parent report's skills (#1097): the weakest few the child has answered on, each with the level that breaks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { REPORT_SKILLS, weakestSkills } from "../src/model/parentReport.ts";
import type { SkillId } from "../src/math/practiceSkills.ts";

const SKILLS: SkillId[] = ["addSubtract", "times", "fractions", "decimals", "percent", "linear"];
const at = (easy: number, medium: number, hard: number, n = 5) => ({ p: [easy, medium, hard], n });

test("the three weakest at medium level, weakest first, skills without answers left out", () => {
  const mastery = {
    addSubtract: at(0.95, 0.9, 0.8),
    times: at(0.6, 0.3, 0.1),
    fractions: at(0.2, 0.1, 0.05),
    decimals: at(0.9, 0.7, 0.4),
    percent: at(0.1, 0.05, 0.01, 0), // never answered: the model's guess only
    linear: at(0.8, 0.55, 0.3),
  };
  assert.equal(REPORT_SKILLS, 3);
  assert.deepEqual(weakestSkills(mastery, SKILLS), [
    { skill: "fractions", level: 1 },
    { skill: "times", level: 2 },
    { skill: "linear", level: 3 },
  ]);
});

test("fewer skills answered, fewer named; none answered, none", () => {
  assert.deepEqual(weakestSkills({ times: at(0.9, 0.2, 0.1), decimals: at(0.9, 0.8, 0.7) }, SKILLS).map((w) => w.skill), ["times", "decimals"]);
  assert.deepEqual(weakestSkills({}, SKILLS), []);
  assert.deepEqual(weakestSkills({ times: at(0.1, 0.1, 0.1, 0) }, SKILLS), []);
});

test("a tie keeps the curriculum's order, and a skill that goes well everywhere points at its hard level", () => {
  const mastery = { decimals: at(0.9, 0.6, 0.6), times: at(0.9, 0.6, 0.6), addSubtract: at(0.9, 0.6, 0.6) };
  assert.deepEqual(weakestSkills(mastery, SKILLS, 2), [{ skill: "addSubtract", level: 3 }, { skill: "times", level: 3 }]);
});
