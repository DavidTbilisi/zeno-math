// The free worksheets (#/sheets): every topic a grade lists makes ten questions, and the next sheet asks new ones.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { exercise } from "../src/math/practice.ts";
import { gradeOf, GRADES } from "../src/model/curriculum.ts";
import { SHEET_SIZE, sheetItems, sheetTopics } from "../src/model/sheets.ts";

test("each grade's topics are at that grade's level and print ten questions with answers", () => {
  for (const grade of GRADES) {
    const topics = sheetTopics(grade);
    if (grade >= 5 && grade <= 10) assert.ok(topics.length > 0, `grade ${grade} has no topics`);
    for (const { skill, level } of topics) {
      assert.equal(gradeOf(skill, level), grade);
      const items = sheetItems(skill, level, 1);
      assert.equal(items.length, SHEET_SIZE);
      for (const it of items) assert.ok(exercise(it.skill, it.level, it.seed, en.pracWords).show, `${skill} L${level} has no answer`);
    }
  }
});

test("the next sheet shares no question seed with the one before", () => {
  const a = new Set(sheetItems("fractions", 1, 7).map((x) => x.seed));
  assert.ok(sheetItems("fractions", 1, 8).every((x) => !a.has(x.seed)));
});
