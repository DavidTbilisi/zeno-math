// The blockchain pieces' maths: SHA-256 against node's own, mining stops on the first win, and the mine-a-block rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sha256 } from "../src/math/sha256.ts";
import { hashOf, isMined, leadingZeros, minedFrom, tryNonces, type Block } from "../src/math/blockchain.ts";
import { MINE_LADDER, MINE_START, mineStart, mined, movePay, nextBlock, refusal, spin, spinRoom, type LiveMine } from "../src/math/mineLab.ts";

test("sha256 matches node's crypto, across block boundaries and non-ASCII text", () => {
  const texts = ["", "abc", "a".repeat(55), "a".repeat(56), "a".repeat(64), "x".repeat(1000), "Ana→Beka:5", "ბლოკი №7"];
  for (const t of texts) assert.equal(sha256(t), createHash("sha256").update(t, "utf8").digest("hex"), t);
});

const block: Block = { height: 1, prev: "0".repeat(64), txs: [{ from: "Ana", to: "Beka", amount: 5 }], nonce: 0 };

test("trying nonces stops on the first mined one, and counts the tries", () => {
  const { block: b, tries } = tryNonces(block, 2, 100_000);
  assert.ok(isMined(b, 2));
  assert.equal(b.nonce, tries);
  for (let n = 1; n < b.nonce; n++) assert.ok(!isMined({ ...block, nonce: n }, 2));
  const short = tryNonces(block, 4, 3);
  assert.equal(short.tries, 3);
  assert.equal(short.block.nonce, 3);
});

test("leading zeros and a mined start", () => {
  assert.equal(leadingZeros("000a0"), 3);
  assert.equal(leadingZeros("a000"), 0);
  assert.ok(isMined(minedFrom(block, 2), 2));
});

test("every puzzle starts unmined except 'add', which starts mined with a payment waiting", () => {
  MINE_LADDER.forEach((p, k) => {
    const s: LiveMine = { ...MINE_START, stage: k, ...mineStart(p) };
    assert.equal(mined(s), p.goal === "add", `p${k + 1}`);
    assert.equal(refusal(s, p), p.goal === "add" ? "missing" : "unmined");
  });
});

test("putting the waiting payment in breaks the mined block; mining again lets the network take it", () => {
  const p = MINE_LADDER[2];
  let s: LiveMine = { ...MINE_START, stage: 2, ...mineStart(p) };
  s = movePay(s, 0, true);
  assert.equal(s.txs.length, 2);
  assert.equal(s.pool.length, 0);
  assert.equal(refusal(s, p), "unmined");
  while (spinRoom(s)) s = spin(s, 1000);
  assert.equal(refusal(s, p), null);
  assert.ok(s.tries > 0);
});

test("free play builds the next block on the hash of the one sent, and keeps payments coming", () => {
  let s: LiveMine = { ...MINE_START, mode: "free", ...mineStart(null) };
  while (spinRoom(s)) s = spin(s, 1000);
  const next = nextBlock(s);
  assert.equal(next.prev, hashOf({ height: s.height, prev: s.prev, txs: s.txs, nonce: s.nonce }));
  assert.equal(next.height, s.height + 1);
  assert.deepEqual(next.txs, []);
  assert.ok(next.pool.length > 0 && next.pool.length <= 3);
});
