// The papers' all/some/no items as sets pieces (src/math/sets.ts), keyed by paper and item number like conds.ts:
// item 3 asks which conclusion follows, item 10 which added sentence makes the text contradictory. The option texts
// come from the item itself (passed in), so they are written once; here are the sets, the facts and the options' codes.
import type { SetsAsk, SetsSpec } from "../sets";
import type { PaperId } from "./kit";

type Words = { legend: string[]; facts: string[] };
type Preset = { ask: SetsAsk; ids: string[]; facts: string[]; options: string[]; ka: Words; en: Words };

// shortcut: "lowers fatigue", "increases the risk", "reduces land use" and "makes soil worse" are drawn as the
// opposites of the sets they mirror; no answer turns on the difference. Give them sets of their own if one does.
const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "logic1:3": {
    ask: "follows",
    ids: ["i", "e", "p"],
    facts: ["all i: e", "no i & p & e"],
    options: ["all e: i", "all p: ~e", "all p: ~i", "all e: p", "all e: ~i"],
    ka: {
      legend: ["აქვს ISBN", "აქვს ელექტრონული ვერსია", "აქვს ბეჭდური ვერსია"],
      facts: ["თითოეულ წიგნს, რომელსაც აქვს ISBN, აქვს ელექტრონული ვერსია.", "ISBN-ის მქონე არცერთ წიგნს არ აქვს ბეჭდური ვერსიაც და ელექტრონულიც."],
    },
    en: {
      legend: ["has an ISBN", "has an electronic version", "has a print version"],
      facts: ["Every book that has an ISBN has an electronic version.", "No book with an ISBN has both a print version and an electronic version."],
    },
  },
  "logic2:3": {
    ask: "follows",
    ids: ["f", "k", "q"],
    facts: ["all f: k", "no f & q & k"],
    options: ["all k: f", "all q: ~k", "all q: ~f", "all k: q", "all k: ~f"],
    ka: {
      legend: ["ხილფაფით", "შეიცავს კივის", "შეიცავს ქლიავს"],
      facts: ["ხილფაფით დამზადებული თითოეული წვენი შეიცავს კივის.", "ხილფაფით დამზადებული არცერთი წვენი არ შეიცავს ერთდროულად ქლიავსაც და კივისაც."],
    },
    en: {
      legend: ["made with fruit purée", "contains kiwi", "contains plum"],
      facts: ["Every juice made with fruit purée contains kiwi.", "No juice made with fruit purée contains both plum and kiwi."],
    },
  },
  "logic3:3": {
    ask: "follows",
    ids: ["g", "a", "o", "l"],
    facts: ["all g: a", "no a & o: l"],
    options: ["all o & l: ~g", "all l: ~g", "all o & a: g", "all o & ~g: l", "all ~l: o"],
    ka: {
      legend: ["გაციფრულებული", "ონლაინ ხელმისაწვდომი", "300 წელზე ძველი", "გაიცემა დარბაზში"],
      facts: ["თითოეული გაციფრულებული ხელნაწერი ონლაინ ხელმისაწვდომია.", "არცერთი ხელნაწერი, რომელიც ონლაინ ხელმისაწვდომია და 300 წელზე ძველია, არ გაიცემა სამკითხველო დარბაზში."],
    },
    en: {
      legend: ["digitised", "available online", "over 300 years old", "lent in the reading room"],
      facts: ["Every digitised manuscript is available online.", "No manuscript that is available online and over 300 years old is lent out in the reading room."],
    },
  },
  "logic1:10": {
    ask: "clash",
    ids: ["w", "r", "h", "t", "B"],
    facts: ["all w: r", "B: h & w & t"],
    options: ["all h: r", "all ~t: ~r", "some ~w: r", "no ~h: ~r", "no t: r"],
    ka: {
      legend: ["ამცირებს წნევას", "ამცირებს რისკს", "არეგულირებს გულისცემას", "ზრდის დაღლილობას", "ბეტა-ბლოკატორები"],
      facts: ["ყველა მკურნალობა, რომელიც ამცირებს არტერიულ წნევას, ამცირებს გულ-სისხლძარღვთა დაავადების რისკს.", "ბეტა-ბლოკატორები არეგულირებს გულისცემას, ამცირებს წნევას და ზრდის დაღლილობას."],
    },
    en: {
      legend: ["lowers blood pressure", "lowers the risk", "regulates the heart rate", "increases fatigue", "beta-blockers"],
      facts: ["Every treatment that lowers blood pressure lowers the risk of cardiovascular disease.", "Beta-blockers regulate the heart rate, lower blood pressure and increase fatigue."],
    },
  },
  "logic2:10": {
    ask: "clash",
    ids: ["p", "s", "c", "m", "O"],
    facts: ["all p: s", "O: ~c & p & m"],
    options: ["all ~c: s", "no m: s", "some ~p: s", "no c: s", "all ~m: ~s"],
    ka: {
      legend: ["ამცირებს პესტიციდებს", "აუმჯობესებს ნიადაგს", "იყენებს ქიმიკატებს", "მეტ მიწას მოითხოვს", "ორგანული მეურნეობა"],
      facts: ["ყველა მეურნეობა, რომელიც ამცირებს პესტიციდების გამოყენებას, აუმჯობესებს ნიადაგის სიჯანსაღეს.", "ორგანული მეურნეობა არ იყენებს სინთეზურ ქიმიკატებს, ამცირებს პესტიციდებს და მოითხოვს მეტ მიწას."],
    },
    en: {
      legend: ["reduces pesticides", "improves soil health", "uses synthetic chemicals", "needs more land", "organic farming"],
      facts: ["Every kind of farming that reduces pesticide use improves soil health.", "Organic farming does not use synthetic chemicals, reduces pesticide use and needs more land."],
    },
  },
  "logic3:10": {
    ask: "clash",
    ids: ["d", "r", "y", "e", "M"],
    facts: ["all r: d", "M: ~d & y & e"],
    options: ["all d: r", "all y: r", "no e: r", "some y: d", "all ~r: e"],
    ka: {
      legend: ["გვალვაგამძლე", "ღრმა ფესვები", "მაღალმოსავლიანი", "ადრე მწიფდება", "„მთიულა“"],
      facts: ["მხოლოდ გვალვაგამძლე ჯიშები ივითარებს ღრმა ფესვებს.", "„მთიულა“ არ არის გვალვაგამძლე, მაგრამ მაღალმოსავლიანია და ადრე მწიფდება."],
    },
    en: {
      legend: ["drought-resistant", "deep roots", "high-yielding", "ripens early", "“Mtiula”"],
      facts: ["Only drought-resistant varieties develop deep roots.", "“Mtiula” is not drought-resistant, but it is high-yielding and ripens early."],
    },
  },
};

export const SET_ITEMS = Object.keys(PRESETS);

/** The item's sets piece in the reader's language (Georgian unless English), with the item's own option texts. */
export function setOf(paper: string, n: number, lang: string, options: string[]): SetsSpec | undefined {
  const p = PRESETS[`${paper}:${n}` as `${PaperId}:${number}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  return {
    ask: p.ask,
    legend: p.ids.map((id, i) => `${id} = ${w.legend[i]}`).join("; "),
    facts: p.facts.map((f, i) => `${f} | ${w.facts[i]}`).join("\n"),
    options: p.options.map((o, i) => `${o} | ${options[i] ?? o}`).join("\n"),
  };
}
