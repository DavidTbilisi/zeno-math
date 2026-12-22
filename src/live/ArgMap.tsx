// Arguments by hand (src/math/logicArgue.ts): the premises, the gap the argument jumps and the conclusion as a map,
// the answer options as cards under it. Drag a card onto the map, or tap it, to drop it into the gap: the gap shows
// whether it closes it, cuts it or misses it, and the conclusion's bar how often it holds now against before. Every
// card tried keeps its verdict; "Answer" names the option that moves the conclusion most the asked way.
import { useMemo } from "react";
import { useI18n } from "../i18n";
import { argMapOf, readArgument, SW_PRESETS, type ArgRead, type Judged } from "../math/logicArgue";
import { toText } from "../math/logic";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const PURPLE = "#ae3ec9";
const BLUE = "#1c7ed6";
const pct = (v: number) => `${Math.round(v * 100)}%`;
const toneOf = (j: Judged) =>
  ({ sufficient: GREEN, strengthens: GREEN, defeater: RED, weakens: RED, conflicts: "#e8590c", irrelevant: "#868e96", necessary: BLUE })[j.verdict];

export function ArgMap({ state: saved, set, w: words, svgRef }: PieceProps<"argMap">) {
  const w = words.argMap;
  const { t, lang } = useI18n();
  // A piece put on a board starts empty and shows an example until it is first touched: the exam's own in Georgian.
  const state = saved.spec.premises ? saved : argMapOf(SW_PRESETS[lang === "ka" ? 0 : 2].spec.sw!);
  const lw = t.logicWords;
  const sw = lw.sw;
  const read = useMemo((): { r: ArgRead } | { error: string } => {
    try {
      return { r: readArgument(state.spec, lw) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [state.spec, lw]);
  const r = "r" in read ? read.r : undefined;

  const drop = (i: number) => set({ ...state, on: i, tried: state.tried.includes(i) ? state.tried : [...state.tried, i] });
  // Where the map ends: a card let go above it is dropped into the gap.
  let mapBottom = 0;
  const { drag, begin, svgProps } = useDrag<{ i: number }>((d) => {
    if (!d.moved || d.y < mapBottom) drop(d.i);
  });

  if (!r) {
    return (
      <svg ref={svgRef} width={W} height={80} viewBox={`0 0 ${W} 80`} className="hand-pic" fontFamily={FONT}>
        <text x={PAD} y={40} fontSize={15} fill={RED}>{"error" in read ? read.error : ""}</text>
      </svg>
    );
  }

  const verdictText = (j: Judged) => sw.verdicts[j.verdict] + (j.necessary && j.verdict !== "sufficient" ? ` · ${sw.verdicts.necessary}` : "");
  const on = state.on >= 0 ? r.judged[state.on] : undefined;
  const parts: React.ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false, key = `${x}-${y}-${s}`) =>
    parts.push(<text key={key} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);

  let y = 8;
  wrapTo(sw.titles[state.spec.ask], W - 2 * PAD, 16).forEach((s) => (line(PAD, (y += 20), s, 16, INK, true)));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 14;

  // The premises, side by side.
  line(PAD, (y += 4), sw.premises, 12, MUTED, true);
  y += 6;
  const n = r.premises.length;
  const bw = (W - 2 * PAD - (n - 1) * 12) / n;
  const pLines = r.premises.map((p) => wrapTo(r.say(p), bw - 20, 13));
  const ph = 34 + Math.max(...pLines.map((ls) => ls.length)) * 17;
  r.premises.forEach((p, i) => {
    const x = PAD + i * (bw + 12);
    parts.push(<rect key={`p${i}`} x={x} y={y} width={bw} height={ph} rx={8} fill="#f8f9fa" stroke="#868e96" />);
    line(x + 10, y + 20, toText(p), 14, INK, true);
    pLines[i].forEach((s, k) => line(x + 10, y + 38 + k * 17, s, 13, INK));
  });
  y += ph + 4;
  if (r.links.length) wrapTo(`${sw.links}: ${r.links.map((l) => r.say(l)).join("; ")}`, W - 2 * PAD, 12).forEach((s) => line(PAD, (y += 16), s, 12, MUTED));
  const arrowAt = (y0: number) =>
    parts.push(<path key={`a${y0}`} d={`M${W / 2} ${y0 + 2}V${y0 + 24}M${W / 2 - 6} ${y0 + 17}L${W / 2} ${y0 + 24}L${W / 2 + 6} ${y0 + 17}`} stroke="#868e96" strokeWidth={2} fill="none" />);
  arrowAt(y + 4);
  y += 30;

  // The gap: empty (a question), the bridges when shown, or the option dropped into it.
  const gapLines: { s: string; color: string; bold?: boolean }[] = [];
  if (on) {
    wrapTo(`${on.label} ${toText(on.node)} — ${r.say(on.node)}`, W - 2 * PAD - 24, 14).forEach((s, k) => gapLines.push({ s, color: INK, bold: k === 0 }));
    gapLines.push({ s: verdictText(on), color: toneOf(on), bold: true });
  }
  if (state.gap) {
    const br = r.bridges.length ? r.bridges.map((b) => `${toText(b)} — ${r.say(b)}`) : [r.valid ? sw.noGap : sw.noBridge];
    br.forEach((b) => wrapTo(b, W - 2 * PAD - 24, 13).forEach((s) => gapLines.push({ s, color: PURPLE })));
  }
  if (!gapLines.length) gapLines.push({ s: w.dropHere, color: MUTED });
  const gh = 30 + gapLines.length * 18;
  const hot = drag?.moved;
  parts.push(
    <rect key="gap" x={PAD} y={y} width={W - 2 * PAD} height={gh} rx={9} fill={on ? "#fff" : hot ? "#f3d9fa" : "#f8f0fc"}
      stroke={on ? toneOf(on) : PURPLE} strokeWidth={on ? 2.5 : 1.6} strokeDasharray={on ? undefined : "6 4"} />,
  );
  line(PAD + 12, y + 20, sw.gapTitle, 12, PURPLE, true);
  gapLines.forEach((g, k) => line(PAD + 12, y + 40 + k * 18, g.s, g.bold ? 14 : 13, g.color, g.bold, `g${k}`));
  y += gh;
  arrowAt(y + 4);
  y += 30;

  // The conclusion and how often it holds: the tick before, the bar with the option dropped in.
  const cLines = wrapTo(r.say(r.concl), W - 2 * PAD - 230, 13);
  const ch = Math.max(56, 30 + cLines.length * 17);
  parts.push(<rect key="c" x={PAD} y={y} width={W - 2 * PAD} height={ch} rx={9} fill="#e7f5ff" stroke={BLUE} strokeWidth={1.6} />);
  line(PAD + 12, y + 20, `${sw.conclusion}: ${toText(r.concl)}`, 13, BLUE, true);
  cLines.forEach((s, k) => line(PAD + 12, y + 38 + k * 17, s, 13, INK));
  const bx = W - PAD - 200;
  const by = y + ch / 2 - 6;
  const after = on && !Number.isNaN(on.after) ? on.after : undefined;
  parts.push(<rect key="bar0" x={bx} y={by} width={150} height={12} rx={3} fill="#dee2e6" />);
  if (after !== undefined) parts.push(<rect key="bar1" x={bx} y={by} width={150 * after} height={12} rx={3} fill={after > r.before + 1e-9 ? GREEN : after < r.before - 1e-9 ? RED : "#adb5bd"} />);
  parts.push(<line key="tick" x1={bx + 150 * r.before} y1={by - 5} x2={bx + 150 * r.before} y2={by + 17} stroke={INK} strokeWidth={2} />);
  line(bx + 156, by + 11, pct(after ?? r.before), 12, INK, true);
  y += ch + 8;
  const chance = on ? (Number.isNaN(on.after) ? w.denies : fill(w.chance, { a: pct(on.after), b: pct(r.before) })) : fill(sw.baseline, { p: pct(r.before) });
  wrapTo(chance, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 17), s, 13, on ? toneOf(on) : MUTED, !!on));
  mapBottom = y + 6;
  y += 14;

  // The option cards.
  line(PAD, (y += 4), fill(w.tried, { k: state.tried.length, n: r.judged.length }), 13, INK, true);
  y += 8;
  const cards = r.judged.map((j, i) => {
    const ls = wrapTo(r.say(j.node), W - 2 * PAD - 290, 13);
    const h = Math.max(40, 14 + ls.length * 17);
    const c = { i, j, ls, y, h };
    y += h + 6;
    return c;
  });
  const items: RowItem[] = [
    { text: state.gap ? w.hideGap : w.showGap, on: state.gap, onTap: () => set({ ...state, gap: !state.gap }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, brk: true, onTap: () => set({ ...argMapOf(state.spec) }) },
  ];
  const k = SW_PRESETS.findIndex((p) => p.spec.sw?.legend === state.spec.legend);
  const next = SW_PRESETS[(k + 1) % SW_PRESETS.length].spec.sw;
  if (next) items.push({ text: w.another, onTap: () => set(argMapOf(next)) });
  const pillsY = y + 4;
  y = pillsY + pillRowsH(items, W) + 8;
  const answer = state.answer ? (r.winners.length ? fill(sw.most[state.spec.ask], { list: r.winners.join(", ") }) : sw.none[state.spec.ask]) : "";
  const answerLines = answer ? wrapTo(answer, W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {cards.map(({ i, j, ls, y: cy, h }) => {
        const tried = state.tried.includes(i);
        const act = () => drop(i);
        return (
          <g key={i} role="button" tabIndex={0} aria-pressed={state.on === i} aria-label={fill(w.cardLabel, { s: j.label, t: r.say(j.node) })}
            style={{ cursor: "grab" }} opacity={drag?.moved && drag.i === i ? 0.4 : 1} onPointerDown={(e) => begin(e, { i })} onKeyDown={(e) => keyTap(e, act)}>
            <rect x={PAD} y={cy} width={W - 2 * PAD} height={h} rx={8} fill={state.on === i ? "#e7f5ff" : "#fff"} stroke={state.on === i ? BLUE : tried ? toneOf(j) : "#adb5bd"} strokeWidth={state.on === i ? 2.5 : 1.5} />
            <text x={PAD + 10} y={cy + h / 2 + 5} fontSize={15} fontWeight={700} fill={INK}>{j.label}</text>
            <text x={PAD + 52} y={cy + h / 2 + 5} fontSize={14} fontWeight={700} fill={MUTED}>{toText(j.node)}</text>
            {ls.map((s, k2) => (
              <text key={k2} x={PAD + 110} y={cy + h / 2 + 5 - ((ls.length - 1) * 17) / 2 + k2 * 17} fontSize={13} fill={INK}>{s}</text>
            ))}
            {tried && <text x={W - PAD - 10} y={cy + h / 2 + 5} fontSize={13} fontWeight={700} textAnchor="end" fill={toneOf(j)}>{verdictText(j)}</text>}
          </g>
        );
      })}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={state.spec.ask === "strengthen" ? GREEN : RED}>{s}</text>
      ))}
      {drag?.moved && (
        <g pointerEvents="none">
          <rect x={drag.x - 40} y={drag.y - 18} width={80} height={36} rx={9} fill={BLUE} opacity={0.9} />
          <text x={drag.x} y={drag.y + 6} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff">{r.judged[drag.i].label}</text>
        </g>
      )}
    </svg>
  );
}
