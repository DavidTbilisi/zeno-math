// Reading by hand (#1224): a passage cut into sentences. The learner tags each paragraph's role and marks the sentences
// that prove an answer; "Check" lays the marks over the key, the words the worked solution quotes, so a mark is
// right when its sentence holds part of a quoted passage.

export type PassKey = { para: number; mark: string };
export type PassSpec = { ask: string; paras: string[]; keys: PassKey[]; answer: string };
/** `roles[p]`: the tag on paragraph p, an index into the piece's role names, −1 none. `marked`: "p:s" sentence ids. */
export type LivePass = { spec: PassSpec; roles: number[]; marked: string[]; checked: boolean; answer: boolean };

export const passOf = (spec: PassSpec): LivePass => ({ spec, roles: spec.paras.map(() => -1), marked: [], checked: false, answer: false });

/** A paragraph's sentences with where each starts and ends in it; a full stop, ? or ! then a space ends one. */
export function sentencesOf(para: string): { text: string; from: number; to: number }[] {
  const out: { text: string; from: number; to: number }[] = [];
  const re = /[^.!?…]+(?:[.!?…]+["“”»)]*|$)/g;
  for (const m of para.matchAll(re)) {
    const lead = m[0].length - m[0].trimStart().length;
    const text = m[0].trim();
    if (!text) continue;
    const from = m.index + lead, to = from + text.length;
    const prev = out.at(-1);
    // A word of one or two letters before the stop is an abbreviation or a numeral ("ა. შ.", "ე. წ.", "I."), not an end.
    if (prev && /(^|\s)([^\s.!?…]{1,2}|[IVXLC]+)[.!?…]+$/u.test(prev.text)) out[out.length - 1] = { text: para.slice(prev.from, to), from: prev.from, to };
    else out.push({ text, from, to });
  }
  return out;
}

/** The sentence ids ("p:s") that hold part of a quoted passage of the key. */
export function keyIds(spec: PassSpec): Set<string> {
  const ids = new Set<string>();
  for (const k of spec.keys) {
    const para = spec.paras[k.para] ?? "";
    const at = para.indexOf(k.mark);
    if (at < 0) continue;
    sentencesOf(para).forEach((s, i) => {
      if (s.from < at + k.mark.length && at < s.to) ids.add(`${k.para}:${i}`);
    });
  }
  return ids;
}

/** Marks against the key: found (marked and in the key), extra (marked, not in it), missed (in it, not marked). */
export function checkOf(st: LivePass): { found: string[]; extra: string[]; missed: string[] } {
  const key = keyIds(st.spec);
  return {
    found: st.marked.filter((id) => key.has(id)),
    extra: st.marked.filter((id) => !key.has(id)),
    missed: [...key].filter((id) => !st.marked.includes(id)),
  };
}

export const toggle = (st: LivePass, id: string): LivePass => ({
  ...st,
  marked: st.marked.includes(id) ? st.marked.filter((x) => x !== id) : [...st.marked, id],
});

export const cycleRole = (st: LivePass, p: number, n: number): LivePass => ({
  ...st,
  roles: st.roles.map((r, i) => (i === p ? (r + 2) % (n + 1) - 1 : r)),
});
