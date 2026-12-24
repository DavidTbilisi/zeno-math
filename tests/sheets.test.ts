// The free worksheets (#/sheets): every topic a grade lists makes ten questions, and the next sheet asks new ones.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { areaOf, exercise, renderPractice } from "../src/math/practice.ts";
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

test("a question picked from options prints its options on paper, not on screen where they are buttons", () => {
  const seed = 3;
  const ex = exercise("average", 1, seed, en.pracWords);
  assert.equal(ex.answer.k, "pick");
  if (ex.answer.k !== "pick") return;
  const spec = { area: areaOf("average"), skill: "average", level: 1, seed, count: 1, answers: false } as const;
  const text = ex.answer.options[0].text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  assert.ok(renderPractice(spec, en.pracWords).svg.includes(text));
  assert.ok(!renderPractice({ ...spec, screen: true }, en.pracWords).svg.includes(text));
});
