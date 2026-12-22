// The papers' truth-teller and liar items as liars pieces (src/math/liars.ts), in the exam's Georgian and in English,
// keyed by paper and item number like conds.ts. Bibi's and the folder's items ask "which sentence would settle it?",
// so each numeral is a sentence said in turn; Levan and Maka's asks what must be true, so the numerals are claims.
import type { LiarSpec } from "../liars";
import type { PaperId } from "./kit";

type Words = { vars: string[]; kinds?: [string, string]; lines: string[]; cases: string[]; claim?: string };
type Preset = { vars: { id: string; person?: boolean }[]; lines: { who?: string; f: string }[]; says?: string[]; claims: string[]; ka: Words; en: Words };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "logic1:11": {
    vars: [{ id: "B", person: true }, { id: "g" }, { id: "c" }],
    // One culprit: if it was Bibi, the culprit is of Bibi's kind.
    lines: [{ f: "g -> (c <-> B)" }],
    says: ["c", "~c", "c | ~c"],
    claims: ["~g", "~g", "~g"],
    ka: {
      vars: ["ბიბი", "დანაშაული ბიბიმ ჩაიდინა", "დამნაშავე წრფელია"],
      lines: ["დამნაშავე ერთია: თუ ეს ბიბია, დამნაშავე ბიბის ტიპისაა"],
      cases: ["დანაშაული წრფელმა ჩაიდინა", "დანაშაული მატყუარამ ჩაიდინა", "დანაშაული ან წრფელმა ჩაიდინა, ან მატყუარამ"],
      claim: "ბიბი უდანაშაულოა",
    },
    en: {
      vars: ["Bibi", "Bibi committed the crime", "the culprit is a truth-teller"],
      lines: ["There is one culprit: if it is Bibi, the culprit is of Bibi's kind"],
      cases: ["The crime was committed by a truth-teller", "The crime was committed by a liar", "The crime was committed either by a truth-teller or by a liar"],
      claim: "Bibi is innocent",
    },
  },
  "logic2:11": {
    vars: [{ id: "F", person: true }, { id: "h" }, { id: "c" }],
    // The contract is in one folder: if it is this one, the contract's folder has this folder's colour.
    lines: [{ f: "h -> (c <-> F)" }],
    says: ["~c", "c", "c & ~c"],
    claims: ["~h", "~h", "~h"],
    ka: {
      vars: ["საქაღალდე", "ხელშეკრულება ამ საქაღალდეშია", "ხელშეკრულება მწვანე საქაღალდეშია"],
      kinds: ["მწვანე", "წითელი"],
      lines: ["ხელშეკრულება ერთ საქაღალდეშია: თუ ამაშია, მისი საქაღალდე ამ საქაღალდის ფერისაა"],
      cases: ["ხელშეკრულება წითელ საქაღალდეში ინახება", "ხელშეკრულება მწვანე საქაღალდეში ინახება", "ხელშეკრულება არც წითელ საქაღალდეში ინახება, არც მწვანეში"],
      claim: "ხელშეკრულება ამ საქაღალდეში არ არის",
    },
    en: {
      vars: ["The folder", "the contract is in this folder", "the contract is in a green folder"],
      kinds: ["green", "red"],
      lines: ["The contract is in one folder: if it is this one, its folder has this folder's colour"],
      cases: ["The contract is in a red folder", "The contract is in a green folder", "The contract is in neither a red folder nor a green one"],
      claim: "the contract is not in this folder",
    },
  },
  "logic3:11": {
    vars: [{ id: "L", person: true }, { id: "M", person: true }],
    lines: [{ who: "L", f: "~M" }, { who: "M", f: "L & M" }],
    claims: ["L", "M", "~(L <-> M)"],
    ka: {
      vars: ["ლევანი", "მაკა"],
      lines: ["მაკა მატყუარაა", "ჩვენ ორივე წრფელები ვართ"],
      cases: ["ლევანი წრფელია", "მაკა წრფელია", "ლევანი და მაკა სხვადასხვა ტიპის კუნძულელები არიან"],
    },
    en: {
      vars: ["Levan", "Maka"],
      lines: ["Maka is a liar", "We are both truth-tellers"],
      cases: ["Levan is a truth-teller", "Maka is a truth-teller", "Levan and Maka are of different types"],
    },
  },
};

const ROMAN = ["I", "II", "III"];

/** `options` are the item's lettered options, from the page that has the paper: with them the answer gets its letter. */
export function liarOf(paper: PaperId, n: number, lang: string, options?: string[]): LiarSpec | undefined {
  const p = PRESETS[`${paper}:${n}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  const speaker = p.vars.find((v) => v.person)!.id;
  return {
    vars: p.vars.map((v, i) => ({ ...v, name: w.vars[i] })),
    kinds: w.kinds,
    lines: p.lines.map((l, i) => ({ ...l, text: w.lines[i] })),
    cases: p.claims.map((claim, k) => ({
      label: ROMAN[k],
      claim,
      say: p.says && { who: speaker, f: p.says[k], text: w.cases[k] },
      text: p.says ? w.claim! : w.cases[k],
    })),
    options,
  };
}

/** Every item that has one, for the library piece to step through. */
export const LIAR_ITEMS = Object.keys(PRESETS).map((k) => {
  const [paper, n] = k.split(":");
  return { paper: paper as PaperId, n: Number(n) };
});
