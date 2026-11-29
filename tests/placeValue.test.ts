// The place-value mat: trading between neighbouring columns keeps the total, thousands trade like the other places,
// mats saved before the thousands column still read and draw, rows of ten-rods split into fives, and adding or
// subtracting with blocks the way a pupil would (put b in or take it away, trading as needed) ends on the answer.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyDrop,
  blockPositions,
  BLOCK,
  breakDown,
  type BlockSum,
  COL_PAD,
  COL_W,
  expanded,
  matCounts,
  matPairs,
  type MatCounts,
  type MatKind,
  placeDigits,
  PV_CAP,
  PV_KINDS,
  pvTotal,
  randomSum,
  regroup,
  renderPlaceValue,
  startSum,
  sumAnswer,
  sumMove,
  sumVerdict,
  tenDividers,
  validSum,
  writtenSum,
} from "../src/math/placeValue.ts";

test("regrouping and breaking down between every pair of neighbours keeps the total", () => {
  const start = { th: 1, h: 10, t: 10, o: 10 };
  for (const k of PV_KINDS) {
    const up = regroup(start, k);
    const down = breakDown(start, k);
    if (!up.message) assert.equal(pvTotal(up.counts), pvTotal(start), `regroup ${k}`);
    if (!down.message) assert.equal(pvTotal(down.counts), pvTotal(start), `break ${k}`);
  }
  assert.deepEqual(regroup(start, "h").counts, { th: 2, h: 0, t: 10, o: 10 });
  assert.deepEqual(breakDown({ th: 1, h: 0, t: 0, o: 0 }, "th").counts, { th: 0, h: 10, t: 0, o: 0 });
  assert.deepEqual(applyDrop({ th: 0, h: 10, t: 0, o: 0 }, "h", "mat", "th").counts, { th: 1, h: 0, t: 0, o: 0 });
});

test("thousands have no bigger place and stop at nine", () => {
  const full = { th: PV_CAP.th, h: 10, t: 0, o: 0 };
  assert.equal(regroup(full, "h").message, "full");
  assert.equal(applyDrop(full, "th", "tray", "th").message, "full");
  assert.deepEqual(regroup({ th: 10, h: 0, t: 0, o: 0 }, "th").counts, { th: 10, h: 0, t: 0, o: 0 });
  assert.equal(applyDrop({ th: 1, h: 0, t: 0, o: 0 }, "th", "mat", "t").message, "wrong");
});

test("a mat saved before the thousands column reads as zero thousands and gains the column when drawn", () => {
  const old = { type: "placeValue" as const, h: 2, t: 3, o: 4, showTotal: true, labels: ["ასეულები", "ათეულები", "ერთეულები"] };
  assert.deepEqual(matCounts(old), { th: 0, h: 2, t: 3, o: 4 });
  assert.equal(pvTotal(old), 234);
  assert.equal(expanded({ th: 1, h: 0, t: 3, o: 0 }), "1030 = 1000 + 30");
  const svg = renderPlaceValue(old).svg;
  assert.ok(svg.includes(">Thousands<") && svg.includes(">ასეულები<"));
  assert.equal(renderPlaceValue(old).width, 4 * COL_W + 24);
});

test("every block of a full column stays inside it", () => {
  const inner = COL_W - 2 * COL_PAD;
  for (const k of PV_KINDS)
    for (const p of blockPositions(k, PV_CAP[k])) {
      assert.ok(p.x >= 0 && p.x + BLOCK[k].w <= inner, `${k} block at x=${p.x} leaves the column`);
      assert.ok(p.y + BLOCK[k].h <= 290 - 2 * COL_PAD, `${k} block at y=${p.y} falls below the mat`);
    }
});

test("ten-rods split into fives, with a divider only in rows that reach a sixth rod", () => {
  assert.equal(tenDividers(5).length, 0);
  assert.equal(tenDividers(6).length, 1);
  assert.equal(tenDividers(15).length, 1);
  assert.equal(tenDividers(16).length, 2);
  const pos = blockPositions("t", 10);
  const [d] = tenDividers(10);
  assert.ok(pos[5].x - pos[4].x > pos[1].x - pos[0].x, "no gap between the fives");
  assert.ok(d.x > pos[4].x + BLOCK.t.w && d.x < pos[5].x, "divider is not in the gap");
});

/** A pupil working from the ones up: puts b's blocks in (or cancels them, breaking from the left when short) and
 * trades 10 for 1 whenever a column reaches ten. Returns the mat and the exercise when they press Check. */
