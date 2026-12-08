// The blockchain pieces' maths: SHA-256 against node's own, mining stops on the first win, the mine-a-block rules,
// a changed block breaking the chain after it, and RSA signatures on payments.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sha256 } from "../src/math/sha256.ts";
import { hashOf, isMined, leadingZeros, minedFrom, tryNonces, type Block } from "../src/math/blockchain.ts";
import { CHAIN_LADDER, CHAIN_START, HONEST, HONEST_HASHES, chainHashes, chainStart, changedBlocks, firstBroken, minedFlags, remine, repaired, tamper } from "../src/math/chainLab.ts";
import { KEYS, SIGN_LADDER, SIGN_START, accept, addCoin, check, guess, guessRoom, modPow, refusal as signRefusal, rightPlace, sign, signStart, takeCoin, type LiveSign } from "../src/math/signLab.ts";
import { MIN_STAKE, STAKE_START, endSlot, flaw, needed, pickBy, propose, report, setStake, tickets, totalStake, vote, voteStake, type LiveStake, type Prop } from "../src/math/stakeLab.ts";
import * as toy from "../src/math/toyChain.ts";
import * as book from "../src/math/shareBook.ts";
import * as dice from "../src/math/diceRace.ts";
import * as stamps from "../src/math/stampCheck.ts";
import * as coin from "../src/math/coinLab.ts";
import * as contract from "../src/math/contractLab.ts";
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

// ---- Run the network ---------------------------------------------------------------------------------------------
import {
  NET_KEYS, NET_START, PEOPLE, balances, judge, moveOnTop, networkMines, newPayments, putIn, send as sendNet, setReward,
  signAs, spin as spinNet, takeOut, tipHash, type LiveNet, type NetTx,
} from "../src/math/netLab.ts";
import { modPow as mp } from "../src/math/signLab.ts";

const mineAll = (s: LiveNet) => spinNet({ ...s, rivalAt: 1e9 }, 1e6);
const payOf = (id: number, from: (typeof PEOPLE)[number], to: string, amount: number, signer = from, signed = amount): NetTx =>
  ({ id, from, to, amount, s: signAs({ id, from, to, amount: signed }, signer) });

test("network: every key pair undoes itself", () => {
  for (const p of PEOPLE) {
    const k = NET_KEYS[p];
    for (const m of [1, 2, 77, k.n - 1]) assert.equal(mp(mp(m, k.d, k.n), k.e, k.n), m);
  }
});

test("network: an empty mined block is accepted and pays its reward; unmined, it is rejected for work", () => {
  const no = sendNet(NET_START);
  assert.deepEqual(no.log[0].what === "rejected" && no.log[0].mistakes.map((m) => m.rule), ["unmined"]);
  assert.deepEqual(no.learned, ["unmined"]);
  const ok = sendNet(mineAll(NET_START));
  assert.equal(ok.log[0].what, "accepted");
  assert.equal(balances(ok.chain).You, 5);
  assert.equal(ok.block.prev, tipHash(ok.chain));
});

test("network: each flaw is named by the rule it breaks", () => {
  const s = { ...NET_START, inbox: [] as NetTx[] };
  const rules = (txs: NetTx[], extra: Partial<LiveNet["block"]> = {}) =>
    judge(s.chain, { ...s.block, txs, ...extra }, false).map((m) => m.rule).filter((r) => r !== "unmined");
  assert.deepEqual(rules([payOf(50, "Ana", "Beka", 3)]), []);
  assert.deepEqual(rules([payOf(51, "Ana", "Beka", 3, "Beka")]), ["badSig"]);
  assert.deepEqual(rules([payOf(52, "Ana", "Beka", 30, "Ana", 3)]), ["badSig"]);
  assert.deepEqual(rules([payOf(53, "Gio", "Beka", 40)]), ["broke"]);
  // Ana has 8 after the first block: 5 and 5 each fit, together they do not.
  assert.deepEqual(rules([payOf(54, "Ana", "Beka", 5), payOf(55, "Ana", "Nino", 5)]), ["double"]);
  assert.deepEqual(rules([s.chain[1].txs[1]]), ["replay"]);
  assert.deepEqual(rules([], { reward: 9 }), ["reward"]);
});

