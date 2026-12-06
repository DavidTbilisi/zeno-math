// Practice: every generated question accepts its own answer and rejects a wrong one, answers in other forms are
// judged fairly (equivalent expressions, any order of roots, decimal commas) and wrong forms are named; every worked
// solution renders; worksheets are the same for the same seed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/locales/en.ts";
import { ru } from "../src/locales/ru.ts";
import { ALL_SKILLS, check, exercise, exercisesOf, LEVELS, preview, readSign, renderPractice, renderSteps, type Exercise } from "../src/math/practice.ts";
import { renderSolution } from "../src/math/practiceSolve.ts";
import { parseE, tex } from "../src/math/expr.ts";
import { latexToMathML } from "../src/math/latex.ts";
import { clock12, clock24 } from "../src/math/timePics.ts";

const w = en.pracWords;

/** A typed answer that must be marked wrong. */
function wrong(ex: Exercise): string {
  const a = ex.answer;
  switch (a.k) {
    case "num":
      return String(a.v + 1);
    case "set":
      return [a.vs[0] + 1, ...a.vs.slice(1)].join("; ");
    case "tuple":
      return [a.vs[0] + 1, a.vs[1]].join("; ");
    case "matrix":
      // The first entry one more.
      return a.rows.map((r, i) => r.map((v, j) => (i === 0 && j === 0 ? v + 1 : v)).join(", ")).join("; ");
    case "dir": {
      // One component one more: a zero one if there is one, else the first (never a multiple of the answer).
      const at = Math.max(0, a.vs.indexOf(0));
      return `(${a.vs.map((v, i) => (i === at ? v + 1 : v)).join("; ")})`;
    }
    case "complex":
      // The first number one more: 1 added to its real part.
      return [`(${a.vs[0].re + 1}) + (${a.vs[0].im})*i`, ...a.vs.slice(1).map((z) => `(${z.re}) + (${z.im})*i`)].join("; ");
    case "ratio":
      // The first term one more: never the same ratio.
      return [a.vs[0] + 1, ...a.vs.slice(1)].join(" : ");
    case "expr":
      return `${ex.plain.replace(/\+\s*C$/, "")} + x`;
    case "primes":
      return `${ex.plain} * 2`;
    case "ineq":
      // The last number, also inside an interval's closing bracket.
      return ex.plain.replace(/-?\d+(?=\D*$)/, (v) => String(Number(v) + 1));
    case "sign":
      return a.v === "=" ? "<" : "=";
    case "poly":
      // One square: never the shape asked for.
      return "poly:0,0;1,0;1,1;0,1";
    case "shade":
      // One piece more than asked.
      return `shade:${Array.from({ length: a.count + 1 }, (_, i) => i).join(",")}`;
    case "order":
      // The right order turned round.
      return [...a.seq].reverse().map((i) => a.items[i].text).join(", ");
    case "pick":
    case "near":
      // The option (or benchmark) next to the right one.
      return a.options[a.right === 0 ? 1 : a.right - 1].plain;
    case "divisors": {
      // The first divisor offered taken out if it divides, or put in if it doesn't.
      const d = a.offered[0];
      return (a.right.includes(d) ? a.right.filter((x) => x !== d) : [d, ...a.right]).join(", ") || String(a.offered.find((x) => !a.right.includes(x)));
    }
    case "target":
      // One card alone is never the target.
      return String(a.puzzle.cards[0]);
    case "clock":
      // Five minutes later.
      return a.h24 ? clock24(a.t + 5) : clock12(a.t + 5);
    case "dur":
      return String(a.m + 5);
    case "meas":
      // The last number one more (99 cm becomes 100 cm, which is never a right answer either).
      return ex.plain.replace(/(\d+)(?!.*\d)/, (n) => String(Number(n) + 1));
    case "lines":
      // The right order turned round.
      return [...a.seq].reverse().map((i) => "ABCDEFG"[i]).join(", ");
    case "counter":
      // An object the claim holds for, or one it isn't about: never a counterexample.
      return a.claim === "nilpotent" ? "1, 0; 0, 1" : a.claim === "squaresEqual" || a.claim === "primeSum" || a.claim === "sqrtSum" ? "0, 0" : "2";
    case "decide":
      return a.truth ? "false" : "true";
    case "pin":
      // The far end of the line.
      return `pin:${a.v - a.play.from > (a.play.to - a.play.from) / 2 ? a.play.from : a.play.to}`;
  }
}