function solve(op: "add" | "sub", a: number, b: number): { counts: MatCounts; sum: BlockSum } {
  let { counts, sum } = startSum(op, a, b);
  const step = (kind: MatKind) => {
    const r = sumMove(counts, sum, kind);
    assert.equal(r.message, undefined, `${a} ${op} ${b}: ${r.message} moving ${kind}`);
    counts = r.counts;
    sum = { ...sum, zone: r.zone };
  };
  const breakFrom = (i: number): void => {
    const higher = PV_KINDS[i - 1];
    if (counts[higher] === 0) breakFrom(i - 1);
    counts = breakDown(counts, higher).counts;
  };
  for (let i = PV_KINDS.length - 1; i >= 0; i--) {
    const k = PV_KINDS[i];
    if (op === "add") {
      while (sum.zone[k] > 0) {
        if (counts[k] >= PV_CAP[k]) counts = regroup(counts, k).counts;
        step(k);
      }
      while (counts[k] >= 10) counts = regroup(counts, k).counts;
    } else
      while (sum.zone[k] > 0) {
        if (counts[k] === 0) breakFrom(i);
        step(k);
      }
  }
  return { counts, sum };
}

test("adding and subtracting with blocks ends on the answer, with every column under ten", () => {
  for (let a = 0; a <= 999; a += 7)
    for (let b = 0; b <= 999; b += 13) {
      const add = solve("add", a, b);
      assert.equal(sumVerdict(add.counts, add.sum), "correct", `${a} + ${b}`);
      assert.deepEqual(add.counts, placeDigits(a + b));
      if (b > a) continue;
      const sub = solve("sub", a, b);
      assert.equal(sumVerdict(sub.counts, sub.sum), "correct", `${a} − ${b}`);
      assert.deepEqual(sub.counts, placeDigits(a - b));
    }
  assert.equal(sumAnswer({ op: "add", a: 999, b: 999 }), 1998);
  assert.deepEqual(solve("add", 999, 999).counts, { th: 1, h: 9, t: 9, o: 8 });
});

test("Check says what is still missing", () => {
  const add = startSum("add", 234, 158);
  assert.equal(sumVerdict(add.counts, add.sum), "placeAll");
  let r = sumMove(add.counts, add.sum, "o");
  for (let i = 0; i < 7; i++) r = sumMove(r.counts, { ...add.sum, zone: r.zone }, "o");
  for (let i = 0; i < 5; i++) r = sumMove(r.counts, { ...add.sum, zone: r.zone }, "t");
  r = sumMove(r.counts, { ...add.sum, zone: r.zone }, "h");
  assert.equal(sumVerdict(r.counts, { ...add.sum, zone: r.zone }), "regroup"); // 3 h, 8 t, 12 o
  assert.equal(sumVerdict(regroup(r.counts, "o").counts, { ...add.sum, zone: r.zone }), "correct");

  const sub = startSum("sub", 52, 17);
  assert.equal(sumVerdict(sub.counts, sub.sum), "takeExact");
  assert.equal(sumVerdict({ th: 0, h: 0, t: 3, o: 0 }, { ...sub.sum, zone: placeDigits(0) }), "restart");
});

test("a negative block cancels one positive block of its place, and needs one there", () => {
  const { counts, sum } = startSum("sub", 85, 31);
  assert.deepEqual(sum.zone, placeDigits(31)); // b's blocks wait in the zone, as negatives
  const r = sumMove(counts, sum, "o");
  assert.deepEqual([r.counts.o, r.zone.o], [4, 0]);
  assert.equal(sumMove({ th: 0, h: 0, t: 8, o: 0 }, sum, "o").message, "short");
  assert.deepEqual(sumMove(r.counts, { ...sum, zone: r.zone }, "o"), { counts: r.counts, zone: r.zone, neg: sum.neg }); // none left
  const add = startSum("add", 12, 30);
  assert.equal(sumMove({ th: 0, h: 0, t: PV_CAP.t, o: 0 }, add.sum, "t").message, "full");
});

test("random exercises are valid two- and three-digit sums", () => {
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 500; i++)
    for (const op of ["add", "sub"] as const) {
      const { a, b } = randomSum(op, rnd);
      assert.ok(validSum(op, a, b) && a >= 10 && b >= 1, `${a} ${op} ${b}`);
    }
  assert.equal(validSum("sub", 5, 6), false);
  assert.equal(validSum("add", 1000, 1), false);
  assert.equal(validSum("add", 2.5, 1), false);
});

