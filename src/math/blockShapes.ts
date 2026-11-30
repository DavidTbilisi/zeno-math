// Block shapes: one number, many shapes. Blocks sit in the cells of a grid mat; blocks that touch side to side are one
// shape. A shape turned or flipped is the same shape, so each has one key whichever way it lies. Each is named from its
// cells: a line, a rectangle rows × columns, a square, steps (a staircase, k rows of k, k − 1, …, 1), a letter for the
// shapes of 4 and 5 blocks (T, L, S; F, N, P, …), or just so many blocks. Every number has its shapes to find: a
// rectangle for each pair of factors (12: 1 × 12, 2 × 6, 3 × 4), steps when it is a triangle number, and every shape at
// all up to 8 blocks (4 make 5, 5 make 12, 6 make 35); a prime has only one rectangle, its line. The ones built are kept
// per number, so a learner sees which shapes of 12 they have made so far.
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

type Cell = { x: number; y: number };
/** The eight ways to lay a shape down: four turns, each also flipped. */
const LAYS: ((c: Cell) => Cell)[] = [
  (c) => ({ x: c.x, y: c.y }), (c) => ({ x: -c.y, y: c.x }), (c) => ({ x: -c.x, y: -c.y }), (c) => ({ x: c.y, y: -c.x }),
  (c) => ({ x: -c.x, y: c.y }), (c) => ({ x: c.y, y: c.x }), (c) => ({ x: c.x, y: -c.y }), (c) => ({ x: -c.y, y: -c.x }),
];
/** One key for a shape however it is turned, flipped or placed: the smallest of its eight lay-downs. */
export const canon = (cells: Cell[]) => LAYS.map((t) => shapeKey(cells.map(t))).sort()[0];
export const cellsFromKey = (key: string): Cell[] => key.split(";").map((p) => p.split(",").map(Number)).map(([x, y]) => ({ x, y }));
const art = (rows: string): Cell[] => rows.split("/").flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "#" ? [{ x, y }] : [])));
const staircase = (k: number): Cell[] => Array.from({ length: k }, (_, y) => Array.from({ length: k - y }, (_, x) => ({ x, y }))).flat();

/** The letter names of the shapes of 4 and of 5 blocks (the line and the square are named as rectangles). */
const NAMED: Record<string, string> = Object.fromEntries(Object.entries({
  T: "###/.#.", L: "#./#./##", S: ".##/##.",
  F: ".##/##./.#.", L5: "#./#./#./##", N: "##../.###", P: "##/##/#.", T5: "###/.#./.#.", U: "#.#/###", V: "#../#../###",
  W: "#../##./.##", X: ".#./###/.#.", Y: ".#../####", Z: "##./.#./.##",
}).map(([name, rows]) => [canon(art(rows)), name[0]]));

/** Every shape that many blocks can make, as keys: counted for n up to POLY_MAX (8 blocks make 369), else null. */
export const POLY_MAX = 8;
const polyCache: string[][] = [[], [canon([{ x: 0, y: 0 }])]];
export function polyominoes(n: number): string[] | null {
  if (n < 1 || n > POLY_MAX) return null;
  for (let k = polyCache.length; k <= n; k++) {
    const next = new Set<string>();
    for (const key of polyCache[k - 1]) {
      const cells = cellsFromKey(key);
      const taken = new Set(cells.map((c) => at(c.x, c.y)));
      for (const c of cells)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!taken.has(at(c.x + dx, c.y + dy))) next.add(canon([...cells, { x: c.x + dx, y: c.y + dy }]));
    }
    polyCache.push([...next].sort());
  }
  return polyCache[n];
}

export type ShapeKind = "line" | "rect" | "square" | "steps" | "named" | "other";
/** What a group is: its kind, its size across and down, its key (the same turned or flipped) and its letter, if any. */
export type Shape = { n: number; kind: ShapeKind; rows: number; cols: number; key: string; name?: string };

/** k such that 1 + 2 + … + k = n, or 0 when n is not a triangle number. */
export function triangleSide(n: number): number {
  const k = Math.round((Math.sqrt(8 * n + 1) - 1) / 2);
  return k >= 1 && (k * (k + 1)) / 2 === n ? k : 0;
}

export function shapeOf(cells: Cell[]): Shape {
  const n = cells.length;
  const cols = Math.max(...cells.map((c) => c.x)) - Math.min(...cells.map((c) => c.x)) + 1;
  const rows = Math.max(...cells.map((c) => c.y)) - Math.min(...cells.map((c) => c.y)) + 1;
  const key = canon(cells);
  if (rows * cols === n) return { n, rows, cols, key, kind: rows === cols ? "square" : rows === 1 || cols === 1 ? "line" : "rect" };
  const k = triangleSide(n);
  if (k > 1 && key === canon(staircase(k))) return { n, rows, cols, key, kind: "steps" };
  return NAMED[key] ? { n, rows, cols, key, kind: "named", name: NAMED[key] } : { n, rows, cols, key, kind: "other" };
}

/** A chip under the mat: a rectangle a × b (a ≤ b), steps, or another shape drawn as its picture. */
export type Chip = { key: string; rect?: [number, number]; steps?: boolean; name?: string };
/** Rectangles for every factor pair, small side first, then steps for a triangle number, then (for 3 to 6 blocks) every
 * other shape too, few enough to show as pictures. */
