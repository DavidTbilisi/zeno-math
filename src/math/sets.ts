// All / some / no by hand: up to four sets drawn as overlapping ovals, and sentences about them. "All F: G" and
// "no F: G" empty regions (shaded); "some F: G" and a named thing ("B: F", a capital letter) need a region to live
// in. A conclusion follows when every region it says is empty is already shaded; a sentence makes the text
// contradictory when, added to it, something has no region left to live in. Regions are bitmasks over the sets.
import { evalNode, parseFormula, type LogicWords, type Node } from "./logic";

export type SetsAsk = "follows" | "clash";
/** Lines are "code | text"; legend entries "i = has an ISBN", a capital letter for a named thing. */
export type SetsSpec = { ask: SetsAsk; legend: string; facts: string; options: string };
export type Claim = { kind: "all" | "no" | "some" | "is"; who: string; f: Node; g?: Node; text: string };
export type Named = { id: string; name: string };
export type SetsRead = { sets: Named[]; things: Named[]; facts: Claim[]; options: Claim[] };
/** The piece: facts drawn, the option dropped on the map, options tried, the region tapped (-1: none). */
export type LiveSets = { spec: SetsSpec; drawn: number[]; on: number; tried: number[]; region: number; answer: boolean };

export const setsOf = (spec: SetsSpec): LiveSets => ({ spec, drawn: [], on: -1, tried: [], region: -1, answer: false });

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

function readClaim(line: string, lw: LogicWords, bad: string): Claim {
  const [code, text = code] = line.split("|").map((p) => p.trim());
  const q = /^(all|no|some)\s+([^:]+?)\s*(?::\s*(.+))?$/.exec(code);
  if (q) return { kind: q[1] as Claim["kind"], who: "", f: parseFormula(q[2], lw), g: q[3] ? parseFormula(q[3], lw) : undefined, text };
  const t = /^([A-Z])\s*:\s*(.+)$/.exec(code);
  if (t) return { kind: "is", who: t[1], f: parseFormula(t[2], lw), text };
  throw new Error(bad.replace("{s}", line));
}

export function readSets(spec: SetsSpec, lw: LogicWords, bad: string): SetsRead {
  const named = spec.legend.split(";").map((p) => p.split("=").map((s) => s.trim())).filter((p) => p[0]).map(([id, name]) => ({ id, name: name ?? id }));
  const sets = named.filter((n) => /^[a-z]$/.test(n.id));
  if (sets.length < 1 || sets.length > 4) throw new Error(bad.replace("{s}", spec.legend));
  return { sets, things: named.filter((n) => /^[A-Z]$/.test(n.id)), facts: lines(spec.facts).map((l) => readClaim(l, lw, bad)), options: lines(spec.options).map((l) => readClaim(l, lw, bad)) };
}

/** Every region of n sets, the outside (0) first. */
export const regions = (n: number) => Array.from({ length: 1 << n }, (_, r) => r);
const holds = (r: SetsRead, node: Node, region: number) => evalNode(node, Object.fromEntries(r.sets.map((s, i) => [s.id, (region >> i) % 2 === 1])));

/** The regions a sentence says are empty. */
export function emptied(r: SetsRead, c: Claim): number[] {
  if (c.kind === "all") return regions(r.sets.length).filter((x) => holds(r, c.f, x) && !holds(r, c.g!, x));
  if (c.kind === "no") return regions(r.sets.length).filter((x) => holds(r, c.f, x) && (!c.g || holds(r, c.g, x)));
  return [];
}

/** What must live somewhere: each "some" sentence and each named thing, with the regions still open to it. */
export type Place = { who: string; claims: Claim[]; at: number[] };
export function places(r: SetsRead, claims: Claim[]): Place[] {
  const shaded = new Set(claims.flatMap((c) => emptied(r, c)));
  const fits = (cs: Claim[]) => regions(r.sets.length).filter((x) => !shaded.has(x) && cs.every((c) => holds(r, c.f, x) && (!c.g || holds(r, c.g, x))));
  const some = claims.filter((c) => c.kind === "some").map((c) => ({ who: "", claims: [c], at: fits([c]) }));
  const who = [...new Set(claims.filter((c) => c.kind === "is").map((c) => c.who))];
  return [...who.map((w) => { const cs = claims.filter((c) => c.who === w); return { who: w, claims: cs, at: fits(cs) }; }), ...some];
}

export type Verdict = { ok: boolean; /** follows: regions that break it; clash: none */ bad: number[]; /** clash: what has nowhere to live */ stuck?: Place };

