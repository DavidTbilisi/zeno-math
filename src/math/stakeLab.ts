// Proof of stake, by hand: the player is a validator. Coins locked as stake buy tickets in each slot's lottery; the
// one picked proposes the block, everyone else signs a vote for it, and a block with votes from 2/3 of all stake goes
// on the chain. Nothing stops a mistake (voting twice, proposing out of turn, voting for a broken block, reporting an
// honest validator): the slot ends, the network applies the rules, pays or burns coins, and each rule broken goes into
// the player's rulebook. Gio sometimes signs two blocks in one slot, so there is a cheat to catch.
import { rand } from "./netLab";
import { sha256 } from "./sha256";

export const OTHERS = ["Ana", "Beka", "Gio", "Nino"] as const;
export type Other = (typeof OTHERS)[number];
export type Who = Other | "You";
export const START_STAKE: Record<Other, number> = { Ana: 30, Beka: 20, Gio: 20, Nino: 20 };
export const MIN_STAKE = 8;
/** New coins the proposer of a block on the chain gets, and the most it may pay itself. */
export const PROPOSER_PAY = 2;
export const VOTE_PAY = 1;
export const REPORT_PAY = 5;
export const MISS_COST = 1;
export const FALSE_REPORT_COST = 2;

export type SBlock = { height: number; by: Who; hash: string };
/** A block proposed in this slot: the height it sits on, the reward its proposer took, and who signed a vote for it. */
export type Prop = { id: string; by: Who; parent: number; reward: number; pays: number; votes: Who[] };

export const blockHash = (prev: string, p: Pick<Prop, "by" | "parent" | "reward" | "pays">) => sha256(`${prev}|${p.parent + 1}|${p.by}|${p.reward}|${p.pays}`);
/** What is wrong with a proposed block, if anything: it must sit on the newest block and pay its proposer at most 2. */
export function flaw(chain: readonly SBlock[], p: Prop): { kind: "parent" | "reward"; a: number; b: number } | null {
  if (p.parent !== chain.length) return { kind: "parent", a: p.parent, b: chain.length };
  if (p.reward > PROPOSER_PAY) return { kind: "reward", a: p.reward, b: PROPOSER_PAY };
  return null;
}

export const RULES = ["tooSmall", "notPicked", "noShow", "missed", "badVote", "twoVotes", "twoBlocks", "falseReport"] as const;
export type Rule = (typeof RULES)[number];
/** A rule broken with the numbers that show it; `id` names a block, `who` a validator, `cost` the coins it took. */
export type Mistake = { rule: Rule; a?: number; b?: number; id?: string; who?: Who; kind?: "parent" | "reward"; cost: number };

export type Entry = {
  slot: number;
  /** The block that got 2/3 of the votes, if one did. */
  added: { height: number; by: Who } | null;
  mistakes: Mistake[];
  /** Coins won (rewards) and lost (penalties, slashing) this slot. */
  won: number;
  lost: number;
  /** Gio signed two blocks: whether the player reported it. */
  cheat: { who: Other; reported: boolean } | null;
};

export type LiveStake = {
  slot: number;
  chain: SBlock[];
  stakes: Record<Other, number>;
  coins: number;
  /** The stake the player asks for, and the stake that counts in this slot (fixed when the slot opens). */
  stake: number;
  slotStake: number;
  roll: number;
  picked: Who | null;
  asleep: Other[];
  props: Prop[];
  myVotes: string[];
  reports: Other[];
  checked: string | null;
  seed: number;
  log: Entry[];
  broken: Partial<Record<Rule, number>>;
  learned: Rule[];
};

const LOG_MAX = 8;
const tipHash = (chain: readonly SBlock[]) => chain[chain.length - 1].hash;
export const counts = (s: Pick<LiveStake, "slotStake">) => s.slotStake >= MIN_STAKE;
/** The validators in the lottery, in ticket order, with their stake. */
export function tickets(s: Pick<LiveStake, "stakes" | "slotStake">): { who: Who; stake: number }[] {
  const out: { who: Who; stake: number }[] = OTHERS.filter((o) => s.stakes[o] >= MIN_STAKE).map((o) => ({ who: o, stake: s.stakes[o] }));
  if (counts(s)) out.push({ who: "You", stake: s.slotStake });
  return out;
}
export const totalStake = (s: Pick<LiveStake, "stakes" | "slotStake">) => tickets(s).reduce((a, t) => a + t.stake, 0);
/** Votes from 2/3 of all stake put a block on the chain. */
export const needed = (s: Pick<LiveStake, "stakes" | "slotStake">) => Math.ceil((totalStake(s) * 2) / 3);
export function voteStake(s: Pick<LiveStake, "stakes" | "slotStake">, p: Prop): number {
  const t = tickets(s);
  return p.votes.reduce((a, v) => a + (t.find((x) => x.who === v)?.stake ?? 0), 0);
}
/** The lottery: a number from the newest block's hash and the slot number, below the total stake. */
export const lotteryRoll = (chain: readonly SBlock[], slot: number, total: number) => (total ? parseInt(sha256(`${tipHash(chain)} slot ${slot}`).slice(0, 8), 16) % total : 0);
export function pickBy(s: Pick<LiveStake, "stakes" | "slotStake">, roll: number): Who | null {
  let at = 0;
  for (const t of tickets(s)) {
    at += t.stake;
    if (roll < at) return t.who;
  }
  return null;
}

