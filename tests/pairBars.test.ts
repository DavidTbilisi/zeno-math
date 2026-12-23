import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { ru } from "../src/locales/ru.ts";
import { guideOf, toolsOf } from "../src/math/masters/guides.ts";
import { paperOf, topicKa } from "../src/math/masters/index.ts";
import { PAIR_ITEMS, pairSpecOf } from "../src/math/masters/pairs.ts";
import { countsOf, laid, pairsOf, stateOf, workOf, type PairSpec } from "../src/math/pairBars.ts";

/** The bar filled the way the piece teaches: the extras, then pairs until it is full. */
function fillBar(spec: PairSpec) {
  let s = { ...pairsOf(spec), extra: spec.d };
  while (laid(s) < spec.total) s = { ...s, pairs: s.pairs + 1 };
  return s;
}

test("every two-kinds item: the full bar gives the item's own answer, and the item opens the guide and the piece", () => {
  for (const lang of ["ka", "en"]) {
    for (const k of PAIR_ITEMS) {
      const [paper, n] = k.split(":");
      const item = paperOf(paper, lang)!.items.find((it) => it.n === Number(n))!;
      const spec = pairSpecOf(paper, Number(n), lang, item.options, item.answer)!;
      const topic = topicKa(paper as "quant1", Number(n));
      assert.equal(guideOf(topic), "words", k);
      assert.ok(toolsOf(topic).includes("live/pairBars"), k);
      const s = fillBar(spec);
      assert.equal(stateOf(s), "done", k);
      const counts = countsOf(s);
      const got = spec.asked < 0 ? counts[0] + counts[1] : counts[spec.asked];
      assert.equal(String(got), item.options[item.answer], `${k} ${lang}`);
      assert.equal(workOf(spec).pairs, s.pairs, k);
    }
  }
});

test("the bar's states: short, over, full with the wrong difference; the example in every language", () => {
  for (const words of [en, ka, ru]) {
    const spec = words.live.pairBars.example;
    const done = fillBar(spec);
    assert.deepEqual(countsOf(done), [4, 6]);
    assert.equal(stateOf({ ...done, pairs: 3 }), "short");
    assert.equal(stateOf({ ...done, pairs: 5 }), "over");
    // 24 = 12 extra notebooks and no pairs: full, but not 2 more notebooks than pens.
    assert.equal(stateOf({ ...done, extra: 12, pairs: 0 }), "skew");
  }
});
