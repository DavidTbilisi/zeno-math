// Truth-tellers and liars by hand, for the master's exam's knights-and-knaves items: each unknown (a speaker's kind, a
// plain fact such as "Bibi did it") is a chip the learner sets; a speaker X saying S holds exactly when X ↔ S, so each
// statement lights green when it holds in every case the chips still allow, red when it holds in none (the supposition
// is ruled out, and every case under it is crossed off), grey while undecided. Each Roman-numeral claim is then tested
// on the cases that survive, and the lettered option whose numerals are exactly the claims that hold is the answer.
import { evalNode, parseFormula, rowsFor, varsOf, type LogicWords, type Node } from "./logic";

/** An unknown: a speaker (true = truth-teller, or whatever `kinds` names) or a plain fact. Ids are single letters. */
export type LiarVar = { id: string; name: string; person?: boolean };
/** A statement `f` said by `who`, or a fact of the story when `who` is missing. */
export type LiarLine = { who?: string; f: string; text?: string };
/** A Roman-numeral claim: with `say` added (when the numerals are alternative sentences), is `claim` certain? */
export type LiarCase = { label: string; say?: LiarLine; claim: string; text: string };
export type LiarSpec = {
  vars: LiarVar[];
  /** What a speaker's true and false stand for, when not truth-teller and liar (a green and a red folder). */
  kinds?: [string, string];
  lines: LiarLine[];
  cases: LiarCase[];
  options?: string[];
};
export type LiveLiars = {
  spec: LiarSpec;
  /** Each var's chip: set true, set false, or not yet (null). */
  at: (boolean | null)[];
  /** The case whose sentence is being said, when the cases add one. */
  pick: number;
  /** Indices into worlds() the learner has reached: crossed off by a contradiction, or reached with every chip set. */
  seen: number[];
  /** The claim tested (cases.length for the answer), or -1. */
  test: number;
};

export type Env = Record<string, boolean>;
type Said = { who?: string; node: Node; text?: string };
export type LiarRead = { lines: Said[]; cases: { say?: Said; claim: Node }[]; ids: string[] };

export function readLiars(spec: LiarSpec, w: LogicWords): LiarRead {
  const ids = spec.vars.map((v) => v.id);
  const said = (l: LiarLine): Said => ({ who: l.who, node: parseFormula(l.f, w), text: l.text });
  const lines = spec.lines.map(said);
  const cases = spec.cases.map((c) => ({ say: c.say && said(c.say), claim: parseFormula(c.claim, w) }));
  const all = [...lines, ...cases.flatMap((c) => (c.say ? [c.say] : []))];
  const used = [...varsOf([...all.map((s) => s.node), ...cases.map((c) => c.claim)]), ...all.flatMap((s) => (s.who ? [s.who] : []))];
  const unknown = used.filter((v) => !ids.includes(v));
  if (unknown.length) throw new Error(`unnamed: ${unknown.join(", ")}`);
  return { lines, cases, ids };
}

/** Every case, the same order for the chips and the tiles. */
export const worlds = (r: LiarRead): Env[] => rowsFor(r.ids, true);
export const holds = (s: Said, e: Env) => (s.who ? e[s.who] === evalNode(s.node, e) : evalNode(s.node, e));
/** The statements in force: the story's, and the picked case's sentence. */
export const linesFor = (r: LiarRead, pick: number): Said[] => [...r.lines, ...(r.cases[pick]?.say ? [r.cases[pick].say!] : [])];
export const matches = (r: LiarRead, e: Env, at: (boolean | null)[]) => r.ids.every((id, i) => at[i] === null || e[id] === at[i]);
export const fits = (r: LiarRead, e: Env, pick: number) => linesFor(r, pick).every((s) => holds(s, e));

export type Lamp = "ok" | "bad" | "open";
/** A statement under the chips as set: true in every case they allow, in none, or in some. */
export function lamp(r: LiarRead, s: Said, at: (boolean | null)[]): Lamp {
  const vals = worlds(r).filter((e) => matches(r, e, at)).map((e) => holds(s, e));
  return vals.every(Boolean) ? "ok" : vals.some(Boolean) ? "open" : "bad";
}

/** What a statement forces under the chips as set: each unset unknown that has one value in every case it holds. */
export function forced(r: LiarRead, s: Said, at: (boolean | null)[]): { i: number; v: boolean }[] {
  const ok = worlds(r).filter((e) => matches(r, e, at) && holds(s, e));
  if (!ok.length) return [];
  return r.ids.flatMap((id, i) => (at[i] === null && ok.every((e) => e[id] === ok[0][id]) ? [{ i, v: ok[0][id] }] : []));
}

/** The cases the learner has now reached: all under a contradiction, or the one every chip names. */
export function reached(r: LiarRead, at: (boolean | null)[], pick: number): number[] {
  const all = worlds(r);
  const under = all.flatMap((e, i) => (matches(r, e, at) ? [i] : []));
  if (linesFor(r, pick).some((s) => lamp(r, s, at) === "bad")) return under;
  return at.every((v) => v !== null) ? under : [];
}

export type LiarVerdict = { holds: boolean; left: number; counter?: Env };
/** Claim k on the cases where every statement in force holds: certain, or a surviving case where it fails. */
export function verdict(r: LiarRead, k: number): LiarVerdict {
  const left = worlds(r).filter((e) => fits(r, e, r.cases[k].say ? k : -1));
  const counter = left.find((e) => !evalNode(r.cases[k].claim, e));
  return { holds: left.length > 0 && !counter, left: left.length, counter };
}

/** The Roman numerals an option names ("Only I and III." → I, III). */
export const numerals = (s: string) => s.match(/(?<![A-Za-z])I{1,3}(?![A-Za-z])/g) ?? [];

/** The option naming exactly the claims that hold, or -1. */
export function answerOf(r: LiarRead, spec: LiarSpec): number {
  const yes = spec.cases.filter((_, k) => verdict(r, k).holds).map((c) => c.label).sort().join();
  return (spec.options ?? []).findIndex((o) => numerals(o).sort().join() === yes);
}

export const liarsOf = (spec: LiarSpec): LiveLiars => ({ spec, at: spec.vars.map(() => null), pick: 0, seen: [], test: -1 });
