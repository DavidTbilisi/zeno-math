// Divisibility rules, step by step (src/math/divSteps.ts). A number typed and a divisor picked (2 to 8, 11 or 12); the
// number's digits as tiles, and under them the test written a sentence at a time, each step kept in sight so the whole
// chain can be read at the end. The tiles show what the step looks at: the end split off (orange) from a whole number
// of tens, hundreds or thousands (grey), every digit added up (blue), or added (blue) and taken away (red) in turn for
// 11; for 7 they show the number as it shrinks. A tap on the tiles or Next adds a step.
import { useState } from "react";
import { altSum, DIV_STEP_DIVISORS, DIV_STEPS_MAX, divSteps, readNumber, type DivStep, type StepDivisor } from "../math/divSteps";
import { BLUE, GREEN, keyTap, Pill, RED, Tabs, wrapWords } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 620;
const PAD = 20;
const TOP = 72;
const [TW, TH, TG] = [44, 54, 6];
const TILE_Y = TOP + 10;
/** Back, Next and Start again sit under the tiles, so they stay put while the steps grow below. */
const BAR_Y = TILE_Y + TH + 48;
const LINE = 22;
const CHARS = 56;
const SAY_Y = BAR_Y + 64;
/** Room for five steps of two lines; a longer chain (7 on a long number) makes the picture taller. */
const H_MIN = SAY_Y + 5 * (2 * LINE + 10) + LINE;
const ORANGE = "#e8590c";
const GREY = "#868e96";

type Words = PieceProps<"divSteps">["w"]["divSteps"];
const KEYS = DIV_STEP_DIVISORS.map(String) as `${StepDivisor}`[];
const sentence = (s: DivStep, w: Words) => fill(w[s.key], s.vars);

