// Practice: Taps filling a pool: in an hour a tap that fills it in a hours does 1/a of it, and the parts add. Easy:
// the part two taps fill in an hour. Medium: how long the two take together. Hard: one tap fills and a drain empties,
// so the parts are taken away. Adding or taking away the times instead of the parts, and the drain counted as a
// second tap, are the slips.
import { fill } from "../chart";
import { fr, gcd } from "../practiceKit";
import type { Gen } from "../practiceTypes";
import { shown, story } from "./fractionStories";

const gen: Gen = (r, L, w) => {
  const W = w.taps;
  let [a, b] = [0, 0];
  // A drain only a little slower than the tap leaves the pool filling for days: keep it within a day.
  do [a, b] = [r.int(2, 10), r.int(2, 15)];
  while (a === b || (L === 3 && (b < a || (a * b) / (b - a) > 24)) || (L < 3 && (b > 12 || (a * b) / gcd(a, b) > 30)));
  const one = (n: number) => `\\frac{1}{${n}}`;

  if (L === 3) {
    // The drain takes back 1/b of the pool each hour, so the pool gains 1/a − 1/b.
    const hour = shown(fr(1, a).sub(fr(1, b)));
    const time = shown(fr(a * b, b - a));
    const work = `1/${a} − 1/${b} = ${hour.txt}, 1 : ${hour.txt} = ${time.txt}`;
    return story(fill(W.drain, { a, b }), time.f, [`${one(a)} - ${one(b)} = ${hour.tex}`, `1 \\div ${hour.tex} = ${time.tex}`], [
      ["tapTimesSubtracted", fr(b - a), { a, b, work }],
      ["drainAdded", fr(a * b, a + b), { a, b, work }],
    ]);
  }
  const hour = shown(fr(1, a).add(fr(1, b)));
  if (L === 1) {
    const work = `1/${a} + 1/${b} = ${hour.txt}`;
    return story(fill(W.perHour, { a, b }), hour.f, [`${one(a)} + ${one(b)} = ${hour.tex}`], [["tapTimesAdded", fr(1, a + b), { a, b, work }]]);
  }
  const time = shown(fr(a * b, a + b));
  const work = `1/${a} + 1/${b} = ${hour.txt}, 1 : ${hour.txt} = ${time.txt}`;
  return story(fill(W.together, { a, b }), time.f, [`${one(a)} + ${one(b)} = ${hour.tex}`, `1 \\div ${hour.tex} = ${time.tex}`], [["tapTimesAdded", fr(a + b), { a, b, work }]]);
};

export default gen;