test("the written sum reads carries, borrows and finished digits off the mat", () => {
  // 467 + 620: all blocks in, 10 hundreds traded for a thousand → carry 1 over thousands, answer 1087.
  const add = startSum("add", 467, 620);
  const sum = { ...add.sum, zone: { th: 0, h: 0, t: 0, o: 0 } };
  const before = writtenSum({ th: 0, h: 10, t: 8, o: 7 }, sum);
  assert.deepEqual([before.o.digit, before.t.digit, before.h.digit, before.th.carry], [7, 8, null, 0]);
  const after = writtenSum({ th: 1, h: 0, t: 8, o: 7 }, sum);
  assert.deepEqual(PV_KINDS.map((k) => after[k].digit), [1, 0, 8, 7]);
  assert.equal(after.th.carry, 1);
  // A column still waiting for b's blocks leaves it and every column left of it blank.
  assert.deepEqual(PV_KINDS.map((k) => writtenSum(add.counts, add.sum)[k].digit), [null, null, null, 7]);

  // 370 − 234: a ten broken into ones → tens top 7 becomes 6, ones top 0 becomes 10.
  const sub = startSum("sub", 370, 234);
  const broken = writtenSum(breakDown(sub.counts, "t").counts, sub.sum);
  assert.deepEqual([broken.t.top, broken.o.top, broken.h.top], [6, 10, 3]);
  const taken = writtenSum({ th: 0, h: 1, t: 3, o: 6 }, { ...sub.sum, zone: placeDigits(0) });
  assert.deepEqual(PV_KINDS.map((k) => taken[k].digit), [0, 1, 3, 6]);
});

/** Subtract, then borrow: every negative block goes up first, columns may go below zero, then borrow from the left. */
function solveLate(a: number, b: number): { counts: MatCounts; sum: BlockSum } {
  let { counts, sum } = startSum("sub", a, b, true);
  for (const k of PV_KINDS)
    while (sum.zone[k] > 0) {
      const r = sumMove(counts, sum, k);
      assert.equal(r.message, undefined);
      counts = r.counts;
      sum = { ...sum, zone: r.zone, neg: r.neg };
    }
  // Fix from the ones up, borrowing from further left when the next column has nothing to give (1000 − 1).
  const borrow = (i: number): void => {
    if (counts[PV_KINDS[i - 1]] < 1) borrow(i - 1);
    counts = breakDown(counts, PV_KINDS[i - 1]).counts;
  };
  for (let i = PV_KINDS.length - 1; i > 0; i--) while (counts[PV_KINDS[i]] < 0) borrow(i);
  return { counts, sum };
}

test("subtract, then borrow: columns go below zero first, borrowing fixes them, the answer is the same", () => {
  // 52 − 27: 3 tens and 5̄ ones before any borrowing; breaking a ten leaves 2 tens, 5 ones and 5 cancelled pairs.
  let { counts, sum } = startSum("sub", 52, 27, true);
  for (const k of ["t", "o", "o", "o", "o", "o", "o", "o", "t"] as const) {
    const r = sumMove(counts, sum, k);
    counts = r.counts;
    sum = { ...sum, zone: r.zone, neg: r.neg };
  }
  assert.deepEqual([counts.t, counts.o, sum.neg.o], [3, -5, 5]);
  assert.equal(sumVerdict(counts, sum), "negative");
  assert.equal(expanded(counts), "25 = 30 − 5");
  const w = writtenSum(counts, sum);
  assert.deepEqual([w.t.diff, w.o.diff, w.o.digit], [3, -5, null]);
  const fixed = breakDown(counts, "t").counts;
  assert.deepEqual([fixed.t, fixed.o, matPairs(fixed, sum, "o")], [2, 5, 5]);
  assert.equal(sumVerdict(fixed, sum), "correct");
  // The same sum taken away the usual way never goes below zero.
  assert.deepEqual(startSum("sub", 52, 27).sum.late, false);

  for (let a = 0; a <= 999; a += 7)
    for (let b = 0; b <= a; b += 13) {
      const late = solveLate(a, b);
      assert.equal(sumVerdict(late.counts, late.sum), "correct", `${a} − ${b}`);
      assert.deepEqual(late.counts, placeDigits(a - b));
    }
  // A column below zero draws as red blocks without breaking the picture.
  assert.ok(renderPlaceValue({ type: "placeValue", th: 0, h: 0, t: 3, o: -5, showTotal: true }).svg.includes("#e03131"));
});
