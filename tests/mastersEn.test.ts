// The master's papers in English: each translated file in src/math/masters/en is the Georgian paper item for item
// (same numbers, answers, option counts, steps, pictures where it has them), with no Georgian letter left anywhere,
// its maths and pictures drawing, its reading quotes copied exactly from its own paragraphs, and its logic games still
// solved to the same answer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { en } from "../src/locales/en.ts";
import { latexToSvg } from "../src/math/latex.ts";
import { renderLogic } from "../src/math/logic.ts";
import { PAPERS } from "../src/math/masters/index.ts";
import { boardOf } from "../src/math/masters/guides.ts";
import { GUIDES_EN } from "../src/math/masters/en/guides.ts";
import { PAPERS_EN } from "../src/math/masters/en/index.ts";
import type { Paper, Pic } from "../src/math/masters/kit.ts";
import { boardNow, ruleBoardOf } from "../src/math/ruleBoard.ts";

const GEORGIAN = /[\u10A0-\u10FF]/;
const maths = (s: string) => s.split("$").filter((_, i) => i % 2 === 1);
const draws = (p: Pic) => ("logic" in p ? renderLogic(p.logic, en.logicWords) : p);
const dir = new URL("../src/math/masters/en/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "index.ts" && f !== "guides.ts");

const papersIn = async (f: string): Promise<Paper[]> =>
  Object.values(await import(new URL(f, dir).href)).filter((v): v is Paper => !!v && typeof v === "object" && "items" in v && "id" in v);

for (const f of files)
  test(`en/${f}: the Georgian paper, every word in English`, async () => {
    const papers = await papersIn(f);
    assert.ok(papers.length, "exports a paper");
    for (const e of papers) {
      const ka = PAPERS.find((p) => p.id === e.id)!;
      assert.deepEqual([e.kind, e.variant, e.minutes, !!e.own], [ka.kind, ka.variant, ka.minutes, !!ka.own], `${e.id}: same paper`);
      assert.deepEqual(e.items.map((it) => [it.n, it.answer, it.options.length, it.steps.length, it.text ?? -1, !!it.fig]), ka.items.map((it) => [it.n, it.answer, it.options.length, it.steps.length, it.text ?? -1, !!it.fig]), `${e.id}: items match`);
      assert.deepEqual((e.texts ?? []).map((t) => t.paras.length), (ka.texts ?? []).map((t) => t.paras.length), `${e.id}: passages match`);
      assert.deepEqual((e.essays ?? []).map((x) => [x.n, x.steps.length, x.check.length]), (ka.essays ?? []).map((x) => [x.n, x.steps.length, x.check.length]), `${e.id}: tasks match`);
      for (const it of e.items) {
        const where = `${e.id} #${it.n}`;
        const ki = ka.items.find((k) => k.n === it.n)!;
        it.steps.forEach((s, i) => assert.equal(!!s.pic, !!ki.steps[i].pic, `${where} step ${i + 1}: picture where the Georgian has one`));
        const texts = [it.q, it.topic, ...it.options, ...it.steps.map((s) => s.say)];
        for (const s of texts) {
          assert.doesNotMatch(s, GEORGIAN, `${where}: Georgian left in ${s}`);
          assert.equal(s.split("$").length % 2, 1, `${where}: unpaired $ in ${s}`);
        }
        for (const tex of [...texts.flatMap(maths), ...it.steps.flatMap((s) => (s.tex ? [s.tex] : []))]) {
          assert.doesNotMatch(tex, GEORGIAN, `${where}: Georgian in TeX ${tex}`);
          assert.doesNotThrow(() => latexToSvg(tex), `${where}: ${tex}`);
        }
        for (const p of [it.fig, ...it.steps.map((s) => s.pic)]) {
          if (!p) continue;
          const svg = draws(p).svg;
          assert.match(svg, /^<svg[\s\S]*<\/svg>$/, `${where}: picture`);
          assert.doesNotMatch("logic" in p ? JSON.stringify(p.logic) : svg, GEORGIAN, `${where}: Georgian in a picture`);
        }
        const passage = it.text === undefined ? undefined : e.texts?.[it.text];
        for (const s of it.steps) if (s.quote) assert.ok(passage?.paras[s.quote.para]?.includes(s.quote.mark), `${where}: quote not in paragraph ${s.quote.para}: ${s.quote.mark}`);
        const spec = boardOf(it);
        if (spec) {
          const s = ruleBoardOf(spec);
          const now = boardNow(s, en.logicWords.board);
          assert.ok(now.ways > 0, `${where}: the rules contradict each other`);
          if (now.options.length === 5 && now.options.every((o) => o.pos))
            assert.deepEqual(now.options.flatMap((_, i) => (boardNow({ ...s, suppose: true, test: i }, en.logicWords.board).ways > 0 ? [i] : [])), [it.answer], `${where}: options that fit`);
        }
      }
      for (const t of e.texts ?? []) for (const s of [t.title, ...t.paras]) assert.doesNotMatch(s, GEORGIAN, `${e.id}: Georgian in a passage`);
      for (const x of e.essays ?? []) {
        for (const s of [x.title, x.prompt, x.task, x.model, ...x.check, ...x.steps.map((st) => st.say)]) assert.doesNotMatch(s, GEORGIAN, `${e.id} task ${x.n}: Georgian left in ${s.slice(0, 60)}`);
        for (const st of x.steps) assert.doesNotMatch(draws(st.pic!).svg, GEORGIAN, `${e.id} task ${x.n}: Georgian in a picture`);
        assert.ok(x.model.split(/\s+/).filter(Boolean).length >= x.minWords, `${e.id} task ${x.n}: the model answer is long enough`);
      }
    }
  });

test("every translated paper is listed in en/index.ts", async () => {
  for (const f of files) for (const e of await papersIn(f)) assert.ok(PAPERS_EN.includes(e), `${e.id} (en/${f}) is not in PAPERS_EN`);
});

test("the English guides have every step, with no Georgian left", () => {
  for (const g of Object.values(GUIDES_EN)) {
    for (const s of g!.steps) {
      assert.doesNotMatch(s.say + draws(s.pic!).svg, GEORGIAN, `${g!.id}: ${s.say}`);
      for (const tex of maths(s.say)) assert.doesNotThrow(() => latexToSvg(tex));
    }
    assert.doesNotMatch(g!.title + g!.lede, GEORGIAN);
  }
});