/** A new slot: the lottery, who is asleep, and the picked validator's block (sometimes broken; Gio sometimes signs two). */
function openSlot(s: LiveStake): LiveStake {
  let seed = s.seed;
  const r = () => {
    const [x, n] = rand(seed);
    seed = n;
    return x;
  };
  const roll = lotteryRoll(s.chain, s.slot, totalStake(s));
  const picked = pickBy(s, roll);
  const asleep = OTHERS.filter((o) => o !== picked && r() < 0.2);
  const props: Prop[] = [];
  if (picked && picked !== "You") {
    const bad = r() < (picked === "Gio" ? 0.25 : 0.12);
    const old = bad && r() < 0.5 && s.chain.length > 1;
    props.push({ id: "A", by: picked, parent: old ? s.chain.length - 1 : s.chain.length, reward: bad && !old ? 10 + Math.floor(r() * 30) : PROPOSER_PAY, pays: 1 + Math.floor(r() * 4), votes: [] });
    if (picked === "Gio" && !bad && r() < 0.7) props.push({ ...props[0], id: "B", pays: props[0].pays + 1 });
  }
  const out = { ...s, seed, roll, picked, asleep, props, myVotes: [], reports: [], checked: null };
  return { ...out, props: networkVotes(out) };
}
/** Awake validators sign a vote for the first good block they see; Gio, signing two blocks, votes for both. */
function networkVotes(s: LiveStake): Prop[] {
  const good = s.props.find((p) => !flaw(s.chain, p));
  return s.props.map((p) => {
    const voters = OTHERS.filter((o) => s.stakes[o] >= MIN_STAKE && !s.asleep.includes(o) && (p === good || (o === "Gio" && p.by === "Gio" && !flaw(s.chain, p))));
    return { ...p, votes: [...p.votes.filter((v) => v === "You"), ...voters.filter((o) => !p.votes.includes(o))] };
  });
}

// ---- the player's moves -------------------------------------------------------------------------------------------
/** The stake asked for counts from the next slot, so it can't be moved out of the way of this slot's rules. */
export const setStake = (s: LiveStake, v: number): LiveStake => ({ ...s, stake: Math.max(0, Math.min(s.coins, v)) });
/** Sign a vote for a block. A signed vote is out: tapping again doesn't take it back. */
export const vote = (s: LiveStake, id: string): LiveStake =>
  s.myVotes.includes(id) || !s.props.some((p) => p.id === id) ? s : { ...s, myVotes: [...s.myVotes, id], props: s.props.map((p) => (p.id === id ? { ...p, votes: [...p.votes, "You" as const] } : p)) };
/** Propose a block as the player, picked or not. The first one, from the picked validator, gets the others' votes. */
export function propose(s: LiveStake): LiveStake {
  const id = "ABCDEFGH"[s.props.length] ?? "Z";
  const mine = s.props.filter((p) => p.by === "You").length;
  const p: Prop = { id, by: "You", parent: s.chain.length, reward: PROPOSER_PAY, pays: 2 + mine, votes: ["You"] };
  const out = { ...s, props: [...s.props, p], myVotes: [...s.myVotes, id] };
  return s.picked === "You" && counts(s) && !s.props.length ? { ...out, props: networkVotes(out) } : out;
}
export const report = (s: LiveStake, who: Other): LiveStake => (s.reports.includes(who) ? s : { ...s, reports: [...s.reports, who] });
export const toggleCheck = (s: LiveStake, id: string): LiveStake => ({ ...s, checked: s.checked === id ? null : id });

