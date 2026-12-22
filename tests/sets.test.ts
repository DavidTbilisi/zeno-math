import "../src/math/logic.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { answers, centres, judge, ovals, readSets, regionAt, regions, VENN_H, VENN_W } from "../src/math/sets.ts";
import { paperOf } from "../src/math/masters/index.ts";
import { SET_ITEMS, setOf } from "../src/math/masters/sets.ts";
import { guideOf } from "../src/math/masters/guides.ts";
import { topicKa } from "../src/math/masters/index.ts";

test("every all/some/no item gives the exam's answer, in both languages", () => {
  assert.deepEqual(SET_ITEMS, ["logic1:3", "logic2:3", "logic3:3", "logic1:10", "logic2:10", "logic3:10"]);
  for (const lang of ["ka", "en"]) {
    const words = lang === "en" ? en : ka;
    for (const k of SET_ITEMS) {
      const [paper, n] = k.split(":");
      const item = paperOf(paper, lang)!.items.find((it) => it.n === Number(n))!;
      const spec = setOf(paper, Number(n), lang, item.options)!;
      const r = readSets(spec, words.logicWords, "bad {s}");
      assert.equal(r.options.length, item.options.length, k);
      assert.ok(r.options.every((o, i) => o.text === item.options[i]), `${k} ${lang} texts`);
      assert.deepEqual(answers(r, spec.ask), [item.answer], `${k} ${lang}`);
      assert.equal(guideOf(topicKa(paper as "logic1", Number(n))), "sets", k);
    }
  }
});

test("a conclusion that does not follow names the region that breaks it; a clash names who is left without a place", () => {
  const r = readSets(setOf("logic1", 3, "en", [])!, en.logicWords, "bad {s}");
  // (B) "print → not electronic": a print and electronic book without an ISBN is open.
  assert.deepEqual(judge(r, "follows", 1).bad, [0b110]);
  const c = readSets(setOf("logic3", 10, "en", [])!, en.logicWords, "bad {s}");
  assert.equal(judge(c, "clash", 1).stuck?.who, "M");
  assert.equal(judge(c, "clash", 3).ok, false);
});

test("the pictures show every region, each mark inside its own region", () => {
  for (const n of [1, 2, 3, 4]) {
    const os = ovals(n);
    const at = centres(n);
    for (const x of regions(n)) {
      assert.equal(regionAt(os, at[x].x, at[x].y), x, `${n} sets, region ${x}`);
      assert.ok(at[x].x > 0 && at[x].x < VENN_W && at[x].y > 0 && at[x].y < VENN_H, `${n}:${x} in the picture`);
    }
  }
});