/** Does option k follow from the facts, or (clash) does it make them contradictory? */
export function judge(r: SetsRead, ask: SetsAsk, k: number): Verdict {
  const o = r.options[k];
  if (ask === "clash") {
    const stuck = places(r, [...r.facts, o]).find((p) => !p.at.length);
    return { ok: !!stuck, bad: [], stuck };
  }
  const shaded = new Set(r.facts.flatMap((c) => emptied(r, c)));
  if (o.kind === "all" || o.kind === "no") {
    const bad = emptied(r, o).filter((x) => !shaded.has(x));
    return { ok: !bad.length, bad };
  }
  // "Some" and a named thing follow when something already has to live inside what they say.
  const inside = (p: Place) => p.at.length > 0 && p.at.every((x) => holds(r, o.f, x) && (!o.g || holds(r, o.g, x)));
  const ps = places(r, r.facts).filter((p) => (o.kind === "is" ? p.who === o.who : true));
  return { ok: ps.some(inside), bad: [] };
}

export const answers = (r: SetsRead, ask: SetsAsk) => r.options.map((_, k) => k).filter((k) => judge(r, ask, k).ok);

// ---------- the picture's layout ----------

/** An oval: centre, radii, turn in degrees. */
export type Oval = { cx: number; cy: number; rx: number; ry: number; a: number; lx: number; ly: number; anchor: "start" | "middle" | "end" };
export const VENN_W = 760;
export const VENN_H = 330;

/** Two or three circles, or four ovals (the classic Venn layout, every one of the 16 regions open; tested). */
export function ovals(n: number): Oval[] {
  const m = VENN_W / 2;
  if (n === 1) return [{ cx: m, cy: 165, rx: 120, ry: 120, a: 0, lx: m - 90, ly: 36, anchor: "end" }];
  if (n === 2) return [
    { cx: m - 75, cy: 170, rx: 130, ry: 130, a: 0, lx: m - 170, ly: 36, anchor: "end" },
    { cx: m + 75, cy: 170, rx: 130, ry: 130, a: 0, lx: m + 170, ly: 36, anchor: "start" },
  ];
  if (n === 3) return [
    { cx: m - 70, cy: 125, rx: 105, ry: 105, a: 0, lx: m - 180, ly: 30, anchor: "end" },
    { cx: m + 70, cy: 125, rx: 105, ry: 105, a: 0, lx: m + 180, ly: 30, anchor: "start" },
    { cx: m, cy: 215, rx: 105, ry: 105, a: 0, lx: m + 110, ly: 318, anchor: "start" },
  ];
  const o = (cx: number, cy: number, a: number, lx: number, ly: number, anchor: Oval["anchor"]): Oval => ({ cx, cy, rx: 170, ry: 70, a, lx, ly, anchor });
  return [
    o(m - 76, 180, 40, m - 214, 64, "end"),
    o(m - 24, 152, 40, m - 162, 30, "end"),
    o(m + 24, 152, -40, m + 162, 30, "start"),
    o(m + 76, 180, -40, m + 214, 64, "start"),
  ];
}

export function inOval(o: Oval, x: number, y: number): boolean {
  const t = (o.a * Math.PI) / 180;
  const dx = x - o.cx;
  const dy = y - o.cy;
  const u = dx * Math.cos(t) + dy * Math.sin(t);
  const v = -dx * Math.sin(t) + dy * Math.cos(t);
  return (u / o.rx) ** 2 + (v / o.ry) ** 2 <= 1;
}

/** The region a point is in. */
export const regionAt = (os: Oval[], x: number, y: number) => os.reduce((m, o, i) => m | (inOval(o, x, y) ? 1 << i : 0), 0);

/** A point deep inside each region, for its marks: the sampled point farthest from the region's edge. */
export function centres(n: number): { x: number; y: number }[] {
  const os = ovals(n);
  const step = 6;
  const at: { x: number; y: number; d: number }[] = regions(n).map(() => ({ x: 0, y: 0, d: -1 }));
  const box = { x0: VENN_W / 2 - 250, x1: VENN_W / 2 + 250, y0: 4, y1: VENN_H - 4 };
  const inBox = (x: number, y: number) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
  for (let x = box.x0; x <= box.x1; x += step) {
    for (let y = box.y0; y <= box.y1; y += step) {
      const r = regionAt(os, x, y);
      // How far the region reaches round this point: the nearest of 16 directions where it ends.
      let d = 0;
      grow: for (d = step; d < 80; d += step) {
        for (let k = 0; k < 16; k++) {
          const px = x + d * Math.cos((k * Math.PI) / 8);
          const py = y + d * Math.sin((k * Math.PI) / 8);
          if (!inBox(px, py) || regionAt(os, px, py) !== r) break grow;
        }
      }
      if (d > at[r].d) at[r] = { x, y, d };
    }
  }
  return at;
}
