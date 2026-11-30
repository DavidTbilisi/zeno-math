// Times facts from the easy ones (src/math/timesNear.ts): n rows of dots, one column per group of n. The starting
// fact's columns come first (split after five so they are counted in fives); tapping the last one crosses it out, so
// 9 × n is 10 × n − n (and 8 × n is 9 × n − n), and tapping the dashed one after them fills it in, so 6 × n is
// 5 × n + n (and 7 × n is 6 × n + n). A crossed column stays in sight; tapping it again brings it back.
import { NEAR_FROM, NEAR_N, NEAR_TABLES, nearLine, type NearTable } from "../math/timesNear";
import { BLUE, GREEN, keyTap, NumBox, RED, Tabs } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 520;
const PAD = 20;
const TOP = 60;
const STEP = 30;
const R = 10;
const GAP = 14; // between the fifth and sixth column
const X0 = PAD + 20;
const Y0 = TOP + 24;
/** Under the dots: the brace and its labels, then the line of working; the picture keeps room for ten rows. */
const labY = (n: number) => Y0 + (n - 1) * STEP + R + 10;
const sayY = (n: number) => labY(n) + 80;
const H = sayY(NEAR_N[1]) + 14;

const colX = (c: number) => X0 + c * STEP + (c >= 5 ? GAP : 0);
const KEYS = NEAR_TABLES.map(String) as `${NearTable}`[];

export function TimesNear({ state, set, w: words, svgRef }: PieceProps<"timesNear">) {
  const w = words.timesNear;
  const { table, n, done } = state;
  const { from, d } = NEAR_FROM[table];
  /** The column tapped: the easy fact's last (taken away) or the one after it (added). */
  const col = d < 0 ? from - 1 : from;
  const line = nearLine(state);
  const toggle = () => set({ ...state, done: !done });
  const tapName = fill(d < 0 ? w.take : w.add, { n });

  const drawing = () => {
    const cols = from + (d > 0 ? 1 : 0);
    const left = colX(0) - R;
    const right = colX(from - 1) + R;
    const LAB_Y = labY(n);
    return (
      <>
        {Array.from({ length: cols }, (_, c) => {
          const x = colX(c);
          const crossed = d < 0 && c === col && done;
          const ghost = d > 0 && c === col && !done;
          const color = c === col && d > 0 ? GREEN : crossed ? RED : BLUE;
          return (
            <g key={c} opacity={crossed ? 0.45 : 1}>
              {Array.from({ length: n }, (_, r) => (
                <circle key={r} cx={x} cy={Y0 + r * STEP} r={R} fill={ghost ? "#fff" : crossed ? "#ffc9c9" : color === BLUE ? "#a5d8ff" : "#b2f2bb"}
                  stroke={color} strokeWidth={1.5} strokeDasharray={ghost ? "3 3" : undefined} />
              ))}
              {crossed && <line x1={x - R - 4} y1={Y0 - R - 4} x2={x + R + 4} y2={Y0 + (n - 1) * STEP + R + 4} stroke={RED} strokeWidth={3} />}
            </g>
          );
        })}
        {/* The easy fact under its columns, and the column taken away or added under that one. */}
        <path d={`M${left} ${LAB_Y} v6 H${right} v-6`} fill="none" stroke={BLUE} strokeWidth={1.5} />
        <text x={(left + right) / 2} y={LAB_Y + 26} fontSize={17} fontWeight={700} textAnchor="middle" fill={BLUE}>{from} × {n}</text>
        {done && (
          <text x={colX(col)} y={LAB_Y + 48} fontSize={17} fontWeight={700} textAnchor="middle" fill={d < 0 ? RED : GREEN}>
            {d < 0 ? "−" : "+"}{n}
          </text>
        )}
        <text x={PAD} y={sayY(n)} fontSize={line.length > 40 ? (24 * 40) / line.length : 24} fontWeight={700} fill={INK}>{line}</text>
      </>
    );
  };

  const x = colX(col);
  return (
    <>
      <svg className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT}
        style={{ touchAction: "none", userSelect: "none" }} role="group" aria-label={line}>
        <rect width={W} height={H} fill="#fff" />
        <Tabs x={PAD} y={16} keys={KEYS} on={`${table}`} names={Object.fromEntries(KEYS.map((k) => [k, `${k} × n`])) as Record<`${NearTable}`, string>}
          onPick={(k) => set({ table: Number(k) as NearTable, n, done: false })} />
        <text x={W - PAD - 74} y={37} fontSize={20} fontStyle="italic" textAnchor="end" fill={INK}>n =</text>
        <NumBox x={W - PAD - 66} y={8} w={66} h={42} value={n} min={NEAR_N[0]} max={NEAR_N[1]} label="n" onChange={(v) => set({ ...state, n: v, done: false })} />
        {drawing()}
        <g role="button" tabIndex={0} aria-label={tapName} aria-pressed={done} style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()} onClick={toggle} onKeyDown={(e) => keyTap(e, toggle)}>
          <title>{tapName}</title>
          <rect x={x - R - 5} y={Y0 - R - 5} width={2 * R + 10} height={(n - 1) * STEP + 2 * R + 10} rx={8}
            fill="transparent" stroke={done ? "none" : d < 0 ? RED : GREEN} strokeWidth={1.5} strokeDasharray="5 4" />
        </g>
      </svg>
      <p className="live-hint">{w.hint}</p>
      <div hidden>
        <svg ref={svgRef} width={W} height={H - TOP} viewBox={`0 ${TOP} ${W} ${H - TOP}`} fontFamily={FONT}>
          <rect y={TOP} width={W} height={H - TOP} fill="#fff" />
          {drawing()}
        </svg>
      </div>
    </>
  );
}
