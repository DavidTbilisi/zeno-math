// Practice: Leap years. A year is a leap year when it divides by 4, which its last two digits tell, except a year
// ending in 00 that does not divide by 400. Easy: how many days a year had, and whether it had a 29 February. Medium:
// the years ending in 00 too, and the day of the week a year later: 365 = 52 · 7 + 1 moves it on by one, a leap year by
// two. Hard: two years on, and February with five of one weekday, which only a leap year's 29 days allow. The rule of
// 4 used on a year ending in 00 and a leap year's extra day forgotten are the slips. The weekdays are the real ones.
import { fill } from "../chart";
import { pickText, shuffled } from "../mulDivKit";
import type { Gen, Part, Trap } from "../practiceTypes";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const length = (y: number) => (leap(y) ? 366 : 365);
/** The weekday of 1 January, 0 for Monday. */
const firstDay = (y: number) => (new Date(Date.UTC(y, 0, 1)).getUTCDay() + 6) % 7;
/** a = b · q + r, or a = b · q when it divides. */
const split = (a: number, b: number) => `${a} = ${b} \\cdot ${Math.floor(a / b)}${a % b ? ` + ${a % b}` : ""}`;

const gen: Gen = (r, L, w) => {
  const W = w.leapYear;
  const day = (k: number) => W[DAYS[((k % 7) + 7) % 7]];
  /** The working that says whether y is a leap year. */
  const why = (y: number) =>
    y % 100 === 0
      ? [`\\text{${W.century}}`, split(y, 400), `\\text{${fill(leap(y) ? W.leap : W.common, { y, n: length(y) })}}`]
      : [`\\text{${W.lastTwo}}`, split(y % 100, 4), `\\text{${fill(leap(y) ? W.leap : W.common, { y, n: length(y) })}}`];
  /** A weekday picked from four: the right one, the slip's and two more. */
  const weekday = (prompt: string, right: number, steps: string[], slip?: [Trap["id"], number, Record<string, string | number>]): Part => {
    const slips = slip && ((slip[1] - right) % 7 + 7) % 7 ? [{ text: day(slip[1]), id: slip[0], vars: slip[2] }] : [];
    const others = shuffled(r, [1, 2, 3, 4, 5, 6].map((k) => right + k).filter((k) => !slips.some((s) => s.text === day(k)))).slice(0, 3 - slips.length).map(day);
    return pickText(r, prompt, day(right), slips, others, { steps });
  };

  if (L === 3 && r.next() < 0.4) {
    // Five of one weekday in February: 28 days are 4 whole weeks, so the fifth needs 29 February.
    const d = r.int(0, 6);
    return weekday(fill(W.five, { d: day(d) }), d + 2, [`28 = 4 \\cdot 7`, `\\text{${fill(W.fiveWhy, { d: day(d) })}}`, `\\text{${fill(W.third, { d: day(d + 2) })}}`]);
  }

  if (L >= 2 && (L === 3 || r.next() < 0.6)) {
    // The weekday of 1 January one or two years on.
    const y = L === 2 ? r.pick([r.int(1990, 2035), 4 * r.int(497, 508)]) : r.pick([r.int(1990, 2035), 4 * r.int(497, 508) - r.int(0, 1)]);
    const on = L === 2 ? 1 : 2;
    const years = Array.from({ length: on }, (_, i) => y + i);
    const shift = years.reduce((s, x) => s + length(x) - 364, 0);
    const steps = years.flatMap((x) => [`\\text{${fill(leap(x) ? W.leap : W.common, { y: x, n: length(x) })}}`, `${length(x)} = 52 \\cdot 7 + ${length(x) - 364}`]);
    steps.push(`\\text{${fill(W.moves, { k: shift, d: day(firstDay(y + on)) })}}`);
    const leapYear = years.find(leap);
    return weekday(fill(W.next, { y, d: day(firstDay(y)), y1: y + on }), firstDay(y + on), steps, leapYear ? ["leapDayMissed", firstDay(y) + on, { y: leapYear }] : undefined);
  }

  // How many days a year had, or whether it had a 29 February; years ending in 00 from the medium level.
  const y = L === 2 && r.next() < 0.6 ? 100 * r.pick([16, 17, 18, 19, 20, 21, 22, 24]) : r.pick([4 * r.int(450, 525), r.int(1801, 2099)]);
  const ruleOfFour = y % 4 === 0;
  const slip = y % 100 === 0 && ruleOfFour !== leap(y);
  if (L === 1 && r.next() < 0.4) {
    return pickText(r, fill(W.exists, { y }), leap(y) ? W.yes : W.no, [], [leap(y) ? W.no : W.yes], { steps: why(y) });
  }
  const traps: Trap[] = slip ? [{ id: "centuryRule", a: { k: "num", v: ruleOfFour ? 366 : 365, tol: 0 }, vars: { x: ruleOfFour ? 366 : 365, y, work: split(y, 400).replace("\\cdot", "·") } }] : [];
  return { prompt: fill(W.days, { y }), q: "", answer: { k: "num", v: length(y), tol: 0, traps }, show: String(length(y)), plain: String(length(y)), format: "number", steps: why(y) };
};

export default gen;