test("network: a block mined then changed, and one left behind by the network, are refused; moving on top fixes it", () => {
  const s = { ...NET_START, inbox: [payOf(60, "Ana", "Beka", 1)] };
  const changed = sendNet(putIn(mineAll(s), 60));
  assert.ok(changed.log[0].what === "rejected" && changed.log[0].mistakes.some((m) => m.rule === "changed"));
  const behind = networkMines(mineAll(s));
  const r = sendNet(behind);
  assert.ok(r.log[0].what === "rejected" && r.log[0].mistakes.some((m) => m.rule === "stale"));
  assert.equal(sendNet(mineAll(moveOnTop(r))).log[0].what, "accepted");
  // Too greedy, then fixed: the rule stays learned.
  const greedy = sendNet(mineAll(setReward(s, 50)));
  assert.deepEqual(greedy.learned, ["reward"]);
  assert.equal(sendNet(mineAll(setReward(greedy, 5))).learned.length, 1);
  assert.deepEqual(takeOut(putIn(s, 60), 60).inbox.map((t) => t.id), [60]);
});

test("network: new payments mix good ones with each kind of flaw", () => {
  let g = { seed: 1, nextId: 100 };
  const seen = new Set<string>();
  for (let k = 0; k < 60; k++) {
    const r = newPayments(NET_START.chain, g);
    g = r;
    for (const t of r.txs) {
      const m = judge(NET_START.chain, { ...NET_START.block, txs: [t] }, false).filter((x) => x.tx);
      seen.add(m[0]?.rule ?? "good");
    }
  }
  for (const want of ["good", "badSig", "broke", "replay"]) assert.ok(seen.has(want), want);
});

// ---- proof of stake ----
const rulesOf = (s: LiveStake) => s.log[0].mistakes.map((m) => m.rule);
/** A slot where the player counts, Beka is picked and nobody is asleep, with the given blocks. */
function stakeSlot(props: Prop[], picked: LiveStake["picked"] = "Beka"): LiveStake {
  const s = { ...STAKE_START, stake: 20, slotStake: 20, coins: 30, picked, asleep: [], props };
  return { ...s, props: s.props.map((p) => ({ ...p, votes: [] })) };
}
const good = (id: string, by: Prop["by"] = "Beka"): Prop => ({ id, by, parent: STAKE_START.chain.length, reward: 2, pays: 1, votes: [] });

test("stake: the lottery walks the stakes in order, and a stake under the minimum has no tickets", () => {
  const s = { ...STAKE_START, slotStake: 20 };
  assert.deepEqual(tickets(s).map((t) => t.who), ["Ana", "Beka", "Gio", "Nino", "You"]);
  assert.equal(pickBy(s, 0), "Ana");
  assert.equal(pickBy(s, 29), "Ana");
  assert.equal(pickBy(s, 30), "Beka");
  assert.equal(pickBy(s, totalStake(s) - 1), "You");
  assert.equal(tickets({ ...s, slotStake: MIN_STAKE - 1 }).some((t) => t.who === "You"), false);
});

test("stake: voting with no stake is refused, and a new stake counts from the next slot", () => {
  let s = vote(STAKE_START, "A");
  s = setStake(s, 20);
  assert.equal(s.slotStake, 0);
  s = endSlot(s);
  assert.deepEqual(rulesOf(s), ["tooSmall"]);
  assert.equal(s.slotStake, 20);
});

test("stake: a vote that gets a block past 2/3 puts it on the chain and pays one coin", () => {
  let s: LiveStake = { ...stakeSlot([good("A")]), asleep: ["Ana"] };
  s = { ...s, props: [{ ...s.props[0], votes: ["Beka", "Gio", "Nino"] }] };
  assert.ok(voteStake(s, s.props[0]) < needed(s));
  s = vote(s, "A");
  assert.ok(voteStake(s, s.props[0]) >= needed(s));
  const out = endSlot(s);
  assert.deepEqual(rulesOf(out), []);
  assert.equal(out.chain.length, s.chain.length + 1);
  assert.equal(out.coins, 31);
});

