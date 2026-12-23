// Motion by hand: movers on one road, each a distance–time graph through corner points (minutes, km from the start
// of the road). Between corners a mover goes at one speed; a flat stretch is a stop. The piece reads the graph at a
// time on the slider, a leg's speed, the average speed over the whole trip, where two movers meet, and whether a
// point lies on a graph (the "which point can be A" items).
export type Mover = { name: string; pts: [number, number][] };
export type Probe = { t: number; d: number; label: string };
export type MotionSpec = {
  ask: string;
  movers: Mover[];
  tMax: number;
  dMax: number;
  tStep: number;
  dStep: number;
  probes: Probe[];
  answer: string;
};
/** `leg`: mover × 100 + leg number, or −1. `tried`: the probes tapped. `ex`: which library example, −1 for an item. */
export type LiveMotion = { spec: MotionSpec; t: number; leg: number; tried: number[]; avg: boolean; meet: boolean; answer: boolean; ex: number };

export const motionOf = (spec: MotionSpec, ex = -1): LiveMotion => ({ spec, t: 0, leg: -1, tried: [], avg: false, meet: false, answer: false, ex });

/** Where a mover is at time t: before its first corner it waits at its start, after its last it stays at the end. */
export function posAt(m: Mover, t: number): number {
  const p = m.pts;
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    const [t0, d0] = p[i - 1];
    const [t1, d1] = p[i];
    if (t <= t1) return t1 === t0 ? d1 : d0 + ((d1 - d0) * (t - t0)) / (t1 - t0);
  }
  return p[p.length - 1][1];
}

/** A leg between two corners: minutes, km (signed: minus is back towards the start) and km/h. */
export function legOf(m: Mover, i: number) {
  const [t0, d0] = m.pts[i];
  const [t1, d1] = m.pts[i + 1];
  const min = t1 - t0;
  const km = d1 - d0;
  return { t0, min, km, kmh: min ? (km * 60) / min : 0 };
}

/** Speed in km/h at time t, signed; 0 while waiting before the start or after the end. */
export function speedAt(m: Mover, t: number): number {
  for (let i = 0; i + 1 < m.pts.length; i++) if (t >= m.pts[i][0] && t < m.pts[i + 1][0]) return legOf(m, i).kmh;
  return 0;
}

/** Average speed over the whole trip: all the road covered over all the time, stops included. */
export function average(m: Mover) {
  let km = 0;
  for (let i = 0; i + 1 < m.pts.length; i++) km += Math.abs(legOf(m, i).km);
  const min = m.pts[m.pts.length - 1][0] - m.pts[0][0];
  const moving = m.pts.slice(1).reduce((s, p, i) => s + (p[1] !== m.pts[i][1] ? p[0] - m.pts[i][0] : 0), 0);
  return { km, min, kmh: min ? (km * 60) / min : 0, movingMin: moving, movingKmh: moving ? (km * 60) / moving : 0 };
}

/**
 * Where two movers are at the same place at the same time, while both are on the road: between any two corner times
 * of either the gap changes evenly, so it crosses zero at most once there (or stays zero, counted at its start).
 */
export function meetings(a: Mover, b: Mover): { t: number; d: number }[] {
  const from = Math.max(a.pts[0][0], b.pts[0][0]);
  const to = Math.min(a.pts[a.pts.length - 1][0], b.pts[b.pts.length - 1][0]);
  const ts = [...new Set([from, to, ...[...a.pts, ...b.pts].map((p) => p[0]).filter((t) => t > from && t < to)])].sort((x, y) => x - y);
  const gap = (t: number) => posAt(a, t) - posAt(b, t);
  const out: { t: number; d: number }[] = [];
  for (let i = 0; i + 1 < ts.length; i++) {
    const [g0, g1] = [gap(ts[i]), gap(ts[i + 1])];
    let t: number | undefined;
    if (g0 === 0) t = ts[i];
    else if (g0 * g1 < 0) t = ts[i] + ((ts[i + 1] - ts[i]) * g0) / (g0 - g1);
    if (t === undefined) continue;
    // Rounded so a meeting at a whole minute reads as one, not 59.999….
    const r = Math.round(t * 1e6) / 1e6;
    if (!out.some((m) => Math.abs(m.t - r) < 1e-9)) out.push({ t: r, d: Math.round(posAt(a, r) * 1e6) / 1e6 });
  }
  if (ts.length && gap(ts[ts.length - 1]) === 0 && !out.some((m) => Math.abs(m.t - ts[ts.length - 1]) < 1e-9)) out.push({ t: ts[ts.length - 1], d: posAt(a, ts[ts.length - 1]) });
  return out;
}

/** Whether a point (minutes, km) lies on a mover's graph, in its time span. */
export const onGraph = (m: Mover, p: { t: number; d: number }) =>
  p.t >= m.pts[0][0] && p.t <= m.pts[m.pts.length - 1][0] && Math.abs(posAt(m, p.t) - p.d) < 1e-9;

/** A number as a short decimal: 72, 13.3, 1.25 → 1.25. */
export const short = (x: number) => String(Math.round(x * 100) / 100);
