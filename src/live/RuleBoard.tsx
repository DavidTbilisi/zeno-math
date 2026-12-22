// A logic game by hand (src/math/ruleBoard.ts): the places across the top (groups as boxes, an order as numbered
// cells), the ones still to place in a tray under them, the rules under that. Drag one into a place, or tap it and then
// the place; a full place takes no more. Each rule is green once it holds, red once it breaks, grey while it waits on
// someone unplaced, and the line under the rules counts the ways to fill the rest, so a dead end shows the moment it is
// made. "Where can it go?" lights the places the picked one can still take. The question's "if …" is a switch, and each
// answer option can be tried: a whole arrangement is laid out on the board, a statement is added as one more rule.
import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { BOARD_PRESETS, boardNow, place, placesFor, ruleBoardOf, tw, type BoardNow } from "../math/ruleBoard";
import { BLUE, GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const TOK_H = 30;
const GAP = 8;
const tokW = (s: string) => Math.ceil(tw(s, 14)) + 22;
type Rect = { x: number; y: number; w: number; h: number };
const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** Lays tokens left to right from (x, y), a new row when the next would pass `right`; returns each one's box. */
function flowTokens(names: string[], x0: number, y0: number, right: number): Rect[] {
  let [x, y] = [x0, y0];
  return names.map((n) => {
    const w = tokW(n);
    if (x > x0 && x + w > right) (x = x0), (y += TOK_H + GAP);
    const r = { x, y, w, h: TOK_H };
    x += w + GAP;
    return r;
  });
}
/** Words wrapped to `px` wide at a font size, Georgian letters measured wider than Latin ones. */
export function wrapTo(s: string, px: number, size: number): string[] {
  const out: string[] = [];
  for (const word of s.split(" ")) {
    const last = out.at(-1);
    if (last !== undefined && tw(`${last} ${word}`, size) <= px) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}
const bottomOf = (rs: Rect[], y0: number) => (rs.length ? Math.max(...rs.map((r) => r.y + r.h)) : y0);

type Layout = { places: Rect[]; labels: { x: number; y: number; text: string; anchor: "start" | "middle" }[]; tokens: Rect[]; pool: Rect; bottom: number };

/** Where every place and token goes: a group's members wrap inside its box, a slot holds one; the pool takes the rest. */
function layout(now: BoardNow, top: number, w: { pool: string }): Layout {
  const { b, shown, filled } = now;
  const tokens: Rect[] = new Array(b.items.length);
  const places: Rect[] = [];
  const labels: Layout["labels"] = [];
  let y = top;
  if (b.mode === "bins") {
    const n = b.places.length;
    const bw = (W - 2 * PAD - GAP * (n - 1)) / n;
    let h = 76;
    const inner = b.places.map((_, p) => b.items.map((_, i) => i).filter((i) => shown[i] === p));
    inner.forEach((members, p) => {
      const x = PAD + p * (bw + GAP);
      const rs = flowTokens(members.map((i) => b.items[i]), x + 8, y + 30, x + bw - 8);
      members.forEach((i, k) => (tokens[i] = rs[k]));
      h = Math.max(h, bottomOf(rs, y) - y + 10);
    });
    b.places.forEach((pl, p) => {
      const x = PAD + p * (bw + GAP);
      places.push({ x, y, w: bw, h });
      const cap = pl.max === Infinity ? `${filled[p]}` : pl.min === pl.max ? `${filled[p]}/${pl.max}` : `${filled[p]} (${pl.min}–${pl.max})`;
      labels.push({ x: x + 10, y: y + 20, text: `${pl.name} · ${cap}`, anchor: "start" });
    });
    y += h + 14;
  } else {
    const cw = Math.max(...b.items.map(tokW), ...b.places.map((p) => Math.ceil(tw(p.name, 12)) + 10)) + 12;
    const cols = Math.max(1, Math.floor((W - 2 * PAD + GAP) / (cw + GAP)));
    b.places.forEach((pl, p) => {
      const [c, r] = [p % cols, Math.floor(p / cols)];
      const x = PAD + c * (cw + GAP);
      const cy = y + r * 70;
      places.push({ x, y: cy + 18, w: cw, h: 44 });
      labels.push({ x: x + cw / 2, y: cy + 12, text: pl.name, anchor: "middle" });
    });
    b.items.forEach((name, i) => {
      if (shown[i] < 0) return;
      const pr = places[shown[i]];
      const tw0 = tokW(name);
      tokens[i] = { x: pr.x + (pr.w - tw0) / 2, y: pr.y + 7, w: tw0, h: TOK_H };
    });
    y += Math.ceil(b.places.length / cols) * 70 + 8;
  }
  const left = b.items.map((_, i) => i).filter((i) => shown[i] < 0);
  const rs = flowTokens(left.map((i) => b.items[i]), PAD + 10, y + 30, W - PAD - 10);
  left.forEach((i, k) => (tokens[i] = rs[k]));
  const pool = { x: PAD, y, w: W - 2 * PAD, h: Math.max(78, bottomOf(rs, y) - y + 12) };
  labels.push({ x: PAD + 10, y: y + 20, text: w.pool, anchor: "start" });
  return { places, labels, tokens, pool, bottom: pool.y + pool.h };
}

export function RuleBoard({ state, set, w: words, svgRef }: PieceProps<"ruleBoard">) {
  const w = words.ruleBoard;
  const { t } = useI18n();
  const bw = t.logicWords.board;
  const [sel, setSel] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const read = useMemo(() => {
    try {
      return { now: boardNow(state, bw) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [state, bw]);
  const { drag, begin, svgProps } = useDrag<{ i: number }>((d) => {
    if (!read.now) return;
    if (!d.moved) return setSel((s) => (s === d.i ? null : d.i));
    const p = lay!.places.findIndex((r) => inside(r, d.x, d.y));
    if (p >= 0) set(place(state, read.now.b, d.i, p));
    else if (inside(lay!.pool, d.x, d.y)) set(place(state, read.now.b, d.i, -1));
    setSel(null);
  });
  const picked = drag?.moved ? drag.i : sel;
  const can = useMemo(() => {
    if (!hint || picked === null || !read.now) return null;
    try {
      return placesFor(state, picked, bw);
    } catch {
      return null;
    }
  }, [hint, picked, state, bw, read.now]);

  if (!read.now) {
    return (
      <svg ref={svgRef} width={W} height={80} viewBox={`0 0 ${W} 80`} className="hand-pic" fontFamily={FONT}>
        <text x={PAD} y={40} fontSize={15} fill={RED}>{read.error}</text>
      </svg>
    );
  }
  const now = read.now;
  const { b } = now;
  const testing = state.test >= 0 && !!now.options[state.test]?.pos;
  const howLines = wrapTo(w.how, W - 2 * PAD, 13);
  const top = 12 + howLines.length * 18 + 8;
  const lay = layout(now, top, w);
  const putSel = (p: number) => {
    if (sel === null || testing) return;
    set(place(state, b, sel, p));
    setSel(null);
  };

  // The rules, each wrapped to the width, a mark before it.
  let y = lay.bottom + 34;
  const ruleRows: { y: number; lines: string[]; color: string; mark: string; strong: boolean }[] = [];
  const lines = [...now.rules, ...(state.suppose && now.ask ? [{ ...now.ask, text: fill(w.suppose, { s: now.ask.text }) }] : [])];
  for (const r of lines) {
    const ls = wrapTo(r.text, W - 2 * PAD - 34, 14);
    ruleRows.push({ y, lines: ls, color: r.now === true ? GREEN : r.now === false ? RED : INK, mark: r.now === true ? "✓" : r.now === false ? "✗" : "·", strong: r.now !== null });
    y += ls.length * 19 + 6;
  }
  const allPlaced = now.shown.every((p) => p >= 0);
  const status = now.ways === 0 ? w.none : allPlaced && now.ways === 1 ? w.done : now.ways === 1 ? w.one : fill(w.ways, { n: now.ways });
  const statusColor = now.ways === 0 ? RED : now.ways === 1 ? GREEN : INK;
  const statusY = y + 14;
  y = statusY + 18;
  const tried = now.options[state.test];
  const triedLines = tried ? wrapTo(fill(w.tried, { l: tried.label, s: tried.text }), W - 2 * PAD, 13) : [];
  const triedY = y + 4;
  y += triedLines.length * 18 + (triedLines.length ? 8 : 0);

  const items: RowItem[] = [];
  if (now.ask) items.push({ text: fill(w.suppose, { s: now.ask.text }), on: state.suppose, onTap: () => set({ ...state, suppose: !state.suppose }) });
  items.push({ text: w.hint, on: hint, onTap: () => setHint(!hint) });
  items.push({ text: w.clear, onTap: () => (set({ ...state, pos: [], test: -1 }), setSel(null)) });
  const others = BOARD_PRESETS.filter((p) => p.spec.board);
  const k = others.findIndex((p) => p.spec.board!.pool === state.spec.pool && p.spec.board!.places === state.spec.places);
  items.push({ text: w.another, onTap: () => (set(ruleBoardOf(others[(k + 1) % others.length].spec.board!)), setSel(null)) });
  if (now.options.length) {
    items.push({ text: w.try, brk: true });
    now.options.forEach((o, i) => items.push({ text: o.label, title: `${o.label} ${o.text}`, on: state.test === i, onTap: () => set({ ...state, test: state.test === i ? -1 : i }) }));
  }
  const pillsY = y + 6;
  const H = pillsY + pillRowsH(items, W) + 10;

  const token = (i: number) => {
    const r = lay.tokens[i];
    if (!r) return null;
    const dragging = drag?.moved && drag.i === i;
    const on = sel === i;
    const at = now.shown[i] < 0 ? w.pool : b.places[now.shown[i]].name;
    return (
      <g key={i} role="button" tabIndex={testing ? -1 : 0} aria-label={`${b.items[i]}: ${at}`} aria-pressed={on}
        opacity={dragging ? 0.3 : 1} style={{ cursor: testing ? "default" : "grab" }}
        onPointerDown={(e) => !testing && begin(e, { i })} onKeyDown={(e) => !testing && keyTap(e, () => setSel(on ? null : i))}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={8} fill={on ? BLUE : testing ? "#fff3bf" : "#e7f5ff"} stroke={on ? BLUE : "#74c0fc"} strokeWidth={1.5} />
        <text x={r.x + r.w / 2} y={r.y + 20} fontSize={14} fontWeight={600} textAnchor="middle" fill={on ? "#fff" : INK} pointerEvents="none">{b.items[i]}</text>
      </g>
    );
  };

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {howLines.map((l, k2) => (
        <text key={k2} x={PAD} y={22 + k2 * 18} fontSize={13} fill={MUTED}>{l}</text>
      ))}
      {lay.places.map((r, p) => {
        const ok = can?.[p];
        const stroke = can ? (ok ? GREEN : "#dee2e6") : sel !== null ? BLUE : "#adb5bd";
        return (
          <g key={p} role="button" tabIndex={sel === null ? -1 : 0} aria-label={b.places[p].name}
            onClick={() => putSel(p)} onKeyDown={(e) => keyTap(e, () => putSel(p))} style={{ cursor: sel === null ? "default" : "pointer" }}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={10} fill={can && ok ? "#ebfbee" : "#f8f9fa"} stroke={stroke} strokeWidth={can && ok ? 2.5 : 1.5} />
          </g>
        );
      })}
      <g role="button" tabIndex={sel === null ? -1 : 0} aria-label={w.pool} onClick={() => putSel(-1)} onKeyDown={(e) => keyTap(e, () => putSel(-1))}>
        <rect x={lay.pool.x} y={lay.pool.y} width={lay.pool.w} height={lay.pool.h} rx={10} fill="#fff" stroke="#ced4da" strokeDasharray="6 4" />
      </g>
      {lay.labels.map((l, k2) => (
        <text key={k2} x={l.x} y={l.y} fontSize={l.anchor === "middle" ? 12 : 13} fontWeight={600} textAnchor={l.anchor} fill={MUTED} pointerEvents="none">{l.text}</text>
      ))}
      {b.items.map((_, i) => token(i))}
      {drag?.moved && (
        <g pointerEvents="none">
          <rect x={drag.x - tokW(b.items[drag.i]) / 2} y={drag.y - TOK_H / 2} width={tokW(b.items[drag.i])} height={TOK_H} rx={8} fill={BLUE} opacity={0.9} />
          <text x={drag.x} y={drag.y + 5} fontSize={14} fontWeight={600} textAnchor="middle" fill="#fff">{b.items[drag.i]}</text>
        </g>
      )}
      <text x={PAD} y={lay.bottom + 24} fontSize={13} fontWeight={700} fill={MUTED}>{w.rules}</text>
      {ruleRows.map((r, k2) => (
        <g key={k2}>
          <text x={PAD + 6} y={r.y + 14} fontSize={16} fontWeight={700} fill={r.color}>{r.mark}</text>
          {r.lines.map((l, j) => (
            <text key={j} x={PAD + 28} y={r.y + 14 + j * 19} fontSize={14} fontWeight={r.strong ? 600 : 400} fill={r.color}>{l}</text>
          ))}
        </g>
      ))}
      <text x={PAD} y={statusY} fontSize={15} fontWeight={700} fill={statusColor} role="status">{status}</text>
      {triedLines.map((l, k2) => (
        <text key={k2} x={PAD} y={triedY + k2 * 18} fontSize={13} fill="#e8590c">{l}</text>
      ))}
      <PillRows items={items} w={W} y={pillsY} />
    </svg>
  );
}
