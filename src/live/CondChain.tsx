// "If … then" by hand (src/math/condChain.ts): the letters and what they stand for, then the rules as arrow cards. Tap
// a letter before the arrow to flip the card round it (the contrapositive, the same rule read backwards); drag one
// card onto another, or tap one and then the other, to link them when the end of one is a start of the other: the new
// card is added under them. Each answer option is tested at the bottom: it follows from the rules, or a row of values
// where every rule holds and it fails is shown, with the trap named when it only turns a card round.
import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import { arrowText, cardsOf, condChainOf, flip, link, litText, readCond, sameArrow, verdict, type Arrow, type Card, type CondRead, type Lit } from "../math/condChain";
import { tw } from "../math/ruleBoard";
import { COND_ITEMS, condOf } from "../math/masters/conds";
import { lettersIn } from "../math/masters/kit";
import { toText } from "../math/logic";
import { BLUE, GREEN, keyTap, MUTED, Pill, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const CHIP_H = 32;
const chipW = (s: string) => Math.ceil(tw(s, 16)) + 20;
type Rect = { x: number; y: number; w: number; h: number };
const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

type Msg = { text: string; color: string };

export function CondChain({ state, set, w: words, svgRef }: PieceProps<"condChain">) {
  const w = words.condChain;
  const { t, lang } = useI18n();
  const lw = t.logicWords;
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState<Msg | null>(null);
  const read = useMemo((): { r: CondRead } | { error: string } => {
    try {
      return { r: readCond(state.spec, lw) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [state.spec, lw]);
  const r = "r" in read ? read.r : undefined;
  const cards = state.cards;

  const word = (l: Lit) => (r?.names[l.v] ? `${l.neg ? `${w.not} ` : ""}${r.names[l.v]}` : "");
  const words1 = (a: Arrow) => (a.ifs.every((l) => r?.names[l.v]) && r?.names[a.then.v] ? `${w.if} ${a.ifs.map(word).join(` ${w.and} `)}, ${w.then} ${word(a.then)}` : "");

  const doFlip = (i: number, k: number) => {
    const c = cards[i];
    set({ ...state, cards: cards.map((x, j) => (j === i ? { ...flip(c, k), made: c.made } : x)) });
    setMsg({ text: fill(w.flipped, { n: i + 1 }), color: INK });
  };
  const doLink = (i: number, j: number) => {
    setSel(null);
    if (i === j) return;
    const made = link(cards[i], cards[j]) ?? link(cards[j], cards[i]);
    if (!made) return setMsg({ text: fill(w.noLink, { a: i + 1, b: j + 1 }), color: RED });
    if (made.ifs.some((l) => l.v === made.then.v)) return setMsg({ text: w.empty, color: MUTED });
    const k = cards.findIndex((c) => sameArrow(c, made));
    if (k >= 0) return setMsg({ text: fill(w.have, { n: k + 1 }), color: MUTED });
    set({ ...state, cards: [...cards, { ...made, made: true }] });
    setMsg({ text: fill(w.linked, { a: i + 1, b: j + 1, n: cards.length + 1 }), color: GREEN });
  };
  const { drag, begin, svgProps } = useDrag<{ i: number }>((d) => {
    if (!d.moved) {
      if (sel === null) return setSel(d.i);
      return doLink(sel, d.i);
    }
    const j = boxes.findIndex((b) => inside(b, d.x, d.y));
    if (j >= 0) doLink(d.i, j);
  });

  if (!r) {
    return (
      <svg ref={svgRef} width={W} height={80} viewBox={`0 0 ${W} 80`} className="hand-pic" fontFamily={FONT}>
        <text x={PAD} y={40} fontSize={15} fill={RED}>{"error" in read ? read.error : ""}</text>
      </svg>
    );
  }

  // The words at the top: how to use it, then the letters and what they stand for.
  const how = wrapTo(w.how, W - 2 * PAD, 13);
  let y = 12 + how.length * 18 + 6;
  const names = Object.entries(r.names).flatMap(([v, s]) => wrapTo(`${v} = ${s}`, W - 2 * PAD, 14));
  const namesY = y + 4;
  y += names.length * 20 + (names.length ? 10 : 0);
  const facts = r.ruleArrows.flatMap((as, i) => (as ? [] : [r.rules[i]]));
  const factsY = y;
  y += facts.length * 22;

  // The cards, one a row: the letters as chips, the same rule in words under them.
  const boxes: Rect[] = [];
  const rows = cards.map((c) => {
    const said = words1(c) ? wrapTo(words1(c), W - 2 * PAD - 60, 12) : [];
    const h = CHIP_H + 18 + said.length * 16;
    const b = { x: PAD, y, w: W - 2 * PAD, h };
    boxes.push(b);
    y += h + 8;
    return { b, said };
  });
  const msgY = y + 16;
  y += msg ? 28 : 6;

  // The answer options and the one being tested.
  const letters = lettersIn(lang);
  const v = state.test >= 0 && r.claims[state.test] ? verdict(r, cards, state.test, state.spec.same) : undefined;
  const claim = v && r.claims[state.test];
  const lines: Msg[] = [];
  if (v && claim) {
    const a = claim.arrow;
    lines.push({ text: `(${letters[state.test]}) ${a ? arrowText(a) : ""}`, color: INK });
    if (a && words1(a)) wrapTo(words1(a), W - 2 * PAD, 13).forEach((s) => lines.push({ text: s, color: MUTED }));
    const yes = state.spec.same ? w.sameYes : w.follows;
    const no = state.spec.same ? w.sameNo : w.fails;
    if (v.holds) lines.push({ text: v.card >= 0 ? fill(w.isCard, { s: yes, n: v.card + 1 }) : fill(w.makeIt, { s: yes }), color: GREEN });
    else {
      const row = r.vars.map((x) => `${x} ${v.counter![x] ? "✓" : "✗"}`).join("   ");
      wrapTo(fill(no, { row }), W - 2 * PAD, 13).forEach((s) => lines.push({ text: s, color: RED }));
      if (v.trap) lines.push({ text: fill(v.trap.kind === "converse" ? w.converse : w.inverse, { n: v.trap.card + 1 }), color: RED });
    }
  }
  const items: RowItem[] = [{ text: w.test }];
  r.claims.forEach((_, i) => items.push({ text: `(${letters[i]})`, on: state.test === i, onTap: () => set({ ...state, test: state.test === i ? -1 : i }) }));
  items.push({ text: w.reset, brk: true, onTap: () => (set({ ...state, cards: cardsOf(r), test: -1 }), setSel(null), setMsg(null)) });
  const k = COND_ITEMS.findIndex((it) => condOf(it.paper, it.n, lang)?.rules === state.spec.rules);
  const next = COND_ITEMS[(k + 1) % COND_ITEMS.length];
  items.push({ text: w.another, onTap: () => (set(condChainOf(condOf(next.paper, next.n, lang)!, lw)), setSel(null), setMsg(null)) });
  const pillsY = y;
  const linesY = pillsY + pillRowsH(items, W) + 14;
  const H = linesY + lines.length * 19 + 10;

  const card = (c: Card, i: number) => {
    const { b, said } = rows[i];
    const on = sel === i;
    const lifted = drag?.moved && drag.i === i;
    let x = b.x + 40;
    const cy = b.y + 8;
    const chip = (l: Lit, key: string, act?: () => void) => {
      const s = litText(l);
      const cw = chipW(s);
      const x0 = x;
      x += cw + 6;
      return (
        <g key={key} role={act ? "button" : undefined} tabIndex={act ? 0 : -1} aria-label={act ? fill(w.flipOn, { s }) : s}
          style={{ cursor: act ? "pointer" : "inherit" }} onPointerDown={(e) => act && e.stopPropagation()} onClick={act} onKeyDown={(e) => act && keyTap(e, act)}>
          {act && <title>{fill(w.flipOn, { s })}</title>}
          <rect x={x0} y={cy} width={cw} height={CHIP_H} rx={7} fill={act ? "#e7f5ff" : "#f1f3f5"} stroke={act ? "#74c0fc" : "#ced4da"} strokeWidth={1.5} />
          <text x={x0 + cw / 2} y={cy + 22} fontSize={16} fontWeight={700} textAnchor="middle" fill={l.neg ? RED : INK} pointerEvents="none">{s}</text>
        </g>
      );
    };
    const sign = (s: string, key: string) => {
      const x0 = x;
      if (s === "→") {
        // Drawn, not typed: the font's arrow is too small to read at a glance.
        x += 42;
        const my = cy + CHIP_H / 2;
        return <path key={key} d={`M${x0 + 2} ${my}H${x0 + 34}M${x0 + 26} ${my - 6}L${x0 + 34} ${my}L${x0 + 26} ${my + 6}`} stroke={INK} strokeWidth={2.5} fill="none" pointerEvents="none" />;
      }
      x += Math.ceil(tw(s, 18)) + 8;
      return <text key={key} x={x0 + 2} y={cy + 22} fontSize={18} fontWeight={700} fill={MUTED} pointerEvents="none">{s}</text>;
    };
    const parts = [
      ...c.ifs.flatMap((l, k2) => [...(k2 ? [sign("∧", `a${k2}`)] : []), chip(l, `i${k2}`, () => doFlip(i, k2))]),
      sign("→", "to"),
      chip(c.then, "t", c.ifs.length === 1 ? () => doFlip(i, 0) : undefined),
    ];
    return (
      <g key={i} opacity={lifted ? 0.4 : 1}>
        <g role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.cardLabel, { n: i + 1, s: arrowText(c) })}
          style={{ cursor: "grab" }} onPointerDown={(e) => begin(e, { i })} onKeyDown={(e) => keyTap(e, () => (sel === null ? setSel(i) : doLink(sel, i)))}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill={on ? "#d0ebff" : c.made ? "#ebfbee" : "#fff"} stroke={on ? BLUE : c.made ? GREEN : "#adb5bd"} strokeWidth={on ? 2.5 : 1.5} />
          <text x={b.x + 12} y={b.y + 30} fontSize={14} fontWeight={700} fill={MUTED}>{i + 1}</text>
          {said.map((s, j) => (
            <text key={j} x={b.x + 40} y={b.y + CHIP_H + 26 + j * 16} fontSize={12} fill={MUTED}>{s}</text>
          ))}
        </g>
        {parts}
        {c.made && (
          <Pill x={b.x + b.w - 40} y={b.y + 8} w={30} h={26} size={14} text="×" title={fill(w.remove, { n: i + 1 })}
            onTap={() => (set({ ...state, cards: cards.filter((_, j) => j !== i) }), setSel(null), setMsg(null))} />
        )}
      </g>
    );
  };

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {how.map((s, i) => (
        <text key={i} x={PAD} y={22 + i * 18} fontSize={13} fill={MUTED}>{s}</text>
      ))}
      {names.map((s, i) => (
        <text key={i} x={PAD} y={namesY + 14 + i * 20} fontSize={14} fill={INK}>{s}</text>
      ))}
      {facts.map((n, i) => (
        <text key={i} x={PAD} y={factsY + 16 + i * 22} fontSize={15} fill={INK}>{fill(w.fact, { n: r.rules.indexOf(n) + 1, s: toText(n) })}</text>
      ))}
      {cards.map(card)}
      {drag?.moved && (
        <g pointerEvents="none">
          <rect x={drag.x - 90} y={drag.y - 18} width={180} height={36} rx={9} fill={BLUE} opacity={0.9} />
          <text x={drag.x} y={drag.y + 6} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff">{arrowText(cards[drag.i])}</text>
        </g>
      )}
      {msg && <text x={PAD} y={msgY} fontSize={14} fontWeight={600} fill={msg.color} role="status">{msg.text}</text>}
      <PillRows items={items} w={W} y={pillsY} />
      {lines.map((l, i) => (
        <text key={i} x={PAD} y={linesY + 14 + i * 19} fontSize={i === 0 ? 16 : 13} fontWeight={i === 0 ? 700 : 400} fill={l.color}>{l.text}</text>
      ))}
    </svg>
  );
}
