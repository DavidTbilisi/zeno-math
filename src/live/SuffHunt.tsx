// Data sufficiency by hand (src/math/suffHunt.ts): drag a case onto a row of the decision table, or tap it and then
// the row. It stays only if it fits the row's conditions; two that fit and answer differently make the row ✗. Tap
// a row's "✓?" to say it gives one answer: the item checks it and says why. Together opens only once I and II
// alone are both ✗, the exam's order, and the rows give the letter.
import { useI18n } from "../i18n";
import { lettersIn } from "../math/masters/kit";
import { answerOf, claim, clash, enoughOf, isOpen, letterOf, markOf, place, STANDARD_ROWS, suffOf, unplace, type LiveSuff, type RowMark } from "../math/suffHunt";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const LABEL_W = 170;
const MARK_W = 120;
const CHIP_H = 26;
const COLORS = ["#1c7ed6", "#e8590c", "#ae3ec9", "#2f9e44"];

type Drag = { kind: "case"; c: number } | { kind: "row"; r: number } | { kind: "chip"; r: number; c: number } | { kind: "mark"; r: number };
type Box = { y: number; h: number };

export function SuffHunt({ state: saved, set, w: words, svgRef }: PieceProps<"suffHunt">) {
  const w = words.suffHunt;
  const { lang } = useI18n();
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LiveSuff = saved.spec.ask ? saved : exampleOf(w.example);
  const { spec } = state;
  const letters = lettersIn(lang);
  const std = spec.labels.length === 0;
  const rowName = (r: number) => (std ? w.rows[r] : spec.labels[r]);
  const caseTag = (c: number) => `${c + 1}`;

  let rowBoxes: Box[] = [];
  const rowAt = (y: number) => rowBoxes.findIndex((b) => y >= b.y && y <= b.y + b.h);
  const { drag, begin, svgProps } = useDrag<Drag>((d) => {
    if (d.kind === "case") {
      const r = d.moved ? rowAt(d.y) : -1;
      if (r >= 0) set(place(state, d.c, r));
      else if (!d.moved) set({ ...state, sel: state.sel === d.c ? -1 : d.c, note: state.sel === d.c ? null : { k: "pick", row: -1, c: d.c } });
    } else if (d.moved) return;
    else if (d.kind === "row" && state.sel >= 0) set(place(state, state.sel, d.r));
    else if (d.kind === "chip") set(unplace(state, d.c, d.r));
    else if (d.kind === "mark") set(claim(state, d.r));
  });

  const parts: React.ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false, key = `${x}-${y}-${s}`) =>
    parts.push(<text key={key} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);

  let y = 8;
  wrapTo(fill(w.find, { ask: spec.ask }), W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 8;
  spec.conds.forEach((c, k) => wrapTo(c, W - 2 * PAD, 14).forEach((s) => line(PAD, (y += 20), s, 14, COLORS[k % 4], true)));
  y += 14;

  // ---- the decision table ----
  const chipsW = W - 2 * PAD - LABEL_W - MARK_W - 16;
  const chipW = (c: number) => 24 + (caseTag(c).length + 3 + spec.cases[c].value.length) * 7.6;
  const lay = (cs: number[]) => {
    const at: { c: number; x: number; row: number }[] = [];
    let x = 0, row = 0;
    for (const c of cs) {
      if (x > 0 && x + chipW(c) > chipsW) (x = 0), row++;
      at.push({ c, x, row });
      x += chipW(c) + 6;
    }
    return { at, rows: row + 1 };
  };
  rowBoxes = spec.rows.map((_, r) => {
    const h = Math.max(48, 12 + lay(state.placed[r]).rows * (CHIP_H + 6), 10 + wrapTo(rowName(r), LABEL_W - 16, 13).length * 16);
    const b = { y, h };
    y += h + 4;
    return b;
  });
  const markText = (m: RowMark, r: number) => (m === "x" ? "✗" : m === "ok" ? "✓" : m === "skip" ? "—" : isOpen(state, r) ? w.claim : w.later);
  const markColor = (m: RowMark) => (m === "x" ? RED : m === "ok" ? GREEN : MUTED);
  const table = spec.rows.map((_, r) => {
    const b = rowBoxes[r];
    const m = markOf(state, r);
    const open = isOpen(state, r) && m !== "skip";
    const target = (state.sel >= 0 || (drag?.moved && drag.kind === "case" && rowAt(drag.y) === r)) && open;
    const pair = clash(state, r);
    return (
      <g key={`r${r}`}>
        <g role="button" tabIndex={0} aria-label={fill(w.rowLabel, { r: rowName(r) })} style={{ cursor: state.sel >= 0 ? "pointer" : "default" }}
          onPointerDown={(e) => begin(e, { kind: "row", r })} onKeyDown={(e) => keyTap(e, () => state.sel >= 0 && set(place(state, state.sel, r)))}>
          <rect x={PAD} y={b.y} width={W - 2 * PAD} height={b.h} rx={8} fill={!open ? "#f8f9fa" : target ? "#e7f5ff" : "#fff"}
            stroke={m === "x" ? RED : m === "ok" ? GREEN : target ? "#1c7ed6" : "#ced4da"} strokeWidth={m === "x" || m === "ok" || target ? 2.5 : 1.5} />
          {wrapTo(rowName(r), LABEL_W - 16, 13).map((s, k, all) => (
            <text key={k} x={PAD + 10} y={b.y + b.h / 2 + 5 - ((all.length - 1) * 16) / 2 + k * 16} fontSize={13} fontWeight={700} fill={open ? INK : MUTED}>{s}</text>
          ))}
          {state.placed[r].length === 0 && open && (
            <text x={PAD + LABEL_W} y={b.y + b.h / 2 + 5} fontSize={12} fill={MUTED}>{w.dropHere}</text>
          )}
        </g>
        {lay(state.placed[r]).at.map(({ c, x, row }) => {
          const hot = pair?.includes(c);
          const cx = PAD + LABEL_W + x, cy = b.y + 8 + row * (CHIP_H + 6);
          return (
            <g key={`c${c}`} role="button" tabIndex={0} aria-label={fill(w.chipLabel, { c: caseTag(c), v: spec.cases[c].value })} style={{ cursor: "pointer" }}
              onPointerDown={(e) => begin(e, { kind: "chip", r, c })} onKeyDown={(e) => keyTap(e, () => set(unplace(state, c, r)))}>
              <rect x={cx} y={cy} width={chipW(c)} height={CHIP_H} rx={13} fill={hot ? "#ffe3e3" : "#e9ecef"} stroke={hot ? RED : "#adb5bd"} />
              <text x={cx + 10} y={cy + 18} fontSize={13} fontWeight={700} fill={hot ? RED : INK}>{`${caseTag(c)} → ${spec.cases[c].value}`}</text>
            </g>
          );
        })}
        <g role="button" tabIndex={0} aria-pressed={m === "ok"} aria-label={fill(w.claimLabel, { r: rowName(r) })} style={{ cursor: open ? "pointer" : "default" }}
          onPointerDown={(e) => begin(e, { kind: "mark", r })} onKeyDown={(e) => keyTap(e, () => set(claim(state, r)))}>
          <rect x={W - PAD - MARK_W} y={b.y + 6} width={MARK_W - 6} height={b.h - 12} rx={8} fill={m === "open" && open ? "#fff" : "transparent"}
            stroke={m === "open" && open ? "#1c7ed6" : "none"} strokeDasharray="4 3" />
          <text x={W - PAD - MARK_W / 2 - 3} y={b.y + b.h / 2 + (m === "open" && !isOpen(state, r) ? 4 : 7)} fontSize={m === "x" || m === "ok" ? 24 : m === "open" && isOpen(state, r) ? 18 : 11}
            fontWeight={700} textAnchor="middle" fill={m === "open" && open ? "#1c7ed6" : markColor(m)}>{markText(m, r)}</text>
        </g>
      </g>
    );
  });

  // ---- what the table says ----
  const n = state.note;
  const firstBroken = (c: number, r: number) => spec.rows[r].find((k) => !spec.cases[c].fits[k]) ?? 0;
  const decided = letterOf(state);
  const status = !n
    ? decided >= 0 ? fill(w.decided, { l: letters[decided] }) : w.start
    : n.k === "pick" ? fill(w.picked, { c: caseTag(n.c) })
    : n.k === "in" ? fill(w.fits, { c: caseTag(n.c), r: rowName(n.row), v: spec.cases[n.c].value })
    : n.k === "out" ? fill(w.out, { c: caseTag(n.c), r: rowName(n.row) })
    : n.k === "nofit" ? fill(w.noFit, { c: caseTag(n.c), r: rowName(n.row), cond: spec.conds[firstBroken(n.c, n.row)] })
    : n.k === "two" ? (() => {
        const [a, b] = clash(state, n.row) ?? [n.c, n.c];
        return fill(w.two, { r: rowName(n.row), a: caseTag(a), b: caseTag(b), va: spec.cases[a].value, vb: spec.cases[b].value });
      })()
    : n.k === "locked" ? (markOf(state, n.row) === "skip" ? w.skip : w.locked)
    : n.k === "claimNo" ? fill(w.claimNo, { r: rowName(n.row) })
    : fill(w.claimYes, { r: rowName(n.row), why: spec.why[n.row] });
  const tone = n?.k === "two" || n?.k === "nofit" || n?.k === "claimNo" ? RED : n?.k === "claimYes" || (!n && decided >= 0) ? GREEN : INK;
  wrapTo(status, W - 2 * PAD, 14).forEach((s) => line(PAD, (y += 19), s, 14, tone, tone !== INK));
  y += 16;

  // ---- the cases ----
  line(PAD, (y += 4), w.cases, 13, MUTED, true);
  y += 8;
  const cards = spec.cases.map((cs, c) => {
    const ls = wrapTo(cs.show, W - 2 * PAD - 190, 13);
    const h = Math.max(34, 12 + ls.length * 17);
    const card = { c, ls, y, h };
    y += h + 6;
    return card;
  });
  const items: RowItem[] = [
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(suffOf(spec)) },
  ];
  const pillsY = y + 4;
  y = pillsY + pillRowsH(items, W) + 8;
  const real = answerOf(spec);
  const answer = state.answer ? fill(w.answerLine, { l: letters[real] }) + (decided >= 0 && decided !== real ? " " + fill(w.yours, { l: letters[decided] }) : "") : "";
  const answerLines = answer ? wrapTo(answer, W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {table}
      {cards.map(({ c, ls, y: cy, h }) => {
        const on = state.sel === c;
        const fitsAll = spec.cases[c].fits;
        return (
          <g key={`k${c}`} role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.caseLabel, { c: caseTag(c), t: spec.cases[c].show, v: spec.cases[c].value })}
            style={{ cursor: "grab" }} opacity={drag?.moved && drag.kind === "case" && drag.c === c ? 0.4 : 1}
            onPointerDown={(e) => begin(e, { kind: "case", c })}
            onKeyDown={(e) => keyTap(e, () => set({ ...state, sel: on ? -1 : c, note: on ? null : { k: "pick", row: -1, c } }))}>
            <rect x={PAD} y={cy} width={W - 2 * PAD} height={h} rx={8} fill={on ? "#e7f5ff" : "#fff"} stroke={on ? "#1c7ed6" : "#adb5bd"} strokeWidth={on ? 2.5 : 1.5} />
            <text x={PAD + 12} y={cy + h / 2 + 5} fontSize={15} fontWeight={700} fill={INK}>{caseTag(c)}</text>
            {ls.map((s, k) => (
              <text key={k} x={PAD + 40} y={cy + h / 2 + 5 - ((ls.length - 1) * 17) / 2 + k * 17} fontSize={13} fill={INK}>{s}</text>
            ))}
            <text x={W - PAD - 12} y={cy + h / 2 + 5} fontSize={13} fontWeight={700} textAnchor="end" fill={INK}>{fill(w.value, { v: spec.cases[c].value })}</text>
            {/* Which conditions this case meets is left for the reader to judge: the dots only show after it was dropped. */}
            {state.placed.some((p) => p.includes(c)) &&
              fitsAll.map((f, k) => <circle key={k} cx={W - PAD - 150 + k * 12} cy={cy + h / 2} r={4} fill={f ? COLORS[k % 4] : "none"} stroke={COLORS[k % 4]} />)}
          </g>
        );
      })}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
      {drag?.moved && drag.kind === "case" && (
        <g pointerEvents="none">
          <rect x={drag.x - 60} y={drag.y - 16} width={120} height={32} rx={16} fill="#1c7ed6" opacity={0.9} />
          <text x={drag.x} y={drag.y + 5} fontSize={13} fontWeight={700} textAnchor="middle" fill="#fff">{`${caseTag(drag.c)} → ${spec.cases[drag.c].value}`}</text>
        </g>
      )}
    </svg>
  );
}

type Example = { ask: string; conds: string[]; cases: string[]; values: string[]; fits: string[]; why: string[]; answer: number };
const exampleOf = (e: Example): LiveSuff =>
  suffOf({
    ask: e.ask,
    conds: e.conds,
    rows: STANDARD_ROWS,
    labels: [],
    enough: enoughOf(e.answer),
    why: e.why,
    cases: e.cases.map((show, i) => ({ show, value: e.values[i], fits: [...e.fits[i]].map((d) => d === "1") })),
  });

