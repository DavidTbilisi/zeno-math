import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { answerOf, forced, lamp, liarsOf, linesFor, numerals, reached, readLiars, verdict, worlds } from "../src/math/liars.ts";
import { paperOf } from "../src/math/masters/index.ts";
import { LIAR_ITEMS, liarOf } from "../src/math/masters/liars.ts";

const lw = en.logicWords;

test("numerals read off an option, in both languages", () => {
  assert.deepEqual(numerals("Only I and III."), ["I", "III"]);
  assert.deepEqual(numerals("მხოლოდ II."), ["II"]);
});

test("every item's answer is the option whose numerals hold, in Georgian and English", () => {
  assert.equal(LIAR_ITEMS.length, 3);
  for (const { paper, n } of LIAR_ITEMS) {
    for (const lang of ["ka", "en"]) {
      const item = paperOf(paper, lang)!.items.find((it) => it.n === n)!;
      const spec = liarOf(paper, n, lang, item.options)!;
      assert.ok(spec.vars.every((v) => v.name) && spec.cases.every((c) => c.text), `${paper}:${n} ${lang} words`);
      const r = readLiars(spec, lw);
      assert.equal(answerOf(r, spec), item.answer, `${paper}:${n} ${lang}`);
    }
  }
});

test("Levan and Maka: suppose Levan a liar, follow what it forces, and the contradiction crosses the case off", () => {
  const spec = liarOf("logic3", 11, "en")!;
  const r = readLiars(spec, lw);
  const [levan, maka] = linesFor(r, 0);
  // Levan a liar: his "Maka is a liar" is false, so Maka is a truth-teller.
  assert.equal(lamp(r, levan, [false, null]), "open");
  assert.deepEqual(forced(r, levan, [false, null]), [{ i: 1, v: true }]);
  assert.deepEqual(reached(r, [false, null], 0), []);
  // Then Maka's "we are both truth-tellers" is false from a truth-teller: red.
  assert.equal(lamp(r, maka, [false, true]), "bad");
  assert.equal(reached(r, [false, true], 0).length, 1);
  // Levan a truth-teller, Maka a liar: both statements hold, the one surviving case.
  assert.ok(linesFor(r, 0).every((s) => lamp(r, s, [true, false]) === "ok"));
  assert.equal(worlds(r).length, 4);
  assert.equal(verdict(r, 1).holds, false);
  assert.equal(verdict(r, 1).counter?.M, false);
});

test("Bibi saying “a truth-teller did it” leaves a case where Bibi is guilty", () => {
  const r = readLiars(liarOf("logic1", 11, "en")!, lw);
  const v = verdict(r, 0);
  assert.equal(v.holds, false);
  assert.equal(v.counter?.g, true);
  assert.equal(verdict(r, 1).holds, true);
});

test("a name the spec does not give is refused", () => {
  const spec = liarsOf({ vars: [{ id: "A", name: "A", person: true }], lines: [{ who: "A", f: "B" }], cases: [] }).spec;
  assert.throws(() => readLiars(spec, lw), /unnamed: B/);
});
