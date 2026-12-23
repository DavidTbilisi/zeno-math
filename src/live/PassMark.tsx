// Reading by hand (src/math/passMark.ts): the passage a sentence a row. Tap a paragraph's ¶ chip to tag its role, tap
// a sentence to mark it as proof; "Check" colours the marks against the sentences the worked solution quotes.
import type { ReactNode } from "react";
import { checkOf, cycleRole, keyIds, passOf, sentencesOf, toggle, type LivePass } from "../math/passMark";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const CHIP = 92;
const TX = PAD + CHIP + 10;
const TW = W - TX - PAD - 22;
const LH = 20;
const ROLE_COLORS = ["#1971c2", "#e8590c", "#7048e8", "#0c8599", "#2f9e44"];

export function PassMark({ state: saved, set, w: words, svgRef }: PieceProps<"passMark">) {
  const w = words.passMark;
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LivePass = saved.spec.paras.length ? saved : passOf({ ...w.example, paras: [...w.example.paras], keys: w.example.keys.map((k) => ({ ...k })) });
  const { spec } = state;
  const key = state.checked ? keyIds(spec) : new Set<string>();
  const parts: ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false) =>
    parts.push(<text key={`t${parts.length}`} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);
  let y = 8;
  const say = (s: string, color = INK, bold = false) => wrapTo(s, W - 2 * PAD, 14).forEach((l) => line(PAD, (y += 19), l, 14, color, bold));
  wrapTo(spec.ask, W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 16;

  const rows: ReactNode[] = [];
  spec.paras.forEach((para, p) => {
    const top = y;
    sentencesOf(para).forEach((s, i) => {
      const id = `${p}:${i}`;
      const lines = wrapTo(s.text, TW, 14);
      const h = lines.length * LH + 6;
      const on = state.marked.includes(id);
      const inKey = key.has(id);
      const fillC = !on ? (inKey ? "#fff" : "none") : !state.checked ? "#fff3bf" : inKey ? "#d3f9d8" : "#ffe3e3";
      const stroke = state.checked && inKey ? GREEN : on ? (state.checked ? RED : "#f59f00") : "none";
      const mark = state.checked ? (on && inKey ? "✓" : on ? "✗" : inKey ? "?" : "") : "";
      const tap = () => set(toggle(state, id));
      rows.push(
        <g key={id} role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.sentence, { p: p + 1, s: i + 1 })} style={{ cursor: "pointer" }}
          onPointerDown={(e) => e.stopPropagation()} onClick={tap} onKeyDown={(e) => keyTap(e, tap)}>
          <rect x={TX - 4} y={y} width={TW + 30} height={h} rx={5} fill={fillC === "none" ? "transparent" : fillC} stroke={stroke} strokeWidth={1.5} strokeDasharray={state.checked && inKey && !on ? "5 3" : undefined} />
          {lines.map((l, j) => (
            <text key={j} x={TX} y={y + 17 + j * LH} fontSize={14} fill={INK}>{l}</text>
          ))}
          {mark && <text x={TX + TW + 12} y={y + 18} fontSize={15} fontWeight={700} textAnchor="middle" fill={mark === "✗" ? RED : GREEN}>{mark}</text>}
        </g>,
      );
      y += h + 2;
    });
    // The ¶ chip: its role tag, tapped round the names and back to none.
    const r = state.roles[p] ?? -1;
    const color = r < 0 ? MUTED : ROLE_COLORS[r % ROLE_COLORS.length];
    const tag = () => set(cycleRole(state, p, w.roles.length));
    rows.push(
      <g key={`c${p}`} role="button" tabIndex={0} aria-label={fill(w.tagLabel, { p: p + 1, r: r < 0 ? w.tag : w.roles[r] })} style={{ cursor: "pointer" }}
        onPointerDown={(e) => e.stopPropagation()} onClick={tag} onKeyDown={(e) => keyTap(e, tag)}>
        <rect x={PAD} y={top} width={CHIP} height={Math.max(44, y - top - 2)} rx={8} fill={r < 0 ? "#f8f9fa" : "#fff"} stroke={color} strokeWidth={r < 0 ? 1 : 2} />
        <text x={PAD + CHIP / 2} y={top + 18} fontSize={13} fontWeight={700} textAnchor="middle" fill={color}>¶{p + 1}</text>
        {wrapTo(r < 0 ? w.tag : w.roles[r], CHIP - 10, 11).map((l, j) => (
          <text key={j} x={PAD + CHIP / 2} y={top + 34 + j * 14} fontSize={11} textAnchor="middle" fill={color}>{l}</text>
        ))}
      </g>,
    );
    y = Math.max(y, top + 46) + 12;
  });

  if (!state.checked) say(fill(w.marked, { n: state.marked.length }), MUTED);
  else {
    const c = checkOf(state);
    const all = c.found.length + c.missed.length;
    say(fill(w.found, { f: c.found.length, k: all }), c.missed.length || c.extra.length ? INK : GREEN, true);
    if (c.extra.length) say(fill(w.extra, { n: c.extra.length }), RED);
    if (c.missed.length) say(fill(w.missed, { n: c.missed.length }), MUTED);
    if (!c.missed.length && !c.extra.length) say(w.allFound, GREEN, true);
  }

  const items: RowItem[] = [
    { text: w.check, on: state.checked, onTap: () => set({ ...state, checked: !state.checked }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(passOf(spec)) },
  ];
  const pillsY = y + 12;
  y = pillsY + pillRowsH(items, W) + 8;
  const answerLines = state.answer ? wrapTo(fill(w.answerLine, { a: spec.answer }), W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label} style={{ userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {rows}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
    </svg>
  );
}
