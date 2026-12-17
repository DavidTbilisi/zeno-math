// GCD and LCM with rectangles, by hand. Three views of one a × b rectangle: try a square side and see whether the
// squares tile it (the biggest that does is the gcd); set how many copies go across and down until they make a square
// (the smallest is the lcm); cut it into strips gcd high and lay them end to end (they run ab / gcd: the lcm).
import type { ReactNode } from "react";
import { copyVerdict, gcd, lcm, squareVerdict, type RectView } from "../math/rectGcd";
import { BLUE, GREEN, MUTED, NumBox, Pill, RED, Tabs, wrapWords } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 660;
const [PX, PY, PW, PH] = [30, 130, 600, 320];
const VIEWS: RectView[] = ["gcd", "lcm", "strips"];

export function RectGcd({ state: d, set, w: words, svgRef }: PieceProps<"rectGcd">) {
  const w = words.rectGcd;
  const { a, b } = d;
  const g = gcd(a, b);
  const l = lcm(a, b);
  const shapes: ReactNode[] = [];
  /** A box in units at scale U, centred in the picture area. */
  const frame = (wide: number, tall: number, cap = 60) => {
    const U = Math.min(PW / wide, PH / tall, cap);
    return { U, x0: PX + (PW - wide * U) / 2, y0: PY + (PH - tall * U) / 2 };
  };
  const box = (key: string, x: number, y: number, bw: number, bh: number, color: string, fillColor: string) =>
    shapes.push(<rect key={key} x={x} y={y} width={bw} height={bh} fill={fillColor} stroke={color} strokeWidth={2} />);

  let say = "";
  if (d.view === "gcd") {
    const { U, x0, y0 } = frame(a, b);
    const [nx, ny] = [Math.floor(a / d.s), Math.floor(b / d.s)];
    box("r", x0, y0, a * U, b * U, INK, "#fff1f0");
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) box(`s${i}-${j}`, x0 + i * d.s * U, y0 + j * d.s * U, d.s * U, d.s * U, GREEN, "#d3f9d8");
    const v = squareVerdict(a, b, d.s);
    say = fill(w.square[v], { s: d.s, x: a % d.s ? a : b, n: nx * ny, a, b });
  } else if (d.view === "lcm") {
    const [wt, ht] = [d.across * a, d.down * b];
    const { U, x0, y0 } = frame(wt, ht);
    for (let i = 0; i < d.across; i++) for (let j = 0; j < d.down; j++) box(`c${i}-${j}`, x0 + i * a * U, y0 + j * b * U, a * U, b * U, BLUE, "#e7f5ff");
    shapes.push(
      <text key="wt" x={x0 + (wt * U) / 2} y={y0 + ht * U + 20} fontSize={15} textAnchor="middle" fill={INK}>{wt}</text>,
      <text key="ht" x={x0 - 8} y={y0 + (ht * U) / 2} fontSize={15} textAnchor="end" fill={INK}>{ht}</text>,
    );
    const v = copyVerdict(a, b, d.across, d.down);
    say = fill(w.copies[v], { across: d.across, down: d.down, wt, ht, n: wt, a, b });
  } else {
    const k = b / g;
    const { U, x0, y0 } = d.laid ? frame(k * a, g) : frame(a, b + (k - 1) * 0.3);
    for (let i = 0; i < k; i++) {
      const [x, y] = d.laid ? [x0 + i * a * U, y0] : [x0, y0 + i * (g + 0.3) * U];
      box(`p${i}`, x, y, a * U, g * U, i % 2 ? BLUE : GREEN, i % 2 ? "#e7f5ff" : "#d3f9d8");
      if (g * U >= 18) shapes.push(<text key={`t${i}`} x={x + (a * U) / 2} y={y + (g * U) / 2 + 5} fontSize={15} textAnchor="middle" fill={INK}>{`${a} × ${g}`}</text>);
    }
    const [p, q] = [a / g, b / g];
    say = d.laid ? fill(w.laid, { a, b, ab: a * b, d: g, l, p, q, pq: p * q }) : fill(w.stacked, { a, d: g, k });
  }

  const text = wrapWords(say, 78);
  const H = PY + PH + 40 + text.length * 22;
  return (
    <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ touchAction: "none" }} aria-label={say}>
      <rect width={W} height={H} fill="#fff" />
      <Tabs x={16} y={22} keys={VIEWS} on={d.view} names={w.views} onPick={(view) => set({ ...d, view })} />
      <NumBox x={W - 186} y={14} w={70} value={a} min={1} max={12} label={w.wide} onChange={(v) => set({ ...d, a: v, s: Math.min(d.s, v, b) })} />
      <text x={W - 108} y={42} fontSize={18} textAnchor="middle" fill={INK}>×</text>
      <NumBox x={W - 94} y={14} w={70} value={b} min={1} max={12} label={w.tall} onChange={(v) => set({ ...d, b: v, s: Math.min(d.s, v, a) })} />
      {d.view === "gcd" && (
        <g>
          <text x={16} y={100} fontSize={15} fill={MUTED}>{w.side}</text>
          <NumBox x={130} y={72} w={70} value={d.s} min={1} max={Math.min(a, b)} label={w.side} onChange={(s) => set({ ...d, s })} />
        </g>
      )}
      {d.view === "lcm" && (
        <g>
          <text x={16} y={100} fontSize={15} fill={MUTED}>{w.across}</text>
          <NumBox x={100} y={72} w={70} value={d.across} min={1} max={12} label={w.across} onChange={(across) => set({ ...d, across })} />
          <text x={200} y={100} fontSize={15} fill={MUTED}>{w.down}</text>
          <NumBox x={270} y={72} w={70} value={d.down} min={1} max={12} label={w.down} onChange={(down) => set({ ...d, down })} />
        </g>
      )}
      {d.view === "strips" && <Pill x={16} y={78} w={190} text={d.laid ? w.stack : w.lay} onTap={() => set({ ...d, laid: !d.laid })} />}
      <g pointerEvents="none">{shapes}</g>
      {text.map((t, i) => (
        <text key={i} x={W / 2} y={PY + PH + 36 + i * 22} fontSize={16} textAnchor="middle"
          fill={d.view === "gcd" && squareVerdict(a, b, d.s) === "gap" ? RED : INK} pointerEvents="none">{t}</text>
      ))}
    </svg>
  );
}
