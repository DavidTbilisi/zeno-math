// Block shapes: one number, many shapes. Blocks sit in the cells of a grid mat; blocks that touch side to side are one
// shape. Each shape is named from its cells: a line, a rectangle rows × columns, a square, steps (a staircase, k rows
// of k, k − 1, …, 1), or just so many blocks. Every number has its list of shapes to find: a rectangle for each pair of
// factors (12: 1 × 12, 2 × 6, 3 × 4) and steps when it is a triangle number; a prime has only its line. The ones built
// are kept per number, so a learner sees which shapes of 12 they have made so far.
// src/live/BlockShapes.tsx works it by hand; everything here is plain data.
import { shapeKey } from "./growing";

/** A block in grid cell (x, y), x across and y down from the top left, painted colour c (an index). */
export type Block = { id: number; x: number; y: number; c: number };
export type LiveBlockShapes = {
  blocks: Block[];
  /** The id the next block gets. */
  next: number;
  /** The block last put down or moved: its shape is the one the checklist follows. */
  last: number | null;
  /** Per number, the shapes of it built so far (keys from shapeOf). */
  found: Record<string, string[]>;
  /** The number whose shapes the checklist lists: set by touching a shape, or chosen to lay ready shapes out. */
  n: number;
};

export const GRID = { cols: 16, rows: 10 };
export const BLOCK_COLORS = 5;
export const BLOCK_CAP = 100;
export const SHAPE_N: [number, number] = [1, 36];

const row = (n: number, y: number, c: number, id0: number): Block[] => Array.from({ length: n }, (_, i) => ({ id: id0 + i, x: 1 + i, y, c }));
/** Twelve blocks in two rows of six: a rectangle to rearrange into its other shapes. */
export const BLOCKS_START: LiveBlockShapes = { blocks: [...row(6, 1, 0, 0), ...row(6, 2, 0, 6)], next: 12, last: 0, found: { 12: ["2x6"] }, n: 12 };

const at = (x: number, y: number) => `${x},${y}`;

/** The shapes on the mat: blocks joined side to side, each group in the order they were put down. */
export function groups(blocks: Block[]): Block[][] {
  const byCell = new Map(blocks.map((b) => [at(b.x, b.y), b]));
  const seen = new Set<number>();
  const out: Block[][] = [];
  for (const b of blocks) {
    if (seen.has(b.id)) continue;
    const group: Block[] = [];
    const todo = [b];
    seen.add(b.id);
    while (todo.length) {
      const c = todo.pop()!;
      group.push(c);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const d = byCell.get(at(c.x + dx, c.y + dy));
        if (d && !seen.has(d.id)) {
          seen.add(d.id);
          todo.push(d);
        }
      }
    }
    out.push(group.sort((p, q) => p.id - q.id));
  }
  return out;
}

export type ShapeKind = "line" | "rect" | "square" | "steps" | "other";
/** What a group is: its kind, its size across and down, and the key it is ticked off by ("3x4" either way round). */
export type Shape = { n: number; kind: ShapeKind; rows: number; cols: number; key: string | null };

/** k such that 1 + 2 + … + k = n, or 0 when n is not a triangle number. */
export function triangleSide(n: number): number {
  const k = Math.round((Math.sqrt(8 * n + 1) - 1) / 2);
  return k >= 1 && (k * (k + 1)) / 2 === n ? k : 0;
}

/** The staircase of side k, in each of its four turns, as shape keys. */
function stepKeys(k: number): string[] {
  const cells = Array.from({ length: k }, (_, y) => Array.from({ length: k - y }, (_, x) => ({ x, y }))).flat();
  const turns = [(c: { x: number; y: number }) => c, (c: { x: number; y: number }) => ({ x: -c.x, y: c.y }),
    (c: { x: number; y: number }) => ({ x: c.x, y: -c.y }), (c: { x: number; y: number }) => ({ x: -c.x, y: -c.y })];
  return turns.map((t) => shapeKey(cells.map(t)));
}

