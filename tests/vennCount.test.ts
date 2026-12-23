import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { guideOf } from "../src/math/masters/guides.ts";
import { paperOf, topicKa } from "../src/math/masters/index.ts";
import { VENN_ITEMS, vennSpecOf } from "../src/math/masters/venn.ts";
import { doubleCount, factNow, setValue, solved, vennOf, type LiveVenn } from "../src/math/vennCount.ts";

const fillAll = (s: LiveVenn, vals: number[]) => vals.reduce((st, v, r) => setValue(st, r, String(v)), s);

test("every Venn item: each total it asks about can be reached by filling the regions, and it opens the guide", () => {
  for (const lang of ["ka", "en"]) {
    for (const k of VENN_ITEMS) {
      const [paper, n] = k.split(":");
      const item = paperOf(paper, lang)!.items.find((it) => it.n === Number(n))!;
      const spec = vennSpecOf(paper, Number(n), lang, item.options, item.answer)!;
      assert.ok(spec.facts.every((f) => f.text), `${k} ${lang}: fact texts`);
      assert.ok(spec.answer.includes(item.options[item.answer]), `${k} ${lang}: answer line`);
      assert.equal(guideOf(topicKa(paper as "quant1", Number(n))), "venn", k);
      // Every filling of the regions up to the largest given number; the ones where every fact holds reach the totals.
      const max = Math.max(...spec.facts.map((f) => f.value ?? 0));
      const regions = 1 << spec.sets.length;
      let s = vennOf(spec);
      const vals = Array(regions).fill(0);
      const walk = (r: number) => {
        if (r === regions) {
          const t = fillAll(vennOf(spec), vals);
          if (solved(t)) s = { ...s, reached: [...new Set([...s.reached, ...t.reached])] };
          return;
        }
        for (let v = 0; v <= max; v++) (vals[r] = v), walk(r + 1);
      };
      walk(0);
      assert.deepEqual([...s.reached].sort((a, b) => a - b), spec.tries, `${k} ${lang}: every total to reach can be made`);
    }
  }
});

test("the example: filled from the middle it gives 3; counting the triple in a pair shows ✗; adding circles counts 10 too many", () => {
  for (const words of [en, ka]) {
    const e = words.live.vennCount.example;
    const s = vennOf({ ask: e.ask, sets: e.sets, facts: e.facts, tries: [], answer: e.answer });
    // Regions by bits (maths 1, physics 2, chemistry 4): neither, only M, only P, M+P, only C, M+C, P+C, all three.
    const right = fillAll(s, [3, 9, 5, 3, 5, 1, 2, 2]);
    assert.ok(solved(right));
    assert.equal(factNow(right, e.facts.at(-1)!).sum, 3);
    assert.deepEqual(doubleCount(right), { totals: [15, 12, 10], naive: 37, over: 10, union: 27 });
    // "5 take maths and physics" written in the maths-and-physics-only region forgets the 2 who take all three.
    const wrong = setValue(right, 3, "5");
    assert.equal(factNow(wrong, e.facts[3]).mark, "bad");
    assert.ok(!solved(wrong));
    assert.equal(doubleCount(setValue(right, 7, "")), null, "an empty region inside: no plain sum yet");
  }
});