test("every question accepts its answer and rejects a wrong one", () => {
  for (const skill of ALL_SKILLS)
    for (const level of LEVELS)
      for (let seed = 1; seed <= 60; seed++) {
        const ex = exercise(skill, level, seed, w);
        const where = `${skill} ${level} #${seed}: ${ex.q || ex.prompt} → ${ex.plain}`;
        assert.ok(ex.prompt && ex.show && ex.plain, where);
        assert.deepEqual(check(ex, ex.plain, w), { ok: true }, where);
        assert.equal(check(ex, wrong(ex), w).ok, false, `${where} accepted ${wrong(ex)}`);
        // The same seed gives the same question.
        assert.equal(exercise(skill, level, seed, w).q, ex.q, where);
      }
});

/** The first question of a skill and level that matches. */
function find(skill: (typeof ALL_SKILLS)[number], level: 1 | 2 | 3, ok: (ex: Exercise) => boolean): Exercise {
  for (let seed = 1; seed < 5000; seed++) {
    const ex = exercise(skill, level, seed, w);
    if (ok(ex)) return ex;
  }
  throw new Error(`no ${skill} question found`);
}

test("answers in other forms", () => {
  const frac = find("fractions", 1, (ex) => ex.answer.k === "num" && !Number.isInteger(ex.answer.v * 2) && ex.answer.v < 1);
  const [n, d] = frac.plain.split("/").map(Number);
  assert.equal(check(frac, `${2 * n}/${2 * d}`, w).why, w.reasons.notLowest, "not in lowest terms");
  assert.equal(check(frac, `${n} / ${d}`, w).ok, true, "spaces");

  const half = find("fractions", 1, (ex) => ex.plain === "1/2");
  assert.equal(check(half, "0.5", w).ok, true, "decimal");
  assert.equal(check(half, "0,5", w).ok, true, "decimal comma");

  // A factorised one: the square-root kinds (#727) list their roots, so a missing one is not counted out to the student.
  const quad = find("quadratic", 1, (ex) => !!ex.solution && ex.answer.k === "set" && ex.answer.vs[0] < 0 && ex.answer.vs[1] > 0);
  if (quad.answer.k !== "set") throw new Error();
  const [r1, r2] = quad.answer.vs;
  for (const s of [`${r2}; ${r1}`, `x = ${r1}, x = ${r2}`, `x=${r2}; x=${r1}`, `${r1} and ${r2}`, `x = ${r1} or x = ${r2}`, `${r1} или ${r2}`])
    assert.equal(check(quad, s, w).ok, true, s);
  // Exact roots: the bracket closing sqrt(3) belongs to the root, not to the list; ± gives both.
  const surdRoots = find("quadratic", 3, (ex) => ex.plain === "-7.464; -0.536");
  for (const s of ["-4 - 2sqrt(3); -4 + 2sqrt(3)", "(-4 + 2sqrt(3); -4 - 2sqrt(3))", "-4 ± 2sqrt(3)", "x = -4 +- 2sqrt(3)", "[-7.464, -0.536]"])
    assert.equal(check(surdRoots, s, w).ok, true, s);
  assert.equal(check(surdRoots, "-4 ± 3sqrt(2)", w).ok, false);
  assert.equal(check(quad, String(r1), w).why, w.reasons.count.replace("{n}", "2"), "one root missing");

  const fac = find("factor", 1, (ex) => /^\(x [+-] \d\)\(x [+-] \d\)$/.test(ex.plain));
  const [f1, f2] = fac.plain.match(/\([^)]*\)/g)!;
  assert.equal(check(fac, `${f2}${f1}`, w).ok, true, "factors in the other order");
  assert.equal(check(fac, `${f2} * ${f1}`, w).ok, true, "with ×");
  const expanded = exercise("factor", 1, fac.seed, w).q.replace(/\s/g, "").replace(/\^\{?2\}?/, "^2");
  assert.equal(check(fac, expanded, w).why, w.reasons.notFactored, "the expanded form is not factorised");

  const fac3 = find("factor", 3, (ex) => /^\d\(/.test(ex.plain));
  const k = Number(fac3.plain[0]);
  const [g1, g2] = fac3.plain.slice(1).match(/\([^)]*\)/g)!;
  const inner = g1.match(/\(x ([+-]) (\d+)\)/)!;
  const scaled = `(${k}x ${inner[1]} ${k * Number(inner[2])})${g2}`;
  assert.equal(check(fac3, scaled, w).why, w.reasons.notFactored, `${scaled}: a common factor left in a bracket`);

  const exp = find("expand", 1, () => true);
  assert.equal(check(exp, exp.q.replace(/\\left|\\right/g, "").replace(/\s/g, ""), w).why, w.reasons.notExpanded, "still in brackets");

  const integ = find("integrate", 1, () => true);
  assert.equal(check(integ, integ.plain.replace(/\+ C$/, ""), w).ok, true, "without + C");
  assert.equal(check(integ, `${integ.plain.replace(/\+ C$/, "")} + 7`, w).ok, true, "any constant");

  const line = find("line", 1, () => true);
  assert.equal(check(line, line.plain.replace(/^y = /, ""), w).ok, true, "without y =");

  const surd = find("surds", 1, (ex) => /^\d+sqrt\(\d+\)$/.test(ex.plain));
  const [, kk, m] = surd.plain.match(/^(\d+)sqrt\((\d+)\)$/)!;
  assert.equal(check(surd, `${kk}√${m}`, w).ok, true, "√ sign");
  assert.equal(check(surd, `sqrt(${Number(kk) ** 2 * Number(m)})`, w).why, w.reasons.notSimplified, "not simplified");
  const rat = find("surds", 3, (ex) => ex.q.startsWith("\\frac{") && !ex.q.includes("-"));
  const [, a, b] = rat.q.match(/\\frac\{(\d+)\}\{\\sqrt\{(\d+)\}\}/)!;
  assert.equal(check(rat, `${a}/sqrt(${b})`, w).why, w.reasons.notSimplified, "root left in the denominator");

  const primes = find("primes", 2, (ex) => ex.plain.includes("^"));
  const flat = primes.plain.replace(/(\d+)\^(\d+)/g, (_, p, e) => Array(Number(e)).fill(p).join(" * "));
  assert.equal(check(primes, flat, w).ok, true, "repeated primes");
  assert.equal(check(primes, flat.replace(/ \* /g, "·"), w).ok, true, "with ·");

  const sim = find("simultaneous", 1, (ex) => ex.answer.k === "tuple" && ex.answer.vs[0] !== ex.answer.vs[1]);
  if (sim.answer.k !== "tuple") throw new Error();
  const [x, y] = sim.answer.vs;
  assert.equal(check(sim, `y = ${y}; x = ${x}`, w).ok, true, "named, other order");
  assert.equal(check(sim, `(${x}; ${y})`, w).ok, true, "as a point");
  assert.equal(check(sim, `(${y}; ${x})`, w).ok, false, "swapped");

  const tri = find("righttri", 1, (ex) => ex.solution?.kind === "trig");
  assert.equal(check(tri, String(Math.round(Number(tri.plain))), w).ok, Math.abs(Math.round(Number(tri.plain)) - Number(tri.plain)) < 0.0051, "rounding");
  assert.equal(check(tri, (Number(tri.plain) + 0.03).toFixed(2), w).why, w.reasons.rounding, "nearly");

  const pct = find("percent", 2, () => true);
  assert.equal(check(pct, pct.plain.replace("%", ""), w).ok, true, "without %");

  assert.equal(check(half, "", w).why, w.reasons.empty);
  assert.match(check(half, "1/2 +", w).why ?? "", /1\/2 \+/);
});

