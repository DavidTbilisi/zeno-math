// Venn counting by hand (src/math/vennCount.ts): tap a region, then put its number with the digit tiles. Every given
// fact sums its regions as they fill and goes ✓ or ✗ at once, so counting the overlap twice shows. Tap a fact to
// light the regions it adds up. "Add the circles" marks each region with how many circles count it (×2, ×3) and
// shows the plain sum minus what was counted too often; the outside box is "neither".
import { useId, useMemo } from "react";
import { centres, ovals, regionAt, VENN_H, VENN_W } from "../math/sets";
import { depth, doubleCount, factNow, setValue, solved, vennOf, type LiveVenn, type VennFact } from "../math/vennCount";
import { DigitPad, PAD_H } from "./DigitPad";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = VENN_W;
const PAD = 12;
const COLORS = ["#1c7ed6", "#e8590c", "#ae3ec9"];
const PURPLE = "#7048e8";
const BOX = { x: PAD, w: W - 2 * PAD };
/** Where the outside's number sits: a corner no circle reaches. */
const OUT = { x: PAD + 70, y: VENN_H - 40 };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Drag = { kind: "map" } | { kind: "region"; r: number } | { kind: "fact"; i: number };

export function VennCount({ state: saved, set, w: words, svgRef }: PieceProps<"vennCount">) {
  const w = words.vennCount;
  const uid = useId().replace(/:/g, "");
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LiveVenn = saved.spec.sets.length ? saved : vennOf({ ask: w.example.ask, sets: w.example.sets, facts: w.example.facts, tries: [], answer: w.example.answer });
  const { spec } = state;
  const n = spec.sets.length;
  const os = useMemo(() => ovals(n), [n]);
  const at = useMemo(() => centres(n).map((p, r) => (r === 0 ? OUT : p)), [n]);
  const all = Array.from({ length: 1 << n }, (_, r) => r);
  // Three circles leave narrow regions: smaller number boxes.
  const [bw, bh] = n === 3 ? [40, 28] : [52, 34];

  let vennY = 0;
  const pick = (r: number) => set({ ...state, sel: state.sel === r ? -1 : r });
  const { begin, svgProps } = useDrag<Drag>((d) => {
    if (d.moved) return;
    if (d.kind === "map") pick(regionAt(os, d.x0, d.y0 - vennY));
    else if (d.kind === "region") pick(d.r);
    else set({ ...state, lit: state.lit === d.i ? -1 : d.i });
  });

  const nameOf = (r: number) => {
    if (r === 0) return w.neither;
    const list = spec.sets.filter((_, i) => (r >> i) % 2).join(w.and);
    return depth(r) === n ? fill(w.all, { list }) : fill(w.only, { list });
  };
  const now = spec.facts.map((f) => factNow(state, f));
  const eq = (k: number) => {
    const { parts, sum } = now[k];
    const shown = parts.map((v) => (v === null ? "?" : String(v)));
    return parts.length > 1 ? `${shown.join(" + ")} = ${parts.every((v) => v !== null) ? sum : "?"}` : shown[0];
  };
  const markOf = (f: VennFact, k: number) => {
    const m = now[k].mark;
    return m === "ok" ? "✓" : m === "bad" ? fill(w.should, { v: f.value ?? "" }) : m === "open" ? fill(w.needs, { v: f.value ?? "" }) : "";
  };

  const parts: React.ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false, key = `${x}-${y}-${s}`) =>
    parts.push(<text key={key} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);

  let y = 8;
  wrapTo(spec.ask, W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 10;
  vennY = y;

  // ---- the picture ----
  const bad = now.findIndex((f) => f.mark === "bad");
  const litFact = state.lit >= 0 ? spec.facts[state.lit] : bad >= 0 ? spec.facts[bad] : undefined;
  const litColor = state.lit >= 0 ? "#74c0fc" : "#ffa8a8";
  const region = (x: number, paint: string, key: string, opacity: number) => {
    let el: React.ReactNode = <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} fill={paint} opacity={opacity} />;
    os.forEach((_, i) => {
      if ((x >> i) % 2) el = <g clipPath={`url(#${uid}c${i})`}>{el}</g>;
    });
    return <g key={key} mask={`url(#${uid}m${x})`}>{el}</g>;
  };
  const venn = (
    <g transform={`translate(0 ${vennY})`}>
      <defs>
        {os.map((o, i) => (
          <clipPath key={i} id={`${uid}c${i}`}>
            <ellipse cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} />
          </clipPath>
        ))}
        {all.map((x) => (
          <mask key={x} id={`${uid}m${x}`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={VENN_H}>
            <rect x={0} y={0} width={W} height={VENN_H} fill="#fff" />
            {os.map((o, i) => ((x >> i) % 2 ? null : <ellipse key={i} cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} fill="#000" />))}
          </mask>
        ))}
      </defs>
      <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} rx={10} fill="#fff" stroke="#ced4da" />
      {litFact && all.filter((x) => (x & litFact.inn) === litFact.inn && (x & litFact.out) === 0).map((x) => region(x, litColor, `l${x}`, 0.45))}
      {os.map((o, i) => (
        <ellipse key={i} cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} fill="none" stroke={COLORS[i]} strokeWidth={2.5} />
      ))}
      {os.map((o, i) =>
        wrapTo(spec.sets[i], 150, 13).map((s, k) => (
          <text key={`l${i}-${k}`} x={o.lx} y={o.ly + k * 15} fontSize={13} fontWeight={700} fill={COLORS[i]} textAnchor={o.anchor}>{s}</text>
        )),
      )}
      <text x={OUT.x} y={OUT.y - 24} fontSize={12} fontWeight={700} textAnchor="middle" fill={MUTED}>{w.neither}</text>
      <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} fill="transparent" style={{ cursor: "pointer" }} onPointerDown={(e) => begin(e, { kind: "map" })} />
      {all.map((r) => {
        const v = state.vals[r];
        const on = state.sel === r;
        const p = at[r];
        return (
          <g key={`v${r}`} role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.regionLabel, { r: nameOf(r), v: v || "?" })} style={{ cursor: "pointer" }}
            onPointerDown={(e) => begin(e, { kind: "region", r })} onKeyDown={(e) => keyTap(e, () => pick(r))}>
            <rect x={p.x - bw / 2} y={p.y - bh / 2} width={bw} height={bh} rx={8} fill={on ? "#e7f5ff" : "#fff"} stroke={on ? "#1c7ed6" : "#adb5bd"} strokeWidth={on ? 3 : 1.5} />
            <text x={p.x} y={p.y + bh / 5} fontSize={bh * 0.55} fontWeight={700} textAnchor="middle" fill={v ? INK : MUTED}>{v || "?"}</text>
            {state.double && r > 0 && depth(r) > 1 && (
              <text x={p.x + bw / 2 + 3} y={p.y - bh / 2 + 4} fontSize={13} fontWeight={700} fill={PURPLE}>{`×${depth(r)}`}</text>
            )}
          </g>
        );
      })}
    </g>
  );
  y += VENN_H + 6;

  // ---- what the picture says ----
  const asked = spec.facts.findIndex((f) => f.value === null);
  const done = solved(state);
  const status = bad >= 0
    ? fill(w.bad, { t: spec.facts[bad].text, eq: eq(bad), v: spec.facts[bad].value ?? "" })
    : state.sel >= 0 ? fill(w.picked, { r: cap(nameOf(state.sel)) })
    : done ? (asked >= 0 ? fill(w.solved, { t: spec.facts[asked].text, v: now[asked].sum }) : w.allHold)
    : w.start;
  const tone = bad >= 0 ? RED : done && state.sel < 0 ? GREEN : INK;
  wrapTo(status, W - 2 * PAD, 14).forEach((s) => line(PAD, (y += 19), s, 14, tone, tone !== INK));
  y += 12;
  const padY = y;
  y += PAD_H + 14;

  // ---- the facts ----
  line(PAD, (y += 4), w.given, 13, MUTED, true);
  y += 8;
  const cards = spec.facts.map((f, i) => {
    const ls = wrapTo(f.text, W - 2 * PAD - 300, 13);
    const h = Math.max(34, 12 + ls.length * 17);
    const card = { f, i, ls, y, h };
    y += h + 6;
    return card;
  });
  if (spec.tries.length) {
    const list = spec.tries.map((t) => `${t} ${state.reached.includes(t) ? "✓" : "…"}`).join("    ");
    line(PAD, (y += 20), fill(w.reach, { list }), 14, state.reached.length === spec.tries.length ? GREEN : INK, true);
    y += 6;
  }
  if (state.double) {
    const d = doubleCount(state);
    const s = d ? fill(w.doubleLine, { sums: d.totals.join(" + "), naive: d.naive, over: d.over, union: d.union }) : w.doubleWait;
    wrapTo(s, W - 2 * PAD, 14).forEach((t) => line(PAD, (y += 19), t, 14, PURPLE, true));
    y += 6;
  }
  const items: RowItem[] = [
    { text: w.double, on: state.double, onTap: () => set({ ...state, double: !state.double }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(vennOf(spec)) },
  ];
  const pillsY = y + 10;
  y = pillsY + pillRowsH(items, W) + 8;
  const answer = state.answer ? fill(w.answerLine, { a: spec.answer }) : "";
  const answerLines = answer ? wrapTo(answer, W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {venn}
      <DigitPad x={(W - 440) / 2} y={padY} value={state.sel >= 0 ? state.vals[state.sel] : ""} disabled={state.sel < 0}
        onChange={(v) => set(setValue(state, state.sel, v))} label={state.sel >= 0 ? fill(w.padLabel, { r: nameOf(state.sel) }) : w.padIdle} erase={w.erase} />
      {cards.map(({ f, i, ls, y: cy, h }) => {
        const on = state.lit === i;
        const m = now[i].mark;
        const color = m === "ok" ? GREEN : m === "bad" ? RED : m === "asked" ? "#1c7ed6" : INK;
        return (
          <g key={`f${i}`} role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.factLabel, { t: f.text, eq: eq(i) })} style={{ cursor: "pointer" }}
            onPointerDown={(e) => begin(e, { kind: "fact", i })} onKeyDown={(e) => keyTap(e, () => set({ ...state, lit: on ? -1 : i }))}>
            <rect x={PAD} y={cy} width={W - 2 * PAD} height={h} rx={8} fill={on ? "#e7f5ff" : "#fff"} stroke={m === "ok" ? GREEN : m === "bad" ? RED : on ? "#1c7ed6" : "#adb5bd"} strokeWidth={on || m === "bad" ? 2.5 : 1.5} />
            {ls.map((s, k) => (
              <text key={k} x={PAD + 12} y={cy + h / 2 + 5 - ((ls.length - 1) * 17) / 2 + k * 17} fontSize={13} fill={INK}>{s}</text>
            ))}
            <text x={W - PAD - 12} y={cy + h / 2 + 5} fontSize={14} fontWeight={700} textAnchor="end" fill={color}>{`${eq(i)}  ${markOf(f, i)}`.trim()}</text>
          </g>
        );
      })}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
    </svg>
  );
}
