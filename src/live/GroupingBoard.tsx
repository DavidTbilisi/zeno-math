// The blocks of a long division to group by hand: the pool and the change box as in sharing, and below them one lot to
// fill with b blocks of a place and the lots made so far, a column per place. Drag a pool block onto the lot to fill it
// in one go, or tap blocks to count them in one at a time; a full lot closes into a counter. Tap a block in the lot,
// or a counter, to send it back to the pool.
import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { PV_COLORS, type MatKind } from "../math/placeValue";
import { countsValue } from "../math/sharing";
import { breakLot, emptyLot, fillLot, tradeGroupBlock, type Grouping } from "../math/grouping";
import { BlockShape, BOARD_H, BOARD_W, GROUP_H, GROUPS_Y, Ghost, inside, KINDS, moved, pile, POOL, PoolAndTrade, TRADE, useBlockDrag, zone, type Box } from "./SharingBoard";
import { fill, FONT, INK } from "./ui";

type Spot = "pool" | "open" | "lots";
const LOT: Box = { x: 0, y: GROUPS_Y, w: 250, h: GROUP_H };
const LOTS: Box = { x: 262, y: GROUPS_Y, w: BOARD_W - 262, h: GROUP_H };
const TOKEN = { w: 30, h: 20, px: 34, py: 24 };

/** A full lot: b blocks of one place, shown as one counter in the place's colour. */
function Token({ kind, b, x, y, s = 1, onPointerDown }: { kind: MatKind; b: number; x: number; y: number; s?: number; onPointerDown?: (e: ReactPointerEvent) => void }) {
  const c = PV_COLORS[kind];
  return (
    <g style={{ cursor: onPointerDown ? "grab" : undefined }} onPointerDown={onPointerDown}>
      <rect x={x} y={y} width={TOKEN.w * s} height={TOKEN.h * s} rx={5 * s} fill={c.fill} stroke={c.stroke} strokeWidth={1.5} />
      <text x={x + (TOKEN.w * s) / 2} y={y + TOKEN.h * s * 0.72} fontSize={12 * s} fontWeight={700} textAnchor="middle" fill={INK} pointerEvents="none">{b}</text>
    </g>
  );
}

export function GroupingBoard({ lots: g, b, onChange, change, lotOf, made }: {
  lots: Grouping; b: number; onChange: (g: Grouping) => void; change: string; lotOf: string; made: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const latest = useRef(g);
  latest.current = g;
  const spotAt = (p: [number, number]): Spot | "trade" | null =>
    inside(TRADE, p) ? "trade" : inside(POOL, p) ? "pool" : inside(LOT, p) || inside(LOTS, p) ? "open" : null;
  const { drag, grab } = useBlockDrag<Spot>(ref, (kind, from, at) => {
    const s = latest.current;
    const to = at === null ? (from === "pool" ? "open" : "pool") : spotAt(at);
    const next =
      from === "pool"
        ? to === "trade" ? tradeGroupBlock(s, kind) : to === "open" ? fillLot(s, kind, b, at !== null) : null
        : to !== "pool" ? null : from === "open" ? emptyLot(s, false) : breakLot(s, kind, b);
    if (next) {
      latest.current = next; // a second tap before the board re-renders builds on this one
      onChange(next);
    }
  });
  const hover = moved(drag) ? spotAt(drag.at) : null;
  const colW = (LOTS.w - 12) / 4;
  const open = g.open;

  return (
    <svg ref={ref} width={BOARD_W} height={BOARD_H} viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} fontFamily={FONT} style={{ touchAction: "none" }}>
      <PoolAndTrade pool={g.pool} hover={hover === "pool" || hover === "trade" ? hover : null} less={drag?.from === "pool" ? drag.kind : null}
        grab={(k) => grab(k, "pool")} change={change} />
      {zone(LOT, hover === "open", "#fff")}
      <text x={LOT.x + 8} y={LOT.y + 17} fontSize={13} fontWeight={700} fill={INK}>{fill(lotOf, { b })}</text>
      {open && pile(open.kind, open.n - (drag?.from === "open" ? 1 : 0), { x: LOT.x + 8, y: LOT.y + 26, w: LOT.w - 16, h: LOT.h - 32 }).map((p, j) => (
        <BlockShape key={j} kind={open.kind} x={p.x} y={p.y} s={p.s} onPointerDown={grab(open.kind, "open")} />
      ))}
      <text x={LOT.x + LOT.w / 2} y={GROUPS_Y + GROUP_H + 19} fontSize={15} fontWeight={700} textAnchor="middle" fill="#495057">{open ? open.n : 0} / {b}</text>
      {zone(LOTS, hover === "open", "#fff")}
      <text x={LOTS.x + 8} y={LOTS.y + 17} fontSize={13} fontWeight={700} fill={INK}>{made}</text>
      {KINDS.map((k, i) => {
        const x = LOTS.x + 6 + i * colW;
        const n = g.lots[k] - (drag?.from === "lots" && drag.kind === k ? 1 : 0);
        return (
          <g key={k}>
            <text x={x + colW / 2} y={LOTS.y + 34} fontSize={12} fontWeight={700} textAnchor="middle" fill={PV_COLORS[k].stroke} pointerEvents="none">{[1000, 100, 10, 1][i]}</text>
            {pile(k, n, { x: x + 4, y: LOTS.y + 40, w: colW - 8, h: LOTS.h - 46 }, TOKEN).map((p, j) => (
              <Token key={j} kind={k} b={b} x={p.x} y={p.y} s={p.s} onPointerDown={grab(k, "lots")} />
            ))}
          </g>
        );
      })}
      <text x={LOTS.x + LOTS.w / 2} y={GROUPS_Y + GROUP_H + 19} fontSize={15} fontWeight={700} textAnchor="middle" fill="#2f9e44">{countsValue(g.lots)}</text>
      {drag?.from === "lots" ? (
        moved(drag) && <g opacity={0.85} pointerEvents="none"><Token kind={drag.kind} b={b} x={drag.at[0] - TOKEN.w / 2} y={drag.at[1] - TOKEN.h / 2} /></g>
      ) : (
        <Ghost drag={drag} />
      )}
    </svg>
  );
}
