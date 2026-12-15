// The painted cube: the four kinds of small cube, counted again here by looking at every small cube's position, add
// up to the whole, each answer is the right count, and the three slips are named.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, exercise } from "../src/math/practice.ts";
import { en } from "../src/locales/en.ts";

const w = en.pracWords;

/** How many small cubes of an n-cube have 0, 1, 2 and 3 painted faces, counted cube by cube. */
function count(n: number): number[] {
  const out = [0, 0, 0, 0];
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++)
      for (let z = 0; z < n; z++) out[[x, y, z].filter((c) => c === 0 || c === n - 1).length]++;
  return out;
}

test("each answer is the count of small cubes it asks for", () => {
  const W = w.paintedCube;
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 200; seed++) {
      const ex = exercise("paintedCube", L, seed, w);
      const given = /(\d+) along each edge/.exec(ex.prompt);
      const hidden = /^.*?(\d+) of the small cubes have no paint/.exec(ex.prompt);
      const n = given ? Number(given[1]) : Math.round(Math.cbrt(Number(hidden![1]))) + 2;
      const [none, one, two, three] = n === 2 ? [0, 0, 0, 8] : count(n);
      const want = ex.prompt.endsWith(W.total) || hidden ? n ** 3 : ex.prompt.endsWith(W.three) ? three : ex.prompt.endsWith(W.two) ? two : ex.prompt.endsWith(W.one) ? one : ex.prompt.endsWith(W.none) ? none : n ** 3 - none;
      assert.equal(Number(ex.plain), want, `${n}: ${ex.prompt}`);
      assert.equal(check(ex, ex.plain, w).ok, true);
      assert.equal(Boolean(ex.pic), !hidden, "the cube is drawn unless drawing it gives away the answer");
    }
});

test("the corners on the edges, the edge squares on the faces and one layer peeled off are named", () => {
  const seen = new Set<string>();
  for (const L of [1, 2, 3] as const)
    for (let seed = 1; seed <= 150; seed++) {
      const ex = exercise("paintedCube", L, seed, w);
      for (const t of ex.answer.traps ?? []) {
        const res = check(ex, String(t.vars!.x), w);
        assert.equal(res.mistake, t.id, ex.prompt);
        assert.ok(res.hint && !/\{\w+\}/.test(res.hint));
        seen.add(t.id);
      }
    }
  assert.deepEqual([...seen].sort(), ["edgeWithCorners", "faceWithBorder", "insideOneLayer"]);
});