test("the right-triangle angle label lies inside the triangle, clear of the right-angle mark", () => {
  for (const level of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      // The kinds drawn with a marked angle (#716's ratio and special-triangle kinds are drawn as figures).
      const ex = exercise("righttri", level, seed, w);
      if (ex.solution?.kind !== "trig") continue;
      const svg = ex.pic!.svg(0, 0);
      const [bx, by, cx, , , ay] = svg.match(/points="([^"]+)"/)![1].split(/[ ,]/).map(Number);
      const m = svg.match(/<text x="([\d.]+)" y="([\d.]+)"[^>]*fill="#e8590c"[^>]*>([^<]+)</)!;
      const [x, y, half] = [Number(m[1]), Number(m[2]) - 5.5, (m[3].length * 9) / 2];
      const where = `level ${level} seed ${seed}: ${m[3]} at ${x},${y}`;
      assert.ok(x - half > bx && x + half < cx && y + 6 < by, `${where} is outside the triangle`);
      assert.ok((by - (y - 6)) * (cx - bx) < (x - half - bx) * (by - ay), `${where} crosses the hypotenuse`);
      assert.ok(x + half < cx - 14 || y + 6 < by - 14, `${where} overlaps the right-angle mark`);
    }
});

test("every worked solution renders", async () => {
  for (const skill of ALL_SKILLS)
    for (const level of LEVELS) {
      const ex = exercise(skill, level, 11, w);
      assert.ok(ex.solution || ex.steps, `${skill} ${level}: no solution`);
      const r = ex.solution ? await renderSolution(ex.solution, en) : renderSteps(ex.steps!);
      assert.ok(r.width > 0 && !r.svg.includes("NaN"), `${skill} ${level}`);
    }
});