export function DivSteps({ state, set, w: words, svgRef }: PieceProps<"divSteps">) {
  const w = words.divSteps;
  const { n, d } = state;
  const steps = divSteps(n, d);
  const k = Math.min(Math.max(0, state.step), steps.length - 1);
  const now = steps[k];
  // Sized for the whole chain, so the picture does not grow while it is stepped through.
  const H = Math.max(H_MIN, SAY_Y + steps.reduce((h, s) => h + wrapWords(sentence(s, w), CHARS).length * LINE + 10, 0) + LINE);
  const [typed, setTyped] = useState<string | null>(null);
  const bad = typed !== null && readNumber(typed) === null;
  const go = (step: number) => set({ ...state, step: Math.max(0, Math.min(steps.length - 1, step)) });
  const next = () => go(k + 1);

  const shown = now.on ?? n;
  const digits = String(shown).split("");
  const x0 = (W - digits.length * (TW + TG) + TG) / 2;
  const tileX = (i: number) => x0 + i * (TW + TG);

  const tiles = () => {
    const look = now.look;
    const tail = look.by === "end" ? look.k : 0;
    const split = digits.length - tail;
    // For 11 the last digit is added, the one before taken away, and so on.
    const role = (i: number) => look.by === "alt" ? ((digits.length - 1 - i) % 2 ? "take" : "sum")
      : look.by === "sum" ? "sum" : look.by === "end" ? (i >= split ? "end" : "rest") : "plain";
    const colors = { sum: [BLUE, "#d0ebff"], take: [RED, "#ffe3e3"], end: [ORANGE, "#ffe8cc"], rest: [GREY, "#f1f3f5"], plain: [INK, "#fff"] } as const;
    const brace = (from: number, to: number, label: string, color: string) => {
      const [a, b] = [tileX(from), tileX(to) + TW];
      const y = TILE_Y + TH + 8;
      return (
        <g>
          <path d={`M${a} ${y} v6 H${b} v-6`} fill="none" stroke={color} strokeWidth={1.5} />
          <text x={(a + b) / 2} y={y + 24} fontSize={16} fontWeight={700} textAnchor="middle" fill={color}>{label}</text>
        </g>
      );
    };
    const p = 10 ** tail;
    return (
      <g>
        {digits.map((c, i) => {
          const [stroke, bg] = colors[role(i)];
          return (
            <g key={i}>
              {look.by === "alt" && <text x={tileX(i) + TW / 2} y={TILE_Y - 4} fontSize={15} fontWeight={700} textAnchor="middle" fill={stroke}>{role(i) === "take" ? "−" : "+"}</text>}
              <rect x={tileX(i)} y={TILE_Y} width={TW} height={TH} rx={7} fill={bg} stroke={stroke} strokeWidth={role(i) === "plain" ? 1.5 : 2.5} />
              <text x={tileX(i) + TW / 2} y={TILE_Y + TH / 2 + 10} fontSize={30} fontWeight={700} textAnchor="middle" fill={role(i) === "rest" ? GREY : INK}>{c}</text>
            </g>
          );
        })}
        {look.by === "end" && split > 0 && brace(0, split - 1, `${Math.floor(shown / p)} × ${p}`, GREY)}
        {look.by === "end" && brace(Math.max(0, split), digits.length - 1, String(shown).slice(-tail), ORANGE)}
        {look.by === "alt" && brace(0, digits.length - 1, altSum(shown).line, BLUE)}
        {look.by === "sum" && brace(0, digits.length - 1, `${digits.join(" + ")} = ${digits.reduce((s, c) => s + Number(c), 0)}`, BLUE)}
      </g>
    );
  };

  const said = () => {
    let y = SAY_Y;
    return steps.slice(0, k + 1).map((s, i) => {
      const lines = wrapWords(sentence(s, w), CHARS);
      const color = s.ok === undefined ? (i === k ? INK : GREY) : s.ok ? GREEN : RED;
      const top = y;
      y += lines.length * LINE + 10;
      return (
        <g key={i}>
          <circle cx={PAD + 11} cy={top - 6} r={11} fill={i === k ? color : "#fff"} stroke={color} strokeWidth={1.5} />
          <text x={PAD + 11} y={top - 1} fontSize={13} fontWeight={700} textAnchor="middle" fill={i === k ? "#fff" : color}>{i + 1}</text>
          {lines.map((l, j) => (
            <text key={j} x={PAD + 32} y={top + j * LINE} fontSize={17} fontWeight={i === k ? 700 : 400} fill={color}>{l}</text>
          ))}
        </g>
      );
    });
  };

  const drawing = () => (
    <>
      <text x={PAD} y={TOP - 10} fontSize={16} fontWeight={700} fill={GREY}>{fill(w.title, { n, d })}</text>
      {tiles()}
      {said()}
    </>
  );

  return (
    <>
      <div className="live-bar">
        <label className="live-field">
          {w.number}
          <input
            className={bad ? "invalid" : undefined}
            inputMode="numeric"
            value={typed ?? String(n)}
            aria-label={w.number}
            onChange={(e) => {
              setTyped(e.target.value);
              const v = readNumber(e.target.value);
              if (v !== null) set({ ...state, n: v, step: 0 });
            }}
            onBlur={() => setTyped(null)}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        </label>
        {bad && <span className="live-said">{fill(w.bad, { max: DIV_STEPS_MAX.toLocaleString("en").replace(/,/g, " ") })}</span>}
      </div>
      <svg className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT}
        style={{ touchAction: "none", userSelect: "none" }} role="group" aria-label={sentence(now, w)}>
        <rect width={W} height={H} fill="#fff" />
        <Tabs x={PAD} y={8} gap={4} keys={KEYS} on={`${d}`} names={Object.fromEntries(KEYS.map((x) => [x, `÷ ${x}`])) as Record<`${StepDivisor}`, string>}
          onPick={(x) => set({ ...state, d: Number(x) as StepDivisor, step: 0 })} />
        {drawing()}
        {/* The tiles are the thing to tap for the next step. */}
        <rect x={tileX(0) - 6} y={TILE_Y - 6} width={digits.length * (TW + TG) + 6} height={TH + 12} rx={9} fill="transparent"
          role="button" tabIndex={0} aria-label={w.next} style={{ cursor: k < steps.length - 1 ? "pointer" : "default" }}
          onPointerDown={(e) => e.stopPropagation()} onClick={next} onKeyDown={(e) => keyTap(e, next)} />
        <Pill x={PAD} y={BAR_Y} w={120} text={`◀ ${w.back}`} disabled={k === 0} onTap={() => go(k - 1)} />
        <Pill x={(W - 180) / 2} y={BAR_Y} w={180} text={`${w.next} ▶`} strong disabled={k >= steps.length - 1} onTap={next} />
        <Pill x={W - PAD - 120} y={BAR_Y} w={120} text={`↺ ${w.again}`} disabled={k === 0} onTap={() => go(0)} />
      </svg>
      <p className="live-hint">{w.hint}</p>
      <div hidden>
        <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT}>
          <rect width={W} height={H} fill="#fff" />
          {drawing()}
        </svg>
      </div>
    </>
  );
}
