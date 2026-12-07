// Run the network: a sandbox where the player is one node and does every job by hand. Payments arrive in an inbox,
// some of them bad (forged, more than the sender has, a copy of an old one, two that together overspend). The player
// picks payments for a block, sets the miner's reward, mines it and sends it. Nothing stops a mistake: the other nodes
// judge the block by the rules and reject it with every reason, and each rule broken goes into the player's rulebook.
// Meanwhile the rest of the network mines too, so a block can go stale while it is being mined.
import { GENESIS_PREV, hashOf, isMined, minedFrom, tryNonces, type Block } from "./blockchain";
import { sha256 } from "./sha256";
import { KEYS, modPow } from "./signLab";

export const PEOPLE = ["Ana", "Beka", "Gio", "Nino"] as const;
export type Person = (typeof PEOPLE)[number];
/** Small RSA keys: n = p·q, e·d ≡ 1 mod (p−1)(q−1). */
export const NET_KEYS: Record<Person, { p: number; q: number; n: number; e: number; d: number }> = {
  Ana: KEYS.Ana,
  Beka: KEYS.Beka,
  Gio: { p: 43, q: 67, n: 2881, e: 17, d: 2609 },
  Nino: { p: 37, q: 71, n: 2627, e: 17, d: 593 },
};
export const ZEROS = 2;
export const REWARD = 5;
export const NEW = "new coins";
export const START_COINS: Record<Person, number> = { Ana: 10, Beka: 6, Gio: 4, Nino: 8 };

export type NetTx = { id: number; from: string; to: string; amount: number; s: number };
export type NetBlock = { height: number; prev: string; txs: NetTx[]; nonce: number; by: "you" | "net" };
export type Draft = { height: number; prev: string; txs: NetTx[]; reward: number; nonce: number };

/** The payment's hash as a number below the sender's n; the id is in it, so every payment is a different message. */
export const payHash = (t: Pick<NetTx, "id" | "from" | "to" | "amount">, n: number) =>
  parseInt(sha256(`#${t.id} ${t.from}→${t.to}:${t.amount}`).slice(0, 8), 16) % n;
export const signAs = (t: Pick<NetTx, "id" | "from" | "to" | "amount">, by: Person) =>
  modPow(payHash(t, NET_KEYS[by].n), NET_KEYS[by].d, NET_KEYS[by].n);
export function sigCheck(t: NetTx) {
  const k = NET_KEYS[t.from as Person] ?? NET_KEYS.Ana;
  const got = modPow(t.s, k.e, k.n);
  const want = payHash(t, k.n);
  return { got, want, ok: got === want, n: k.n, e: k.e };
}

const rewardTx = (to: string, amount: number): NetTx => ({ id: 0, from: NEW, to, amount, s: 0 });
export const draftBlock = (d: Draft): Block => ({ height: d.height, prev: d.prev, txs: [rewardTx("You", d.reward), ...d.txs], nonce: d.nonce });
const asBlock = (b: NetBlock): Block => b;
export const tipHash = (chain: readonly NetBlock[]) => hashOf(asBlock(chain[chain.length - 1]));

export function balances(chain: readonly NetBlock[]): Record<string, number> {
  const b: Record<string, number> = { ...START_COINS, You: 0, Miners: 0 };
  for (const blk of chain)
    for (const t of blk.txs) {
      if (t.from !== NEW) b[t.from] -= t.amount;
      b[t.to] = (b[t.to] ?? 0) + t.amount;
    }
  return b;
}
/** The block a payment is already in, if any. */
export const blockWith = (chain: readonly NetBlock[], id: number) => chain.find((b) => b.txs.some((t) => t.from !== NEW && t.id === id));

// ---- the rules -----------------------------------------------------------------------------------------------------
export const RULES = ["unmined", "changed", "stale", "reward", "badSig", "broke", "double", "replay"] as const;
export type Rule = (typeof RULES)[number];
/** A rule broken, with the numbers to show why: what the block has (a) against what the rule needs (b). */
export type Mistake = { rule: Rule; tx?: NetTx; a?: number; b?: number; hash?: string };

/** What the other nodes find wrong with a block; none means they accept it. */
export function judge(chain: readonly NetBlock[], d: Draft, wasMined: boolean): Mistake[] {
  const out: Mistake[] = [];
  const blk = draftBlock(d);
  const hash = hashOf(blk);
  if (!isMined(blk, ZEROS)) out.push({ rule: wasMined ? "changed" : "unmined", hash });
  if (d.prev !== tipHash(chain)) out.push({ rule: "stale", a: d.height - 1, b: chain.length });
  if (d.reward > REWARD) out.push({ rule: "reward", a: d.reward, b: REWARD });
  const before = balances(chain);
  const left = { ...before };
  const seen = new Set<number>();
  for (const t of d.txs) {
    const old = blockWith(chain, t.id);
    if (old || seen.has(t.id)) {
      out.push({ rule: "replay", tx: t, a: old?.height ?? d.height });
      continue;
    }
    seen.add(t.id);
    const c = sigCheck(t);
    if (!c.ok) {
      out.push({ rule: "badSig", tx: t, a: c.got, b: c.want });
      continue;
    }
    if (t.amount > before[t.from]) out.push({ rule: "broke", tx: t, a: before[t.from], b: t.amount });
    else if (t.amount > left[t.from]) out.push({ rule: "double", tx: t, a: before[t.from], b: before[t.from] - left[t.from] + t.amount });
    else {
      left[t.from] -= t.amount;
      left[t.to] = (left[t.to] ?? 0) + t.amount;
    }
  }
  return out;
}

