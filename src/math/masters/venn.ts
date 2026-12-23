// The papers' Venn counting items as region fills (src/math/vennCount.ts), keyed by paper and item number like
// suff.ts. The facts say which regions each one sums (bits: the first set is 1, the second 2, the third 4; `out` the
// sets a region must be outside). The answer line comes from the item's own options and answer, passed in.
import type { VennFact, VennSpec } from "../vennCount";
import { lettersIn, type PaperId } from "./kit";

type Words = { ask: string; sets: string[]; facts: string[] };
type Preset = { facts: Omit<VennFact, "text">[]; tries: number[]; ka: Words; en: Words };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "quant1:3": {
    facts: [
      { inn: 1, out: 0, value: 15 },
      { inn: 2, out: 0, value: 8 },
      { inn: 0, out: 3, value: 0 },
      { inn: 0, out: 0, value: null },
    ],
    tries: [15, 20, 23],
    ka: {
      ask: "რამდენი მოსწავლე შეიძლება იყოს კლასში: 15, 20, 23?",
      sets: ["ინგლისური", "ფრანგული"],
      facts: ["ინგლისურს სწავლობს 15", "ფრანგულს სწავლობს 8", "ყველა სწავლობს ერთს მაინც: არცერთი — 0", "კლასში სულ"],
    },
    en: {
      ask: "How many students can the class have: 15, 20, 23?",
      sets: ["English", "French"],
      facts: ["15 study English", "8 study French", "everyone studies at least one: neither = 0", "students in the class"],
    },
  },
};

export function vennSpecOf(paper: string, n: number, lang: string, options: string[], answer: number): VennSpec | undefined {
  const p = PRESETS[`${paper}:${n}` as `${PaperId}:${number}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  return {
    ask: w.ask,
    sets: w.sets,
    facts: p.facts.map((f, i) => ({ ...f, text: w.facts[i] })),
    tries: p.tries,
    answer: `(${lettersIn(lang)[answer]}) ${options[answer]}`,
  };
}

export const VENN_ITEMS = Object.keys(PRESETS);