export function shapeOf(cells: { x: number; y: number }[]): Shape {
  const n = cells.length;
  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  const cols = Math.max(...xs) - Math.min(...xs) + 1;
  const rows = Math.max(...ys) - Math.min(...ys) + 1;
  const [a, b] = [Math.min(rows, cols), Math.max(rows, cols)];
  if (rows * cols === n) return { n, rows, cols, key: `${a}x${b}`, kind: a === b ? "square" : a === 1 ? "line" : "rect" };
  const k = triangleSide(n);
  if (k > 1 && stepKeys(k).includes(shapeKey(cells))) return { n, rows, cols, key: "steps", kind: "steps" };
  return { n, rows, cols, key: null, kind: "other" };
}

/** Every shape n can make: a rectangle for each factor pair, small side first, and steps for a triangle number. */
export function shapesOf(n: number): string[] {
  const out: string[] = [];
  for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push(`${a}x${n / a}`);
  if (n > 2 && triangleSide(n)) out.push("steps");
  return out;
}
/** Prime: more than one block, and its only shape is the line. */
export const isPrime = (n: number) => n > 1 && shapesOf(n).filter((k) => k !== "steps").length === 1;

/** The found list with every shape now on the mat ticked off. */
export function withFound(found: Record<string, string[]>, blocks: Block[]): Record<string, string[]> {
  const out = { ...found };
  for (const g of groups(blocks)) {
    const s = shapeOf(g);
    if (!s.key || s.n < 2) continue;
    const had = out[s.n] ?? [];
    if (!had.includes(s.key)) out[s.n] = [...had, s.key];
  }
  return out;
}

export const inGrid = (x: number, y: number) => x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows;

/** The blocks `ids` moved by (dx, dy) cells, or null when one would leave the grid or land on a block staying put. */
export function moveBlocks(blocks: Block[], ids: number[], dx: number, dy: number): Block[] | null {
  const moving = new Set(ids);
  const stay = new Set(blocks.filter((b) => !moving.has(b.id)).map((b) => at(b.x, b.y)));
  const next = blocks.map((b) => (moving.has(b.id) ? { ...b, x: b.x + dx, y: b.y + dy } : b));
  return next.every((b) => !moving.has(b.id) || (inGrid(b.x, b.y) && !stay.has(at(b.x, b.y)))) ? next : null;
}

/** The first free cell, row by row, for a block put out with a tap; null when the mat is full. */
export function freeCell(blocks: Block[]): { x: number; y: number } | null {
  const taken = new Set(blocks.map((b) => at(b.x, b.y)));
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) if (!taken.has(at(x, y))) return { x, y };
  return null;
}

/** The shape the checklist follows: the one holding the last block touched, else the biggest. */
export function focusGroup(blocks: Block[], last: number | null): Block[] | null {
  const gs = groups(blocks);
  return gs.find((g) => g.some((b) => b.id === last)) ?? gs.sort((p, q) => q.length - p.length)[0] ?? null;
}

/** The cells of a ready shape of n: "AxB" lies B across when it fits the mat, else B down; "steps" is the staircase. */
export function cellsOf(key: string, n: number): { x: number; y: number }[] | null {
  if (key === "steps") {
    const k = triangleSide(n);
    return k ? Array.from({ length: k }, (_, y) => Array.from({ length: k - y }, (_, x) => ({ x, y }))).flat() : null;
  }
  const [a, b] = key.split("x").map(Number);
  const [rows, cols] = b <= GRID.cols && a <= GRID.rows ? [a, b] : [b, a];
  if (rows > GRID.rows || cols > GRID.cols || a * b !== n) return null;
  return Array.from({ length: n }, (_, i) => ({ x: i % cols, y: Math.floor(i / cols) }));
}

/** A ready shape of n put where it fits with a free cell all round (so it stays a shape of its own): the new blocks,
 * ids from `id0`, or null when there is no such room. */
export function placeShape(blocks: Block[], key: string, n: number, id0: number, c: number): Block[] | null {
  const cells = cellsOf(key, n);
  if (!cells) return null;
  const near = new Set(blocks.flatMap((b) => [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => at(b.x + dx, b.y + dy)))));
  for (let y = 0; y < GRID.rows; y++)
    for (let x = 0; x < GRID.cols; x++) {
      const put = cells.map((p) => ({ x: x + p.x, y: y + p.y }));
      if (put.every((p) => inGrid(p.x, p.y) && !near.has(at(p.x, p.y)))) return put.map((p, i) => ({ id: id0 + i, ...p, c }));
    }
  return null;
}