/** Every rule the player broke this slot. */
export function judge(s: LiveStake): Mistake[] {
  const out: Mistake[] = [];
  const mine = s.props.filter((p) => p.by === "You");
  const acted = s.myVotes.length > 0 || mine.length > 0;
  for (const who of s.reports) {
    const signed = s.props.filter((p) => p.by === who).length;
    if (signed < 2) out.push({ rule: "falseReport", who, a: signed, b: s.slot, cost: FALSE_REPORT_COST });
  }
  if (!counts(s)) {
    if (acted) out.push({ rule: "tooSmall", a: s.slotStake, b: MIN_STAKE, cost: 0 });
    return out;
  }
  const half = Math.floor(s.slotStake / 2);
  if (mine.length && s.picked !== "You") out.push({ rule: "notPicked", a: s.roll, who: s.picked ?? undefined, cost: 0 });
  if (mine.length >= 2) out.push({ rule: "twoBlocks", a: mine.length, b: s.slot, cost: half });
  if (s.picked === "You" && !mine.length) out.push({ rule: "noShow", a: s.slot, cost: MISS_COST });
  // Your own blocks carry your vote; two of them are already punished as two blocks.
  const others = s.myVotes.filter((id) => !mine.some((p) => p.id === id));
  if (s.myVotes.length >= 2 && others.length) out.push({ rule: "twoVotes", a: s.myVotes.length, b: s.slot, cost: half });
  for (const id of others) {
    const p = s.props.find((x) => x.id === id)!;
    const f = flaw(s.chain, p);
    if (f) out.push({ rule: "badVote", id, kind: f.kind, a: f.a, b: f.b, cost: MISS_COST });
  }
  if (!s.myVotes.length && s.picked !== "You" && s.props.some((p) => !flaw(s.chain, p))) out.push({ rule: "missed", a: s.slot, cost: MISS_COST });
  return out;
}

/** End the slot: the block with 2/3 of the votes goes on the chain, rewards are paid, mistakes cost, the next slot opens. */
export function endSlot(s: LiveStake): LiveStake {
  const mistakes = judge(s);
  const need = needed(s);
  const winner = s.props.find((p) => !flaw(s.chain, p) && voteStake(s, p) >= need) ?? null;
  const chain = winner ? [...s.chain, { height: s.chain.length + 1, by: winner.by, hash: blockHash(tipHash(s.chain), winner) }] : s.chain;
  const twoBy = OTHERS.find((o) => s.props.filter((p) => p.by === o).length >= 2) ?? null;
  const caught = twoBy && s.reports.includes(twoBy);
  let won = 0;
  if (winner && counts(s)) {
    if (winner.by === "You") won += winner.reward;
    else if (winner.votes.includes("You")) won += VOTE_PAY;
  }
  if (caught) won += REPORT_PAY;
  const lost = Math.min(s.coins + won, mistakes.reduce((a, m) => a + m.cost, 0));
  const coins = s.coins + won - lost;
  const stakes = { ...s.stakes };
  for (const o of OTHERS) {
    if (winner?.by === o) stakes[o] += winner.reward;
    else if (winner?.votes.includes(o)) stakes[o] += VOTE_PAY;
  }
  if (caught) stakes[twoBy] = Math.floor(stakes[twoBy] / 2);
  const broken = { ...s.broken };
  const learned = [...s.learned];
  for (const m of mistakes) {
    broken[m.rule] = (broken[m.rule] ?? 0) + 1;
    if (!learned.includes(m.rule)) learned.push(m.rule);
  }
  const entry: Entry = { slot: s.slot, added: winner && { height: chain.length, by: winner.by }, mistakes, won, lost, cheat: twoBy && { who: twoBy, reported: !!caught } };
  const stake = Math.min(s.stake, coins);
  return openSlot({ ...s, slot: s.slot + 1, chain, stakes, coins, stake, slotStake: stake, broken, learned, log: [entry, ...s.log].slice(0, LOG_MAX) });
}

function startState(): LiveStake {
  const genesis: SBlock = { height: 1, by: "Ana", hash: sha256("genesis") };
  const second: SBlock = { height: 2, by: "Nino", hash: blockHash(genesis.hash, { by: "Nino", parent: 1, reward: PROPOSER_PAY, pays: 2 }) };
  return openSlot({
    slot: 3, chain: [genesis, second], stakes: { ...START_STAKE }, coins: 30, stake: 0, slotStake: 0, roll: 0, picked: null, asleep: [],
    props: [], myVotes: [], reports: [], checked: null, seed: 11, log: [], broken: {}, learned: [],
  });
}
export const STAKE_START: LiveStake = startState();
