// Grade 6 by the textbook: the first three chapters of Georgia's grade 6 maths textbook (divisibility, operations on
// fractions, decimals), a stage for each section in the book's order holding the practice that matches it, so a
// student taught from the book finds in Zeno what the book is teaching that week. A skill's levels are split where the
// book splits them (HCF in 1.4, LCM in 1.5; + and − of fractions before × and ÷). Sections whose practice Zeno's
// levels don't tell apart share a stage (2.2 to 2.4), and speed and price problems wait for 3.6, because the Rate
// skill's levels work in decimals.
import type { SkillId } from "../../math/practiceSkills.ts";
import type { Level } from "../elo.ts";
import { games, skills, type Roadmap, type SkillItem } from "../roadmap.ts";

/** Some of a skill's levels: the ones a section teaches. */
const part = (skill: SkillId, ...levels: Level[]): SkillItem => ({ skill, levels });

export const SIXTH: Roadmap = {
  id: "sixth",
  order: "list",
  stages: [
    { id: "s11", items: [...skills("divisibility", "divisorCount"), ...games("divisible")] },
    { id: "s12", items: skills("divRules", "starDivisible", "leapYear") },
    { id: "s13", items: [...skills("primes"), ...games("primeSlice")] },
    { id: "s14", items: [part("hcf", 1, 3)] },
    { id: "s15", items: [part("hcf", 2), ...skills("coprime", "lcmStories"), ...skills("compareFractions", "orderFractions"), part("resultChange", 1), ...games("fracOrder")] },
    { id: "s16", items: skills("productSum") },
    { id: "s21", items: [...skills("equivalent", "makeWhole"), part("fractionSums", 1), ...games("overflowBars")] },
    { id: "s22", items: [part("fractionSums", 2), part("fractions", 1), part("resultChange", 2), ...games("makeOne")] },
    { id: "s25", items: [part("fractionSums", 3), ...skills("taps", "largestSum"), part("areaPerimeter", 1), ...games("stripes")] },
    { id: "s26", items: [part("fractions", 2, 3), part("stackedFractions", 1, 2), ...games("fitTiles")] },
    { id: "s28", items: [...skills("fractionStories", "barModels"), part("areaPerimeter", 2)] },
    { id: "s29", items: [...skills("easyWay"), ...skills("egyptian"), part("order", 1, 2), part("linear", 1), ...games("balance")] },
    { id: "s31", items: [part("placeValue", 3), ...skills("hieroglyphs"), ...skills("starDigit"), ...skills("finiteDecimal"), ...games("closerTo")] },
    { id: "s33", items: [...skills("decimals"), part("convert", 1), part("fracDecMix", 1, 2), part("resultChange", 3), ...skills("paintedCube")] },
    { id: "s34", items: [part("decimalTimes", 1, 2), ...skills("areaUnits"), part("riverSpeed", 1, 2)] },
    { id: "s36", items: [part("decimalTimes", 3), part("longDivide", 3), ...skills("rate"), part("fracDecMix", 3), part("riverSpeed", 3), part("linear", 2), part("stackedFractions", 3)] },
    { id: "s37", items: [part("rounding", 1), ...skills("enoughMoney"), ...games("estimate")] },
  ],
};
