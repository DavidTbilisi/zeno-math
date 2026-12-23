import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkOf, cycleTag, essayOf, outlineOf, phaseOf, pickFlaw, tagKey } from "../src/math/essayPlan.ts";

const spec = { arg: true, paras: ["A fact here. Another fact.", "So the claim holds."], flaws: [0, 2], words: 100 };

test("the last paragraph is the claim; tags and flaws are checked against the key", () => {
  assert.deepEqual(tagKey(spec), { "0:0": 1, "0:1": 1, "1:0": 2 });
  let st = cycleTag(cycleTag(essayOf(spec), "1:0"), "1:0"); // evidence, then claim
  st = cycleTag(st, "0:0");
  st = cycleTag(cycleTag(st, "0:1"), "0:1"); // claim on a fact: wrong
  st = pickFlaw(pickFlaw(pickFlaw(st, 0), 7), 7);
  st = pickFlaw(st, 8);
  const c = checkOf(st);
  assert.equal(c.claimFound, true);
  assert.equal(c.wrongTags, 1);
  assert.deepEqual([c.found, c.extra, c.missed], [[0], [8], [2]]);
  assert.equal(cycleTag(st, "0:1").tags["0:1"], undefined);
});

test("the outline has a paragraph per flaw and shares out about 200 words", () => {
  const st = pickFlaw(pickFlaw(essayOf(spec), 0), 2);
  const o = outlineOf(st);
  assert.deepEqual(o.map((r) => r.part), ["intro", "flaw", "flaw", "check", "end"]);
  assert.ok(Math.abs(o.reduce((a, r) => a + r.words, 0) - 200) <= 10);
  assert.deepEqual(outlineOf(essayOf({ ...spec, arg: false })).map((r) => r.part), ["intro", "reason", "reason", "other", "end"]);
});

test("the clock: 7' plan, 23' write, 5' check", () => {
  assert.deepEqual(phaseOf(0), { phase: 0, left: 7 });
  assert.equal(phaseOf(10 * 60_000).phase, 1);
  assert.equal(phaseOf(31 * 60_000).phase, 2);
  assert.equal(phaseOf(40 * 60_000).phase, 3);
});

test("every argument task has a key, every position task none", async () => {
  const { paperOf } = await import("../src/math/masters/index.ts");
  const { essaySpecOf } = await import("../src/math/masters/plans.ts");
  for (const id of ["write1", "write2", "write3"] as const)
    for (const e of paperOf(id)!.essays!) {
      const s = essaySpecOf(id, e);
      assert.equal(s.arg, e.n === 1, `${id}:${e.n}`);
      if (s.arg) assert.ok(s.paras.length >= 2 && s.flaws.every((f) => f < 7));
    }
});
