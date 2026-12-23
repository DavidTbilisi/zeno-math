// The master's exam papers: every item is whole (five options, an answer among them, a worked solution) and every
// picture and every bit of maths in it draws.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { latexToSvg } from "../src/math/latex.ts";
import { renderLogic } from "../src/math/logic.ts";
import { PAPERS } from "../src/math/masters/index.ts";
import type { Pic } from "../src/math/masters/kit.ts";

const maths = (s: string) => s.split("$").filter((_, i) => i % 2 === 1);
const draws = (p: Pic) => ("logic" in p ? renderLogic(p.logic, en.logicWords) : p);

for (const paper of PAPERS)
  test(`${paper.id}: items are whole and draw`, () => {
    assert.equal(!!paper.own, paper.variant === 3, "variant III is ours and says so; I and II are NAEC's");
    const ns = paper.items.map((it) => it.n);
    assert.deepEqual(ns, ns.map((_, i) => i + 1), "items numbered 1, 2, 3 … in order");
    for (const it of paper.items) {
      const where = `${paper.id} #${it.n}`;
      assert.equal(it.options.length, 5, `${where}: five options`);
      assert.ok(Number.isInteger(it.answer) && it.answer >= 0 && it.answer < 5, `${where}: answer`);
      assert.ok(it.steps.length > 0, `${where}: a solution`);
      assert.ok(it.steps.some((s) => s.pic), `${where}: the solution has a picture`);
      const texts = [it.q, ...it.options, ...it.steps.map((s) => s.say)];
      for (const s of texts) assert.equal(s.split("$").length % 2, 1, `${where}: unpaired $ in ${s}`);
      for (const tex of [...texts.flatMap(maths), ...it.steps.flatMap((s) => (s.tex ? [s.tex] : []))]) assert.doesNotThrow(() => latexToSvg(tex), `${where}: ${tex}`);
      for (const p of [it.fig, ...it.steps.map((s) => s.pic)]) if (p) assert.match(draws(p).svg, /^<svg[\s\S]*<\/svg>$/, `${where}: picture`);
      // A reading item points at one of the paper's passages, and every quote is copied exactly from its paragraph.
      const passage = it.text === undefined ? undefined : paper.texts?.[it.text];
      assert.equal(paper.kind === "read", !!passage, `${where}: a reading item has a passage, others none`);
      for (const s of it.steps)
        if (s.quote) assert.ok(passage?.paras[s.quote.para]?.includes(s.quote.mark), `${where}: quote not in paragraph ${s.quote.para}: ${s.quote.mark}`);
    }
    // A writing task: a guide with pictures that draw, a model answer that meets its own word minimum, a check list.
    for (const e of paper.essays ?? []) {
      const where = `${paper.id} task ${e.n}`;
      assert.ok(e.steps.length > 0 && e.steps.every((s) => s.pic), `${where}: every guide step has a picture`);
      for (const s of e.steps) assert.match(draws(s.pic!).svg, /^<svg[\s\S]*<\/svg>$/, `${where}: picture`);
      assert.ok(e.model.split(/\s+/).filter(Boolean).length >= e.minWords, `${where}: the model answer is long enough`);
      assert.ok(e.check.length > 0, `${where}: a check list`);
    }
  });

test("question-type guides draw, and every topic's tools are real library pages", async () => {
  const { GUIDES, guideOf, toolsOf } = await import("../src/math/masters/guides.ts");
  const { libEntry } = await import("../src/library.ts");
  for (const g of Object.values(GUIDES)) {
    assert.ok(g.steps.length > 0 && g.steps.every((s) => s.pic), `${g.id}: every step has a picture`);
    for (const s of g.steps) {
      assert.match(draws(s.pic!).svg, /^<svg[\s\S]*<\/svg>$/, `${g.id}: picture`);
      assert.equal(s.say.split("$").length % 2, 1, `${g.id}: unpaired $`);
      for (const tex of maths(s.say)) assert.doesNotThrow(() => latexToSvg(tex), `${g.id}: ${tex}`);
    }
  }
  const items = PAPERS.flatMap((p) => p.items);
  // Every data-sufficiency item in the papers opens the guide.
  assert.ok(items.filter((it) => it.options[0]?.startsWith("საკმარისია I")).every((it) => guideOf(it.topic) === "sufficiency"));
  // A reading tag ("დასკვნა ტექსტიდან") is not a word problem ("ტექსტური ამოცანა").
  assert.equal(guideOf("დასკვნა ტექსტიდან"), undefined);
  assert.equal(guideOf("ტექსტური ამოცანა"), "words");
  for (const it of items) for (const p of toolsOf(it.topic)) assert.ok(libEntry(p), `${it.topic}: no library page ${p}`);
  assert.deepEqual(toolsOf("უტოლობები, მთელი რიცხვები"), ["live/ineqFind"], "an inequality is not an equation");
});
