// A logic game by hand: rules read true / false / not yet known on a part-filled board, the ways left are counted with
// what is placed pinned, a full place takes no more, and every logic game of the master's papers opens as a board
// whose own answer is the one option that fits.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { PAPERS } from "../src/math/masters/index.ts";
import { boardOf } from "../src/math/masters/guides.ts";
import { boardNow, place, placesFor, ruleBoardOf } from "../src/math/ruleBoard.ts";

const w = en.logicWords.board;
const small = ruleBoardOf({ mode: "slots", places: "3", pool: "A B C", rules: "A@1 ∨ A@3\nB < C", ask: "C@2", options: "" });

test("a rule waits on the unplaced, then reads true or false", () => {
  let s = small;
  let now = boardNow(s, w);
  assert.deepEqual(now.rules.map((r) => r.now), [null, null]);
  assert.equal(now.ways, 2, "A first (B C after) or A last (B C before)");
  s = place(s, now.b, 0, 1); // A in the middle breaks the first rule
  now = boardNow(s, w);
  assert.equal(now.rules[0].now, false);
  assert.equal(now.ways, 0);
  s = place(s, now.b, 0, 0);
  s = place(s, now.b, 2, 1); // C second: B must be third, after C
  now = boardNow(s, w);
  assert.deepEqual([now.rules[0].now, now.rules[1].now], [true, null]);
  assert.equal(now.ways, 0, "B can only go third, after C");
});

test("a full place takes no more; the supposition counts; the hint lights the places left", () => {
  const s = place(small, boardNow(small, w).b, 0, 0);
  assert.equal(place(s, boardNow(s, w).b, 1, 0), s, "slot 1 is taken");
  assert.equal(boardNow({ ...s, suppose: true }, w).ways, 0, "C@2 leaves B nowhere before it but slot 1, which A holds");
  assert.deepEqual(placesFor(small, 0, w), [true, false, true]);
});

test("every logic game of the papers opens as a board, and its answer is the arrangement that fits", () => {
  let games = 0;
  for (const p of PAPERS.filter((p) => p.kind === "logic"))
    for (const it of p.items) {
      const spec = boardOf(it);
      const game = /განრიგ|დაჯგუფ|განლაგ|მიმდევრ/.test(it.topic);
      if (game) assert.ok(spec, `${p.id} #${it.n}: a logic game with no board`);
      if (!spec) continue;
      games++;
      const s = ruleBoardOf(spec);
      const now = boardNow(s, w);
      assert.ok(now.ways > 0, `${p.id} #${it.n}: the rules contradict each other`);
      if (now.options.length === 5 && now.options.every((o) => o.pos)) {
        const fits = now.options.map((_, i) => boardNow({ ...s, suppose: true, test: i }, w).ways > 0);
        assert.deepEqual(fits.flatMap((f, i) => (f ? [i] : [])), [it.answer], `${p.id} #${it.n}: options that fit`);
      }
    }
  assert.ok(games >= 21, `only ${games} games`);
});
