// The blockchain pieces' maths: SHA-256 against node's own, mining stops on the first win, the mine-a-block rules,
// a changed block breaking the chain after it, and RSA signatures on payments.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sha256 } from "../src/math/sha256.ts";
import { hashOf, isMined, leadingZeros, minedFrom, tryNonces, type Block } from "../src/math/blockchain.ts";
import { CHAIN_LADDER, CHAIN_START, HONEST, HONEST_HASHES, chainHashes, chainStart, changedBlocks, firstBroken, minedFlags, remine, repaired, tamper } from "../src/math/chainLab.ts";
import { KEYS, SIGN_LADDER, SIGN_START, accept, addCoin, check, guess, guessRoom, modPow, refusal as signRefusal, rightPlace, sign, signStart, takeCoin, type LiveSign } from "../src/math/signLab.ts";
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

test("the honest chain is mined and linked: each block holds the hash before it", () => {
  assert.deepEqual(minedFlags(HONEST), [true, true, true, true, true]);
  assert.equal(firstBroken(HONEST), -1);
  assert.deepEqual(chainHashes(HONEST), HONEST_HASHES);
  assert.equal(CHAIN_START.chain.length, 5);
});

test("changing one payment breaks that block and every later one, and changing it back mends them", () => {
  const bad = tamper(HONEST, 1, 0);
  assert.equal(bad[1].txs[0].amount, HONEST[1].txs[0].amount * 10);
  assert.deepEqual(minedFlags(bad), [true, false, false, false, false]);
  assert.deepEqual(changedBlocks(bad), [1]);
  assert.equal(firstBroken(tamper(bad, 1, 0)), -1);
});

test("repair goes left to right; a block mined before the one ahead of it breaks again", () => {
  let c = tamper(HONEST, 1, 0);
  c = remine(c, 3).chain;
  assert.ok(minedFlags(c)[3]);
  c = remine(c, 1).chain;
  assert.ok(!minedFlags(c)[3], "block 4 holds block 2's old hash chain, so it broke again");
  for (const k of [2, 3, 4]) c = remine(c, k).chain;
  assert.ok(repaired(c));
  assert.notDeepEqual(chainHashes(c), HONEST_HASHES);
});

test("the find puzzle starts with block 3 changed; the cheapest cheat is the last block", () => {
  assert.equal(firstBroken(chainStart(CHAIN_LADDER[0]).chain), 2);
  const last = tamper(HONEST, 4, 0);
  assert.equal(firstBroken(last), 4);
  assert.ok(repaired(remine(last, 4).chain));
});

test("each wallet's keys undo each other: (m^d)^e = m mod n for every m", () => {
  for (const k of Object.values(KEYS)) {
    assert.equal(k.p * k.q, k.n);
    for (let m = 0; m < k.n; m += 7) assert.equal(modPow(modPow(m, k.d, k.n), k.e, k.n), m);
  }
});

test("a payment signed by its sender passes; changed after, or signed by the other key, it fails", () => {
  let s: LiveSign = { ...SIGN_START };
  for (let k = 0; k < 3; k++) s = addCoin(s, "Ana");
  assert.equal(signRefusal(s), "unsigned");
  s = sign(s, "Ana");
  assert.equal(signRefusal(s), null);
  assert.equal(signRefusal(takeCoin(s)), "badSig");
  assert.equal(signRefusal(sign(s, "Beka")), "badSig");
  const after = accept(s);
  assert.deepEqual(after.coins, { Ana: 7, Beka: 6 });
  assert.equal(after.tx.amount, 0);
  assert.equal(addCoin({ ...SIGN_START, coins: { Ana: 1, Beka: 0 }, tx: { from: "Ana", to: "Beka", amount: 1 } }, "Ana").tx.amount, 1, "no coins beyond the wallet");
});

test("the sorting puzzle has two payments to keep and two to refuse", () => {
  const p = SIGN_LADDER[1];
  assert.equal(p.goal, "sort");
  if (p.goal === "sort") assert.deepEqual(p.inbox.map(rightPlace), ["chain", "bin", "bin", "chain"]);
});

test("forging by trying every s finds one that passes, since n is small", () => {
  let s: LiveSign = { ...SIGN_START, stage: 2, ...signStart(SIGN_LADDER[2]) };
  assert.ok(guessRoom(s) > 0);
  while (guessRoom(s)) s = guess(s, 500);
  assert.ok(check(s.tx, s.sig!.s).ok);
  assert.ok(s.tries > 0 && s.tries < KEYS.Ana.n);
  assert.equal(signRefusal(s), null);
});

// ---- Fork and the longest chain ----------------------------------------------------------------------------------
import {
  FORK_LADDER, attackStep, beforePay, forkBlocks, gap, heightOf, lanes, longest, mainChain, mineOn, payKept, split,
} from "../src/math/forkLab.ts";

test("fork: two blocks at one height split the nodes; one more block on either ends it", () => {
  const b = forkBlocks(FORK_LADDER[0]);
  assert.ok(split(b));
  assert.deepEqual(longest(b).map((t) => t.id), [3, 4]);
  const on4 = mineOn(b, 4, "honest");
  assert.ok(!split(on4));
  assert.deepEqual(mainChain(on4), [0, 1, 2, 4, 5]);
  assert.ok(split(mineOn(b, 1, "honest")) && heightOf(b, 4) === 4);
  assert.deepEqual([...lanes(b).values()], [0, 0, 0, 0, 1]);
});

test("fork: with twice the power the secret branch overtakes and drops the payment; with equal power it never does", () => {
  const run = (pace: { yours: number; theirs: number }, taps: number) => {
    let s = { blocks: forkBlocks(FORK_LADDER[1]), owed: 0 };
    assert.ok(beforePay(s.blocks, 1) && !beforePay(s.blocks, 2));
    for (let k = 0, at = 1; k < taps; k++) {
      s = attackStep(s.blocks, at, s.owed, pace);
      at = Math.max(...s.blocks.filter((b) => b.by === "you").map((b) => b.id));
    }
    return s.blocks;
  };
  // A tie keeps the honest chain: the payment is lost only once the secret branch is strictly longer.
  const tied = run({ yours: 2, theirs: 1 }, 6);
  assert.equal(gap(tied), 0);
  assert.ok(payKept(tied));
  assert.ok(!payKept(run({ yours: 2, theirs: 1 }, 7)));
  const even = run({ yours: 1, theirs: 1 }, 6);
  assert.equal(gap(even), 3);
  assert.ok(payKept(even));
});