test("stake: each mistake is named by its rule and costs what the rule says", () => {
  const cases: [LiveStake, string[], number][] = [
    [propose(stakeSlot([])), ["notPicked"], 0],
    [stakeSlot([], "You"), ["noShow"], 1],
    [stakeSlot([good("A")]), ["missed"], 1],
    [vote(stakeSlot([{ ...good("A"), reward: 30 }]), "A"), ["badVote"], 1],
    [vote(vote(stakeSlot([good("A", "Gio"), good("B", "Gio")]), "A"), "B"), ["twoVotes"], 10],
    [propose(propose(stakeSlot([], "You"))), ["twoBlocks"], 10],
    [report(vote(stakeSlot([good("A")]), "A"), "Beka"), ["falseReport"], 2],
  ];
  for (const [s, rules, cost] of cases) {
    const out = endSlot(s);
    assert.deepEqual(rulesOf(out), rules);
    assert.equal(out.log[0].lost, cost, rules.join());
    assert.deepEqual(out.learned, rules);
  }
});

test("stake: reporting a validator who signed two blocks halves its stake and pays the reporter", () => {
  const s = report(vote(stakeSlot([good("A", "Gio"), good("B", "Gio")], "Gio"), "A"), "Gio");
  const out = endSlot(s);
  assert.deepEqual(rulesOf(out), []);
  assert.equal(out.stakes.Gio, Math.floor(s.stakes.Gio / 2));
  assert.deepEqual(out.log[0].cheat, { who: "Gio", reported: true });
  assert.equal(out.log[0].won, 5);
});

test("stake: a block not on the newest block is a flaw; Gio sometimes signs two blocks", () => {
  assert.equal(flaw(STAKE_START.chain, { ...good("A"), parent: 1 })?.kind, "parent");
  let s = setStake(STAKE_START, 20);
  let doubles = 0;
  for (let k = 0; k < 80; k++) {
    if (s.props.filter((p) => p.by === "Gio").length > 1) doubles++;
    s = endSlot(s.picked === "You" ? propose(s) : s);
  }
  assert.ok(doubles > 0);
});

test("toy boxes: a swapped toy breaks the next sticker, and the break moves on with each new sticker", () => {
  let s = toy.TOY_START;
  assert.equal(toy.firstBroken(s), -1);
  assert.deepEqual(toy.prints(s), toy.FRIEND_PRINTS);
  s = toy.putToy(toy.hold(s, "🥁"), 1, 0);
  assert.equal(s.said?.key, "changed");
  assert.equal(toy.firstBroken(s), 2);
  assert.notEqual(toy.prints(s)[1], toy.FRIEND_PRINTS[1]);
  // Box 4 still matches box 3, whose own toys and sticker are untouched.
  assert.equal(toy.stamp(s, 3).said?.key, "already");
  // A second swap, in box 3, breaks box 4 too. Stamping box 4 before box 3 is fixed only holds until box 3 is fixed.
  s = toy.putToy(toy.hold(s, "🪁"), 2, 0);
  assert.equal(toy.firstBroken(s), 2);
  s = toy.stamp(s, 3);
  assert.deepEqual(s.said, { key: "early", n: 4, b: 3 });
  s = toy.stamp(s, 2);
  assert.deepEqual(s.said, { key: "stamped", n: 3, b: 4 });
  s = toy.stamp(s, 3);
  assert.deepEqual(s.said, { key: "fixed", n: 3 });
  assert.equal(toy.firstBroken(s), -1);
  assert.equal(toy.stamp(s, 3).said?.key, "already");
  assert.equal(toy.stamp(s, 0).said?.key, "first");
  // Every box but the first now differs from the friends' copy.
  assert.deepEqual(toy.prints(s).map((p, k) => p === toy.FRIEND_PRINTS[k]), [true, false, false, false]);
});

