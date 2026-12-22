import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { papersIn } from "../src/math/masters/index.ts";
import { SUFF_ITEMS, suffSpecOf } from "../src/math/masters/suff.ts";
import { claim, fitsRow, isOpen, letterOf, markOf, place, suffOf, type LiveSuff } from "../src/math/suffHunt.ts";

const itemOf = (key: string, lang: string) => {
  const [paper, n] = key.split(":");
  const it = papersIn(lang).find((p) => p.id === paper)!.items.find((x) => x.n === Number(n))!;
  return { paper, it, spec: suffSpecOf(paper, it.n, lang, it.options, it.answer)! };
};

test("every sufficiency item's cases prove its rows and lead to the exam's answer", () => {
  assert.equal(SUFF_ITEMS.length, 12);
  for (const key of SUFF_ITEMS)
    for (const lang of ["ka", "en"]) {
      const { it, spec } = itemOf(key, lang);
      const at = `${key} ${lang}`;
      assert.equal(spec.cases.length, spec.cases.filter((c) => c.value && c.fits.length === spec.conds.length).length, at);
      let st: LiveSuff = suffOf(spec);
      spec.rows.forEach((row, r) => {
        assert.ok(row.length > 0, `${at} row ${r}`);
        const fit = spec.cases.map((_, c) => c).filter((c) => fitsRow(spec, c, r));
        const values = new Set(fit.map((c) => spec.cases[c].value));
        // Together is never tried once I or II alone is enough.
        const skipped = spec.labels.length === 0 && r === 2 && (spec.enough[0] || spec.enough[1]);
        if (spec.enough[r]) {
          assert.ok(values.size <= 1, `${at} row ${r} is sufficient, so its cases agree`);
          if (!skipped) assert.ok(spec.why[r] && values.size === 1, `${at} row ${r} says why and has a case`);
        } else if (!skipped) {
          assert.ok(values.size >= 2, `${at} row ${r} needs two cases with different answers`);
        }
        if (!isOpen(st, r) || markOf(st, r) === "skip") return;
        st = spec.enough[r] ? claim(st, r) : fit.reduce((s, c) => place(s, c, r), st);
      });
      assert.equal(letterOf(st), it.answer, at);
    }
});

test("a case that does not fit bounces, together waits, a wrong ✓ is refused", () => {
  const { spec } = itemOf("quant3:16", "en");
  let st = suffOf(spec);
  st = place(st, 2, 0);
  assert.equal(st.note?.k, "nofit");
  st = place(st, 0, 2);
  assert.equal(st.note?.k, "locked");
  st = claim(st, 0);
  assert.equal(st.note?.k, "claimNo");
  st = place(place(st, 0, 0), 1, 0);
  assert.equal(st.note?.k, "two");
  assert.equal(markOf(st, 0), "x");
  st = place(place(st, 0, 1), 2, 1);
  assert.ok(isOpen(st, 2));
  st = claim(st, 2);
  assert.equal(letterOf(st), 2);
});
