// Base-ten block pictures split and joined on the board: a block reads back from its outline, splits into ten of the
// next place with nothing lost, and ten of one place join back into the block they came from.
import { test } from "node:test";
import assert from "node:assert/strict";
import { blockAt, joinBlocks, splitBlock } from "../src/math/blockPictures.ts";
import { PV_VALUE } from "../src/math/placeValue.ts";
import { blockPieces, type Piece } from "../src/math/shapes.ts";

const outline = (pieces: Piece[]) => {
  const r = pieces.find((p) => p.kind === "rect")!;
  if (r.kind !== "rect") throw new Error("no outline");
  return { x: r.x, y: r.y, width: r.w };
};

test("a block is read back from its outline, at any size", () => {
  for (const kind of ["th", "h", "t", "o"] as const)
    for (const u of [20, 7.5]) assert.deepEqual(blockAt(kind, outline(blockPieces(kind, 30, -40, u))), { kind, x: 30, y: -40, u });
});

test("a block splits into ten of the next place, apart, and they join back into it", () => {
  for (const kind of ["th", "h", "t"] as const) {
    const b = blockAt(kind, outline(blockPieces(kind, 100, 50, 20)));
    const ten = splitBlock(b)!;
    assert.equal(ten.length, 10);
    assert.equal(ten.reduce((s, p) => s + PV_VALUE[p.kind], 0), PV_VALUE[kind], "nothing made or lost");
    assert.equal(new Set(ten.map((p) => `${p.x},${p.y}`)).size, 10, "no two on top of each other");
    assert.deepEqual(joinBlocks(ten), { kind, x: 100, y: 50 });
  }
  assert.equal(splitBlock({ kind: "o", x: 0, y: 0, u: 20 }), null, "a one doesn't split");
});

test("only ten blocks of one place below the thousands join", () => {
  const rods = Array.from({ length: 10 }, (_, i) => ({ kind: "t" as const, x: i * 30, y: 0 }));
  assert.equal(joinBlocks(rods.slice(1)), null, "nine");
  assert.equal(joinBlocks([...rods.slice(1), { kind: "o", x: 0, y: 0 }]), null, "mixed");
  assert.equal(joinBlocks(rods.map((r) => ({ ...r, kind: "th" as const }))), null, "no ten-thousand block");
});
