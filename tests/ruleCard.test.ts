import assert from "node:assert/strict";
import { test } from "node:test";
import { gcd, RULE_OPS, RULE_START, ruleTap, ruleTask } from "../src/math/ruleCard.ts";

const value = (t: string) => t.split("/").map(Number).reduce((x, y) => x / y);

test("every card's answer is the operation's value, in lowest terms", () => {
  for (const op of RULE_OPS)
    for (let seed = 1; seed <= 300; seed++) {
      const { a, b, c, d, answer: [n, m] } = ruleTask(op, seed);
      const [x, y] = [a / b, c / d];
      const want = op === "×" ? x * y : op === "÷" ? x / y : op === "+" ? x + y : x - y;
      assert.ok(Math.abs(n / m - want) < 1e-9, `${op} ${seed}`);
      assert.equal(gcd(n, m), 1);
      assert.deepEqual([gcd(a, b), gcd(c, d), a < b, c < d], [1, 1, true, true]);
      assert.ok(n > 0);
    }
});

test("each step offers the right tile and at least one mistake, none repeated, none that reads as right", () => {
  for (const op of RULE_OPS)
    for (let seed = 1; seed <= 300; seed++)
      for (const s of ruleTask(op, seed).steps) {
        const texts = s.choices.map((c) => c.text);
        assert.equal(new Set(texts).size, texts.length);
        assert.equal(s.choices.filter((c) => c.why === null).length, 1);
        assert.ok(s.choices.length >= 2, `${op} ${seed} ${s.ask}`);
        assert.ok(texts.includes(s.right));
        for (const t of texts) assert.match(t, /^[1-9]\d*(\/[1-9]\d*)?$/);
      }
});

test("2/3 × 4/5: tops, bottoms, and a wrong tile keeps the step with its reason", () => {
  const seed = Array.from({ length: 2000 }, (_, i) => i + 1).find((s) => {
    const t = ruleTask("×", s);
    return t.a === 2 && t.b === 3 && t.c === 4 && t.d === 5;
  });
  assert.ok(seed);
  const t = ruleTask("×", seed);
  assert.deepEqual(t.steps.map((s) => s.right), ["8", "15"]);
  let s = { ...RULE_START, seed };
  s = ruleTap(s, "6");
  assert.deepEqual([s.done, s.miss], [0, "added"]);
  s = ruleTap(s, "8");
  assert.deepEqual([s.done, s.miss], [1, null]);
  s = ruleTap(ruleTap(s, "15"), "15");
  assert.equal(s.done, 2);
});

test("÷ flips the second fraction first; + finds the common bottom first", () => {
  assert.equal(ruleTask("÷", 3).steps[0].ask, "flip");
  for (let seed = 1; seed <= 50; seed++) {
    const t = ruleTask("+", seed);
    if (t.b !== t.d) assert.equal(t.steps[0].ask, "common");
  }
  assert.ok(Math.abs(value(ruleTask("÷", 3).steps[0].right) - ruleTask("÷", 3).d / ruleTask("÷", 3).c) < 1e-9);
});
