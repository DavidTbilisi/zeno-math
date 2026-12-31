// Why 0.1 is 1/10, worked by hand: a square that is one whole is shaded by dragging across it, or the dot is dragged
// along the line from 0 to 1, and the fraction, the decimal's digits and the other picture follow. The pills cut the
// square into tenths or hundredths, or set an amount worth trying. Keys on the square: ↑ or → one more part, ↓ or ←
// one fewer, with Shift a whole tenth. The arithmetic is in src/math/tenths.ts.
import { type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { decimalText, places, recut, shade, shadedTo, TRIES, type LiveTenths } from "../math/tenths";
import { BLUE, MUTED, Pill, pointIn, Tabs, useDrag } from "./hand";
import { fill, FONT, INK, SvgFrac, type PieceProps } from "./ui";

const [W, H] = [700, 468];
/** The square: its corner and side. */
const [SX, SY, S] = [24, 50, 300];
const C = S / 10;
/** What stands to the right of the square. */
const RX = SX + S + 36;
/** The line from 0 to 1. */
const [LX, LY, LW] = [40, 418, 620];
/** Tenths are blue and hundredths orange, in the square and in the decimal's digits. */
const HUNDREDTH = "#e8590c";
const [TENTH_FILL, HUNDREDTH_FILL] = ["#74c0fc", "#ffa94d"];

type Words = PieceProps<"tenths">["w"]["tenths"];
type On = "square" | "line";

function sayOf(s: LiveTenths, w: Words) {
  if (s.n === s.parts) return w.whole;
  const { tenths, hundredths } = places(s);
  if (s.parts === 10) return fill(w.tenthsOnly, { t: tenths });
  if (!hundredths) return fill(w.same, { t: tenths, d: decimalText(shade(10, tenths)) });
  return fill(w.both, { t: tenths, h: hundredths });
}

export function Tenths({ state: s, set, w: words, svgRef }: PieceProps<"tenths">) {
  const w = words.tenths;
  const { parts, n } = s;
  const to = (k: number) => {
    const next = shade(parts, k);
    if (next.n !== n) set(next);
  };
  const follow = (on: On, x: number, y: number) =>
    to(on === "square" ? shadedTo(parts, (x - SX) / S, (y - SY) / S) : ((x - LX) / LW) * parts);
  const { begin, svgProps } = useDrag<{ on: On }>(() => {}, (d) => follow(d.on, d.x, d.y));
  const press = (e: ReactPointerEvent, on: On) => {
    if (e.button !== 0) return;
    begin(e, { on });
    follow(on, ...pointIn(e));
  };
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    // The board around would take the arrows to move the piece.
    e.preventDefault();
    e.stopPropagation();
    to(n + by * (e.shiftKey ? parts / 10 : 1));
  };

  const text = decimalText(s);
  const full = 10 * places(s).tenths;
  const dot = LX + (LW * n) / parts;
  return (
    <>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} {...svgProps}
        style={{ touchAction: "none", userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <text x={SX} y={34} fontSize={18} fontWeight={700} fill={INK}>{w.title}</text>

        <g role="slider" tabIndex={0} aria-label={w.square} aria-valuemin={0} aria-valuemax={parts} aria-valuenow={n}
          aria-valuetext={`${n}/${parts} = ${text}`} style={{ cursor: "crosshair" }} onKeyDown={onKey} onPointerDown={(e) => press(e, "square")}>
          {parts === 10
            ? Array.from({ length: 10 }, (_, i) => (
                <rect key={i} data-on={i < n || undefined} x={SX + i * C} y={SY} width={C} height={S} fill={i < n ? TENTH_FILL : "#fff"} stroke="#868e96" />
              ))
            : Array.from({ length: 100 }, (_, i) => (
                <rect key={i} data-on={i < n || undefined} x={SX + Math.floor(i / 10) * C} y={SY + (i % 10) * C} width={C} height={C}
                  fill={i < full ? TENTH_FILL : i < n ? HUNDREDTH_FILL : "#fff"} stroke="#868e96" />
              ))}
          <rect x={SX} y={SY} width={S} height={S} fill="none" stroke={INK} strokeWidth={2.5} />
        </g>

        <Tabs x={RX} y={SY} keys={["10", "100"] as const} on={`${parts}`} names={{ 10: w.cut10, 100: w.cut100 }}
          onPick={(k) => k !== `${parts}` && set(recut(s, k === "10" ? 10 : 100))} />
        <g fontWeight={700}>
          <SvgFrac n={n} d={parts} x={RX + 50} y={SY + 100} size={46} />
          <text x={RX + 122} y={SY + 118} fontSize={46} textAnchor="middle" fill={INK}>=</text>
          <text x={RX + 160} y={SY + 120} fontSize={60} fill={INK} data-decimal="">
            {text.slice(0, 2)}
            <tspan fill={BLUE}>{text[2]}</tspan>
            {text[3] && <tspan fill={HUNDREDTH}>{text[3]}</tspan>}
          </text>
        </g>
        <text x={RX} y={SY + 194} fontSize={18} fill={INK}>{`${n}/${parts} = ${n} ÷ ${parts} = ${text}`}</text>
        <text x={RX} y={SY + 222} fontSize={16} fill="#495057" data-say="">{sayOf(s, w)}</text>
        <text x={RX} y={SY + 258} fontSize={14} fill={MUTED}>{w.tries}</text>
        {TRIES.map((t, i) => (
          <Pill key={i} x={RX + i * 80} y={SY + S - 30} w={74} text={`${t.n}/${t.parts}`} onTap={() => set(t)} />
        ))}
        {s.from !== undefined && <text x={SX} y={SY + S + 28} fontSize={14} fill={HUNDREDTH} data-note="">{fill(w.rounded, { n: s.from })}</text>}

        <g style={{ cursor: "ew-resize" }} onPointerDown={(e) => press(e, "line")}>
          <rect x={LX - 16} y={LY - 20} width={LW + 32} height={62} fill="transparent" data-line="" />
          {parts === 100 && Array.from({ length: 101 }, (_, i) => (
            <line key={i} x1={LX + (LW * i) / 100} y1={LY - 5} x2={LX + (LW * i) / 100} y2={LY + 5} stroke="#adb5bd" />
          ))}
          <line x1={LX} y1={LY} x2={LX + LW} y2={LY} stroke={INK} strokeWidth={2} />
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <line x1={LX + (LW * i) / 10} y1={LY - 9} x2={LX + (LW * i) / 10} y2={LY + 9} stroke={INK} strokeWidth={2} />
              <text x={LX + (LW * i) / 10} y={LY + 32} fontSize={14} textAnchor="middle" fill={INK}>{i / 10}</text>
            </g>
          ))}
          <line x1={LX} y1={LY} x2={dot} y2={LY} stroke={BLUE} strokeWidth={7} />
          <circle data-dot="" cx={dot} cy={LY} r={11} fill={BLUE} stroke="#fff" strokeWidth={3} />
        </g>
      </svg>
      <div className="tenths-why">
        {([["0.1", w.why.place], ["1 ÷ 10 = 0.1", w.why.division], ["0.1 × 10 = 1", w.why.ten]] as const).map(([sum, why]) => (
          <div key={sum}>
            <b>{sum}</b>
            <strong>{why.title}</strong>
            <span>{why.text}</span>
          </div>
        ))}
      </div>
      <p className="live-hint">{w.hint}</p>
    </>
  );
}
