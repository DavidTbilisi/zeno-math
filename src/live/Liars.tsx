// Truth-tellers and liars by hand (src/math/liars.ts): tap each unknown true or false (a speaker's kind, a fact of the
// story); each statement lights green when it holds in every case the chips allow, red when it holds in none, grey
// while open, with what it forces named ("so Maka is a truth-teller"). A red statement crosses off every case under
// the chips in the row of tiles; tap a tile to try that case. The Roman-numeral claims are tested at the bottom.
import { useMemo } from "react";
import { useI18n } from "../i18n";
import { answerOf, forced, lamp, linesFor, liarsOf, reached, readLiars, verdict, worlds, fits, type Env, type LiarRead } from "../math/liars";
import { LIAR_ITEMS, liarOf } from "../math/masters/liars";
import { lettersIn } from "../math/masters/kit";
import { GREEN, MUTED, Pill, PillRows, pillRowsH, RED, keyTap, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const ROW = 40;
const LAMP = { ok: GREEN, bad: RED, open: "#adb5bd" } as const;

export function Liars({ state: saved, set, w: words, svgRef }: PieceProps<"liars">) {
  const w = words.liars;
  const { t, lang } = useI18n();
  // A piece put on a board starts empty and shows Levan and Maka in the reader's language until it is first touched.
  const state = saved.spec.vars.length ? saved : liarsOf(liarOf("logic3", 11, lang)!);
  const lw = t.logicWords;
  const spec = state.spec;
  const read = useMemo((): { r: LiarRead } | { error: string } => {
    try {
      return { r: readLiars(spec, lw) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [spec, lw]);
  const r = "r" in read ? read.r : undefined;
  if (!r) {
    return (
      <svg ref={svgRef} width={W} height={80} viewBox={`0 0 ${W} 80`} className="hand-pic" fontFamily={FONT}>
        <text x={PAD} y={40} fontSize={15} fill={RED}>{"error" in read ? read.error : ""}</text>
      </svg>
    );
  }

  const [yes, no] = spec.kinds ?? [w.truth, w.liar];
  const value = (i: number, v: boolean) => (spec.vars[i].person ? (v ? yes : no) : v ? w.yes : w.no);
  const name = (id: string) => spec.vars.find((v) => v.id === id)?.name ?? id;
  const all = worlds(r);
  // A speaker with its kind, a fact as a sentence or its denial: "Bibi: liar", "it is not so that Bibi did it".
  const fact = (i: number, v: boolean) => (spec.vars[i].person ? `${spec.vars[i].name}: ${value(i, v)}` : v ? spec.vars[i].name : `${w.not} ${spec.vars[i].name}`);
  const said = (e: Env) => spec.vars.map((v, i) => fact(i, e[v.id])).join("; ");
  const tile = (e: Env) => spec.vars.map((v) => `${v.id}${e[v.id] ? "✓" : "✗"}`).join(" ");
  const hasSay = spec.cases.some((c) => c.say);

  // Every change of the chips or the sentence: the cases it reaches are added to the crossed-off and tried ones.
  const go = (at: (boolean | null)[], pick = state.pick, keep = pick === state.pick) => {
    const seen = new Set(keep ? state.seen : []);
    reached(r, at, pick).forEach((k) => seen.add(k));
    set({ ...state, at, pick, seen: [...seen].sort((a, b) => a - b), test: keep ? state.test : -1 });
  };
  const setChip = (i: number, v: boolean) => go(state.at.map((x, j) => (j === i ? (x === v ? null : v) : x)));

  const how = wrapTo(w.how, W - 2 * PAD, 13);
  let y = 12 + how.length * 18 + 8;
  const items: RowItem[] = [];
  if (hasSay) {
    items.push({ text: w.sentence });
    spec.cases.forEach((c, k) => items.push({ text: c.label, on: state.pick === k, onTap: () => go(state.at, k) }));
  }
  const pickY = y;
  if (items.length) y += pillRowsH(items, W) + 6;

  // The unknowns, one a row: the letter used in the tiles, the words, and the two values to tap.
  const chipsY = y;
  const chipRows = spec.vars.map((v) => wrapTo(`${v.id} = ${v.name}`, W - 2 * PAD - 300, 15));
  y += chipRows.reduce((a, rows) => a + Math.max(ROW, rows.length * 19 + 14), 0) + 8;

  // The statements in force: the story's, then the picked sentence.
  const stmts = linesFor(r, state.pick).map((s) => {
    const text = s.who ? fill(w.says, { who: name(s.who), s: s.text ?? "" }) : fill(w.rule, { s: s.text ?? "" });
    const l = lamp(r, s, state.at);
    const f = l === "open" ? forced(r, s, state.at) : [];
    const note = l === "ok" ? w.ok : l === "bad" ? w.bad : f.length ? fill(w.forces, { list: f.map(({ i, v }) => fact(i, v)).join("; ") }) : w.open;
    const lines = wrapTo(text, W - 2 * PAD - 40, 15);
    const notes = wrapTo(note, W - 2 * PAD - 40, 13);
    const box = { y, h: lines.length * 20 + notes.length * 17 + 16 };
    y += box.h + 8;
    return { l, lines, notes, box };
  });

  // The cases as tiles: crossed off, fitting, or not yet reached; those the chips allow are outlined.
  const casesY = y + 18;
  const tw = Math.min(120, (W - 2 * PAD - (all.length - 1) * 8) / all.length);
  const tilesY = casesY + 10;
  y = tilesY + 52 + 10;
  const full = state.at.every((v) => v !== null);
  const here = full ? all.findIndex((e) => spec.vars.every((v, i) => e[v.id] === state.at[i])) : -1;
  const msg = here >= 0 && fits(r, all[here], state.pick) ? { text: w.fitsAll, color: GREEN } : null;
  const msgY = y + 6;
  if (msg) y += 26;

  // Testing the claims, and the answer.
  const letters = lettersIn(lang);
  const lines: { text: string; color: string; strong?: boolean }[] = [];
  const nCases = spec.cases.length;
  if (state.test >= 0 && state.test < nCases) {
    const c = spec.cases[state.test];
    const v = verdict(r, state.test);
    if (c.say) lines.push({ text: `${c.label}. ${fill(w.says, { who: name(c.say.who!), s: c.say.text ?? "" })}`, color: INK, strong: true });
    else lines.push({ text: `${c.label}. ${c.text}`, color: INK, strong: true });
    const text = !v.left ? w.none : v.holds ? fill(w.sure, { s: c.text, n: v.left }) : fill(w.notSure, { s: c.text, row: said(v.counter!) });
    wrapTo(text, W - 2 * PAD, 14).forEach((s) => lines.push({ text: s, color: v.holds ? GREEN : RED }));
  } else if (state.test === nCases) {
    const hold = spec.cases.filter((_, k) => verdict(r, k).holds).map((c) => c.label);
    const k = answerOf(r, spec);
    const list = hold.length ? hold.join(", ") : w.noneHold;
    lines.push({ text: k >= 0 ? fill(w.answerIs, { list, letter: `(${letters[k]})` }) : fill(w.holdList, { list }), color: GREEN, strong: true });
  }
  const pills: RowItem[] = [{ text: w.test }];
  spec.cases.forEach((c, k) => pills.push({ text: c.label, on: state.test === k, onTap: () => set({ ...state, test: state.test === k ? -1 : k }) }));
  pills.push({ text: w.answer, on: state.test === nCases, onTap: () => set({ ...state, test: state.test === nCases ? -1 : nCases }) });
  pills.push({ text: w.reset, brk: true, onTap: () => set({ ...liarsOf(spec), pick: state.pick }) });
  const k = LIAR_ITEMS.findIndex((it) => liarOf(it.paper, it.n, lang)?.lines[0]?.f === spec.lines[0]?.f);
  const next = LIAR_ITEMS[(k + 1) % LIAR_ITEMS.length];
  pills.push({ text: w.another, onTap: () => set(liarsOf(liarOf(next.paper, next.n, lang)!)) });
  const pillsY = y;
  const linesY = pillsY + pillRowsH(pills, W) + 12;
  const H = linesY + lines.length * 20 + 12;

  let cy = chipsY;
  const pw = 130;
  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      style={{ userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {how.map((s, i) => (
        <text key={i} x={PAD} y={22 + i * 18} fontSize={13} fill={MUTED}>{s}</text>
      ))}
      {items.length > 0 && <PillRows items={items} w={W} y={pickY} />}
      {spec.vars.map((v, i) => {
        const rows = chipRows[i];
        const h = Math.max(ROW, rows.length * 19 + 14);
        const y0 = cy;
        cy += h;
        const py = y0 + (h - 32) / 2;
        return (
          <g key={v.id}>
            {rows.map((s, j) => (
              <text key={j} x={PAD} y={y0 + (h - rows.length * 19) / 2 + 14 + j * 19} fontSize={15} fontWeight={j === 0 ? 600 : 400} fill={INK}>{s}</text>
            ))}
            {[true, false].map((b, j) => (
              <Pill key={j} x={W - PAD - 2 * pw - 10 + j * (pw + 10)} y={py} w={pw} h={32} size={14} text={value(i, b)} on={state.at[i] === b}
                title={fill(w.setTo, { s: v.name, v: value(i, b) })} onTap={() => setChip(i, b)} />
            ))}
          </g>
        );
      })}
      {stmts.map(({ l, lines: ls, notes, box }, i) => (
        <g key={i}>
          <rect x={PAD} y={box.y} width={W - 2 * PAD} height={box.h} rx={10} fill={l === "bad" ? "#fff5f5" : l === "ok" ? "#ebfbee" : "#fff"} stroke={LAMP[l]} strokeWidth={1.5} />
          <circle cx={PAD + 18} cy={box.y + 20} r={8} fill={LAMP[l]} />
          {ls.map((s, j) => (
            <text key={j} x={PAD + 36} y={box.y + 24 + j * 20} fontSize={15} fill={INK}>{s}</text>
          ))}
          {notes.map((s, j) => (
            <text key={`n${j}`} x={PAD + 36} y={box.y + 24 + ls.length * 20 + j * 17} fontSize={13} fontWeight={600} fill={l === "open" ? MUTED : LAMP[l]} role={j === 0 ? "status" : undefined}>{s}</text>
          ))}
        </g>
      ))}
      <text x={PAD} y={casesY} fontSize={14} fontWeight={600} fill={INK}>{fill(w.cases, { k: state.seen.length, n: all.length })}</text>
      {all.map((e, i) => {
        const x = PAD + i * (tw + 8);
        const seen = state.seen.includes(i);
        const ok = fits(r, e, state.pick);
        const under = spec.vars.every((v, j) => state.at[j] === null || e[v.id] === state.at[j]);
        const act = () => go(spec.vars.map((v) => e[v.id]));
        return (
          <g key={i} role="button" tabIndex={0} aria-label={fill(w.tile, { n: i + 1, s: said(e) })} style={{ cursor: "pointer" }}
            onClick={act} onKeyDown={(ev) => keyTap(ev, act)}>
            <title>{said(e)}</title>
            <rect x={x} y={tilesY} width={tw} height={52} rx={8} fill={!seen ? "#f8f9fa" : ok ? "#d3f9d8" : "#ffe3e3"}
              stroke={under ? "#228be6" : "#ced4da"} strokeWidth={under ? 2.5 : 1} />
            <text x={x + tw / 2} y={tilesY + 21} fontSize={13} fontWeight={600} textAnchor="middle" fill={seen && !ok ? MUTED : INK}
              textDecoration={seen && !ok ? "line-through" : undefined}>{tile(e)}</text>
            <text x={x + tw / 2} y={tilesY + 42} fontSize={15} fontWeight={700} textAnchor="middle" fill={!seen ? MUTED : ok ? GREEN : RED}>{!seen ? "?" : ok ? "✓" : "✗"}</text>
          </g>
        );
      })}
      {msg && <text x={PAD} y={msgY + 14} fontSize={14} fontWeight={600} fill={msg.color}>{msg.text}</text>}
      <PillRows items={pills} w={W} y={pillsY} />
      {lines.map((l, i) => (
        <text key={i} x={PAD} y={linesY + 14 + i * 20} fontSize={l.strong ? 15 : 14} fontWeight={l.strong ? 700 : 400} fill={l.color}>{l.text}</text>
      ))}
    </svg>
  );
}