test("toy boxes: every single swap from the start changes the box's fingerprint", () => {
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) for (const t of toy.TOYS) {
    if (toy.TOY_START.boxes[k][j] === t) continue;
    assert.notEqual(toy.putToy(toy.hold(toy.TOY_START, t), k, j).said?.key, "same", `${t} in box ${k + 1}`);
  }
});

test("everyone's notebook: one changed copy is outvoted, three win, a candy given twice is crossed out", () => {
  let s = book.BOOK_START;
  assert.equal(book.compare(s).said?.key, "agree");
  s = book.scribble(s, 2, 1);
  assert.equal(s.copies[2][1], "🍬");
  s = book.compare(s);
  assert.deepEqual(s.said, { key: "outvoted", who: "🦊", gift: "⭐", n: 4 });
  assert.deepEqual(s.copies[2], s.copies[0]);
  // Three copies changed the same way are more than half: the lie becomes the notebook.
  for (const c of [0, 1, 2]) s = book.scribble(s, c, 1);
  s = book.compare(s);
  assert.deepEqual(s.said, { key: "cheatWon", gift: "🍬", n: 3 });
  assert.equal(s.lines[1].gift, "🍬");
  // Two to two to one: no gift has more than half.
  s = book.scribble(book.scribble(book.scribble(book.BOOK_START, 0, 2), 1, 2), 2, 2);
  s = book.scribble(book.scribble(book.scribble(s, 2, 2), 3, 2), 3, 2);
  assert.equal(book.majority(s.copies, 2), null);
  assert.equal(book.compare(s).said?.key, "noMajority");
  // One candy, given twice.
  s = book.give(book.BOOK_START, "🐰");
  assert.equal(book.myCandy(s.lines), 0);
  s = book.give(s, "🐸");
  assert.deepEqual(s.said, { key: "spentTwice", to: "🐸", first: "🐰" });
  assert.equal(s.lines.at(-1)?.void, true);
  assert.equal(book.myCandy(s.lines), 0);
  for (let k = 0; k < 3; k++) s = book.give(s, "🐼");
  assert.equal(s.lines.length, book.MAX_LINES);
  assert.equal(book.give(s, "🐼").said?.key, "full");
});

test("dice race: three the same writes a page, about 1 roll in 9 for four players; a claim without it is refused", () => {
  let s = dice.DICE_START;
  assert.equal(dice.claim(s).said?.key, "badClaim");
  let rolls = 0;
  while (s.pages.length < dice.MAX_PAGES) {
    s = dice.roll(s);
    rolls++;
    if (s.said?.key === "youWon") assert.equal(dice.claim(s).said?.key, "already");
    assert.ok(rolls < 500);
  }
  for (const p of s.pages) assert.ok(p.rolls >= 1 && (dice.PLAYERS as readonly string[]).includes(p.by));
  assert.equal(s.pages.reduce((n, p) => n + p.rolls, 0), rolls);
  // Four players, each 1 in 36 a roll: a page every 9 rolls or so.
  assert.ok(rolls >= 10 && rolls <= 150, `${rolls} rolls`);
  assert.equal(dice.roll(s).said?.key, "full");
});

test("secret stamps: every fake differs from the stamp book, every real note matches it, and answers are scored", () => {
  for (const n of stamps.NOTES) {
    const book = stamps.STAMP_BOOK[n.from];
    assert.equal(stamps.isFake(n), n.stamp.shape !== book.shape || n.stamp.color !== book.color, `${n.from}→${n.to}`);
  }
  let s = stamps.STAMP_START;
  for (const n of stamps.NOTES) s = stamps.answer(s, stamps.isFake(n));
  assert.equal(s.right, stamps.NOTES.length);
  assert.equal(stamps.answer(s, true), s);
  s = stamps.answer(stamps.STAMP_START, false);
  assert.deepEqual(s.said, { key: "fakeMissed", note: 0 });
  s = stamps.answer(s, true);
  assert.deepEqual([s.said?.key, s.right], ["realRefused", 0]);
});

