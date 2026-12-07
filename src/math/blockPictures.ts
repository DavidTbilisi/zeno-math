// Base-ten block pictures loose on the board, split and joined by hand: a double-click changes a block for ten of the
// next place down, and a double-click on ten selected blocks of one place joins them into one of the place above.
// Pure: where the new blocks go, read off the outline rectangle of the old ones (the board glue is blockSplit.ts).
import type { MatKind } from "./placeValue";
import { CUBE_DEPTH } from "./shapes";

export const BLOCK_KINDS: readonly MatKind[] = ["th", "h", "t", "o"];
const DOWN: Partial<Record<MatKind, MatKind>> = { th: "h", h: "t", t: "o" };
const UP: Partial<Record<MatKind, MatKind>> = { h: "th", t: "h", o: "t" };

export type Placed = { kind: MatKind; x: number; y: number };
type Outline = { x: number; y: number; width: number };

/** A block's top-left corner and the width of its ones, from its outline (blockPieces draws that first). */
export function blockAt(kind: MatKind, r: Outline): Placed & { u: number } {
  const u = kind === "th" || kind === "h" ? r.width / 10 : r.width;
  return { kind, x: r.x, y: kind === "th" ? r.y - CUBE_DEPTH * u : r.y, u };
}

/**
 * The ten blocks one block splits into, a little apart so they count as ten: a hundred's tens side by side over the
 * hundred, a ten's ones down the rod, a thousand's hundreds in two rows of five. Null for a one.
 */
export function splitBlock(b: Placed & { u: number }): Placed[] | null {
  const kind = DOWN[b.kind];
  if (!kind) return null;
  const gap = b.u / 3;
  return Array.from({ length: 10 }, (_, i) => {
    if (kind === "t") return { kind, x: b.x + i * (b.u + gap), y: b.y };
    if (kind === "o") return { kind, x: b.x, y: b.y + i * (b.u + gap) };
    const step = 10 * b.u + 2 * gap;
    return { kind, x: b.x + (i % 5) * step, y: b.y + Math.floor(i / 5) * step };
  });
}

/** The block ten of one place join into, where the first of them was; null unless there are exactly ten, all of one place below the thousands. */
export function joinBlocks(blocks: readonly Placed[]): Placed | null {
  const kind = blocks.length === 10 && blocks.every((b) => b.kind === blocks[0].kind) ? UP[blocks[0].kind] : undefined;
  if (!kind) return null;
  return { kind, x: Math.min(...blocks.map((b) => b.x)), y: Math.min(...blocks.map((b) => b.y)) };
}