export function shapesOf(n: number): Chip[] {
  const out: Chip[] = [];
  for (let a = 1; a * a <= n; a++) if (n % a === 0) out.push({ key: canon(rectCells(a, n / a)), rect: [a, n / a] });
  if (n > 2 && triangleSide(n)) out.push({ key: canon(staircase(triangleSide(n))), steps: true });
  if (n >= 3 && n <= 6) {
    const have = new Set(out.map((c) => c.key));
    for (const key of polyominoes(n)!) if (!have.has(key)) out.push({ key, name: NAMED[key] });
  }
  return out;
}
const rectCells = (a: number, b: number): Cell[] => Array.from({ length: a * b }, (_, i) => ({ x: i % b, y: Math.floor(i / b) }));
/** Prime: more than one block, and its only rectangle is the line. */
export const isPrime = (n: number) => n > 1 && shapesOf(n).filter((c) => c.rect).length === 1;

/** The found list with every shape now on the mat ticked off. */
export function withFound(found: Record<string, string[]>, blocks: Block[]): Record<string, string[]> {
  const out = { ...found };
  for (const g of groups(blocks)) {
    const s = shapeOf(g);
    if (s.n < 2) continue;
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

/** The cells of a ready shape, lying wider than tall when it fits the mat that way; null when it can't fit at all. */
export function cellsOf(key: string): Cell[] | null {
  const cells = cellsFromKey(key);
  const size = (cs: Cell[]) => [Math.max(...cs.map((c) => c.x)) + 1, Math.max(...cs.map((c) => c.y)) + 1];
  const lays = [cells, cells.map((c) => ({ x: c.y, y: c.x }))].filter((cs) => size(cs)[0] <= GRID.cols && size(cs)[1] <= GRID.rows);
  return lays.find((cs) => size(cs)[0] >= size(cs)[1]) ?? lays[0] ?? null;
}

/** The blocks `ids` turned a quarter clockwise or flipped left to right, in the same corner of the mat (pushed back
 * on where an edge is in the way); null when they would land on other blocks. */
export function turnBlocks(blocks: Block[], ids: number[], how: "turn" | "flip"): Block[] | null {
  const moving = new Set(ids);
  const mine = blocks.filter((b) => moving.has(b.id));
  if (!mine.length) return null;
  const t = (b: Block) => (how === "turn" ? { x: -b.y, y: b.x } : { x: -b.x, y: b.y });
  const turned = mine.map(t);
  const [x0, y0] = [Math.min(...mine.map((b) => b.x)), Math.min(...mine.map((b) => b.y))];
  const [tx, ty] = [Math.min(...turned.map((c) => c.x)), Math.min(...turned.map((c) => c.y))];
  const [w, h] = [Math.max(...turned.map((c) => c.x)) - tx + 1, Math.max(...turned.map((c) => c.y)) - ty + 1];
  if (w > GRID.cols || h > GRID.rows) return null;
  const [ox, oy] = [Math.min(x0, GRID.cols - w) - tx, Math.min(y0, GRID.rows - h) - ty];
  const to = new Map(mine.map((b, i) => [b.id, { x: turned[i].x + ox, y: turned[i].y + oy }]));
  const stay = new Set(blocks.filter((b) => !moving.has(b.id)).map((b) => at(b.x, b.y)));
  if ([...to.values()].some((c) => stay.has(at(c.x, c.y)))) return null;
  return blocks.map((b) => (to.has(b.id) ? { ...b, ...to.get(b.id)! } : b));
}

/** A ready shape of n put where it fits with a free cell all round (so it stays a shape of its own): the new blocks,
 * ids from `id0`, or null when there is no such room. */
export function placeShape(blocks: Block[], key: string, id0: number, c: number): Block[] | null {
  const cells = cellsOf(key);
  return cells && putApart(blocks, cells.map((p) => ({ ...p, c })), id0);
}

/** A copy of the blocks `ids`, the same way round and the same colours, put apart from the others like a ready shape. */
export function copyBlocks(blocks: Block[], ids: number[], id0: number): Block[] | null {
  const mine = blocks.filter((b) => ids.includes(b.id));
  if (!mine.length) return null;
  const [x0, y0] = [Math.min(...mine.map((b) => b.x)), Math.min(...mine.map((b) => b.y))];
  return putApart(blocks, mine.map((b) => ({ x: b.x - x0, y: b.y - y0, c: b.c })), id0);
}

/** Cells laid out at the first place, row by row, with a free cell all round them; null when there is no such room. */
function putApart(blocks: Block[], cells: { x: number; y: number; c: number }[], id0: number): Block[] | null {
  const near = new Set(blocks.flatMap((b) => [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => at(b.x + dx, b.y + dy)))));
  for (let y = 0; y < GRID.rows; y++)
    for (let x = 0; x < GRID.cols; x++) {
      const put = cells.map((p) => ({ ...p, x: x + p.x, y: y + p.y }));
      if (put.every((p) => inGrid(p.x, p.y) && !near.has(at(p.x, p.y)))) return put.map((p, i) => ({ id: id0 + i, ...p }));
    }
  return null;
}

const START_BLOCKS = [...row(6, 1, 0, 0), ...row(6, 2, 0, 6)];
/** Twelve blocks in two rows of six: a rectangle to rearrange into its other shapes. */
export const BLOCKS_START: LiveBlockShapes = { blocks: START_BLOCKS, next: 12, last: 0, found: withFound({}, START_BLOCKS), n: 12 };
