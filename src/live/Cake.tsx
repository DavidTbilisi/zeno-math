// The cake method, by hand. Both numbers on top; a tap on a prime that divides both bottom numbers cuts a layer: the
// prime on the left, the quotients under them. A tap on a layer's prime takes it off with the layers under it. When the
// bottom pair shares no factor, the left side lights up as the gcf and the "L" (left side and bottom row) as the lcm.
import { useState } from "react";
import { cuts, offered, readCake, rowsOf } from "../math/cake";
import { BLUE, GREEN, keyTap, MUTED, NumBox, Pill, RED } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 560;
const TOP = 36; // the top row is the two number boxes
const ROW = 56;
const [PX, AX, BX, END] = [160, 260, 370, 430];
const TEAL = "#0ca678";

export function Cake({ state: d, set, w: words, svgRef }: PieceProps<"cake">) {
  const w = words.cake;
  const [miss, setMiss] = useState<string | null>(null);
  const rows = rowsOf(d);
  const { done, gcf, lcm, x, y } = readCake(d);
  const put = (next: typeof d) => { setMiss(null); set(next); };
  const tap = (p: number) => (cuts(d, p) ? put({ ...d, cuts: [...d.cuts, p] }) : setMiss(fill(w.notBoth, { p, x, y })));

  const yOf = (i: number) => TOP + i * ROW;
  const bottom = yOf(rows.length - 1);
  const chipsY = bottom + 44;
  const ps = done ? [] : offered(d);
  const left = d.cuts.length ? d.cuts.join(" × ") : "1";
  const lines = miss ? [miss] : !done ? [w.hint] : [
    fill(w.gcf, { e: d.cuts.length > 1 ? `${left} = ${gcf}` : left }),
    fill(w.lcm, { e: `${left} × ${x} × ${y} = ${lcm}` }),
  ];
  const textY = (done ? bottom + 50 : chipsY + 60) + 10;
  const H = textY + lines.length * 26 + 10;
  return (
    <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ touchAction: "none" }} aria-label={w.hint}>
      <rect width={W} height={H} fill="#fff" />
      <text x={24} y={42} fontSize={15} fill={MUTED}>{w.numbers}</text>
      <NumBox x={AX - 40} y={14} w={80} value={d.a} min={2} max={999} label={w.first} onChange={(a) => put({ ...d, a, cuts: [] })} />
      <NumBox x={BX - 40} y={14} w={80} value={d.b} min={2} max={999} label={w.second} onChange={(b) => put({ ...d, b, cuts: [] })} />
      {done && (
        // The L of the lcm: down the left side, then along the bottom row.
        <path d={`M${PX - 26} ${yOf(0) - 26} V${bottom + 22} H${END + 10}`} fill="none" stroke={TEAL} strokeWidth={10} strokeOpacity={0.25} strokeLinejoin="round" pointerEvents="none" />
      )}
      {rows.map(([m, n], i) => (
        <g key={i}>
          {i > 0 && <text x={AX} y={yOf(i) + 8} fontSize={24} fontWeight={700} textAnchor="middle" fill={INK} pointerEvents="none">{m}</text>}
          {i > 0 && <text x={BX} y={yOf(i) + 8} fontSize={24} fontWeight={700} textAnchor="middle" fill={INK} pointerEvents="none">{n}</text>}
          {/* The layer's bracket: up the left of the pair, under it; outside the button so its box is only the prime's. */}
          {i < d.cuts.length && <path d={`M${PX + 32} ${yOf(i) - 24} V${yOf(i) + 22} H${END}`} fill="none" stroke={INK} strokeWidth={2} pointerEvents="none" />}
          {i < d.cuts.length && (
            <g role="button" tabIndex={0} aria-label={fill(w.uncut, { p: d.cuts[i] })} style={{ cursor: "pointer" }}
              onPointerDown={(e) => e.stopPropagation()} onClick={() => put({ ...d, cuts: d.cuts.slice(0, i) })}
              onKeyDown={(e) => keyTap(e, () => put({ ...d, cuts: d.cuts.slice(0, i) }))}>
              <title>{fill(w.uncut, { p: d.cuts[i] })}</title>
              <rect x={PX - 22} y={yOf(i) - 20} width={44} height={40} rx={8} fill={done ? "#d3f9d8" : "#fff"} stroke={done ? GREEN : BLUE} strokeWidth={2} />
              <text x={PX} y={yOf(i) + 8} fontSize={22} fontWeight={700} textAnchor="middle" fill={done ? GREEN : BLUE} pointerEvents="none">{d.cuts[i]}</text>
            </g>
          )}
        </g>
      ))}
      {ps.map((p, i) => (
        <Pill key={p} x={24 + i * 58} y={chipsY - 15} w={50} h={36} size={18} text={`${p}`} title={fill(w.cut, { p })} onTap={() => tap(p)} />
      ))}
      {lines.map((t, i) => (
        <text key={i} x={W / 2} y={textY + i * 26} fontSize={16} textAnchor="middle" fill={miss ? RED : done ? INK : MUTED} pointerEvents="none">{t}</text>
      ))}
    </svg>
  );
}
