// Word problems by a bar model (src/math/pairBars.ts): the total is a bar to fill. Tap the extras' tile for each of
// the d things that have no partner, then the pair's tile for one of each kind, until the bar is full; tap a block in
// the bar to take it back. The counts follow the bar, and "Work it out" writes the sum the bar stands for.
import type { ReactNode } from "react";
import { countsOf, laid, pairsOf, stateOf, workOf, type LivePair } from "../math/pairBars";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const BW = W - 2 * PAD;
const BH = 52;
const COLORS = ["#1c7ed6", "#e8590c"];
const PALE = ["#d0ebff", "#ffe8cc"];

export function PairBars({ state: saved, set, w: words, svgRef }: PieceProps<"pairBars">) {
  const w = words.pairBars;
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LivePair = saved.spec.kinds.length ? saved : pairsOf(w.example);
  const { spec } = state;
  const [a, b] = spec.kinds;
  const m = spec.kinds[spec.more];
  const pair = a.value + b.value;
  const sum = laid(state);
  const now = stateOf(state);
  const scale = BW / Math.max(spec.total, sum);

  const parts: ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false) =>
    parts.push(<text key={`${parts.length}`} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);
  let y = 8;
  const say = (s: string, color = INK, bold = false) => wrapTo(s, W - 2 * PAD, 14).forEach((l) => line(PAD, (y += 19), l, 14, color, bold));
  wrapTo(spec.ask, W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 30;

  // ---- the bar: extras first, then pairs, each block as wide as its value ----
  const barY = y;
  const blocks: ReactNode[] = [];
  let x = PAD;
  for (let i = 0; i < state.extra; i++) {
    const bw = m.value * scale;
    blocks.push(
      <g key={`e${i}`} role="button" tabIndex={0} aria-label={fill(w.takeExtra, { m: m.name })} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
        onClick={() => set({ ...state, extra: state.extra - 1 })} onKeyDown={(e) => keyTap(e, () => set({ ...state, extra: state.extra - 1 }))}>
        <rect x={x} y={barY} width={bw} height={BH} fill={PALE[spec.more]} stroke={COLORS[spec.more]} strokeWidth={2} />
        <text x={x + bw / 2} y={barY + BH / 2 + 5} fontSize={12} fontWeight={700} textAnchor="middle" fill={COLORS[spec.more]}>{m.value}</text>
      </g>,
    );
    x += bw;
  }
  for (let i = 0; i < state.pairs; i++) {
    const [wa, wb] = [a.value * scale, b.value * scale];
    blocks.push(
      <g key={`p${i}`} role="button" tabIndex={0} aria-label={w.takePair} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
        onClick={() => set({ ...state, pairs: state.pairs - 1 })} onKeyDown={(e) => keyTap(e, () => set({ ...state, pairs: state.pairs - 1 }))}>
        <rect x={x} y={barY} width={wa} height={BH} fill={PALE[0]} stroke={COLORS[0]} strokeWidth={2} />
        <rect x={x + wa} y={barY} width={wb} height={BH} fill={PALE[1]} stroke={COLORS[1]} strokeWidth={2} />
        <text x={x + wa / 2} y={barY + BH / 2 + 5} fontSize={12} fontWeight={700} textAnchor="middle" fill={COLORS[0]}>{a.value}</text>
        <text x={x + wa + wb / 2} y={barY + BH / 2 + 5} fontSize={12} fontWeight={700} textAnchor="middle" fill={COLORS[1]}>{b.value}</text>
      </g>,
    );
    x += wa + wb;
  }
  const endX = PAD + spec.total * scale;
  const tone = now === "done" ? GREEN : now === "over" || now === "skew" ? RED : INK;
  const bar = (
    <g>
      <text x={PAD} y={barY - 10} fontSize={13} fontWeight={700} fill={MUTED}>{fill(w.bar, { t: spec.total, u: spec.unit })}</text>
      <rect x={PAD} y={barY} width={spec.total * scale} height={BH} fill="#f8f9fa" stroke="#adb5bd" strokeDasharray="5 4" />
      {blocks}
      <line x1={endX} y1={barY - 6} x2={endX} y2={barY + BH + 6} stroke={tone === INK ? "#495057" : tone} strokeWidth={3} />
    </g>
  );
  y = barY + BH + 22;
  line(PAD, y, fill(w.sum, { s: sum, t: spec.total, u: spec.unit }), 14, tone, true);
  y += 16;

  // ---- the two tiles to lay from ----
  const tileY = y;
  const TW = (W - 3 * PAD) / 2;
  const tile = (tx: number, title: string, sub: string, color: string, add: () => void, label: string) => (
    <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()} onClick={add} onKeyDown={(e) => keyTap(e, add)}>
      <rect x={tx} y={tileY} width={TW} height={60} rx={10} fill="#fff" stroke={color} strokeWidth={2.5} />
      <text x={tx + TW / 2} y={tileY + 25} fontSize={15} fontWeight={700} textAnchor="middle" fill={color}>{title}</text>
      <text x={tx + TW / 2} y={tileY + 46} fontSize={12} textAnchor="middle" fill={MUTED}>{sub}</text>
    </g>
  );
  const tiles = (
    <g>
      {tile(PAD, fill(w.addExtra, { m: m.name, v: m.value, u: spec.unit }), fill(w.extraCount, { n: state.extra, d: spec.d }), COLORS[spec.more],
        () => set({ ...state, extra: state.extra + 1 }), fill(w.addExtraLabel, { m: m.name }))}
      {tile(2 * PAD + TW, fill(w.addPair, { a: a.name, b: b.name, v: pair, u: spec.unit }), fill(w.pairCount, { n: state.pairs }), INK,
        () => set({ ...state, pairs: state.pairs + 1 }), w.addPairLabel)}
    </g>
  );
  y = tileY + 60 + 8;

  // ---- what the bar says ----
  const counts = countsOf(state);
  say(fill(w.counts, { a: a.name, na: counts[0], b: b.name, nb: counts[1] }), INK, true);
  if (state.pairs > 0 && state.extra < spec.d) say(fill(w.extrasFirst, { d: spec.d, m: m.name }), RED);
  if (state.extra > spec.d) say(fill(w.tooMany, { d: spec.d, m: m.name }), RED);
  if (now === "over") say(fill(w.over, { x: sum - spec.total, u: spec.unit }), RED);
  if (now === "skew") say(fill(w.skew, { d: spec.d }), RED);
  if (now === "done") say(fill(w.done, { p: state.pairs, d: spec.d, m: m.name, all: counts[0] + counts[1] }), GREEN, true);
  if (now === "short" && state.extra <= spec.d && !(state.pairs > 0 && state.extra < spec.d)) say(fill(w.short, { x: spec.total - sum, u: spec.unit }), MUTED);
  if (state.work) {
    const k = workOf(spec);
    say(fill(w.workLine, { t: spec.total, d: spec.d, v: m.value, rest: k.rest, a: a.value, b: b.value, pair: k.pair, p: k.pairs, u: spec.unit }), "#7048e8", true);
  }

  const items: RowItem[] = [
    { text: w.work, on: state.work, onTap: () => set({ ...state, work: !state.work }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(pairsOf(spec)) },
  ];
  const pillsY = y + 12;
  y = pillsY + pillRowsH(items, W) + 8;
  const answerLines = state.answer ? wrapTo(fill(w.answerLine, { a: spec.answer }), W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label} style={{ userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {bar}
      {tiles}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
    </svg>
  );
}
