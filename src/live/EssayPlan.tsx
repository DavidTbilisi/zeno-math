// Writing by hand (src/math/essayPlan.ts): take a writing task apart before writing it. An argument: tap the prompt's
// sentences to tag the evidence and the claim, pick the flaws, Check them against the model answer. A position: pick
// a stance. Either way the outline follows from the picks, and a 35-minute clock shows plan, write and check.
import { useEffect, useState, type ReactNode } from "react";
import { checkOf, cycleTag, essayOf, outlineOf, phaseOf, pickFlaw, tagKey, type LiveEssay } from "../math/essayPlan";
import { sentencesOf } from "../math/passMark";
import { BLUE, GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const TW = W - 2 * PAD - 100;
const LH = 20;
const ORANGE = "#e8590c";
const PHASE_MIN = [7, 23, 5];
const PHASE_COLORS = [ORANGE, BLUE, GREEN];

export function EssayPlan({ state: saved, set, w: words, svgRef }: PieceProps<"essayPlan">) {
  const w = words.essayPlan;
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LiveEssay = saved.spec.paras.length ? saved : essayOf({ ...w.example, paras: [...w.example.paras], flaws: [...w.example.flaws] });
  const { spec } = state;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!state.start) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [state.start]);
  const check = state.checked ? checkOf(state) : undefined;
  const key = state.checked ? tagKey(spec) : {};

  const parts: ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false) =>
    parts.push(<text key={`t${parts.length}`} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);
  let y = 8;
  const say = (s: string, color = INK, bold = false, size = 14) => wrapTo(s, W - 2 * PAD, size).forEach((l) => line(PAD, (y += size + 5), l, size, color, bold));
  let n = 0;
  const head = (s: string) => {
    y += 14;
    say(`${++n}. ${s}`, INK, true, 16);
  };
  say(spec.arg ? w.argTitle : w.issueTitle, INK, true, 16);
  say(spec.arg ? w.howArg : w.howIssue, MUTED, false, 13);

  // ---- 1: the prompt, a sentence a row (an argument), or the statement and the stances (a position) ----
  head(spec.arg ? w.step1Arg : w.step1Issue);
  y += 8;
  const rows: ReactNode[] = [];
  spec.paras.forEach((para, p) => {
    sentencesOf(para).forEach((s, i) => {
      const id = `${p}:${i}`;
      const lines = wrapTo(s.text, TW, 14);
      const h = lines.length * LH + 6;
      const tag = state.tags[id] ?? 0;
      const bad = state.checked && tag !== 0 && tag !== key[id];
      const color = bad ? RED : tag === 2 ? ORANGE : tag === 1 ? BLUE : "#ced4da";
      const tap = () => set(cycleTag(state, id));
      const top = y;
      rows.push(
        spec.arg ? (
          <g key={id} role="button" tabIndex={0} aria-label={fill(w.sentence, { p: p + 1, s: i + 1 })} style={{ cursor: "pointer" }}
            onPointerDown={(e) => e.stopPropagation()} onClick={tap} onKeyDown={(e) => keyTap(e, tap)}>
            <rect x={PAD} y={top} width={W - 2 * PAD} height={h} rx={5} fill={tag === 2 ? "#fff4e6" : tag === 1 ? "#e7f5ff" : "#fff"} stroke={color} strokeWidth={tag || bad ? 2 : 1} />
            {lines.map((l, j) => (
              <text key={j} x={PAD + 8} y={top + 17 + j * LH} fontSize={14} fill={INK}>{l}</text>
            ))}
            {tag > 0 && <text x={W - PAD - 10} y={top + 18} fontSize={12} fontWeight={700} textAnchor="end" fill={color}>{tag === 2 ? w.claim : w.evidence}</text>}
          </g>
        ) : (
          <g key={id}>
            <rect x={PAD} y={top} width={W - 2 * PAD} height={h} rx={5} fill="#fff4e6" stroke={ORANGE} strokeWidth={1.5} />
            {lines.map((l, j) => (
              <text key={j} x={PAD + 8} y={top + 17 + j * LH} fontSize={14} fill={INK}>{l}</text>
            ))}
          </g>
        ),
      );
      y += h + 4;
    });
    y += 6;
  });
  if (check) {
    say(check.claimFound ? w.claimOk : w.claimMiss, check.claimFound ? GREEN : RED, check.claimFound);
    if (check.wrongTags) say(fill(w.wrongTags, { n: check.wrongTags }), RED);
  }

  // ---- 2: the flaws to pick, or the stances ----
  const mark = (f: number) => (!check ? "" : check.found.includes(f) ? "✓ " : check.extra.includes(f) ? "✗ " : check.missed.includes(f) ? "? " : "");
  const picks: RowItem[] = spec.arg
    ? w.flaws.map((name, f) => ({ text: `${mark(f)}${name}`, on: state.picked.includes(f), onTap: () => set(pickFlaw(state, f)) }))
    : w.stances.map((name, i) => ({ text: name, on: state.stance === i, onTap: () => set({ ...state, stance: state.stance === i ? -1 : i }) }));
  if (spec.arg) head(w.step2);
  const picksY = y + 8;
  y = picksY + pillRowsH(picks, W);
  if (check) {
    say(fill(w.flawsFound, { f: check.found.length, k: spec.flaws.length }), check.missed.length || check.extra.length ? INK : GREEN, true);
    if (check.extra.some((f) => f >= 7)) say(w.wrongMove, RED);
    else if (check.extra.length) say(fill(w.flawsExtra, { n: check.extra.length }), RED);
    if (check.missed.length) say(fill(w.flawsMissed, { list: check.missed.map((f) => w.flaws[f]).join(", ") }), MUTED);
  }

  // ---- 3: the outline the picks give ----
  head(w.step3);
  const outline = outlineOf(state);
  let reason = 0;
  outline.forEach((r, i) => {
    const what =
      r.part === "flaw" ? fill(w.oFlaw, { f: w.flaws[r.flaw!] })
      : r.part === "intro" ? (spec.arg ? w.oIntroArg : state.stance < 0 ? w.oNoStance : fill(w.oIntroIssue, { s: w.stances[state.stance] }))
      : r.part === "check" ? w.oCheck
      : r.part === "reason" ? fill(w.oReason, { i: ++reason })
      : r.part === "other" ? w.oOther
      : spec.arg ? w.oEndArg : w.oEndIssue;
    const lines = wrapTo(what, W - 2 * PAD - 150, 14);
    const top = y + 6;
    parts.push(
      <g key={`o${i}`}>
        <text x={PAD} y={top + 15} fontSize={14} fontWeight={700} fill="#7048e8">{fill(w.para, { i: i + 1 })}</text>
        {lines.map((l, j) => (
          <text key={j} x={PAD + 40} y={top + 15 + j * LH} fontSize={14} fill={INK}>{l}</text>
        ))}
        <text x={W - PAD} y={top + 15} fontSize={13} textAnchor="end" fill={MUTED}>{fill(w.words, { n: r.words })}</text>
      </g>,
    );
    y = top + lines.length * LH;
  });
  if (spec.arg && !state.picked.length) say(w.pickFirst, MUTED);
  say(fill(w.total, { t: outline.reduce((a, r) => a + r.words, 0), m: spec.words }), MUTED);

  // ---- 4: the clock ----
  head(w.step4);
  const barY = y + 10;
  const BW = W - 2 * PAD;
  const elapsed = state.start ? Math.max(0, now - state.start) : 0;
  const ph = phaseOf(elapsed);
  let bx = PAD;
  const bar = PHASE_MIN.map((m, i) => {
    const bw = (BW * m) / 35;
    const g = (
      <g key={`b${i}`}>
        <rect x={bx} y={barY} width={bw} height={30} fill={state.start && ph.phase === i ? PHASE_COLORS[i] : "#f1f3f5"} stroke={PHASE_COLORS[i]} strokeWidth={1.5} />
        <text x={bx + bw / 2} y={barY + 20} fontSize={13} fontWeight={700} textAnchor="middle" fill={state.start && ph.phase === i ? "#fff" : PHASE_COLORS[i]}>{`${w.phases[i]} ${m}'`}</text>
      </g>
    );
    bx += bw;
    return g;
  });
  const handX = PAD + (BW * Math.min(elapsed, 35 * 60_000)) / (35 * 60_000);
  y = barY + 30;
  say(!state.start ? w.clockOff : ph.phase === 3 ? w.over : fill(w.phaseLeft, { p: w.phases[ph.phase], m: Math.ceil(ph.left) }), ph.phase === 3 ? RED : INK, !!state.start);

  const items: RowItem[] = [
    ...(spec.arg ? [{ text: w.check, on: state.checked, onTap: () => set({ ...state, checked: !state.checked }) }] : []),
    { text: state.start ? w.stopClock : w.startClock, on: !!state.start, onTap: () => set({ ...state, start: state.start ? 0 : Date.now() }) },
    { text: w.reset, onTap: () => set(essayOf(spec)) },
  ];
  const pillsY = y + 12;
  const H = pillsY + pillRowsH(items, W) + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label} style={{ userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {rows}
      {parts}
      <PillRows items={picks} w={W} y={picksY} />
      {bar}
      {state.start > 0 && <line x1={handX} y1={barY - 6} x2={handX} y2={barY + 36} stroke={INK} strokeWidth={3} />}
      <PillRows items={items} w={W} y={pillsY} />
    </svg>
  );
}
