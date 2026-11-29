// Block shapes: touching blocks make one shape, a shape turned or flipped is the same shape, each is named from its
// cells, every number lists the shapes it can make (a prime only one rectangle), and moves and turns never put two
// blocks in one cell or a block off the mat.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BLOCKS_START, canon, cellsOf, copyBlocks, focusGroup, freeCell, GRID, groups, isPrime, moveBlocks, placeShape, polyominoes, shapeOf, shapesOf,
  triangleSide, turnBlocks, withFound, type Block,
} from "../src/math/blockShapes.ts";

const rect = (rows: number, cols: number, x0 = 0, y0 = 0, id0 = 0): Block[] =>
  Array.from({ length: rows * cols }, (_, i) => ({ id: id0 + i, x: x0 + (i % cols), y: y0 + Math.floor(i / cols), c: 0 }));
const art = (rows: string, x0 = 0, y0 = 0): Block[] =>
  rows.split("/").flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "#" ? [{ x: x0 + x, y: y0 + y }] : []))).map((c, id) => ({ id, ...c, c: 0 }));
const cellSet = (bs: { x: number; y: number }[]) => bs.map((b) => `${b.x},${b.y}`).sort().join(" ");

test("every number lists a rectangle for each factor pair, steps for a triangle number, and for 3 to 6 every shape", () => {
  assert.equal(shapesOf(6).length, 35); // 1 × 6, 2 × 3, steps and 32 more as pictures
  const rects = (n: number) => shapesOf(n).filter((c) => c.rect).map((c) => c.rect!.join("x"));
  assert.deepEqual(rects(12), ["1x12", "2x6", "3x4"]);
  assert.deepEqual(rects(16), ["1x16", "2x8", "4x4"]);
  assert.equal(shapesOf(10).filter((c) => c.steps).length, 1);
  assert.equal(shapesOf(4).length, 5); // I, O, T, L, S
  assert.deepEqual(shapesOf(4).filter((c) => c.name).map((c) => c.name).sort(), ["L", "S", "T"]);
  assert.equal(shapesOf(5).length, 12);
  assert.equal(shapesOf(5).filter((c) => c.name).length, 11); // every pentomino but the line has its letter
  assert.equal(new Set(shapesOf(5).map((c) => c.name)).size, 12); // 11 letters and the line's undefined
  assert.deepEqual([2, 3, 5, 7, 11, 13, 29].map(isPrime), [true, true, true, true, true, true, true]);
  assert.deepEqual([1, 4, 6, 9, 12, 15].map(isPrime), [false, false, false, false, false, false]);
  assert.deepEqual([1, 3, 6, 10, 15, 21].map(triangleSide), [1, 2, 3, 4, 5, 6]);
  assert.equal(triangleSide(8), 0);
});

test("all the shapes of 1 to 8 blocks: 1, 1, 2, 5, 12, 35, 108, 369", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => polyominoes(n)!.length), [1, 1, 2, 5, 12, 35, 108, 369]);
  assert.equal(polyominoes(9), null);
});

test("shapes are named from their cells, the same turned or flipped", () => {
  assert.deepEqual({ ...shapeOf(rect(3, 4)), key: "" }, { n: 12, rows: 3, cols: 4, key: "", kind: "rect" });
  assert.equal(shapeOf(rect(4, 3)).key, shapeOf(rect(3, 4)).key);
  assert.equal(shapeOf(rect(1, 7)).kind, "line");
  assert.equal(shapeOf(rect(7, 1)).kind, "line");
  assert.equal(shapeOf(rect(3, 3)).kind, "square");
  // The T and the L of 4 blocks, whichever way they lie.
  for (const t of ["###/.#.", "#./##/#.", ".#./###", ".#/##/.#"]) assert.equal(shapeOf(art(t)).name, "T");
  for (const l of ["#./#./##", ".#/.#/##", "###/#..", "##/.#/.#"]) assert.equal(shapeOf(art(l)).name, "L");
  assert.equal(shapeOf(art(".##/##.")).name, "S");
  assert.equal(shapeOf(art("##./.##")).name, "S"); // the Z is the S flipped
  assert.equal(shapeOf(art(".#./###/.#.")).name, "X");
  // Steps 3, 2, 1 in each turn; a 3, 2, 1 that is not a staircase is not steps.
  for (const st of ["###/##./#..", "###/.##/..#", "#../##./###", "..#/.##/###"]) assert.equal(shapeOf(art(st)).kind, "steps");
  assert.equal(shapeOf(art("###/.##/.#.")).kind, "other");
  assert.equal(canon(art("##/#.")), canon(art("#./##")));
});

test("blocks touching side to side are one shape, corners are not", () => {
  const blocks = [...rect(2, 2), { id: 9, x: 2, y: 2, c: 0 }, { id: 10, x: 5, y: 0, c: 1 }];
  assert.deepEqual(groups(blocks).map((g) => g.length).sort(), [1, 1, 4]);
  assert.equal(focusGroup(blocks, 10)!.length, 1);
  assert.equal(focusGroup(blocks, null)!.length, 4);
});