// ---- payments arriving -------------------------------------------------------------------------------------------
/** A small seeded random number generator (mulberry32), so a board replays the same payments. */
export function rand(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) >>> 0;
  const next = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}
type Gen = { seed: number; nextId: number };
/** Three new payments: about half good, the rest each with one flaw to find. */
export function newPayments(chain: readonly NetBlock[], g: Gen): { txs: NetTx[]; seed: number; nextId: number } {
  let { seed, nextId } = g;
  const r = () => {
    const [x, s] = rand(seed);
    seed = s;
    return x;
  };
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const bal = balances(chain);
  const txs: NetTx[] = [];
  const pay = (from: Person, amount: number, signer: Person = from, signedAmount = amount): NetTx => {
    const to = pick(PEOPLE.filter((p) => p !== from));
    const id = nextId++;
    return { id, from, to, amount, s: signAs({ id, from, to, amount: signedAmount }, signer) };
  };
  while (txs.length < 3) {
    const rich = PEOPLE.filter((p) => bal[p] > 0);
    const from = pick(rich.length ? rich : PEOPLE);
    const has = Math.max(1, bal[from]);
    const kind = r();
    const old = chain.flatMap((b) => b.txs).filter((t) => t.from !== NEW);
    if (kind < 0.5) txs.push(pay(from, 1 + Math.floor(r() * has)));
    else if (kind < 0.62) txs.push(pay(from, has + 1 + Math.floor(r() * 20)));
    else if (kind < 0.72) txs.push(pay(from, 1 + Math.floor(r() * has), pick(PEOPLE.filter((p) => p !== from))));
    else if (kind < 0.8) {
      // Signed for a small amount, made bigger on the way.
      const a = 1 + Math.floor(r() * has);
      txs.push(pay(from, a * 10, from, a));
    } else if (kind < 0.9 && has >= 2 && txs.length <= 1) {
      // Two payments from one sender: each fits, both together do not.
      const a = Math.floor(has / 2) + 1;
      txs.push(pay(from, a), pay(from, a));
    } else if (old.length) txs.push({ ...pick(old) });
  }
  return { txs: txs.slice(0, 3), seed, nextId };
}

// ---- the state -----------------------------------------------------------------------------------------------------
export type Entry =
  | { what: "accepted"; height: number }
  | { what: "rejected"; height: number; mistakes: Mistake[] }
  | { what: "network"; height: number; took: number; stale: boolean };
export type LiveNet = {
  chain: NetBlock[];
  inbox: NetTx[];
  /** The payment whose checks are shown. */
  checked: number[];
  block: Draft;
  /** The block was mined, then changed: its hash is no longer good. */
  wasMined: boolean;
  tries: number;
  /** Tries since the network last found a block, and how many it takes it this time. */
  since: number;
  rivalAt: number;
  seed: number;
  nextId: number;
  log: Entry[];
  broken: Partial<Record<Rule, number>>;
  /** The rules in the order the player found them. */
  learned: Rule[];
};

const INBOX_MAX = 5;
const LOG_MAX = 8;
const rivalAfter = (seed: number) => 200 + Math.floor(rand(seed * 7 + 3)[0] * 700);
const freshDraft = (chain: readonly NetBlock[]): Draft => ({ height: chain.length + 1, prev: tipHash(chain), txs: [], reward: REWARD, nonce: 0 });
const mineNet = (chain: readonly NetBlock[], txs: NetTx[]): NetBlock => {
  const b = minedFrom({ height: chain.length + 1, prev: tipHash(chain), txs: [rewardTx("Miners", REWARD), ...txs], nonce: 0 }, ZEROS);
  return { ...b, txs: b.txs as NetTx[], by: "net" };
};
const arrive = (s: LiveNet, chain: NetBlock[]): Pick<LiveNet, "inbox" | "seed" | "nextId"> => {
  const g = newPayments(chain, s);
  // A copy of an old payment can come twice; one in the inbox is enough to learn from.
  const fresh = g.txs.filter((t, k) => !s.inbox.some((i) => i.id === t.id) && !s.block.txs.some((i) => i.id === t.id) && g.txs.findIndex((u) => u.id === t.id) === k);
  return { inbox: [...s.inbox, ...fresh].slice(-INBOX_MAX), seed: g.seed, nextId: g.nextId };
};

