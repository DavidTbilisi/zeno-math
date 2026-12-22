import assert from "node:assert/strict";
import test from "node:test";
import { arrowsOf, arrowText, cardsOf, flip, link, readCond, sameArrow, verdict, type Arrow } from "../src/math/condChain.ts";
import "../src/math/logic.ts";
import { parseFormula } from "../src/math/logic.ts";
import { COND_ITEMS, condOf } from "../src/math/masters/conds.ts";
import { paperOf } from "../src/math/masters/index.ts";
import { en } from "../src/locales/en.ts";

const w = en.logicWords;
const arrows = (s: string) => arrowsOf(parseFormula(s, w))!.map(arrowText);

test("formulas become arrows: nested ifs join, an 'exactly when' goes both ways", () => {
  assert.deepEqual(arrows("s -> (a -> z)"), ["s ∧ a → z"]);
  assert.deepEqual(arrows("s <-> (b & ~d)"), ["s → b", "s → ¬d", "b ∧ ¬d → s"]);
  assert.equal(arrowsOf(parseFormula("a | b", w)), null);
});

test("flip is the contrapositive round one 'if', link joins an end to a start", () => {
  const [a] = arrowsOf(parseFormula("l & t -> h", w))!;
  assert.equal(arrowText(flip(a, 1)), "l ∧ ¬h → ¬t");
  const [x] = arrowsOf(parseFormula("~d -> b", w))!;
  const y = arrowsOf(parseFormula("b & ~d -> s", w))![0];
  assert.equal(arrowText(link(x, y)!), "¬d → s");
  assert.equal(link(y, x), null);
});

/** Every arrow reachable from the cards by flips and links, a few rounds deep. */
function reach(start: Arrow[], rounds = 3): Arrow[] {
  let all = [...start];
  for (let r = 0; r < rounds; r++) {
    const next = [...all];
    const add = (a: Arrow | null) => a && !next.some((b) => sameArrow(a, b)) && next.push(a);
    for (const a of all) a.ifs.forEach((_, k) => add(flip(a, k)));
    for (const a of all) for (const b of all) add(link(a, b));
    all = next;
  }
  return all;
}

test("every exam item: only its answer passes, and the answer can be made by hand", () => {
  assert.equal(COND_ITEMS.length, 9);
  for (const { paper, n } of COND_ITEMS) {
    const item = paperOf(paper)!.items.find((it) => it.n === n)!;
    for (const lang of ["ka", "en"]) {
      const spec = condOf(paper, n, lang)!;
      const r = readCond(spec, w);
      const where = `${paper} #${n} ${lang}`;
      assert.equal(r.claims.length, item.options.length, `${where}: one claim per option`);
      assert.ok(r.vars.every((v) => r.names[v]), `${where}: every letter named`);
      const cards = cardsOf(r);
      const passing = r.claims.map((_, i) => i).filter((i) => verdict(r, cards, i, spec.same).holds);
      assert.deepEqual(passing, [item.answer], `${where}: the passing option`);
      const answer = r.claims[item.answer].arrow!;
      assert.ok(reach(cards).some((a) => sameArrow(a, answer)), `${where}: ${arrowText(answer)} by flips and links`);
    }
  }
});

test("a turned-round arrow is named as the trap", () => {
  const spec = condOf("logic1", 1, "en")!;
  const r = readCond(spec, w);
  const v = verdict(r, cardsOf(r), 1, true);
  assert.equal(v.holds, false);
  assert.equal(v.trap?.kind, "converse");
  // Grant only with no debt: s → ¬d. Its inverse "no grant, then a debt" is option (C).
  const r3 = readCond(condOf("logic3", 1, "en")!, w);
  assert.equal(verdict(r3, cardsOf(r3), 2, true).trap?.kind, "inverse");
});
