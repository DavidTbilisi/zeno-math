// Block shapes: touching blocks make one shape, each shape is named from its cells, every number lists the shapes it
// can make (a prime only its line), and moves never put two blocks in one cell or a block off the mat.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BLOCKS_START, cellsOf, focusGroup, freeCell, GRID, groups, isPrime, moveBlocks, placeShape, shapeOf, shapesOf, triangleSide, withFound, type Block,
} from "../src/math/blockShapes.ts";

const rect = (rows: number, cols: number, x0 = 0, y0 = 0, id0 = 0): Block[] =>
  Array.from({ length: rows * cols }, (_, i) => ({ id: id0 + i, x: x0 + (i % cols), y: y0 + Math.floor(i / cols), c: 0 }));

test("every number lists a rectangle for each factor pair, and steps when it is a triangle number", () => {
  assert.deepEqual(shapesOf(12), ["1x12", "2x6", "3x4"]);
  assert.deepEqual(shapesOf(16), ["1x16", "2x8", "4x4"]);
  assert.deepEqual(shapesOf(6), ["1x6", "2x3", "steps"]);
  assert.deepEqual(shapesOf(7), ["1x7"]);
  assert.deepEqual([2, 3, 5, 7, 11, 13, 29].map(isPrime), [true, true, true, true, true, true, true]);
  assert.deepEqual([1, 4, 6, 9, 12, 15].map(isPrime), [false, false, false, false, false, false]);
  assert.deepEqual([1, 3, 6, 10, 15, 21].map(triangleSide), [1, 2, 3, 4, 5, 6]);
  assert.equal(triangleSide(8), 0);
});

test("shapes are named from their cells, either way round", () => {
  assert.deepEqual(shapeOf(rect(3, 4)), { n: 12, rows: 3, cols: 4, key: "3x4", kind: "rect" });
  assert.equal(shapeOf(rect(4, 3)).key, "3x4");
  assert.equal(shapeOf(rect(1, 7)).kind, "line");
  assert.equal(shapeOf(rect(7, 1)).key, "1x7");
  assert.equal(shapeOf(rect(3, 3)).kind, "square");
  // Steps 3, 2, 1 in each of the four turns; a 3, 2, 1 that is not a staircase is not steps.
  const steps = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 0, y: 2 }];
  for (const t of [(c: { x: number; y: number }) => c, (c: { x: number; y: number }) => ({ x: 5 - c.x, y: c.y }), (c: { x: number; y: number }) => ({ x: c.x, y: 5 - c.y })])
    assert.equal(shapeOf(steps.map(t)).kind, "steps");
  assert.equal(shapeOf([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }]).kind, "other");
});

test("blocks touching side to side are one shape, corners are not", () => {
  const blocks = [...rect(2, 2), { id: 9, x: 2, y: 2, c: 0 }, { id: 10, x: 5, y: 0, c: 1 }];
  assert.deepEqual(groups(blocks).map((g) => g.length).sort(), [1, 1, 4]);
  assert.equal(focusGroup(blocks, 10)!.length, 1);
  assert.equal(focusGroup(blocks, null)!.length, 4);
});

test("found shapes are kept per number as they are built", () => {
  let found = withFound({}, rect(2, 6));
  found = withFound(found, rect(3, 4));
  found = withFound(found, rect(3, 4)); // the same again is not a new one
  assert.deepEqual(found, { 12: ["2x6", "3x4"] });
  assert.deepEqual(withFound({}, [...rect(1, 3), ...rect(2, 2, 6, 0, 10)]), { 3: ["1x3"], 4: ["2x2"] });
  assert.deepEqual(BLOCKS_START.found, withFound({}, BLOCKS_START.blocks));
});

test("a move keeps every block on the mat and in a cell of its own", () => {
  const blocks = rect(2, 6);
  const row2 = blocks.filter((b) => b.y === 1).map((b) => b.id);
  assert.equal(moveBlocks(blocks, row2, 0, -1), null); // onto the first row
  assert.equal(moveBlocks(blocks, row2, -1, 0), null); // off the left edge
  const moved = moveBlocks(blocks, row2, 6, -1)!; // beside the first row: one line of 12
  assert.equal(shapeOf(moved).key, "1x12");
  assert.equal(new Set(moved.map((b) => `${b.x},${b.y}`)).size, 12);
  assert.deepEqual(freeCell(rect(1, GRID.cols)), { x: 0, y: 1 });
});

test("a ready shape is laid out apart from the others, as the shape it names", () => {
  const blocks = rect(2, 6); // cells x 0–5, y 0–1
  const ready = placeShape(blocks, "3x4", 12, 100, 2)!;
  assert.equal(ready.length, 12);
  assert.equal(shapeOf(ready).key, "3x4");
  assert.equal(groups([...blocks, ...ready]).length, 2); // not joined to the 2 × 6
  assert.equal(shapeOf(placeShape([], "steps", 10, 0, 0)!).kind, "steps");
  assert.equal(cellsOf("1x24", 24), null);
  assert.equal(shapeOf(cellsOf("1x12", 12)!).rows, 1);
  assert.equal(placeShape(rect(GRID.rows, GRID.cols), "1x2", 2, 0, 0), null);
});
