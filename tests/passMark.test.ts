import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkOf, cycleRole, keyIds, passOf, sentencesOf, toggle } from "../src/math/passMark.ts";

test("sentences keep their place in the paragraph", () => {
  const p = "One here. Two „quoted.“ Three? Four";
  const s = sentencesOf(p);
  assert.deepEqual(s.map((x) => x.text), ["One here.", "Two „quoted.“", "Three?", "Four"]);
  for (const x of s) assert.equal(p.slice(x.from, x.to), x.text);
  assert.deepEqual(sentencesOf("III. Here, and so on (e. g. this). Next.").map((x) => x.text), ["III. Here, and so on (e. g. this).", "Next."]);
});

test("a quote across two sentences keys both; marks are checked against it", () => {
  const spec = { ask: "?", paras: ["Alpha beta. Gamma delta. Epsilon zeta.", "Eta theta."], keys: [{ para: 0, mark: "delta. Epsilon" }], answer: "(A)" };
  assert.deepEqual([...keyIds(spec)], ["0:1", "0:2"]);
  let st = toggle(toggle(passOf(spec), "0:1"), "1:0");
  assert.deepEqual(checkOf(st), { found: ["0:1"], extra: ["1:0"], missed: ["0:2"] });
  st = toggle(st, "1:0");
  assert.deepEqual(st.marked, ["0:1"]);
});

test("a paragraph's tag cycles through the roles and back to none", () => {
  let st = passOf({ ask: "", paras: ["x", "y"], keys: [], answer: "" });
  const seen = [];
  for (let i = 0; i < 4; i++) seen.push((st = cycleRole(st, 1, 3)).roles[1]);
  assert.deepEqual(seen, [0, 1, 2, -1]);
  assert.equal(st.roles[0], -1);
});

test("every quote in the reading papers keys at least one sentence", async () => {
  const { paperOf } = await import("../src/math/masters/index.ts");
  for (const lang of ["ka", "en"] as const)
    for (const id of ["read1", "read2", "read3"] as const) {
      const p = paperOf(id, lang)!;
      for (const it of p.items) {
        const keys = it.steps.flatMap((s) => (s.quote ? [s.quote] : []));
        if (!keys.length) continue;
        const ids = keyIds({ ask: it.q, paras: p.texts![it.text!].paras, keys, answer: "" });
        assert.ok(ids.size > 0, `${lang} ${id} #${it.n}`);
      }
    }
});
