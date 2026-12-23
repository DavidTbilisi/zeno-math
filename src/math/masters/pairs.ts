// The papers' "two kinds, d more of one, a total" word problems as bar models (src/math/pairBars.ts), keyed by paper
// and item number like venn.ts. Values in the item's smallest unit (grams, tetri), so every block is a whole number.
// The answer line comes from the item's own options and answer, passed in.
import type { PairSpec } from "../pairBars";
import { lettersIn, type PaperId } from "./kit";

type Words = { ask: string; names: string[]; unit: string };
type Preset = { values: number[]; more: number; d: number; total: number; asked: number; ka: Words; en: Words };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "quant1:10": {
    values: [200, 100], more: 1, d: 4, total: 2200, asked: 0,
    ka: { ask: "ვაშლი 200 გ, მსხალი 100 გ, მსხალი 4-ით მეტია, სულ 2,2 კგ = 2200 გ. რამდენი ვაშლია?", names: ["ვაშლი", "მსხალი"], unit: "გ" },
    en: { ask: "An apple 200 g, a pear 100 g, 4 more pears than apples, 2.2 kg = 2200 g in all. How many apples?", names: ["apple", "pear"], unit: "g" },
  },
  "quant2:10": {
    values: [20, 50], more: 0, d: 3, total: 480, asked: -1,
    ka: { ask: "20-თეთრიანი და 50-თეთრიანი მონეტები, 20-თეთრიანი 3-ით მეტია, სულ 4 ლ 80 თ = 480 თ. სულ რამდენი მონეტაა?", names: ["20 თ", "50 თ"], unit: "თ" },
    en: { ask: "20-tetri and 50-tetri coins, 3 more 20-tetri coins, 4 GEL 80 tetri = 480 tetri in all. How many coins?", names: ["20 t", "50 t"], unit: "t" },
  },
  "quant3:10": {
    values: [8, 15], more: 0, d: 5, total: 178, asked: 0,
    ka: { ask: "ბავშვის ბილეთი 8 ლარი, უფროსის 15 ლარი, ბავშვი 5-ით მეტია, სულ 178 ლარი. რამდენი ბავშვია?", names: ["ბავშვი", "უფროსი"], unit: "ლ" },
    en: { ask: "A child's ticket 8 GEL, an adult's 15 GEL, 5 more children, 178 GEL in all. How many children?", names: ["child", "adult"], unit: "GEL" },
  },
};

export function pairSpecOf(paper: string, n: number, lang: string, options: string[], answer: number): PairSpec | undefined {
  const p = PRESETS[`${paper}:${n}` as `${PaperId}:${number}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  return {
    ask: w.ask,
    kinds: p.values.map((value, i) => ({ name: w.names[i], value })),
    more: p.more, d: p.d, total: p.total, unit: w.unit, asked: p.asked,
    answer: `(${lettersIn(lang)[answer]}) ${options[answer]}`,
  };
}

export const PAIR_ITEMS = Object.keys(PRESETS);
