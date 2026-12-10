// A sum with fractions worked out a sign at a time (src/math/fracSteps.ts): the sum typed above (plainly or in LaTeX)
// or dealt by the die, the working written under it a line per sign, the number each sign made in green and the
// numbers it came from underlined. Tap the sign to work out next, then tap its answer; a wrong tap says why.
import { useState } from "react";
import { dealSum, fsLines, fsNow, fsTapSign, fsTapTile, qText, readSum, FRAC_STEPS_MAX, type FsLine, type Tok } from "../math/fracSteps";
import type { RuleWhy } from "../math/ruleCard";
import { BLUE, DieButton, GREEN, Pill, RED, wrapWords } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 640;
const H = 760;
const TOP = 64;
const LH = 74;
const SIGN = { "+": "+", "-": "−", "×": "×", "÷": "÷" } as const;

/** How wide a token is drawn. */
const width = (t: Tok) =>
  t.k === "num" ? (t.q.d === 1 ? qText(t.q).length * 17 + 12 : Math.max(qText({ n: t.q.n, d: 1 }).length, String(t.q.d).length) * 15 + 18)
  : t.k === "op" ? 46 : 18;

type Tap = { tap?: (i: number) => void; title?: (op: string) => string };

/** One line of the working, centred, shrunk to fit when long. */
function Line({ line, y, first, made, worked, chosen, tap, title }: {
  line: FsLine; y: number; first: boolean; made: number | null; worked: number | null; chosen: number | null;
} & Tap) {
  const ws = line.toks.map(width);
  const lead = first ? 0 : 46;
  const total = lead + ws.reduce((a, b) => a + b, 0);
  const k = Math.min(1, (W - 40) / total);
  const xs: number[] = [];
  let x = (W - total) / 2 + lead;
  for (const w of ws) { xs.push(x); x += w; }
  const span = (i: number) => [xs[i - 1], xs[i + 1] + ws[i + 1]];
  return (
    <g transform={`translate(${W / 2} ${y}) scale(${k}) translate(${-W / 2} ${-y})`}>
      {chosen !== null && <rect x={span(chosen)[0] - 4} y={y - 36} width={span(chosen)[1] - span(chosen)[0] + 8} height={72} rx={10} fill="#fff3bf" />}
      {!first && <text x={(W - total) / 2 + 20} y={y + 10} fontSize={28} textAnchor="middle" fill={INK}>=</text>}
      {line.toks.map((t, i) => {
        const cx = xs[i] + ws[i] / 2;
        const c = i === made ? GREEN : INK;
        if (t.k === "num") {
          if (t.q.d === 1) return <text key={i} x={cx} y={y + 10} fontSize={28} fontWeight={700} textAnchor="middle" fill={c}>{qText(t.q)}</text>;
          return (
            <g key={i} fontSize={24} fontWeight={700} textAnchor="middle" fill={c}>
              <text x={cx} y={y - 8}>{qText({ n: t.q.n, d: 1 })}</text>
              <line x1={xs[i] + 5} y1={y} x2={xs[i] + ws[i] - 5} y2={y} stroke={c} strokeWidth={2.5} />
              <text x={cx} y={y + 26}>{t.q.d}</text>
            </g>
          );
        }
        if (t.k === "op") {
          return tap
            ? <Pill key={i} x={cx - 20} y={y - 20} w={40} h={40} size={24} text={SIGN[t.op]} title={title?.(SIGN[t.op])} onTap={() => tap(i)} />
            : <text key={i} x={cx} y={y + 10} fontSize={28} textAnchor="middle" fill={INK}>{SIGN[t.op]}</text>;
        }
        return <text key={i} x={cx} y={y + 13} fontSize={44} fontWeight={300} textAnchor="middle" fill={INK}>{t.k}</text>;
      })}
      {worked !== null && <line x1={span(worked)[0]} y1={y + 36} x2={span(worked)[1]} y2={y + 36} stroke={BLUE} strokeWidth={3} strokeLinecap="round" />}
    </g>
  );
}

