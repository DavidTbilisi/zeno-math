import "../src/math/logic.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "../src/locales/en.ts";
import { ka } from "../src/locales/ka.ts";
import { guideOf, toolsOf } from "../src/math/masters/guides.ts";
import { paperOf, topicKa } from "../src/math/masters/index.ts";
import { MOTION_ITEMS, motionSpecOf } from "../src/math/masters/motion.ts";
import { average, legOf, meetings, onGraph, posAt, speedAt, type Mover } from "../src/math/motion.ts";

test("every motion item: the graph gives the item's own answer, and the item opens the guide and the piece", () => {
  for (const lang of ["ka", "en"]) {
    for (const k of MOTION_ITEMS) {
      const [paper, n] = k.split(":");
      const item = paperOf(paper, lang)!.items.find((it) => it.n === Number(n))!;
      const spec = motionSpecOf(paper, Number(n), lang, item.options, item.answer)!;
      const topic = topicKa(paper as "quant1", Number(n));
      assert.equal(guideOf(topic), "motion", k);
      assert.ok(toolsOf(topic).includes("live/motionRoad"), k);
      assert.ok(spec.answer.includes(item.options[item.answer].replace(/\$/g, "")), `${k} ${lang}: answer line`);
      const m = spec.movers[0];
      if (spec.probes.length) {
        // "Which point can be A": only the answer's point lies on the line.
        assert.deepEqual(spec.probes.map((p, i) => [i, onGraph(m, p)]).filter(([, ok]) => ok).map(([i]) => i), [item.answer], k);
      } else {
        // "Find the speed": the average over the whole trip, which for one leg is that leg's speed.
        assert.ok(item.options[item.answer].includes(`${average(m).kmh} `), `${k} ${lang}: ${average(m).kmh}`);
      }
    }
  }
});

test("a trip with a stop: legs, the stop, the average with and without it", () => {
  const ride: Mover = { name: "c", pts: [[0, 0], [20, 6], [30, 6], [50, 10]] };
  assert.equal(posAt(ride, 10), 3);
  assert.equal(posAt(ride, 25), 6);
  assert.equal(posAt(ride, 99), 10);
  assert.deepEqual(legOf(ride, 0), { t0: 0, min: 20, km: 6, kmh: 18 });
  assert.equal(legOf(ride, 1).kmh, 0);
  assert.equal(speedAt(ride, 40), 12);
  assert.deepEqual(average(ride), { km: 10, min: 50, kmh: 12, movingMin: 40, movingKmh: 15 });
});

test("the library examples: they meet where the graphs cross, in every language", () => {
  for (const words of [en, ka]) {
    const [meet, chase] = words.live.motionRoad.examples.map((e) => e.movers.map((m) => ({ name: m.name, pts: m.pts as [number, number][] })));
    assert.deepEqual(meetings(meet[0], meet[1]), [{ t: 60, d: 60 }]);
    // The car waits at the start until minute 40: no meeting is counted while it has not set off.
    assert.deepEqual(meetings(chase[0], chase[1]), [{ t: 60, d: 15 }]);
  }
  const apart: Mover[] = [{ name: "a", pts: [[0, 0], [10, 5]] }, { name: "b", pts: [[0, 8], [10, 20]] }];
  assert.deepEqual(meetings(apart[0], apart[1]), []);
});
