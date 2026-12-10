import { test } from "node:test";
import assert from "node:assert/strict";
import { dealSum, fsAsk, fsPicture, fsLines, fsTapSign, fsTapTile, fsValue, FRAC_STEPS_START, mayDo, qText, readSum, type LiveFracSteps, type Tok } from "../src/math/fracSteps";

const line = (t: Tok[]) => t.map((x) => (x.k === "num" ? qText(x.q) : x.k === "op" ? x.op : x.k)).join(" ");
const opAt = (t: Tok[], n: number) => t.findIndex((x, i) => x.k === "op" && t.slice(0, i + 1).filter((y) => y.k === "op").length === n);

test("plain and LaTeX sums read alike and come to the right value", () => {
  const tex = String.raw`\left( \frac{1}{2} + \frac{1}{3} + \frac{1}{4} \right) \times 24`;
  assert.equal(line(readSum(tex)!), line(readSum("(1/2 + 1/3 + 1/4) × 24")!));
  assert.deepEqual(fsValue(tex), { n: 26, d: 1 });
  assert.deepEqual(fsValue("2(1/2 + 1/4)"), { n: 3, d: 2 });
  for (const bad of ["1/0", "+1", "(1+2", "1++2", "1 + a", "1+1+1+1+1+1+1+1"]) assert.equal(readSum(bad), null, bad);
});

test("brackets first, × before +, and a − or ÷ before what follows it", () => {
  const t = readSum("(1/2 + 1/3 + 1/4) × 24")!;
  assert.equal(mayDo(t, opAt(t, 3)), "brackets");
  assert.equal(mayDo(t, opAt(t, 1)), null);
  assert.equal(mayDo(t, opAt(t, 2)), null);
  const u = readSum("1 + 2 × 3")!;
  assert.equal(mayDo(u, opAt(u, 1)), "timesFirst");
  const v = readSum("1/2 - 1/3 + 1/4")!;
  assert.equal(mayDo(v, opAt(v, 2)), "leftFirst");
  const w = readSum("1 ÷ 2 + 3 ÷ 4")!;
  assert.equal(mayDo(w, opAt(w, 3)), null);
});

test("the user's sum worked a step at a time, wrong taps saying why", () => {
  let s: LiveFracSteps = FRAC_STEPS_START;
  const tap = (n: number) => {
    const last = fsLines(s)!.at(-1)!.toks;
    s = fsTapSign(s, opAt(last, n));
  };
  tap(3);
  assert.equal(s.miss, "brackets");
  for (const want of ["5/6", "13/12", "26"]) {
    tap(1);
    assert.equal(s.miss, null);
    const ask = fsAsk(fsLines(s)!.at(-1)!.toks, s.at!, s.seed + s.picks.length)!;
    const wrong = ask.choices.find((c) => c.why)!;
    s = fsTapTile(s, wrong.text);
    assert.ok(s.miss);
    s = fsTapTile(s, want);
    assert.equal(s.miss, null);
  }
  assert.deepEqual(fsLines(s)!.map((l) => line(l.toks)), ["( 1/2 + 1/3 + 1/4 ) × 24", "( 5/6 + 1/4 ) × 24", "13/12 × 24", "26"]);
});

test("dealt sums: readable, not below 0, and every step has one right tile among others", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const src = dealSum(seed);
    const v = fsValue(src);
    assert.ok(v && v.n >= 0, src);
    let s: LiveFracSteps = { ...FRAC_STEPS_START, src, seed };
    for (;;) {
      const last = fsLines(s)!.at(-1)!.toks;
      if (last.length === 1) break;
      const i = last.findIndex((t, k) => t.k === "op" && !mayDo(last, k));
      s = fsTapSign(s, i);
      const ask = fsAsk(last, i, s.seed + s.picks.length)!;
      assert.equal(ask.choices.filter((c) => !c.why).length, 1, src);
      assert.ok(ask.choices.length >= 2, src);
      assert.equal(new Set(ask.choices.map((c) => c.text)).size, ask.choices.length, src);
      s = fsTapTile(s, qText(ask.right));
    }
    assert.equal(line(fsLines(s)!.at(-1)!.toks), qText(v!), src);
  }
});

test("pictures: the user's sum gets one for every step, and none when too fine to read", () => {
  const Q = (n: number, d = 1) => ({ n, d });
  assert.deepEqual(fsPicture("+", Q(1, 2), Q(1, 3)), { kind: "add", L: 6, wholes: 1, X: 3, Y: 2 });
  assert.deepEqual(fsPicture("+", Q(5, 6), Q(1, 4)), { kind: "add", L: 12, wholes: 2, X: 10, Y: 3 });
  assert.deepEqual(fsPicture("×", Q(13, 12), Q(24)), { kind: "of", N: 24, p: 13, q: 12, g: 2 });
  assert.deepEqual(fsPicture("×", Q(3), Q(2, 5)), { kind: "lots", N: 3, p: 2, q: 5, wholes: 2 });
  assert.deepEqual(fsPicture("×", Q(2, 3), Q(4, 5)), { kind: "area", a: 2, b: 3, c: 4, d: 5 });
  assert.deepEqual(fsPicture("÷", Q(1, 2), Q(1, 3)), { kind: "fit", per: 6, wholes: 1, n: 3, m: 2 });
  assert.equal(fsPicture("×", Q(3), Q(4)), null);
  assert.equal(fsPicture("-", Q(1, 4), Q(1, 2)), null);
  assert.equal(fsPicture("+", Q(7, 9), Q(80, 7)), null);
});
