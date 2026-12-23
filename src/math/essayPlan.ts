// Writing by hand (#1225): a writing task's plan before the text. In an argument task the prompt's sentences are
// tagged as evidence or the claim and the flaws are picked from a list of kinds; the outline then follows from the
// picks. In a position task a stance is picked and the outline follows from it. A 35-minute clock splits the task into
// plan, write and check.
import { sentencesOf } from "./passMark";

/** `flaws`: the kinds of flaw the model answer names, indices into the piece's list; `arg` false: a position task. */
export type EssaySpec = { arg: boolean; paras: string[]; flaws: number[]; words: number };
/** `tags["p:s"]`: 1 evidence, 2 claim. `stance`: −1 none, else an index into the piece's stances. `start`: ms, 0 off. */
export type LiveEssay = { spec: EssaySpec; tags: Record<string, number>; picked: number[]; stance: number; checked: boolean; start: number };

export const essayOf = (spec: EssaySpec): LiveEssay => ({ spec, tags: {}, picked: [], stance: -1, checked: false, start: 0 });

/** In the exam's argument prompts the claim to judge is the last paragraph; every sentence before it is evidence. */
export function tagKey(spec: EssaySpec): Record<string, number> {
  const key: Record<string, number> = {};
  const last = spec.paras.length - 1;
  spec.paras.forEach((p, i) => sentencesOf(p).forEach((_, j) => (key[`${i}:${j}`] = i === last ? 2 : 1)));
  return key;
}

export const cycleTag = (st: LiveEssay, id: string): LiveEssay => {
  const tags = { ...st.tags };
  const next = ((tags[id] ?? 0) + 1) % 3;
  if (next) tags[id] = next;
  else delete tags[id];
  return { ...st, tags };
};

export const pickFlaw = (st: LiveEssay, f: number): LiveEssay => ({
  ...st,
  picked: st.picked.includes(f) ? st.picked.filter((x) => x !== f) : [...st.picked, f],
});

export function checkOf(st: LiveEssay) {
  const key = tagKey(st.spec);
  const wrongTags = Object.keys(key).filter((id) => st.tags[id] !== undefined && st.tags[id] !== key[id]).length;
  const claimFound = Object.keys(key).some((id) => key[id] === 2 && st.tags[id] === 2);
  return {
    claimFound,
    wrongTags,
    found: st.picked.filter((f) => st.spec.flaws.includes(f)),
    extra: st.picked.filter((f) => !st.spec.flaws.includes(f)),
    missed: st.spec.flaws.filter((f) => !st.picked.includes(f)),
  };
}

/**
 * The outline: one paragraph a row, what goes in it and about how many words. An argument: the claim, a paragraph per
 * flaw picked, what would check the claim, the end. A position: the stance, two reasons with an example each, the
 * other side, the end. The words share out the 200 a good text runs to, never below the task's minimum.
 */
export function outlineOf(st: LiveEssay): { part: "intro" | "flaw" | "check" | "end" | "reason" | "other"; flaw?: number; words: number }[] {
  const rows: { part: "intro" | "flaw" | "check" | "end" | "reason" | "other"; flaw?: number; share: number }[] = st.spec.arg
    ? [{ part: "intro", share: 1 }, ...st.picked.map((f) => ({ part: "flaw" as const, flaw: f, share: 1.5 })), { part: "check", share: 1 }, { part: "end", share: 0.7 }]
    : [{ part: "intro", share: 1 }, { part: "reason", share: 1.5 }, { part: "reason", share: 1.5 }, { part: "other", share: 1.3 }, { part: "end", share: 0.7 }];
  const total = Math.max(200, st.spec.words);
  const sum = rows.reduce((a, r) => a + r.share, 0);
  return rows.map(({ share, ...r }) => ({ ...r, words: Math.round((total * share) / sum / 5) * 5 }));
}

/** Where the clock is in a 35-minute task: 7' plan, 23' write, 5' check, then over. */
export function phaseOf(ms: number): { phase: 0 | 1 | 2 | 3; left: number } {
  const min = ms / 60_000;
  if (min < 7) return { phase: 0, left: 7 - min };
  if (min < 30) return { phase: 1, left: 30 - min };
  if (min < 35) return { phase: 2, left: 35 - min };
  return { phase: 3, left: 0 };
}