export function FracSteps({ state: s, set, w: words, svgRef }: PieceProps<"fracSteps">) {
  const w = words.fracSteps;
  const [typed, setTyped] = useState<string | null>(null);
  const bad = typed !== null && readSum(typed) === null;
  const lines = fsLines(s) ?? [];
  const last = lines[lines.length - 1];
  const done = !!last && last.toks.length === 1;
  const ask = fsNow(s, lines);
  const fresh = (src: string, seed = s.seed) => set({ src, seed, picks: [], at: null, miss: null });

  const say = (() => {
    if (!s.miss) return null;
    const vars = ask?.choices.find((c) => c.why === s.miss)?.vars ?? {};
    const own = w.why as Record<string, string>;
    return fill(own[s.miss] ?? words.ruleCard.why[s.miss as RuleWhy], vars);
  })();
  const by = TOP + lines.length * LH + 4;
  const tileW = 110;
  const tilesX = (W - (ask?.choices.length ?? 0) * (tileW + 12) + 12) / 2;
  const rule = ask ? wrapWords(words.ruleCard.rule[ask.op], 72) : [];
  // Where the tiles stand: under the question, the rule (one or two lines) and the written help.
  const ty = by + 66 + rule.length * 20 + (ask?.how ? 24 : 0);
  const result = last?.toks[0];
  const back = () => set(s.at !== null ? { ...s, at: null, miss: null } : { ...s, picks: s.picks.slice(0, -1), miss: null });

  return (
    <>
      <div className="live-bar">
        <label className="live-field">
          {w.sum}
          <input
            className={bad ? "invalid" : undefined}
            value={typed ?? s.src}
            size={34}
            spellCheck={false}
            aria-label={w.sum}
            onChange={(e) => {
              setTyped(e.target.value);
              if (readSum(e.target.value)) fresh(e.target.value);
            }}
            onBlur={() => setTyped(null)}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        </label>
        {bad && <span className="live-said">{fill(w.bad, { max: FRAC_STEPS_MAX })}</span>}
      </div>
      <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} className="hand-pic" role="group"
        aria-label={s.src} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        {(s.picks.length > 0 || s.at !== null) && <Pill x={14} y={10} w={96} h={36} size={16} text={`↶ ${w.back}`} onTap={back} />}
        <DieButton x={W - 52} y={8} s={36} title={w.die} onTap={() => { setTyped(null); fresh(dealSum(s.seed + 1), s.seed + 1); }} />

        {lines.map((l, k) => {
          const now = k === lines.length - 1;
          return (
            <Line key={k} line={l} y={TOP + 30 + k * LH} first={k === 0} made={l.made} worked={l.worked}
              chosen={now ? s.at : null} tap={now && s.at === null && !done ? (i) => set(fsTapSign(s, i)) : undefined}
              title={(op) => fill(w.signTitle, { op })} />
          );
        })}

        <line x1={14} y1={by} x2={W - 14} y2={by} stroke="#dee2e6" />
        {done && <text x={W / 2} y={by + 34} fontSize={18} fontWeight={700} textAnchor="middle" fill={GREEN}>{fill(w.done, { r: result?.k === "num" ? qText(result.q) : "" })}</text>}
        {!done && !ask && <text x={W / 2} y={by + 34} fontSize={18} textAnchor="middle" fill={INK}>{w.which}</text>}
        {ask && (
          <g textAnchor="middle">
            <text x={W / 2} y={by + 30} fontSize={22} fontWeight={700} fill={INK}>{`${qText(ask.x)} ${SIGN[ask.op]} ${qText(ask.y)} = ?`}</text>
            {rule.map((l, i) => <text key={i} x={W / 2} y={by + 56 + i * 20} fontSize={16} fill={INK}>{l}</text>)}
            {ask.how && <text x={W / 2} y={by + 60 + rule.length * 20} fontSize={17} fontWeight={700} fill={BLUE}>{ask.how}</text>}
            {ask.choices.map((c, i) => (
              <Pill key={c.text} x={tilesX + i * (tileW + 12)} y={ty} w={tileW} h={42} size={20} text={c.text}
                title={fill(words.ruleCard.tile, { t: c.text })} onTap={() => set(fsTapTile(s, c.text))} />
            ))}
          </g>
        )}
        {say && wrapWords(say, 70).map((l, i) => (
          <text key={i} x={W / 2} y={(ask ? ty + 66 : by + 62) + i * 20} fontSize={16} textAnchor="middle" fill={RED}>{l}</text>
        ))}
      </svg>
      <p className="live-hint">{w.hint}</p>
    </>
  );
}