test("worksheets: a second skill fills the second half, and only next to one skill", () => {
  const spec = { area: "number" as const, skill: "fractions" as const, also: "decimals" as const, level: 3 as const, seed: 7, count: 7, answers: true };
  assert.deepEqual(exercisesOf(spec, w).map((e) => e.skill), [...Array(4).fill("fractions"), ...Array(3).fill("decimals")]);
  assert.match(renderPractice(spec, w).svg, new RegExp(`${w.skills.fractions} \\+ ${w.skills.decimals}`));
  assert.ok(exercisesOf({ ...spec, skill: "mixed" }, w).some((e) => e.skill !== "fractions" && e.skill !== "decimals"), "mixed ignores it");
});

test("worksheets: same seed, same sheet; any language", () => {
  const spec = { area: "algebra" as const, skill: "mixed" as const, level: 2 as const, seed: 42, count: 10, answers: true };
  const a = renderPractice(spec, w);
  assert.equal(renderPractice(spec, w).svg, a.svg);
  assert.notEqual(renderPractice({ ...spec, seed: 43 }, w).svg, a.svg);
  assert.ok(renderPractice({ ...spec, answers: false }, w).height < a.height, "the answer key takes room");
  const r = renderPractice(spec, ru.pracWords);
  assert.ok(r.svg.includes("Ответы"));
});

