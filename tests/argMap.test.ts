import "../src/math/logic.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { readArgument, renderStrengthen } from "../src/math/logicArgue.ts";
import { paperOf, topicKa } from "../src/math/masters/index.ts";
import { argOf, guideOf } from "../src/math/masters/guides.ts";

const ITEMS = ["logic1:4", "logic1:5", "logic1:9", "logic2:4", "logic2:5", "logic2:9", "logic3:4", "logic3:5", "logic3:9"];

test("every argument item works by hand: the option that moves the conclusion most is the answer, in both languages", () => {
  for (const lang of ["ka", "en"]) {
    const words = (lang === "en" ? en : ka).logicWords;
    const found: string[] = [];
    for (const id of ["logic1", "logic2", "logic3"]) {
      for (const item of paperOf(id, lang)!.items) {
        const spec = argOf(item);
        if (!spec) continue;
        found.push(`${id}:${item.n}`);
        const r = readArgument(spec, words);
        assert.deepEqual(r.winners, [r.judged[item.answer].label], `${id}:${item.n} ${lang}`);
        assert.equal(r.judged.length, item.options.length, `${id}:${item.n} ${lang} options`);
        assert.ok(r.bridges.length > 0, `${id}:${item.n} ${lang} has a gap`);
        assert.ok(renderStrengthen(spec, words).svg.includes("<svg"), `${id}:${item.n} ${lang} picture`);
      }
    }
    assert.deepEqual(found, ITEMS, lang);
  }
});

test("the argument items open the arguments guide", () => {
  for (const k of ITEMS) {
    const [paper, n] = k.split(":");
    assert.equal(guideOf(topicKa(paper as "logic1", Number(n))), "args", k);
  }
});