test("design your coin: the starting rules break three rules, sensible ones none, and each rule can be broken", () => {
  const rules = (r: Partial<coin.CoinRules>) => coin.judge({ ...coin.COIN_LAB_START.rules, ...r }).map((m) => m.rule);
  assert.deepEqual(rules({}), ["tooFast", "jam", "endless"]);
  const good = { time: 3, halving: 2, size: 4 };
  assert.deepEqual(rules(good), []);
  assert.deepEqual(rules({ ...good, reward: 0 }), ["noPay"]);
  // Reward 3 halving every 25 blocks is 0 from block 50: the chain stops there.
  const x = coin.run({ ...coin.COIN_LAB_START.rules, ...good, reward: 3, halving: 1 });
  assert.equal(x.stopAt, 50);
  assert.equal(x.blocks, 50);
  assert.deepEqual(rules({ ...good, pos: true, founder: 40 }), ["founderStake"]);
  assert.deepEqual(rules({ ...good, pos: false, founder: 40 }), []);
  assert.deepEqual(rules({ ...good, founder: 50 }), ["founderRich"]);
  // A slow block needs a big block: 600 s brings 300 payments.
  assert.deepEqual(rules({ ...good, time: 6 }), ["jam"]);
  assert.deepEqual(rules({ ...good, time: 6, size: 8 }), []);
  // The founder's coins are their share of all coins after the run.
  const f = coin.run({ ...coin.COIN_LAB_START.rules, ...good, founder: 20 });
  assert.equal(Math.round((f.founderCoins / f.supply.at(-1)!) * 100), 20);
  // Halving every 50 blocks from 50: 50·50 + 25·50 + 12·50 + … never passes 2·50·50.
  assert.ok(coin.run({ ...coin.COIN_LAB_START.rules, ...good }).longRun <= 5000);
});

test("design your coin: a launch logs its mistakes and fills the rulebook once per rule", () => {
  let s = coin.launch(coin.COIN_LAB_START);
  assert.deepEqual(s.learned, ["tooFast", "jam", "endless"]);
  assert.deepEqual(s.launched, coin.COIN_LAB_START.rules);
  s = coin.launch(s);
  assert.equal(s.broken.tooFast, 2);
  assert.equal(s.learned.length, 3);
  assert.equal(s.log[0].n, 2);
});

test("smart contract: each fix reveals the next trick, and the safe contract loses nothing", () => {
  const attacked = (code: Partial<contract.Code>) => {
    const s = contract.attack(contract.deploy({ ...contract.CONTRACT_START, code: { ...contract.CODE_START, ...code } }));
    return { rules: s.log[0].mistakes.map((m) => m.rule), fox: s.fund.wallet.Fox, held: s.fund.held };
  };
  assert.deepEqual(attacked({}).rules, ["noOwner"]);
  const owned = { closeCheck: true };
  assert.deepEqual(attacked(owned).rules, ["payFirst"]);
  const safe = { ...owned, order: ["check", "lower", "pay"] as contract.Step[] };
  // The fox only gets back the 2 coins he put in.
  assert.deepEqual(attacked(safe), { rules: [], fox: 5, held: 30 });
  assert.deepEqual(attacked({ ...safe, withdrawCheck: false }).rules, ["noCheck"]);
  assert.deepEqual(attacked({ ...safe, voteCheck: false }).rules, ["doubleVote"]);
});

test("smart contract: a failed need undoes the whole call; deployed code can't change", () => {
  let s = contract.deploy(contract.CONTRACT_START);
  const before = s.fund;
  s = contract.send({ ...s, caller: "Ana", fn: "withdraw", x: 11 });
  assert.equal(s.fund, before);
  assert.equal(s.trace.at(-1)?.key, "reverted");
  s = contract.toggle(s, "closeCheck");
  assert.equal(s.code.closeCheck, false);
  assert.deepEqual(s.learned, ["lateFix"]);
  s = contract.toggle(contract.newVersion(s), "closeCheck");
  assert.equal(s.code.closeCheck, true);
  // Ana's own withdraw is not a theft.
  s = contract.send({ ...contract.deploy(s), caller: "Ana", fn: "withdraw", x: 10 });
  assert.equal(s.fund.wallet.Ana, 20);
  assert.deepEqual(s.log[0].mistakes, []);
});