test("vector answers match the vectors in the question", () => {
  const vecs = (s: string) => [...s.matchAll(/\(([^()]*)\)/g)].map((m) => m[1].split(", ").map(Number));
  const dot = (a: number[], b: number[]) => a.reduce((t, x, i) => t + x * b[i], 0);
  for (let seed = 1; seed <= 80; seed++) {
    for (const level of LEVELS) {
      const ex = exercise("dotangle", level, seed, w);
      const [a, b] = vecs(ex.prompt);
      const want = level === 1 ? dot(a, b) : (Math.acos(dot(a, b) / Math.hypot(...a) / Math.hypot(...b)) * 180) / Math.PI;
      assert.equal(check(ex, String(level === 1 ? want : Math.round(want * 100) / 100), w).ok, true, `${ex.prompt} → ${want}`);
    }
    const len = exercise("vectors", 2, seed, w);
    const [A, B] = vecs(len.prompt);
    // Only the length of AB from its ends; the other level-2 kinds (#717) are checked by their own traps.
    if (len.prompt.includes("length of AB")) assert.equal(check(len, String(Math.hypot(...A.map((x, i) => B[i] - x))), w).ok, true, len.prompt);
    // Perpendicular: put k into both vectors and the dot product is 0.
    const perp = exercise("vectors", 3, seed, w);
    if (!/\bk\b/.test(perp.prompt)) continue;
    const k = Number(perp.plain.split("/")[0]) / Number(perp.plain.split("/")[1] ?? 1);
    const [p, q] = [...perp.prompt.matchAll(/\(([^()]*)\)/g)].map((m) => m[1].split(", ").map((x) => (x === "k" ? k : Number(x))));
    assert.ok(Math.abs(dot(p, q)) < 1e-9, `${perp.prompt}: k = ${perp.plain}`);
  }
});

test("a negative leading coefficient is written in front of its term, in every question that has one", () => {
  // "-3x^3" parses as (−1·3)·x³; it used to come out as "x^{3} -3", in about one question in forty.
  assert.equal(tex(parseE("-3x^3 - 2x^2 + 9")), "-3 x^{3} - 2 x^{2} + 9");
  assert.equal(tex(parseE("-5x - 6")), "-5 x - 6");
  for (const [skill, level] of [["differentiate", 1], ["functions", 1], ["functions", 2], ["stationary", 1], ["tangent", 1], ["integrate", 1], ["expand", 3]] as const)
    for (let seed = 1; seed <= 100; seed++) {
      const ex = exercise(skill, level, seed, w);
      for (const s of [ex.q, ex.show]) assert.doesNotMatch(s, /(?:\^\{\d+\}|(?<![\\a-z])x) -\d/, `${skill} ${level} seed ${seed}: ${s}`);
    }
});

test("every practice question's maths can be read aloud: its LaTeX becomes MathML", () => {
  assert.match(latexToMathML("\\frac{1}{2} + x^{2}"), /<math[^>]*>[\s\S]*<mfrac>[\s\S]*<msup>/);
  assert.throws(() => latexToMathML("\\frac{1}{"), /unreadable/);
  for (const skill of ALL_SKILLS)
    for (const level of LEVELS) {
      const ex = exercise(skill, level, 3, w);
      if (ex.q) assert.match(latexToMathML(ex.q), /^<math/, `${skill} ${level}: ${ex.q}`);
      assert.match(latexToMathML(ex.show), /^<math/, `${skill} ${level} answer: ${ex.show}`);
    }
});

test("comparing: the sign is read however it is typed, and every question's sign is true", () => {
  for (const [typed, sign] of [["<", "<"], [" > ", ">"], ["=", "="], ["5 > 2", ">"], ["＜", "<"]] as const) assert.equal(readSign(typed), sign, typed);
  for (const bad of ["", "7", "<=", "<>", "5 < 7 < 9"]) assert.equal(readSign(bad), null, bad);
  const ex = exercise("compare", 1, 1, w);
  assert.equal(check(ex, "7", w).why, w.reasons.notSign);
  // Each side read back from the question on its own: a whole number, a decimal, a negative number or a fraction.
  const side = (t: string) => {
    const f = t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);
    return f ? (f[1] ? -1 : 1) * (Number(f[2]) / Number(f[3])) : Number(t);
  };
  for (const level of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const q = exercise("compare", level, seed, w);
      // The hard level's orders, picks and points read off a line (#706) are checked in their own tests.
      if (q.format !== "sign" || q.q.startsWith("A ")) continue;
      const [a, b] = q.q.split("\\;\\square\\;").map((t) => side(t.trim()));
      const sign = a < b ? "<" : a > b ? ">" : "=";
      assert.equal(q.plain, sign, `${level} #${seed}: ${q.q}`);
      assert.ok(Number.isFinite(a) && Number.isFinite(b), q.q);
    }
});

