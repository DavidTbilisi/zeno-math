// The blocks of a long division to share by hand: the pool of thousands, hundreds, tens and ones on top, a box that changes one
// block for ten of the next place, and the groups below. Drag a block to a group, back to the pool, or onto the change
// box; a tap deals a pool block to the group with the fewest of its kind, or sends a group's block back. Pointer events
// on the window (as the place-value mat does), so a fast tap or a drag off the piece still ends cleanly.
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { PV_COLORS, type MatCounts, type MatKind } from "../math/placeValue";
import { countsValue, dealTo, moveBlock, tradeBlock, type Sharing, type Spot } from "../math/sharing";
import { FONT, INK, svgPoint } from "./ui";

export const BOARD_W = 740;
export const POOL = { x: 0, y: 18, w: 600, h: 128 };
export const TRADE = { x: 612, y: 18, w: 128, h: 128 };
export const GROUPS_Y = 166;
export const GROUP_H = 132;
/** The pool's place columns: thousands, hundreds, tens, ones, left to right. */
export const POOL_COLS = [120, 150, 165, 165];
export const BOARD_H = GROUPS_Y + GROUP_H + 26;

export const KINDS: MatKind[] = ["th", "h", "t", "o"];
/** A block's size and the room it takes in a pile. */
export const SHAPE: Record<MatKind, { w: number; h: number; px: number; py: number }> = {
  th: { w: 32, h: 32, px: 36, py: 33 },
  h: { w: 32, h: 32, px: 35, py: 35 },
  t: { w: 7, h: 52, px: 10, py: 56 },
  o: { w: 12, h: 12, px: 15, py: 15 },
};
export type Box = { x: number; y: number; w: number; h: number };
export const inside = (b: Box, [x, y]: [number, number]) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

/** n blocks of a kind in rows inside a box, shrunk when they wouldn't fit. */
export function pile(kind: MatKind, n: number, box: Box, sh: { px: number; py: number } = SHAPE[kind]): { x: number; y: number; s: number }[] {
  let s = 1;
  for (;;) {
    const cols = Math.max(1, Math.floor(box.w / (sh.px * s)));
    if (Math.ceil(n / cols) * sh.py * s <= box.h || s < 0.2) return Array.from({ length: n }, (_, i) => ({ x: box.x + (i % cols) * sh.px * s, y: box.y + Math.floor(i / cols) * sh.py * s, s }));
    s *= 0.9;
  }
}

export function BlockShape({ kind, x, y, s = 1, onPointerDown }: { kind: MatKind; x: number; y: number; s?: number; onPointerDown?: (e: ReactPointerEvent) => void }) {
  const { w, h } = SHAPE[kind];
  const c = PV_COLORS[kind];
  const style = { cursor: onPointerDown ? "grab" : undefined };
  if (kind === "th") {
    // A cube, not a flat: a front face with its top and side drawn back, so 1000 and 100 tell apart at a glance.
    const [d, f] = [8 * s, (w - 8) * s];
    const face = { fill: c.fill, stroke: c.stroke, strokeWidth: 1.2, strokeLinejoin: "round" as const };
    return (
      <g style={style} onPointerDown={onPointerDown}>
        <polygon points={`${x},${y + d} ${x + d},${y} ${x + d + f},${y} ${x + f},${y + d}`} {...face} />
        <polygon points={`${x + f},${y + d} ${x + d + f},${y} ${x + d + f},${y + f} ${x + f},${y + d + f}`} {...face} fillOpacity={0.7} />
        <rect x={x} y={y + d} width={f} height={f} {...face} />
      </g>
    );
  }
  return <rect x={x} y={y} width={w * s} height={h * s} rx={kind === "h" ? 2 : 1} fill={c.fill} stroke={c.stroke} strokeWidth={1.2} style={style} onPointerDown={onPointerDown} />;
}

export type Drag<S> = { kind: MatKind; from: S; at: [number, number]; start: [number, number] };
export const moved = (d: Drag<unknown> | null): d is Drag<unknown> => !!d && Math.hypot(d.at[0] - d.start[0], d.at[1] - d.start[1]) > 4;

/**
 * Blocks picked up by pointer: `drop` gets where one was let go, or null for a tap. Pointer events on the window, so a
 * fast tap or a drag off the piece still ends cleanly.
 */
export function useBlockDrag<S>(ref: React.RefObject<SVGSVGElement | null>, drop: (kind: MatKind, from: S, at: [number, number] | null) => void) {
  const [drag, setDrag] = useState<Drag<S> | null>(null);
  const latest = useRef(drop);
  latest.current = drop;
  const grab = (kind: MatKind, from: S) => (e: ReactPointerEvent) => {
    if (e.button !== 0 || !ref.current) return;
    e.preventDefault();
    e.stopPropagation();
    const svg = ref.current;
    const start = svgPoint(svg, e);
    let d: Drag<S> = { kind, from, at: start, start };
    setDrag(d);
    const move = (ev: PointerEvent) => {
      d = { ...d, at: svgPoint(svg, ev) };
      setDrag(d);
    };
    const finish = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      setDrag(null);
      if (ev.type === "pointercancel") return;
      const at = svgPoint(svg, ev);
      latest.current(kind, from, Math.hypot(at[0] - start[0], at[1] - start[1]) <= 4 ? null : at);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };
  return { drag, grab };
}

