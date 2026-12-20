// The demo class (#1098): made from a seed, the same every time, and believable enough to show a tutor what the
// teacher page gives: students stuck on different skills, every mark of how a mastered skill holds, and the tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_SEED, DEMO_SKILLS, DEMO_STUDENTS, demoClass } from "../src/model/demoClass.ts";
import { weakestSkills } from "../src/model/parentReport.ts";
import { mistakeOf } from "../server/marking.ts";

const demo = demoClass();

test("the same seed gives the same class, another seed another", () => {
  assert.deepEqual(demoClass(DEMO_SEED), demo);
  assert.notDeepEqual(demoClass(DEMO_SEED + 1).data.students, demo.data.students);
});

test("a full class: every student has answers on the skills, both tests and a report", () => {
  const { klass, data } = demo;
  assert.equal(data.students.length, DEMO_STUDENTS);
  assert.equal(klass.students, DEMO_STUDENTS);
  assert.equal(klass.on + klass.off, DEMO_STUDENTS);
  assert.equal(klass.study, false);
  assert.deepEqual(klass.skills, DEMO_SKILLS);
  for (const s of data.students) {
    assert.ok(DEMO_SKILLS.every((k) => s.mastery[k].n > 0), `${s.id} has answers on every skill`);
    assert.ok(s.pre?.complete && s.post?.complete, `${s.id} sat both tests`);
    assert.equal(weakestSkills(s.mastery, klass.skills).length, 3, `${s.id}'s parent report names three skills`);
  }
  assert.ok(data.tests.started.pre !== null && data.tests.started.post !== null);
  assert.equal(data.tests.started.delayed, null);
});

test("the mistakes its parent reports show are ones the checker recognises, and every report has one", () => {
  const { klass, data } = demo;
  for (const e of Object.values(data.students[0].repeats)) assert.ok(mistakeOf({ ...e, level: e.level as 1 | 2 | 3 }, e.input), `${e.skill}: ${e.input}`);
  for (const s of data.students) assert.ok(weakestSkills(s.mastery, klass.skills).some((x) => s.repeats[x.skill]), `${s.id}'s report names a mistake`);
});

test("believable: different weakest skills, every mark, and the class better after practice", () => {
  const { klass, data } = demo;
  const weakest = new Set(data.students.map((s) => weakestSkills(s.mastery, klass.skills)[0].skill));
  assert.ok(weakest.size >= 3, `students are stuck on different skills (${[...weakest]})`);
  const marks = new Set(data.students.flatMap((s) => Object.values(s.holds)));
  assert.deepEqual([...marks].sort(), ["again", "kept", "mastered"]);
  // Some skills are harder than others for the class as a whole.
  const classMean = (k: (typeof DEMO_SKILLS)[number]) => data.students.reduce((sum, s) => sum + s.mastery[k].p[1], 0) / data.students.length;
  const means = DEMO_SKILLS.map(classMean);
  assert.ok(Math.max(...means) - Math.min(...means) > 0.2);
  for (const arm of ["on", "off"] as const) assert.ok(data.arms[arm].post.mean! > data.arms[arm].pre.mean!, `${arm} gains`);
});
