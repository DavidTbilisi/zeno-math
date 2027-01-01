// An answer that can't be right whatever the slip: 1.8 for 0.2 × 0.9, or 39 for 13 × 30. A wrong answer with no mistake
// the checker can name is only "not quite", but one this far out a rough guess would have caught, so the learner is told
// which way it is off and to guess first (check in practice.ts). How far off isn't said: "10 times" would be the answer.
import type { SkillId } from "./practiceSkills";

/** This many times too big or too small is way off: a digit in the wrong place is (10 times), double or half is not. */
export const WAY_OFF = 5;
/** Small whole numbers are close together however many times one is the other: 6 for 9 − 8 is a slip in counting. */
const SMALL_GAP = 10;

/**
 * The skills whose numbers are sizes, which a rough guess finds: amounts, lengths, angles, money, chances. Left out are
 * answers with nothing to estimate, where any number in range is as likely: remainders, digits in a base, exponents,
 * coordinates, roots, how many colours.
 */
export const SIZED: ReadonlySet<SkillId> = new Set<SkillId>([
  "quickLook", "skipCount", "placeValue", "addSubtract", "tables", "divide", "times", "columnSums", "longDivide", "money",
  "barModels", "areaPerimeter", "readChart", "diagrams", "estimateAngle", "order", "makeWhole", "fractionSums", "fractions",
  "decimals", "decimalTimes", "percent", "convert", "stackedFractions", "fractionStories", "easyWay", "hieroglyphs",
  "egyptian", "taps", "largestSum", "areaUnits", "riverSpeed", "fracDecMix", "ratio", "rate", "rounding", "squares",
  "realNumbers", "average", "missingAngle", "parallelAngles", "growingPattern", "pythagoras", "proportion", "currency",
  "inflation", "moneySense", "distance", "righttri", "practicalTrig", "probability", "scale", "similarity", "volume",
  "arcs", "surds", "exponential",
]);

/** Which way `typed` is way off `right`, or null. Only for two positive numbers: below zero "bigger" reads both ways. */
export function wayOff(typed: number, right: number): "tooBig" | "tooSmall" | null {
  if (!(typed > 0 && right > 0) || !Number.isFinite(typed)) return null;
  if (Number.isInteger(typed) && Number.isInteger(right) && Math.abs(typed - right) < SMALL_GAP) return null;
  return typed >= WAY_OFF * right ? "tooBig" : right >= WAY_OFF * typed ? "tooSmall" : null;
}