/** The blocks of counts in a box, a column per place; `less` is the block being dragged, which leaves a gap. */
export function blockPiles(c: MatCounts, box: Box, colW: number[], top: number, less: MatKind | null, grab: (k: MatKind) => ((e: ReactPointerEvent) => void) | undefined) {
  let x = box.x + 6;
  return KINDS.map((k, i) => {
    const area = { x, y: box.y + top, w: colW[i] - 8, h: box.h - top - 6 };
    x += colW[i];
    if (c[k] < 1) return null;
    return pile(k, c[k] - (less === k ? 1 : 0), area).map((p, j) => <BlockShape key={`${k}${j}`} kind={k} x={p.x} y={p.y} s={p.s} onPointerDown={grab(k)} />);
  });
}

export const zone = (box: Box, on: boolean, fill: string, dashed = false) => (
  <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill={on ? "#e7f5ff" : fill} stroke={on ? "#1971c2" : "#adb5bd"} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={dashed ? "6 4" : undefined} />
);

/** The pool on top with its place columns and what it is worth, and the box that changes one block for ten. */
export function PoolAndTrade({ pool, hover, less, grab, change }: {
  pool: MatCounts; hover: "pool" | "trade" | null; less: MatKind | null; grab: (k: MatKind) => (e: ReactPointerEvent) => void; change: string;
}) {
  return (
    <>
      <text x={0} y={13} fontSize={14} fontWeight={700} fill={INK}>{countsValue(pool)}</text>
      {zone(POOL, hover === "pool", "#f8f9fa", true)}
      {POOL_COLS.map((cw, i) => {
        const x = POOL.x + POOL_COLS.slice(0, i).reduce((s, v) => s + v, 0);
        return (
          <g key={i} pointerEvents="none">
            {i > 0 && <line x1={x} y1={POOL.y + 6} x2={x} y2={POOL.y + POOL.h - 6} stroke="#dee2e6" strokeWidth={1.5} />}
            <text x={x + cw / 2} y={POOL.y + 15} fontSize={12} fontWeight={700} textAnchor="middle" fill={PV_COLORS[KINDS[i]].stroke}>{[1000, 100, 10, 1][i]}</text>
          </g>
        );
      })}
      {blockPiles(pool, POOL, POOL_COLS, 22, less, grab)}
      {zone(TRADE, hover === "trade", "#fff9db", true)}
      <text x={TRADE.x + TRADE.w / 2} y={TRADE.y + 46} fontSize={22} textAnchor="middle" fill={INK}>1 → 10</text>
      <text x={TRADE.x + TRADE.w / 2} y={TRADE.y + 72} fontSize={12} textAnchor="middle" fill="#495057">{change}</text>
    </>
  );
}

/** The block following the pointer while it is dragged. */
export const Ghost = ({ drag }: { drag: Drag<unknown> | null }) =>
  moved(drag) && (
    <g opacity={0.85} pointerEvents="none">
      <BlockShape kind={drag.kind} x={drag.at[0] - SHAPE[drag.kind].w / 2} y={drag.at[1] - SHAPE[drag.kind].h / 2} />
    </g>
  );

export function SharingBoard({ share, onChange, change, svgRef }: { share: Sharing; onChange: (s: Sharing) => void; change: string; svgRef?: React.RefObject<SVGSVGElement | null> }) {
  const own = useRef<SVGSVGElement>(null);
  const ref = svgRef ?? own;
  const latest = useRef(share);
  latest.current = share;
  const b = share.groups.length;
  const gw = (BOARD_W - (b - 1) * 8) / b;
  const groupBox = (i: number): Box => ({ x: i * (gw + 8), y: GROUPS_Y, w: gw, h: GROUP_H });
  const spotAt = (p: [number, number]): Spot | "trade" | null =>
    inside(TRADE, p) ? "trade" : inside(POOL, p) ? "pool" : (share.groups.map((_, i) => i).find((i) => inside(groupBox(i), p)) ?? null);
  const { drag, grab } = useBlockDrag<Spot>(ref, (kind, from, at) => {
    const s = latest.current;
    const to = at === null ? (from === "pool" ? dealTo(s, kind) : "pool") : spotAt(at);
    const next = to === "trade" ? (from === "pool" ? tradeBlock(s, kind) : null) : to === null ? null : moveBlock(s, kind, from, to);
    if (next) {
      latest.current = next; // a second tap before the board re-renders builds on this one
      onChange(next);
    }
  });
  const hover = moved(drag) ? spotAt(drag.at) : null;
  const less = (from: Spot) => (drag && drag.from === from ? drag.kind : null);

  return (
    <svg ref={ref} width={BOARD_W} height={BOARD_H} viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} fontFamily={FONT} style={{ touchAction: "none" }}>
      <PoolAndTrade pool={share.pool} hover={hover === "pool" || hover === "trade" ? hover : null} less={less("pool")} grab={(k) => grab(k, "pool")} change={change} />
      {share.groups.map((g, i) => {
        const box = groupBox(i);
        return (
          <g key={i}>
            {zone(box, hover === i, "#fff")}
            {blockPiles(g, box, KINDS.map(() => (box.w - 12) / 4), 6, less(i), (k) => grab(k, i))}
            <text x={box.x + box.w / 2} y={GROUPS_Y + GROUP_H + 19} fontSize={15} fontWeight={700} textAnchor="middle" fill="#2f9e44">{countsValue(g)}</text>
          </g>
        );
      })}
      <Ghost drag={drag} />
    </svg>
  );
}
