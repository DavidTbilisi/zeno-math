// Prime Venn, by hand. Each number's prime factors sit in its circle, one chip per prime showing its power. A tap on a
// prime that both circles hold pairs one of it into the overlap; a tap on an overlap chip takes it back out. When no
// prime is left in both, the overlap reads as the gcd and the whole picture as the lcm, with what each is for.
import { useState } from "react";
import { pair, partsOf, powers, primesOf, product, unpair } from "../math/primeVenn";
import { BLUE, GREEN, keyTap, MUTED, NumBox, RED } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 640;
const CY = 230;
const R = 160;
const [AX, BX] = [240, 400];
const ORANGE = "#e8590c";
const TEAL = "#20c997";
/** Where the two circles cross, above and below the middle. */
const LENS = Math.sqrt(R * R - ((BX - AX) / 2) ** 2);

/** One chip per distinct prime: "3²" for two 3s, stacked down the middle of a region. */
function Chips({ ps, x, color, label, onTap }: { ps: number[]; x: number; color: string; label: (p: number) => string; onTap: (p: number) => void }) {
  const kinds = [...new Set(ps)];
  return kinds.map((p, i) => {
    const y = CY + (i - (kinds.length - 1) / 2) * 52;
    const act = () => onTap(p);
    return (
      <g key={p} role="button" tabIndex={0} aria-label={label(p)} style={{ cursor: "pointer" }}
        onPointerDown={(e) => e.stopPropagation()} onClick={act} onKeyDown={(e) => keyTap(e, act)}>
        <title>{label(p)}</title>
        <rect x={x - 34} y={y - 20} width={68} height={40} rx={20} fill="#fff" stroke={color} strokeWidth={2.5} />
        <text x={x} y={y + 7} fontSize={20} fontWeight={700} textAnchor="middle" fill={color} pointerEvents="none">{powers(ps.filter((q) => q === p))}</text>
      </g>
    );
  });
}

export function PrimeVenn({ state: d, set, w: words, svgRef }: PieceProps<"primeVenn">) {
  const w = words.primeVenn;
  const [miss, setMiss] = useState<string | null>(null);
  const { left, both, right, done } = partsOf(d);
  const put = (next: typeof d) => { setMiss(null); set(next); };
  const tapSide = (n: number) => (p: number) => {
    const next = pair(d, p);
    if (next) put(next);
    else setMiss(fill(w.noPair, { n, p }));
  };

  const g = product(both);
  const l = product([...left, ...both, ...right]);
  const lines = [
    `${d.a} = ${powers(primesOf(d.a))}  ·  ${d.b} = ${powers(primesOf(d.b))}`,
    ...(miss ? [miss] : !done ? [w.hint] : [
      fill(w.gcd, { e: both.length ? `${powers(both)} = ${g}` : "1" }),
      fill(w.lcm, { e: `${powers([...left, ...both, ...right])} = ${l}` }),
      fill(w.uses, { a: d.a, b: d.b, p: d.a / g, q: d.b / g, g, l, x: l / d.a, y: l / d.b }),
      fill(w.product, { a: d.a, b: d.b, l, g, ab: d.a * d.b }),
    ]),
  ];
  const H = CY + R + 24 + lines.length * 28;
  return (
    <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ touchAction: "none" }} aria-label={w.hint}>
      <rect width={W} height={H} fill="#fff" />
      {done && (
        // The lcm's outline round both circles: two bigger circles stroked, their insides painted over.
        <g pointerEvents="none">
          {[AX, BX].map((x) => <circle key={`o${x}`} cx={x} cy={CY} r={R + 6} fill="none" stroke={TEAL} strokeWidth={4} />)}
          {[AX, BX].map((x) => <circle key={`i${x}`} cx={x} cy={CY} r={R + 4} fill="#fff" />)}
        </g>
      )}
      <circle cx={AX} cy={CY} r={R} fill={BLUE} fillOpacity={0.07} stroke={BLUE} strokeWidth={2} pointerEvents="none" />
      <circle cx={BX} cy={CY} r={R} fill={ORANGE} fillOpacity={0.07} stroke={ORANGE} strokeWidth={2} pointerEvents="none" />
      <NumBox x={24} y={14} w={80} value={d.a} min={2} max={999} label={w.first} onChange={(a) => put({ ...d, a, both: [] })} />
      <NumBox x={W - 104} y={14} w={80} value={d.b} min={2} max={999} label={w.second} onChange={(b) => put({ ...d, b, both: [] })} />
      {done && (
        <g pointerEvents="none" fontSize={16} fontWeight={700} textAnchor="middle">
          <path d={`M${(AX + BX) / 2} ${CY - LENS} A${R} ${R} 0 0 1 ${(AX + BX) / 2} ${CY + LENS} A${R} ${R} 0 0 1 ${(AX + BX) / 2} ${CY - LENS}`}
            fill="none" stroke={INK} strokeWidth={2} strokeDasharray="3 4" />
          <text x={(AX + BX) / 2} y={CY - R - 14} fill={TEAL}>{fill(w.lcmIs, { v: l })}</text>
          <text x={(AX - R + BX - R) / 2} y={CY + 110} fill={BLUE}>{`${d.a} ÷ ${g} = ${d.a / g}`}</text>
          <text x={(AX + BX) / 2} y={CY + 110} fill={INK}>{fill(w.gcdIs, { v: g })}</text>
          <text x={(AX + R + BX + R) / 2} y={CY + 110} fill={ORANGE}>{`${d.b} ÷ ${g} = ${d.b / g}`}</text>
        </g>
      )}
      <Chips ps={left} x={(AX - R + BX - R) / 2} color={BLUE} label={(p) => fill(w.pair, { p, n: d.a })} onTap={tapSide(d.b)} />
      <Chips ps={right} x={(AX + R + BX + R) / 2} color={ORANGE} label={(p) => fill(w.pair, { p, n: d.b })} onTap={tapSide(d.a)} />
      <Chips ps={both} x={(AX + BX) / 2} color={GREEN} label={(p) => fill(w.unpair, { p })} onTap={(p) => put(unpair(d, p))} />
      {lines.map((t, i) => (
        <text key={i} x={W / 2} y={CY + R + 40 + i * 28} fontSize={i ? 15 : 17} fontWeight={i ? 400 : 700} textAnchor="middle"
          fill={miss && i ? RED : !done && i ? MUTED : INK} pointerEvents="none">{t}</text>
      ))}
    </svg>
  );
}
