// Block shapes worked by hand (src/math/blockShapes.ts): drag blocks out of the colour tray onto a grid mat (or tap the
// tray for one), drag a block to move it, tap a block to pick up its whole shape, drag round empty mat to pick several,
// and drag blocks off the mat to the left (or into the bin) to take them away. Blocks snap to the grid's cells and a
// move that would land on another block is not made. A picked shape gets three round handles beside it: ↻ turns it a
// quarter, ⇋ flips it, ⧉ copies it. Each shape is named under it; under the mat, the shapes the number of the last one touched (or
// the one chosen on the wheel) can make, ticked off as they are built; tapping one lays that shape out ready made.
import { useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  BLOCK_CAP, BLOCK_COLORS, cellsOf, focusGroup, freeCell, GRID, groups, inGrid, isPrime, moveBlocks, placeShape, polyominoes, SHAPE_N,
  copyBlocks, shapeOf, shapesOf, triangleSide, turnBlocks, withFound, type Block, type Chip, type LiveBlockShapes,
} from "../math/blockShapes";
import { Bin, BLUE, GREEN, keyTap, MUTED, NumBox, Pill, RED, useDrag, wrapWords, type DragAt } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 640;
const S = 30;
const MAT = { x: 130, y: 16, w: GRID.cols * S, h: GRID.rows * S };
const TX = 52;
const TRAY_Y = (c: number) => MAT.y + 24 + c * 44;
const BIN = { x: 14, y: MAT.y + MAT.h - 70, w: 96, h: 66 };
const SAY_Y = MAT.y + MAT.h + 14;
const COLORS = [
  { fill: "#a5d8ff", stroke: "#1971c2" },
  { fill: "#b2f2bb", stroke: "#2f9e44" },
  { fill: "#ffd8a8", stroke: "#e8590c" },
  { fill: "#d0bfff", stroke: "#6741d9" },
  { fill: "#ffc9c9", stroke: "#e03131" },
];

/** What a press took hold of: blocks on the mat, a block from the tray, or a box drawn round empty mat. */
type Grip = { from: "mat"; ids: number[] } | { from: "tray"; c: number } | { from: "box" };
type Drag = DragAt<Grip>;

const cellX = (x: number) => MAT.x + x * S;
const cellY = (y: number) => MAT.y + y * S;
const cellAt = (px: number, py: number) => ({ x: Math.floor((px - MAT.x) / S), y: Math.floor((py - MAT.y) / S) });

const M = 8;
/** A round handle beside a picked shape. */
function Handle({ x, y, glyph, title, onTap }: { x: number; y: number; glyph: string; title: string; onTap: () => void }) {
  return (
    <g role="button" tabIndex={0} aria-label={title} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()} onClick={onTap}
      onKeyDown={(e) => keyTap(e, onTap)}>
      <title>{title}</title>
      <circle cx={x} cy={y} r={13} fill="#fff" stroke={BLUE} strokeWidth={1.5} />
      <text x={x} y={y + 6} fontSize={17} fontWeight={700} textAnchor="middle" fill={BLUE} pointerEvents="none">{glyph}</text>
    </g>
  );
}

/** A chip for a shape that is not a rectangle: its picture in small blocks, and its letter. */
function PictureChip({ x, y, w, chip, ok, title, onTap }: { x: number; y: number; w: number; chip: Chip; ok: boolean; title: string; onTap: () => void }) {
  const cells = cellsOf(chip.key) ?? [];
  const rows = Math.max(...cells.map((c) => c.y)) + 1;
  const top = y + (40 - rows * M) / 2;
  return (
    <g role="button" tabIndex={0} aria-label={title} aria-pressed={ok} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
      onClick={onTap} onKeyDown={(e) => keyTap(e, onTap)}>
      <title>{title}</title>
      <rect x={x} y={y} width={w} height={40} rx={10} fill={ok ? "#d0ebff" : "#fff"} stroke={ok ? BLUE : "#adb5bd"} strokeWidth={ok ? 2 : 1} />
      {cells.map((c, i) => <rect key={i} x={x + 8 + c.x * M} y={top + c.y * M} width={M - 1} height={M - 1} rx={1.5} fill={ok ? BLUE : "#868e96"} />)}
      {chip.name && <text x={x + w - 12} y={y + 26} fontSize={15} fontWeight={700} textAnchor="middle" fill={ok ? BLUE : INK} pointerEvents="none">{chip.name}</text>}
    </g>
  );
}

