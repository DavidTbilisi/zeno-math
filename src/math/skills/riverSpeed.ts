// Practice: On the river, a boat and a current with the speeds in decimals. With the current the boat goes at its own
// speed plus the river's, against it at its own speed less the river's. Easy: one of those two speeds, or the boat's
// own speed got back from one of them. Medium: how far the boat goes with or against the current in so many hours,
// and its speed one way from its speed the other way. Hard: a trip there with the current and back against it, and
// the boat's own speed or the river's from the two speeds. The current taken the wrong way, the current put back once
// where it goes twice, and the difference of the two speeds left unhalved are the slips.
import { fill } from "../chart";
import type { MistakeId } from "../mistakes";
import { num, tidy } from "../practiceKit";
import type { Gen, Part, Trap } from "../practiceTypes";

const gen: Gen = (r, L, w) => {
  const [S, W] = [w.fracStories, w.river];
  // Speeds are kept in tenths of a km/h and times in tenths of an hour, so every sum, product and half is exact.
  const [v, c] = [r.int(85, 315), r.int(12, 49)];
  const [down, up] = [v + c, v - c];
  const t = (tenths: number) => tidy(tenths / 10);
  /** A question with a number for an answer, which may be typed with km or km/h; a slip counts when it is another number. */
  const ask = (prompt: string, value: number, steps: string[], slips: [MistakeId, number, string][] = []): Part => {
    const traps: Trap[] = slips.filter(([, x]) => x > 0 && Math.abs(x - value) > 1e-9).map(([id, x, work]) => ({ id, a: num(x), vars: { x: tidy(x), work } }));
    return { prompt, q: "", answer: { k: "num", v: value, tol: 1e-9, units: [w.speed.kmh, w.units.km], traps }, show: tidy(value), plain: tidy(value), format: "number", steps };
  };
  const speedLine = (isDown: boolean) => `${t(v)} ${isDown ? "+" : "-"} ${t(c)} = ${t(isDown ? down : up)}`;
  const said = (line: string) => line.replace(/-/g, "−");

  if (L === 1) {
    const kind = r.int(0, 2);
    if (kind === 0) {
      const isDown = r.next() < 0.5;
      return ask(fill(isDown ? S.boatDown : S.boatUp, { v: t(v), c: t(c) }), (isDown ? down : up) / 10, [speedLine(isDown)], [["boatWrongWay", (isDown ? up : down) / 10, said(speedLine(isDown))]]);
    }
    // The boat's own speed from its speed one way: the current is taken off again, or put back.
    const fromUp = kind === 1;
    const line = fromUp ? `${t(up)} + ${t(c)} = ${t(v)}` : `${t(down)} - ${t(c)} = ${t(v)}`;
    const prompt = fromUp ? fill(W.ownFromUp, { u: t(up), c: t(c) }) : fill(W.ownFromDown, { d: t(down), c: t(c) });
    return ask(prompt, v / 10, [line], [["ownSpeedWrongWay", (fromUp ? up - c : down + c) / 10, said(line)]]);
  }

  if (L === 2) {
    if (r.next() < 0.6) {
      const isDown = r.next() < 0.5;
      const hours = r.pick([5, 15, 20, 25, 30]);
      const [speed, other] = isDown ? [down, up] : [up, down];
      const far = (speed * hours) / 100;
      const steps = [speedLine(isDown), `${t(speed)} \\times ${t(hours)} = ${tidy(far)}`];
      return ask(fill(isDown ? S.boatFarDown : S.boatFarUp, { v: t(v), c: t(c), t: t(hours) }), far, steps, [["boatWrongWay", (other * hours) / 100, said(speedLine(isDown))]]);
    }
    // From the speed against the current to the speed with it: the river's speed goes on twice.
    return ask(fill(W.downFromUp, { u: t(up), c: t(c) }), down / 10, [`${t(up)} + ${t(c)} = ${t(v)}`, `${t(v)} + ${t(c)} = ${t(down)}`], [["currentAddedOnce", v / 10, `${t(up)} + ${t(c)} + ${t(c)} = ${t(down)}`]]);
  }

  const kind = r.int(0, 2);
  if (kind === 0) {
    const [a, b] = [r.pick([15, 20, 25, 30]), r.pick([15, 20, 25, 30])];
    const [there, back] = [(down * a) / 100, (up * b) / 100];
    const all = (down * a + up * b) / 100;
    const steps = [speedLine(true), `${t(down)} \\times ${t(a)} = ${tidy(there)}`, speedLine(false), `${t(up)} \\times ${t(b)} = ${tidy(back)}`, `${tidy(there)} + ${tidy(back)} = ${tidy(all)}`];
    return ask(fill(W.total, { v: t(v), c: t(c), a: t(a), b: t(b) }), all, steps);
  }
  // The two speeds differ by the current twice, and add up to the boat's own speed twice.
  if (kind === 1) return ask(fill(W.ownFromBoth, { d: t(down), u: t(up) }), v / 10, [`${t(down)} + ${t(up)} = ${t(2 * v)}`, `${t(2 * v)} \\div 2 = ${t(v)}`]);
  return ask(fill(W.riverFromBoth, { d: t(down), u: t(up) }), c / 10, [`${t(down)} - ${t(up)} = ${t(2 * c)}`, `${t(2 * c)} \\div 2 = ${t(c)}`], [["currentNotHalved", (2 * c) / 10, `(${t(down)} − ${t(up)}) ÷ 2 = ${t(c)}`]]);
};

export default gen;
