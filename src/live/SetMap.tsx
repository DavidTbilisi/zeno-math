// All / some / no by hand (src/math/sets.ts): the sets as overlapping ovals. Tap a fact to draw it: "all" and "no"
// shade the regions they empty, a named thing stands in each region it may still be in. Drag an option onto the
// picture, or tap it: a conclusion that does not follow lights the region that breaks it; a sentence that makes the
// text contradictory leaves someone with no region at all. Tap a region to read what lives there and why.
import { useId, useMemo } from "react";
import { useI18n } from "../i18n";
import { centres, emptied, judge, ovals, places, readSets, regionAt, regions, setsOf, VENN_H, VENN_W, type Claim, type LiveSets, type Place, type SetsRead, type Verdict } from "../math/sets";
import { lettersIn } from "../math/masters/kit";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = VENN_W;
const PAD = 12;
const COLORS = ["#1c7ed6", "#e8590c", "#ae3ec9", "#2f9e44"];
const ORANGE = "#fd7e14";
const BOX = { x: PAD, w: W - 2 * PAD };

type Drag = { kind: "map" } | { kind: "fact"; i: number } | { kind: "opt"; i: number };

export function SetMap({ state: saved, set, w: words, svgRef }: PieceProps<"setMap">) {
  const w = words.setMap;
  const { t, lang } = useI18n();
  const uid = useId().replace(/:/g, "");
  // A piece put on a board starts empty and shows the example in the reader's language until it is first touched.
  const state: LiveSets = saved.spec.legend ? saved : setsOf({ ask: "follows", ...w.example });
  const { spec } = state;
  const read = useMemo((): { r: SetsRead } | { error: string } => {
    try {
      return { r: readSets(spec, t.logicWords, w.bad) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [spec, t.logicWords, w.bad]);
  const r = "r" in read ? read.r : undefined;
  const n = r?.sets.length ?? 0;
  const os = useMemo(() => ovals(n), [n]);
  const at = useMemo(() => centres(n), [n]);

  let vennY = 0;
  const tryOpt = (i: number) => r && set({ ...state, on: i, tried: state.tried.includes(i) ? state.tried : [...state.tried, i], drawn: r.facts.map((_, k) => k), region: -1 });
  const { drag, begin, svgProps } = useDrag<Drag>((d) => {
    if (d.kind === "opt" && (!d.moved || (d.y > vennY && d.y < vennY + VENN_H))) tryOpt(d.i);
    else if (d.kind === "fact" && !d.moved) {
      const drawn = state.drawn.includes(d.i) ? state.drawn.filter((k) => k !== d.i) : [...state.drawn, d.i].sort();
      set({ ...state, drawn, on: -1 });
    } else if (d.kind === "map" && !d.moved) {
      const x = regionAt(os, d.x0, d.y0 - vennY);
      set({ ...state, region: state.region === x ? -1 : x });
    }
  });

  if (!r) {
    return (
      <svg ref={svgRef} width={W} height={80} viewBox={`0 0 ${W} 80`} className="hand-pic" fontFamily={FONT}>
        <text x={PAD} y={40} fontSize={15} fill={RED}>{"error" in read ? read.error : ""}</text>
      </svg>
    );
  }

  const letters = lettersIn(lang);
  const label = (i: number) => `(${letters[i] ?? i + 1})`;
  const opt = state.on >= 0 ? r.options[state.on] : undefined;
  const v: Verdict | undefined = opt ? judge(r, spec.ask, state.on) : undefined;
  const facts = state.drawn.map((k) => r.facts[k]).filter(Boolean);
  const factOf = (x: number) => state.drawn.find((k) => emptied(r, r.facts[k]).includes(x));
  const shaded = new Set(facts.flatMap((c) => emptied(r, c)));
  // A clash shades the option too; a conclusion only marks the regions it needs empty.
  const optShade = new Set(opt && spec.ask === "clash" ? emptied(r, opt).filter((x) => !shaded.has(x)) : []);
  const marks: Place[] = places(r, opt && spec.ask === "clash" ? [...facts, opt] : facts);
  const nameOf = (p: Place) => (p.who ? (r.things.find((th) => th.id === p.who)?.name ?? p.who) : fill(w.someOf, { t: p.claims[0].text }));
  const verdictText = (k: number) => {
    const j = judge(r, spec.ask, k);
    return spec.ask === "follows" ? (j.ok ? w.verdicts.follows : w.verdicts.notFollows) : j.ok ? w.verdicts.clash : w.verdicts.fits;
  };
  const toneOf = (k: number) => (judge(r, spec.ask, k).ok ? GREEN : spec.ask === "follows" ? RED : "#868e96");
  const describe = (x: number) => {
    const ins = r.sets.filter((_, i) => (x >> i) % 2).map((s) => s.name);
    const outs = r.sets.filter((_, i) => !((x >> i) % 2)).map((s) => s.name);
    const k = factOf(x);
    const why = k !== undefined ? fill(w.emptyBy, { k: k + 1 }) : optShade.has(x) ? w.emptyByOption : w.open;
    const who = marks.filter((p) => p.at.includes(x)).map(nameOf);
    return [ins.length ? fill(w.inside, { list: ins.join(", ") }) : w.outsideAll, outs.length && ins.length ? fill(w.outside, { list: outs.join(", ") }) : "", why, who.length ? fill(w.lives, { list: who.join("; ") }) : ""]
      .filter(Boolean)
      .join(" ");
  };

  const parts: React.ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false, key = `${x}-${y}-${s}`) =>
    parts.push(<text key={key} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);

  let y = 8;
  wrapTo(w.titles[spec.ask], W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 10;
  vennY = y;

  // ---- the picture ----
  const region = (x: number, paint: string, key: string, opacity = 1) => {
    let el: React.ReactNode = <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} fill={paint} opacity={opacity} />;
    os.forEach((_, i) => {
      if ((x >> i) % 2) el = <g clipPath={`url(#${uid}c${i})`}>{el}</g>;
    });
    return <g key={key} mask={`url(#${uid}m${x})`}>{el}</g>;
  };
  const bad = new Set(v && spec.ask === "follows" ? v.bad : []);
  const need = new Set(opt && spec.ask === "follows" && v?.ok ? emptied(r, opt) : []);
  const venn = (
    <g transform={`translate(0 ${vennY})`}>
      <defs>
        <pattern id={`${uid}h`} patternUnits="userSpaceOnUse" width={8} height={8} patternTransform="rotate(45)">
          <rect width={8} height={8} fill="#e9ecef" />
          <line x1={0} y1={0} x2={0} y2={8} stroke="#868e96" strokeWidth={3} />
        </pattern>
        <pattern id={`${uid}r`} patternUnits="userSpaceOnUse" width={8} height={8} patternTransform="rotate(-45)">
          <rect width={8} height={8} fill="#ffe3e3" />
          <line x1={0} y1={0} x2={0} y2={8} stroke={RED} strokeWidth={3} />
        </pattern>
        {os.map((o, i) => (
          <clipPath key={i} id={`${uid}c${i}`}>
            <ellipse cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} />
          </clipPath>
        ))}
        {regions(n).map((x) => (
          <mask key={x} id={`${uid}m${x}`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={VENN_H}>
            <rect x={0} y={0} width={W} height={VENN_H} fill="#fff" />
            {os.map((o, i) => ((x >> i) % 2 ? null : <ellipse key={i} cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} fill="#000" />))}
          </mask>
        ))}
      </defs>
      <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} rx={10} fill="#fff" stroke="#ced4da" />
      {regions(n).map((x) =>
        shaded.has(x) ? region(x, `url(#${uid}h)`, `s${x}`) : optShade.has(x) ? region(x, `url(#${uid}r)`, `s${x}`) : bad.has(x) ? region(x, ORANGE, `s${x}`, 0.45) : null,
      )}
      {[...need].map((x) => region(x, GREEN, `n${x}`, 0.25))}
      {state.region >= 0 && region(state.region, "#74c0fc", "tap", 0.45)}
      {os.map((o, i) => (
        <ellipse key={i} cx={o.cx} cy={o.cy} rx={o.rx} ry={o.ry} transform={`rotate(${o.a} ${o.cx} ${o.cy})`} fill="none" stroke={COLORS[i]} strokeWidth={2.5} />
      ))}
      {os.map((o, i) =>
        wrapTo(r.sets[i].name, 150, 13).map((s, k) => (
          <text key={`l${i}-${k}`} x={o.lx} y={o.ly + k * 15} fontSize={13} fontWeight={700} fill={COLORS[i]} textAnchor={o.anchor}>{s}</text>
        )),
      )}
      {[...bad].map((x) => <text key={`b${x}`} x={at[x].x} y={at[x].y + 6} fontSize={18} fontWeight={700} textAnchor="middle" fill="#d9480f">?</text>)}
      {marks.flatMap((p, m) =>
        p.at.map((x, k) => {
          const dx = at[x].x + (m % 2 ? 14 : -14) * (marks.length > 1 ? 1 : 0);
          const sure = p.at.length === 1;
          return p.who ? (
            <g key={`t${m}-${k}`} opacity={sure ? 1 : 0.55}>
              <circle cx={dx} cy={at[x].y} r={11} fill={INK} strokeDasharray={sure ? undefined : "3 2"} />
              <text x={dx} y={at[x].y + 5} fontSize={13} fontWeight={700} textAnchor="middle" fill="#fff">{p.who}</text>
            </g>
          ) : (
            <text key={`t${m}-${k}`} x={dx} y={at[x].y + 7} fontSize={20} fontWeight={700} textAnchor="middle" fill={INK} opacity={sure ? 1 : 0.5}>×</text>
          );
        }),
      )}
      {v?.stuck?.who && (
        <g>
          <circle cx={BOX.x + 24} cy={24} r={13} fill={RED} />
          <text x={BOX.x + 24} y={29} fontSize={14} fontWeight={700} textAnchor="middle" fill="#fff">{v.stuck.who}</text>
          <text x={BOX.x + 44} y={29} fontSize={16} fontWeight={700} fill={RED}>✗</text>
        </g>
      )}
      <rect x={BOX.x} y={0} width={BOX.w} height={VENN_H} fill="transparent" style={{ cursor: "pointer" }} onPointerDown={(e) => begin(e, { kind: "map" })} />
    </g>
  );
  y += VENN_H + 6;
  if (r.things.length) line(PAD, (y += 14), r.things.map((th) => `${th.id} — ${th.name}`).join("    "), 13, INK, true);

  // ---- what the picture says ----
  const stuckName = v?.stuck ? nameOf(v.stuck) : "";
  const status = state.region >= 0
    ? describe(state.region)
    : opt && v
      ? spec.ask === "follows"
        ? v.ok ? w.why.follows : fill(w.why.notFollows, { r: describe([...bad][0] ?? 0) })
        : v.ok ? fill(w.why.clash, { who: stuckName }) : w.why.fits
      : state.drawn.length ? w.tapRegion : w.start;
  const tone = state.region < 0 && opt ? toneOf(state.on) : INK;
  wrapTo(status, W - 2 * PAD, 14).forEach((s) => line(PAD, (y += 19), s, 14, tone, !!opt && state.region < 0));
  y += 14;

  // ---- the facts and the options ----
  line(PAD, (y += 4), w.given, 13, MUTED, true);
  y += 8;
  const card = (c: Claim, i: number, kind: "fact" | "opt", textW: number) => {
    const ls = wrapTo(c.text, textW, 13);
    const h = Math.max(36, 14 + ls.length * 17);
    const box = { i, c, ls, y, h, kind };
    y += h + 6;
    return box;
  };
  const factCards = r.facts.map((c, i) => card(c, i, "fact", W - 2 * PAD - 160));
  y += 8;
  line(PAD, (y += 4), fill(w.tried, { k: state.tried.length, n: r.options.length }), 13, INK, true);
  y += 8;
  const optCards = r.options.map((c, i) => card(c, i, "opt", W - 2 * PAD - 230));
  const allDrawn = state.drawn.length === r.facts.length;
  const items: RowItem[] = [
    { text: allDrawn ? w.clear : w.drawAll, on: allDrawn, onTap: () => set({ ...state, drawn: allDrawn ? [] : r.facts.map((_, k) => k), on: allDrawn ? -1 : state.on }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(setsOf(spec)) },
  ];
  const pillsY = y + 4;
  y = pillsY + pillRowsH(items, W) + 8;
  const wins = r.options.map((_, k) => k).filter((k) => judge(r, spec.ask, k).ok).map(label);
  const answer = state.answer ? (wins.length ? fill(w.answerLine[spec.ask], { list: wins.join(", ") }) : w.noAnswer) : "";
  const answerLines = answer ? wrapTo(answer, W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {parts}
      {venn}
      {[...factCards, ...optCards].map(({ i, c, ls, y: cy, h, kind }) => {
        const isFact = kind === "fact";
        const on = isFact ? state.drawn.includes(i) : state.on === i;
        const tried = !isFact && state.tried.includes(i);
        const tag = isFact ? `${i + 1}` : label(i);
        return (
          <g key={`${kind}${i}`} role="button" tabIndex={0} aria-pressed={on}
            aria-label={fill(isFact ? w.factLabel : w.cardLabel, { s: tag, t: c.text })} style={{ cursor: isFact ? "pointer" : "grab" }}
            opacity={drag?.moved && drag.kind === "opt" && !isFact && drag.i === i ? 0.4 : 1}
            onPointerDown={(e) => begin(e, isFact ? { kind: "fact", i } : { kind: "opt", i })}
            onKeyDown={(e) => keyTap(e, () => (isFact ? set({ ...state, drawn: on ? state.drawn.filter((k) => k !== i) : [...state.drawn, i].sort(), on: -1 }) : tryOpt(i)))}>
            <rect x={PAD} y={cy} width={W - 2 * PAD} height={h} rx={8} fill={on ? "#e7f5ff" : "#fff"} stroke={on ? "#1c7ed6" : tried ? toneOf(i) : "#adb5bd"} strokeWidth={on ? 2.5 : 1.5} />
            <text x={PAD + 10} y={cy + h / 2 + 5} fontSize={15} fontWeight={700} fill={INK}>{tag}</text>
            {ls.map((s, k) => (
              <text key={k} x={PAD + 50} y={cy + h / 2 + 5 - ((ls.length - 1) * 17) / 2 + k * 17} fontSize={13} fill={INK}>{s}</text>
            ))}
            {isFact && on && <text x={W - PAD - 10} y={cy + h / 2 + 5} fontSize={13} fontWeight={700} textAnchor="end" fill="#1c7ed6">{w.drawn}</text>}
            {tried && <text x={W - PAD - 10} y={cy + h / 2 + 5} fontSize={13} fontWeight={700} textAnchor="end" fill={toneOf(i)}>{verdictText(i)}</text>}
          </g>
        );
      })}
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
      {drag?.moved && drag.kind === "opt" && (
        <g pointerEvents="none">
          <rect x={drag.x - 40} y={drag.y - 18} width={80} height={36} rx={9} fill="#1c7ed6" opacity={0.9} />
          <text x={drag.x} y={drag.y + 6} fontSize={15} fontWeight={700} textAnchor="middle" fill="#fff">{label(drag.i)}</text>
        </g>
      )}
    </svg>
  );
}