function Cube({ x, y, c, ring, faint }: { x: number; y: number; c: number; ring?: string; faint?: boolean }) {
  const col = COLORS[c % COLORS.length];
  return (
    <g opacity={faint ? 0.3 : 1} pointerEvents="none">
      <rect x={x + 1.5} y={y + 1.5} width={S - 3} height={S - 3} rx={4} fill={col.fill} stroke={ring ?? col.stroke} strokeWidth={ring ? 3 : 1.5} />
      <rect x={x + 6} y={y + 6} width={8} height={8} rx={2} fill="#fff" opacity={0.5} />
    </g>
  );
}

export function BlockShapes({ state, set, w: words, svgRef }: PieceProps<"blockShapes">) {
  const w = words.blockShapes;
  const { blocks, n } = state;
  const [picked, setPicked] = useState<number[]>([]);

  /** New blocks on the mat: the shapes now on it are ticked off, and the checklist follows the shape last touched. */
  const put = (next: Block[], patch: Partial<LiveBlockShapes> = {}) => {
    const last = patch.last === undefined ? state.last : patch.last;
    const size = focusGroup(next, last)?.length;
    set({ ...state, ...patch, blocks: next, found: withFound(state.found, next), n: last !== null && size ? size : n });
  };
  const addOne = (c: number) => {
    const f = blocks.length < BLOCK_CAP && freeCell(blocks);
    if (f) put([...blocks, { id: state.next, ...f, c }], { next: state.next + 1, last: state.next });
  };
  /** A ready shape of n, laid out apart from the others in the next colour. */
  const lay = (key: string) => {
    const ready = blocks.length + n <= BLOCK_CAP && placeShape(blocks, key, state.next, groups(blocks).length % BLOCK_COLORS);
    if (ready) put([...blocks, ...ready], { next: state.next + n, last: state.next });
  };

  const shift = (d: Drag) => ({ dx: Math.round((d.x - d.x0) / S), dy: Math.round((d.y - d.y0) / S) });
  const offMat = (d: Drag) => d.x < MAT.x - 4;
  const boxOf = (d: Drag) => ({ x: Math.min(d.x0, d.x), y: Math.min(d.y0, d.y), w: Math.abs(d.x - d.x0), h: Math.abs(d.y - d.y0) });
  const inBox = (b: Block, r: { x: number; y: number; w: number; h: number }) =>
    cellX(b.x) + S / 2 >= r.x && cellX(b.x) + S / 2 <= r.x + r.w && cellY(b.y) + S / 2 >= r.y && cellY(b.y) + S / 2 <= r.y + r.h;

  const { drag, begin, svgProps } = useDrag<Grip>((d) => {
    if (d.from === "box") return setPicked(d.moved ? blocks.filter((b) => inBox(b, boxOf(d))).map((b) => b.id) : []);
    if (d.from === "tray") {
      if (!d.moved) return addOne(d.c);
      const cell = cellAt(d.x, d.y);
      if (!inGrid(cell.x, cell.y) || blocks.some((b) => b.x === cell.x && b.y === cell.y) || blocks.length >= BLOCK_CAP) return;
      return put([...blocks, { id: state.next, ...cell, c: d.c }], { next: state.next + 1, last: state.next });
    }
    // A tap picks up the whole shape the block is in; a drag off to the left takes the blocks away.
    if (!d.moved) {
      const group = groups(blocks).find((g) => g.some((k) => k.id === d.ids[0])) ?? [];
      setPicked(group.map((k) => k.id));
      return set({ ...state, last: d.ids[0], n: group.length || n });
    }
    if (offMat(d)) {
      setPicked([]);
      return put(blocks.filter((b) => !d.ids.includes(b.id)), { last: null });
    }
    const { dx, dy } = shift(d);
    const next = moveBlocks(blocks, d.ids, dx, dy);
    if (next) put(next, { last: d.ids[0] });
  });
  /** Turn or flip the picked blocks where they lie; nothing happens when they would land on others. */
  const turn = (how: "turn" | "flip") => {
    const next = turnBlocks(blocks, picked, how);
    if (next) put(next, { last: picked[0] });
  };
  /** A copy of the picked blocks, put apart from the rest and picked in their place, ready to drag. */
  const duplicate = () => {
    const copy = blocks.length + picked.length <= BLOCK_CAP && copyBlocks(blocks, picked, state.next);
    if (!copy) return;
    put([...blocks, ...copy], { next: state.next + copy.length, last: state.next });
    setPicked(copy.map((b) => b.id));
  };
  const pressBlock = (e: ReactPointerEvent, b: Block) => begin(e, { from: "mat", ids: picked.includes(b.id) ? picked : [b.id] });

  // While blocks are dragged: where they would land, and whether they can.
  const box = drag?.from === "box" && drag.moved ? boxOf(drag) : null;
  const flying = drag?.from === "mat" && drag.moved ? drag.ids : [];
  const { dx, dy } = drag?.moved ? shift(drag) : { dx: 0, dy: 0 };
  const landing = flying.length && drag && !offMat(drag) ? moveBlocks(blocks, flying, dx, dy) : null;
  const trayCell = drag?.from === "tray" && drag.moved ? cellAt(drag.x, drag.y) : null;
  const trayOk = !!trayCell && inGrid(trayCell.x, trayCell.y) && !blocks.some((b) => b.x === trayCell.x && b.y === trayCell.y);
  const sel = new Set(box ? blocks.filter((b) => inBox(b, box)).map((b) => b.id) : picked);

  // The words: each shape named under it, then the checklist for the number chosen or last touched.
  const shapes = groups(blocks).map((g) => ({ g, s: shapeOf(g) }));
  const nameOf = (s: ReturnType<typeof shapeOf>) => fill(w.kinds[s.kind], { n: s.n, r: s.rows, c: s.cols, s: s.name ?? "" });
  const all = shapesOf(n);
  // What is on the mat counts too: blocks can come back by undo, not only by hand.
  const got = withFound(state.found, blocks)[n] ?? [];
  const chipName = (c: Chip) => (c.rect ? c.rect.join(" × ") : c.steps ? w.steps : c.name ? fill(w.named, { s: c.name }) : fill(w.kinds.other, { n }));
  // Only the rectangles that fit on the mat count; the rest show greyed. Up to 8 blocks every shape at all is counted.
  const rects = all.filter((c) => c.rect && cellsOf(c.key));
  const kRect = rects.filter((c) => got.includes(c.key)).length;
  const every = n > 1 ? polyominoes(n) : null;
  const facts = n === 1 ? [w.one]
    : [isPrime(n) ? fill(w.prime, { n }) : fill(w.rectsFound, { k: kRect, t: rects.length }),
      ...(every ? [got.length >= every.length ? fill(w.allFound, { n, t: every.length }) : fill(w.allShapes, { k: got.length, t: every.length })] : []),
      ...(Number.isInteger(Math.sqrt(n)) ? [fill(w.squareNum, { n })] : []), ...(n > 2 && triangleSide(n) ? [fill(w.triangleNum, { n })] : [])];
  // The chips, row after row: each lays its shape out when tapped. Rectangles and steps are words, other shapes pictures.
  const chips: { c: Chip; x: number; y: number; w: number }[] = [];
  let cx = 24;
  let cy = SAY_Y + 52;
  for (const c of all) {
    const pic = !c.rect && !c.steps;
    const cw = pic ? Math.max(...(cellsOf(c.key) ?? []).map((p) => p.x)) * M + M + (c.name ? 36 : 16) : chipName(c).length * 10 + 40;
    if (cx + cw > W - 24) [cx, cy] = [24, cy + 48];
    chips.push({ c, x: cx, y: cy, w: cw });
    cx += cw + 8;
  }
  const factsY = cy + 58;
  const factLines = wrapWords(facts.join(" "), 70);
  const hintLines = wrapWords(w.hint, 78);
  const hintY = factsY + factLines.length * 20 + 8;
  const H = hintY + hintLines.length * 20 + 8;
  const label = `${fill(w.shapesOf, { n })} ${all.map((c) => `${got.includes(c.key) ? "✓" : "○"} ${chipName(c)}`).join(", ")}. ${facts.join(" ")}`;
  // The handles for the picked blocks: beside them on the right, or on the left near the mat's right edge.
  const pickedBlocks = drag?.moved ? [] : blocks.filter((b) => picked.includes(b.id));
  const hx = pickedBlocks.length ? Math.max(...pickedBlocks.map((b) => cellX(b.x))) + S + 19 : 0;
  const handleX = hx + 13 > MAT.x + MAT.w ? Math.min(...pickedBlocks.map((b) => cellX(b.x))) - 19 : hx;
  const handleY = pickedBlocks.length ? Math.min(...pickedBlocks.map((b) => cellY(b.y))) + 14 : 0;
  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />

      {/* The mat: a grid of cells; drag round empty mat to pick several blocks up. */}
      <rect x={MAT.x} y={MAT.y} width={MAT.w} height={MAT.h} rx={8} fill="#f8f9fa" stroke="#dee2e6" onPointerDown={(e) => begin(e, { from: "box" })}
        role="group" aria-label={w.mat} style={{ cursor: "crosshair" }} />
      <path d={[...Array.from({ length: GRID.cols - 1 }, (_, i) => `M${cellX(i + 1)} ${MAT.y}v${MAT.h}`), ...Array.from({ length: GRID.rows - 1 }, (_, i) => `M${MAT.x} ${cellY(i + 1)}h${MAT.w}`)].join("")}
        stroke="#e9ecef" pointerEvents="none" />

      {blocks.map((b) => (
        <g key={b.id} role="button" aria-label={fill(w.block, { x: b.x + 1, y: b.y + 1 })} style={{ cursor: "grab" }} onPointerDown={(e) => pressBlock(e, b)}>
          <rect x={cellX(b.x)} y={cellY(b.y)} width={S} height={S} fill="transparent" />
          <Cube x={cellX(b.x)} y={cellY(b.y)} c={b.c} ring={sel.has(b.id) ? BLUE : undefined} faint={flying.includes(b.id)} />
        </g>
      ))}
      {shapes.map(({ g, s }) => {
        const xs = g.map((b) => b.x);
        const bottom = Math.max(...g.map((b) => b.y));
        const cx = (cellX(Math.min(...xs)) + cellX(Math.max(...xs)) + S) / 2;
        return g.length > 1 && bottom + 1 < GRID.rows && !flying.some((id) => g.some((b) => b.id === id)) ? (
          <text key={g[0].id} x={cx} y={cellY(bottom + 1) + 17} fontSize={13} fontWeight={600} textAnchor="middle"
            fill={s.kind === "other" ? MUTED : INK} stroke="#fff" strokeWidth={4} paintOrder="stroke" pointerEvents="none">{nameOf(s)}</text>
        ) : null;
      })}

      {pickedBlocks.length > 0 && (
        <>
          <Handle x={handleX} y={handleY} glyph="↻" title={w.turn} onTap={() => turn("turn")} />
          <Handle x={handleX} y={handleY + 32} glyph="⇋" title={w.flip} onTap={() => turn("flip")} />
          <Handle x={handleX} y={handleY + 64} glyph="⧉" title={w.duplicate} onTap={duplicate} />
        </>
      )}

      {/* Where dragged blocks would land: outlined green, or red when they can't. */}
      {flying.length > 0 && drag && !offMat(drag) && blocks.filter((b) => flying.includes(b.id)).map((b) => (
        <rect key={`to${b.id}`} x={cellX(b.x + dx) + 1} y={cellY(b.y + dy) + 1} width={S - 2} height={S - 2} rx={4} fill="none"
          stroke={landing ? GREEN : RED} strokeWidth={2} strokeDasharray="4 3" pointerEvents="none" />
      ))}
      {flying.length > 0 && drag && blocks.filter((b) => flying.includes(b.id)).map((b) => (
        <Cube key={`fly${b.id}`} x={cellX(b.x) + drag.x - drag.x0} y={cellY(b.y) + drag.y - drag.y0} c={b.c} />
      ))}
      {trayCell && drag?.from === "tray" && (
        <>
          {inGrid(trayCell.x, trayCell.y) && <rect x={cellX(trayCell.x) + 1} y={cellY(trayCell.y) + 1} width={S - 2} height={S - 2} rx={4} fill="none"
            stroke={trayOk ? GREEN : RED} strokeWidth={2} strokeDasharray="4 3" pointerEvents="none" />}
          <Cube x={drag.x - S / 2} y={drag.y - S / 2} c={drag.c} />
        </>
      )}
      {box && <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#1971c214" stroke={BLUE} strokeDasharray="5 4" pointerEvents="none" />}

      {/* The tray: a pile of each colour to drag a block from, or tap for one. */}
      {Array.from({ length: BLOCK_COLORS }, (_, c) => (
        <g key={c} role="button" tabIndex={0} aria-label={w.tray} opacity={blocks.length >= BLOCK_CAP ? 0.35 : 1} style={{ cursor: "grab" }}
          onPointerDown={(e) => blocks.length < BLOCK_CAP && begin(e, { from: "tray", c })} onKeyDown={(e) => keyTap(e, () => addOne(c))}>
          <title>{w.tray}</title>
          {/* The cubes let presses through, so the pile needs a face of its own to be pressed. */}
          <rect x={TX - S / 2 - 10} y={TRAY_Y(c) - S / 2 - 4} width={S + 16} height={S + 10} fill="transparent" />
          {[2, 1, 0].map((k) => <Cube key={k} x={TX - S / 2 - 3 * k} y={TRAY_Y(c) - S / 2 + 3 * k} c={c} />)}
        </g>
      ))}
      <Bin x={BIN.x} y={BIN.y} w={BIN.w} h={BIN.h} hot={!!drag && drag.from === "mat" && drag.moved && offMat(drag)} label={w.bin} title={w.binTitle}
        onTap={() => { setPicked([]); set({ ...state, blocks: [], last: null }); }} />

      {/* The checklist: the number chosen (or last touched) and every shape it can make, ticked when built; tap one to lay it out. */}
      <NumBox x={24} y={SAY_Y} w={70} h={44} value={n} min={SHAPE_N[0]} max={SHAPE_N[1]} label={w.number}
        onChange={(v) => set({ ...state, n: v, last: null })} />
      <text x={108} y={SAY_Y + 20} fontSize={17} fontWeight={700} fill={INK}>{fill(w.shapesOf, { n })}</text>
      <text x={108} y={SAY_Y + 40} fontSize={13} fill={MUTED}>{w.layHint}</text>
      {chips.map(({ c, x, y, w: cw }) => {
        const ok = got.includes(c.key);
        const title = fill(w.lay, { s: chipName(c) });
        return c.rect || c.steps ? (
          <Pill key={c.key} x={x} y={y + 4} w={cw} h={32} size={16} text={`${ok ? "✓ " : ""}${chipName(c)}`} on={ok}
            disabled={!cellsOf(c.key) || blocks.length + n > BLOCK_CAP} title={title} onTap={() => lay(c.key)} />
        ) : (
          <PictureChip key={c.key} x={x} y={y} w={cw} chip={c} ok={ok} title={title} onTap={() => lay(c.key)} />
        );
      })}
      {factLines.map((l, i) => (
        <text key={i} x={24} y={factsY + i * 20} fontSize={15} fill={isPrime(n) ? RED : INK}>{l}</text>
      ))}
      {hintLines.map((l, i) => (
        <text key={i} x={24} y={hintY + i * 20} fontSize={13} fill={MUTED}>{l}</text>
      ))}
    </svg>
  );
}