test("found shapes are kept per number as they are built, a turned one not counted again", () => {
  let found = withFound({}, rect(2, 6));
  found = withFound(found, rect(3, 4));
  found = withFound(found, rect(4, 3));
  assert.equal(found[12].length, 2);
  assert.equal(withFound({}, [...art("###/.#."), ...art(".#./###", 5, 0).map((b) => ({ ...b, id: b.id + 10 }))])[4].length, 1);
  assert.deepEqual(Object.keys(withFound({}, [...rect(1, 3), ...rect(2, 2, 6, 0, 10)])).sort(), ["3", "4"]);
  assert.deepEqual(BLOCKS_START.found, withFound({}, BLOCKS_START.blocks));
});

test("a move keeps every block on the mat and in a cell of its own", () => {
  const blocks = rect(2, 6);
  const row2 = blocks.filter((b) => b.y === 1).map((b) => b.id);
  assert.equal(moveBlocks(blocks, row2, 0, -1), null); // onto the first row
  assert.equal(moveBlocks(blocks, row2, -1, 0), null); // off the left edge
  const moved = moveBlocks(blocks, row2, 6, -1)!; // beside the first row: one line of 12
  assert.equal(shapeOf(moved).kind, "line");
  assert.equal(new Set(moved.map((b) => `${b.x},${b.y}`)).size, 12);
  assert.deepEqual(freeCell(rect(1, GRID.cols)), { x: 0, y: 1 });
});

test("a shape turns a quarter at a time and flips, staying the same shape and on the mat", () => {
  const t = art("###/.#.", 2, 2);
  const ids = t.map((b) => b.id);
  let now = t;
  for (let i = 0; i < 4; i++) {
    now = turnBlocks(now, ids, "turn")!;
    assert.equal(shapeOf(now).name, "T");
  }
  assert.equal(cellSet(now), cellSet(t)); // four quarter turns: back where it began
  assert.equal(cellSet(turnBlocks(turnBlocks(t, ids, "flip")!, ids, "flip")!), cellSet(t));
  assert.equal(cellSet(turnBlocks(t, ids, "turn")!), cellSet(art(".#/##/.#", 2, 2))); // clockwise: the stem now points left
  // A line at the right edge turned upright stays on the mat; one that would land on another block doesn't turn.
  const edge = rect(1, 4, GRID.cols - 4, GRID.rows - 1);
  const up = turnBlocks(edge, edge.map((b) => b.id), "turn")!;
  assert.ok(up.every((b) => b.x < GRID.cols && b.y < GRID.rows));
  const blocked = [...rect(1, 3, 0, 0), { id: 9, x: 0, y: 1, c: 0 }];
  assert.equal(turnBlocks(blocked, [0, 1, 2], "turn"), null);
});

test("a ready shape is laid out apart from the others, as the shape it names", () => {
  const blocks = rect(2, 6);
  const key34 = shapesOf(12).find((c) => c.rect?.join("x") === "3x4")!.key;
  const ready = placeShape(blocks, key34, 100, 2)!;
  assert.equal(ready.length, 12);
  assert.equal(shapeOf(ready).cols, 4); // wider than tall
  assert.equal(groups([...blocks, ...ready]).length, 2); // not joined to the 2 × 6
  const line12 = cellsOf(shapesOf(12)[0].key)!;
  assert.equal(shapeOf(line12).rows, 1);
  assert.equal(cellsOf(shapesOf(24)[0].key), null); // a line of 24 fits the mat neither way
  const tKey = shapesOf(4).find((c) => c.name === "T")!.key;
  assert.equal(shapeOf(placeShape([], tKey, 0, 0)!).name, "T");
  assert.equal(placeShape(rect(GRID.rows, GRID.cols), shapesOf(2)[0].key, 0, 0), null);
});

test("a copy of a shape keeps its turn and colours and lies apart from the rest", () => {
  const l = art("#./#./##", 1, 1).map((b, i) => ({ ...b, c: i % 2 }));
  const copy = copyBlocks(l, l.map((b) => b.id), 50)!;
  assert.deepEqual(copy.map((b) => b.id), [50, 51, 52, 53]);
  assert.deepEqual(copy.map((b) => b.c), l.map((b) => b.c));
  const both = [...l, ...copy];
  assert.equal(groups(both).length, 2);
  assert.deepEqual(groups(both).map((g) => shapeOf(g).name), ["L", "L"]);
  assert.equal(cellSet(copy.map((b) => ({ x: b.x - Math.min(...copy.map((k) => k.x)), y: b.y - Math.min(...copy.map((k) => k.y)) }))),
    cellSet(art("#./#./##")));
  assert.equal(copyBlocks(l, [], 50), null);
});