test("comparing fractions: every question's sign is true, and its bars and steps agree with it", () => {
  const frac = (t: string) => {
    const f = t.trim().match(/^\\frac\{(\d+)\}\{(\d+)\}$/);
    assert.ok(f, t);
    return { n: Number(f[1]), d: Number(f[2]) };
  };
  for (const level of LEVELS)
    for (let seed = 1; seed <= 300; seed++) {
      const q = exercise("compareFractions", level, seed, w);
      if (q.answer.k === "pick") continue; // the stories (#702; tests/fractionLine.test.ts)
      const [a, b] = q.q.split("\\;\\square\\;").map(frac);
      const sign = a.n * b.d < b.n * a.d ? "<" : a.n * b.d > b.n * a.d ? ">" : "=";
      assert.equal(q.plain, sign, `${level} #${seed}: ${q.q}`);
      assert.ok(a.n > 0 && a.n < a.d && b.n > 0 && b.n < b.d && a.d <= 12 && b.d <= 12, q.q);
      assert.equal(Boolean(q.pic), level === 1, "the bars are drawn under the easy questions only");
      const spec = q.solution?.spec as { a: typeof a; b: typeof b; cut?: number; steps: string[] };
      assert.deepEqual([spec.a, spec.b], [a, b]);
      // Cut into the same pieces, both bars split evenly; the last step ends with the question's own sign.
      if (spec.cut) assert.ok(spec.cut % a.d === 0 && spec.cut % b.d === 0, q.q);
      assert.ok(spec.steps.at(-1)!.includes(sign), spec.steps.at(-1));
    }
});

test("matrices are typed row by row, eigenvectors as any multiple, named values in any order", () => {
  const m = exercise("matrices", 1, 7, w);
  const rows = m.plain.split("; ").map((r) => r.split(", "));
  assert.deepEqual(check(m, `[${rows.map((r) => `[${r.join(", ")}]`).join(", ")}]`, w), { ok: true });
  assert.deepEqual(check(m, rows.map((r) => r.join(" ")).join(" | "), w), { ok: true });
  assert.equal(check(m, rows.flat().join(", "), w).why, "The answer is a 2 × 2 matrix: 2 rows of 2 numbers, with ; between the rows.");
  assert.match(check(m, "1, 2; x, 4", w).why!, /Couldn't read/);
  assert.match(preview(m, m.plain)!, /^\\begin\{pmatrix\}/);
  const v = exercise("eigen", 2, 7, w);
  const u = (v.answer as { vs: number[] }).vs;
  assert.deepEqual(check(v, `(${u.map((x) => -3 * x).join("; ")})`, w), { ok: true });
  assert.equal(check(v, "(0; 0)", w).why, w.reasons.zeroVector);
  assert.match(check(v, "(1; 2; 3)", w).why!, /2 values/);
  assert.match(check(v, "(1; y)", w).why!, /Couldn't read/);
  assert.match(preview(v, "(1; -1)")!, /pmatrix/);
  const s = exercise("elimination", 1, 7, w);
  const [x, y, z] = (s.answer as { vs: number[] }).vs;
  assert.deepEqual(check(s, `z = ${z}; x = ${x}; y = ${y}`, w), { ok: true });
  const ab = exercise("matrices", 3, 7, w);
  const [a, b] = (ab.answer as { vs: number[] }).vs;
  assert.deepEqual(check(ab, `b = ${b}; a = ${a}`, w), { ok: true });
});