/** The honest network finds the next block: up to two good payments, taken from the inbox and from the player's draft. */
export function networkMines(s: LiveNet): LiveNet {
  const pool = [...s.inbox, ...s.block.txs.filter((t) => !s.inbox.some((i) => i.id === t.id))];
  const good: NetTx[] = [];
  for (const t of pool) {
    if (good.length >= 2) break;
    const d = { ...freshDraft(s.chain), txs: [...good, t] };
    if (!judge(s.chain, d, false).some((m) => m.tx)) good.push(t);
  }
  const chain = [...s.chain, mineNet(s.chain, good)];
  const taken = new Set(good.map((t) => t.id));
  const rest = { ...s, inbox: s.inbox.filter((t) => !taken.has(t.id)) };
  return {
    ...rest,
    chain,
    ...arrive(rest, chain),
    since: 0,
    rivalAt: rivalAfter(s.seed + chain.length),
    log: [{ what: "network" as const, height: chain.length, took: good.length, stale: s.block.prev !== tipHash(chain) }, ...s.log].slice(0, LOG_MAX),
  };
}

export const draftMined = (s: Pick<LiveNet, "block">) => isMined(draftBlock(s.block), ZEROS);
/** `most` more nonces; the network finds its block when its count comes up, mining or not. */
export function spin(s: LiveNet, most: number): LiveNet {
  let out = s;
  let left = most;
  while (left > 0 && !draftMined(out)) {
    const n = Math.max(1, Math.min(left, out.rivalAt - out.since));
    const { block, tries } = tryNonces(draftBlock(out.block), ZEROS, n);
    out = { ...out, block: { ...out.block, nonce: block.nonce }, tries: out.tries + tries, since: out.since + tries };
    left -= tries;
    if (out.since >= out.rivalAt) out = networkMines(out);
  }
  return draftMined(out) ? { ...out, wasMined: true } : out;
}
export const spinRoom = (s: LiveNet) => (draftMined(s) ? 0 : 4096);

// ---- the player's moves ---------------------------------------------------------------------------------------------
const edit = (s: LiveNet, block: Draft): LiveNet => ({ ...s, block, tries: 0 });
export const putIn = (s: LiveNet, id: number): LiveNet => {
  const t = s.inbox.find((x) => x.id === id);
  return t ? { ...edit(s, { ...s.block, txs: [...s.block.txs, t] }), inbox: s.inbox.filter((x) => x.id !== id) } : s;
};
export const takeOut = (s: LiveNet, id: number): LiveNet => {
  const t = s.block.txs.find((x) => x.id === id);
  return t ? { ...edit(s, { ...s.block, txs: s.block.txs.filter((x) => x.id !== id) }), inbox: [t, ...s.inbox] } : s;
};
export const throwAway = (s: LiveNet, id: number): LiveNet => ({ ...s, inbox: s.inbox.filter((x) => x.id !== id) });
/** Open one payment's checks (one at a time, so the inbox fits). */
export const toggleCheck = (s: LiveNet, id: number): LiveNet => ({ ...s, checked: s.checked.includes(id) ? [] : [id] });
export const setReward = (s: LiveNet, reward: number): LiveNet => edit(s, { ...s.block, reward });
/** Put the draft on top of the newest block: a new prev, so its hash changes and it must be mined again. */
export const moveOnTop = (s: LiveNet): LiveNet =>
  s.block.prev === tipHash(s.chain) ? s : { ...edit(s, { ...s.block, prev: tipHash(s.chain), height: s.chain.length + 1, nonce: 0 }), wasMined: false };

/** Send the draft: accepted onto the chain, or rejected with every rule it breaks (each one counted and learned). */
export function send(s: LiveNet): LiveNet {
  const mistakes = judge(s.chain, s.block, s.wasMined);
  if (!mistakes.length) {
    const blk = draftBlock(s.block);
    const chain = [...s.chain, { ...blk, txs: blk.txs as NetTx[], by: "you" as const }];
    const rest = { ...s, block: freshDraft(chain) };
    return {
      ...rest, chain, ...arrive(rest, chain), tries: 0, wasMined: false,
      log: [{ what: "accepted" as const, height: chain.length }, ...s.log].slice(0, LOG_MAX),
    };
  }
  const broken = { ...s.broken };
  const learned = [...s.learned];
  for (const m of mistakes) {
    broken[m.rule] = (broken[m.rule] ?? 0) + 1;
    if (!learned.includes(m.rule)) learned.push(m.rule);
  }
  return { ...s, broken, learned, log: [{ what: "rejected" as const, height: s.block.height, mistakes }, ...s.log].slice(0, LOG_MAX) };
}

function startState(): LiveNet {
  const genesis: NetBlock = { ...minedFrom({ height: 1, prev: GENESIS_PREV, txs: [], nonce: 0 }, ZEROS), txs: [], by: "net" };
  let chain = [genesis];
  const first: NetTx = { id: 1, from: "Ana", to: "Gio", amount: 2, s: signAs({ id: 1, from: "Ana", to: "Gio", amount: 2 }, "Ana") };
  chain = [...chain, mineNet(chain, [first])];
  const base = { chain, inbox: [], checked: [], block: freshDraft(chain), wasMined: false, tries: 0, since: 0, rivalAt: 600, seed: 7, nextId: 2, log: [], broken: {}, learned: [] };
  return { ...base, ...arrive(base, chain) };
}
export const NET_START: LiveNet = startState();
