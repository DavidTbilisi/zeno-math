// Motion by hand (src/math/motion.ts): the distance–time graph and the road under it, one time for both. Drag across
// the graph to move the clock, and every mover moves on the road to where its graph is then. Tap a leg of a graph for
// its speed in km/h (minutes to an hour by "×6"), tap a point to see if it lies on the graph, and ask for the average
// speed (the stop counted) or where two movers meet, with the speeds added when they face each other and taken away
// when one catches the other up.
import { useState, type ReactNode } from "react";
import { average, legOf, meetings, motionOf, onGraph, posAt, short, speedAt, type LiveMotion, type MotionSpec } from "../math/motion";
import { GREEN, keyTap, MUTED, PillRows, pillRowsH, RED, Tabs, Track, useDrag, type RowItem } from "./hand";
import { wrapTo } from "./RuleBoard";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 760;
const PAD = 12;
const GX = 70;
const GW = W - GX - 40;
const GH = 280;
const COLORS = ["#1c7ed6", "#e8590c", "#ae3ec9"];
const PURPLE = "#7048e8";

type Drag = { kind: "time" } | { kind: "leg"; leg: number } | { kind: "probe"; i: number };

export function MotionRoad({ state: saved, set, w: words, svgRef }: PieceProps<"motionRoad">) {
  const w = words.motionRoad;
  const exampleOf = (k: number): MotionSpec => {
    const e = w.examples[k];
    return { ...e, movers: e.movers.map((m) => ({ name: m.name, pts: m.pts.map(([a, b]) => [a, b] as [number, number]) })), probes: [] };
  };
  // A piece put on a board starts empty and shows the first example in the reader's language until it is first touched.
  const state: LiveMotion = saved.spec.movers.length ? saved : motionOf(exampleOf(0), 0);
  const { spec } = state;
  const X = (t: number) => GX + (t / spec.tMax) * GW;
  const tOf = (x: number) => Math.max(0, Math.min(spec.tMax, Math.round(((x - GX) / GW) * spec.tMax)));

  let gy = 0;
  const { drag, begin, svgProps } = useDrag<Drag>(
    (d) => {
      if (d.kind === "time") set({ ...state, t: tOf(d.x) });
      else if (d.moved) return;
      else if (d.kind === "leg") set({ ...state, leg: state.leg === d.leg ? -1 : d.leg });
      else set({ ...state, tried: state.tried.includes(d.i) ? state.tried.filter((i) => i !== d.i) : [...state.tried, d.i] });
    },
  );
  // A slider move is kept as a draft until let go, so it is one step to undo.
  const [held, setHeld] = useState<number | null>(null);
  const t = drag?.kind === "time" ? tOf(drag.x) : held ?? state.t;
  const Y = (d: number) => gy + GH - (d / spec.dMax) * GH;

  const parts: ReactNode[] = [];
  const line = (x: number, y: number, s: string, size: number, color: string, bold = false) =>
    parts.push(<text key={`${parts.length}`} x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 400} fill={color}>{s}</text>);
  const say = (s: string, color = INK, bold = false) => wrapTo(s, W - 2 * PAD, 14).forEach((l) => line(PAD, (y += 19), l, 14, color, bold));

  let y = 8;
  const tabsY = y;
  if (state.ex >= 0) y += 38;
  wrapTo(spec.ask, W - 2 * PAD, 16).forEach((s) => line(PAD, (y += 20), s, 16, INK, true));
  wrapTo(w.how, W - 2 * PAD, 13).forEach((s) => line(PAD, (y += 18), s, 13, MUTED));
  y += 24;
  gy = y;

  // ---- the graph ----
  const ticks = (step: number, max: number) => Array.from({ length: Math.floor(max / step) }, (_, i) => (i + 1) * step);
  const meet = spec.movers.length > 1 && state.meet ? meetings(spec.movers[0], spec.movers[1]) : [];
  const graph = (
    <g>
      {ticks(spec.tStep, spec.tMax).map((v) => (
        <g key={`t${v}`}>
          <line x1={X(v)} y1={Y(0)} x2={X(v)} y2={Y(spec.dMax)} stroke="#e9ecef" />
          <text x={X(v)} y={Y(0) + 17} fontSize={12} textAnchor="middle" fill={MUTED}>{v}</text>
        </g>
      ))}
      {ticks(spec.dStep, spec.dMax).map((v) => (
        <g key={`d${v}`}>
          <line x1={X(0)} y1={Y(v)} x2={X(spec.tMax)} y2={Y(v)} stroke="#e9ecef" />
          <text x={GX - 8} y={Y(v) + 4} fontSize={12} textAnchor="end" fill={MUTED}>{v}</text>
        </g>
      ))}
      <line x1={X(0)} y1={Y(0)} x2={X(spec.tMax) + 14} y2={Y(0)} stroke={INK} strokeWidth={1.6} />
      <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(spec.dMax) - 14} stroke={INK} strokeWidth={1.6} />
      <text x={X(spec.tMax) + 14} y={Y(0) + 34} fontSize={13} textAnchor="end" fill={INK}>{w.time}</text>
      <text x={X(0) + 8} y={Y(spec.dMax) - 4} fontSize={13} fill={INK}>{w.dist}</text>
      <rect x={X(0)} y={Y(spec.dMax)} width={GW} height={GH} fill="transparent" style={{ cursor: "ew-resize" }} onPointerDown={(e) => begin(e, { kind: "time" })} />
      <line x1={X(t)} y1={Y(0)} x2={X(t)} y2={Y(spec.dMax)} stroke={PURPLE} strokeWidth={2} strokeDasharray="6 4" pointerEvents="none" />
      {spec.movers.map((m, k) =>
        m.pts.slice(1).map((p, i) => {
          const id = k * 100 + i;
          const on = state.leg === id;
          const [t0, d0] = m.pts[i];
          return (
            <g key={`m${k}-${i}`} role="button" tabIndex={0} aria-pressed={on} aria-label={fill(w.legLabel, { m: m.name, a: t0, b: p[0] })} style={{ cursor: "pointer" }}
              onPointerDown={(e) => begin(e, { kind: "leg", leg: id })} onKeyDown={(e) => keyTap(e, () => set({ ...state, leg: on ? -1 : id }))}>
              <line x1={X(t0)} y1={Y(d0)} x2={X(p[0])} y2={Y(p[1])} stroke={COLORS[k]} strokeWidth={on ? 6 : 3} strokeLinecap="round" />
              <line x1={X(t0)} y1={Y(d0)} x2={X(p[0])} y2={Y(p[1])} stroke="transparent" strokeWidth={20} />
              {/* A flat leg's line has no height to tap: a target at its middle too. */}
              <circle cx={(X(t0) + X(p[0])) / 2} cy={(Y(d0) + Y(p[1])) / 2} r={12} fill="transparent" />
            </g>
          );
        }),
      )}
      {spec.movers.map((m, k) => (
        <g key={`c${k}`} pointerEvents="none">
          {m.pts.map(([pt, pd], i) => <circle key={i} cx={X(pt)} cy={Y(pd)} r={3.5} fill={COLORS[k]} />)}
          <text x={X(m.pts[m.pts.length - 1][0]) + (X(m.pts[m.pts.length - 1][0]) > W - 160 ? -6 : 6)} y={Y(m.pts[m.pts.length - 1][1]) - 8} fontSize={13} fontWeight={700} fill={COLORS[k]}
            textAnchor={X(m.pts[m.pts.length - 1][0]) > W - 160 ? "end" : "start"}>{m.name}</text>
          {t >= m.pts[0][0] && <circle cx={X(t)} cy={Y(posAt(m, t))} r={6} fill="#fff" stroke={COLORS[k]} strokeWidth={3} />}
        </g>
      ))}
      {spec.probes.map((p, i) => {
        const tried = state.tried.includes(i);
        const ok = onGraph(spec.movers[0], p);
        const color = tried ? (ok ? GREEN : RED) : INK;
        return (
          <g key={`p${i}`} role="button" tabIndex={0} aria-pressed={tried} aria-label={p.label} style={{ cursor: "pointer" }}
            onPointerDown={(e) => begin(e, { kind: "probe", i })} onKeyDown={(e) => keyTap(e, () => set({ ...state, tried: tried ? state.tried.filter((j) => j !== i) : [...state.tried, i] }))}>
            <circle cx={X(p.t)} cy={Y(p.d)} r={14} fill="transparent" />
            <circle cx={X(p.t)} cy={Y(p.d)} r={6} fill={tried ? color : "#fff"} stroke={color} strokeWidth={2.5} />
          </g>
        );
      })}
      {/* Labels apart from the points' targets, so a target is centred on its point. */}
      {spec.probes.map((p, i) => {
        const tried = state.tried.includes(i);
        const ok = onGraph(spec.movers[0], p);
        return (
          <text key={`pl${i}`} x={X(p.t) + 9} y={Y(p.d) + 16} fontSize={12} fontWeight={700} fill={tried ? (ok ? GREEN : RED) : INK} pointerEvents="none">
            {tried ? `${p.label} ${ok ? "✓" : "✗"}` : p.label}
          </text>
        );
      })}
      {meet.map((m, i) => (
        <g key={`x${i}`} pointerEvents="none">
          <circle cx={X(m.t)} cy={Y(m.d)} r={10} fill="none" stroke={GREEN} strokeWidth={3} />
          <text x={X(m.t) + 12} y={Y(m.d) + 24} fontSize={13} fontWeight={700} fill={GREEN}>{fill(w.meetMark, { t: short(m.t), d: short(m.d) })}</text>
        </g>
      ))}
    </g>
  );
  y = Y(0) + 46;

  // ---- the road: the same clock, each mover where its graph is now ----
  const roadY = y + 22;
  // The road starts right of its name; it lines up with nothing on the graph, whose distance runs up.
  const RX = (d: number) => 120 + (d / spec.dMax) * (W - 160);
  const road = (
    <g pointerEvents="none">
      <text x={PAD} y={roadY + 5} fontSize={13} fontWeight={700} fill={MUTED}>{w.road}</text>
      <line x1={RX(0)} y1={roadY} x2={RX(spec.dMax)} y2={roadY} stroke="#adb5bd" strokeWidth={8} strokeLinecap="round" />
      {[0, ...ticks(spec.dStep, spec.dMax)].map((v) => <text key={v} x={RX(v)} y={roadY + 22} fontSize={11} textAnchor="middle" fill={MUTED}>{v}</text>)}
      {spec.movers.map((m, k) => (
        <g key={k} opacity={t >= m.pts[0][0] ? 1 : 0.35}>
          <circle cx={RX(posAt(m, t))} cy={roadY} r={9} fill={COLORS[k]} stroke="#fff" strokeWidth={2} />
          <text x={RX(posAt(m, t))} y={roadY - 15 - k * 15} fontSize={12} fontWeight={700} textAnchor="middle" fill={COLORS[k]}>{m.name}</text>
        </g>
      ))}
    </g>
  );
  const clockY = roadY + 34;
  y = clockY + 34;

  // ---- what it says ----
  const at = spec.movers.map((m) => fill(t < m.pts[0][0] ? w.notYet : w.atOne, { m: m.name, d: short(posAt(m, t)) })).join("; ");
  say(fill(w.at, { t, list: at }), PURPLE, true);
  if (state.leg >= 0) {
    const m = spec.movers[Math.floor(state.leg / 100)];
    const l = legOf(m, state.leg % 100);
    const k = 60 / l.min;
    const km = short(Math.abs(l.km));
    const s = l.km === 0 ? fill(w.stop, { m: m.name, a: l.t0, b: l.t0 + l.min, min: l.min })
      : Number.isInteger(k) ? fill(w.legTimes, { m: m.name, a: l.t0, b: l.t0 + l.min, km, min: l.min, k, v: short(Math.abs(l.kmh)) })
      : fill(w.legDiv, { m: m.name, a: l.t0, b: l.t0 + l.min, km, min: l.min, v: short(Math.abs(l.kmh)) });
    say(s, l.km === 0 ? RED : INK, true);
  }
  for (const i of state.tried) {
    const p = spec.probes[i];
    const m = spec.movers[0];
    say(fill(onGraph(m, p) ? w.probeOk : w.probeBad, { p: p.label, t: p.t, d: short(posAt(m, p.t)), pd: p.d, v: short(speedAt(m, 0)) }), onGraph(m, p) ? GREEN : RED);
  }
  if (state.avg) {
    for (const m of spec.movers) {
      const a = average(m);
      say(fill(w.avgLine, { m: m.name, km: short(a.km), min: a.min, v: short(a.kmh) }), GREEN, true);
      if (a.movingMin < a.min) say(fill(w.avgTrap, { km: short(a.km), min: a.movingMin, v: short(a.movingKmh) }), RED);
    }
  }
  if (state.meet && spec.movers.length > 1) {
    const [a, b] = spec.movers;
    if (!meet.length) say(w.noMeet, RED, true);
    for (const m of meet) {
      const from = Math.max(a.pts[0][0], b.pts[0][0]);
      const [va, vb] = [speedAt(a, from), speedAt(b, from)];
      const gap = Math.abs(posAt(a, from) - posAt(b, from));
      const facing = va * vb < 0;
      const rel = Math.abs(va - vb);
      say(fill(w.meetLine, { t: short(m.t), d: short(m.d) }), GREEN, true);
      // The gap sentence holds only while both keep one speed from the time both are moving until they meet.
      if (gap > 0 && rel > 0 && speedAt(a, m.t - 1e-6) === va && speedAt(b, m.t - 1e-6) === vb)
        say(fill(facing ? w.facing : w.chasing, { a: short(Math.max(Math.abs(va), Math.abs(vb))), b: short(Math.min(Math.abs(va), Math.abs(vb))), rel: short(rel), gap: short(gap), from, min: short((gap * 60) / rel) }));
    }
  }

  const items: RowItem[] = [
    ...(spec.movers.length > 1 ? [{ text: w.meet, on: state.meet, onTap: () => set({ ...state, meet: !state.meet }) }] : []),
    { text: w.avg, on: state.avg, onTap: () => set({ ...state, avg: !state.avg }) },
    { text: w.answer, on: state.answer, onTap: () => set({ ...state, answer: !state.answer }) },
    { text: w.reset, onTap: () => set(motionOf(spec, state.ex)) },
  ];
  const pillsY = y + 12;
  y = pillsY + pillRowsH(items, W) + 8;
  const answerLines = state.answer ? wrapTo(fill(w.answerLine, { a: spec.answer }), W - 2 * PAD, 15) : [];
  const H = y + answerLines.length * 21 + 10;
  const names = Object.fromEntries(w.examples.map((e, i) => [String(i), e.name])) as Record<string, string>;

  return (
    <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="hand-pic" fontFamily={FONT} role="group" aria-label={w.label}
      {...svgProps} style={{ touchAction: "none", userSelect: "none" }}>
      <rect width={W} height={H} fill="#fff" />
      {state.ex >= 0 && <Tabs x={PAD} y={tabsY} keys={w.examples.map((_, i) => String(i))} on={String(state.ex)} names={names} onPick={(k) => set(motionOf(exampleOf(Number(k)), Number(k)))} />}
      {parts}
      {graph}
      {road}
      <Track x={PAD} y={clockY} w={W - 2 * PAD} value={t} min={0} max={spec.tMax} label={w.clock} show={(v) => fill(w.clockAt, { t: v })} color={PURPLE}
        onChange={(v, done) => (done ? (setHeld(null), set({ ...state, t: v })) : setHeld(v))} />
      <PillRows items={items} w={W} y={pillsY} />
      {answerLines.map((s, i) => (
        <text key={i} x={PAD} y={y + 16 + i * 21} fontSize={15} fontWeight={700} fill={GREEN}>{s}</text>
      ))}
    </svg>
  );
}
