// Mine a block: the learner spins the nonce (a tap is one try, a held press many) until the block's SHA-256 starts
// with enough zeros, then sends it to the network, which checks the hash and refuses a block that is not mined. A
// payment taken in or out changes the hash completely, so a mined block has to be mined again.
import { expectedTries, hashOf, isMined, minedFrom, tryNonces, txText, type Block, type Tx } from "./blockchain";
import type { GameBase } from "./ladder";

/** The hash of the block before: made up, but mined (it starts with zeros like every block in a chain). */
export const MINE_PREV = "0003a91c5e27b08d4f6a2c93e1b7d05f8c4a6e2d91b3f57a0c8e4d26b19f3a75";
export const MINE_HEIGHT = 7;
export const MAX_ZEROS = 4;

export type MinePuzzle = { goal: "mine" | "add"; zeros: number; txs: readonly Tx[]; pool: readonly Tx[] };
const ANA_BEKA: Tx = { from: "Ana", to: "Beka", amount: 5 };
const NINO_GIO: Tx = { from: "Nino", to: "Gio", amount: 2 };
const GIO_ANA: Tx = { from: "Gio", to: "Ana", amount: 7 };
export const MINE_LADDER: readonly MinePuzzle[] = [
  { goal: "mine", zeros: 1, txs: [ANA_BEKA, NINO_GIO], pool: [] },
  { goal: "mine", zeros: 2, txs: [ANA_BEKA, NINO_GIO], pool: [] },
  { goal: "add", zeros: 2, txs: [ANA_BEKA], pool: [GIO_ANA] },
  { goal: "mine", zeros: 3, txs: [ANA_BEKA, NINO_GIO, GIO_ANA], pool: [] },
];

export const MINE_NOTICES = ["lottery", "avalanche", "sixteen"] as const;
export type MineNotice = (typeof MINE_NOTICES)[number];

export type LiveMine = GameBase<MineNotice> & {
  mode: "puzzle" | "free";
  zeros: number;
  height: number;
  prev: string;
  txs: Tx[];
  pool: Tx[];
  nonce: number;
  /** Nonces tried on this block since it last changed. */
  tries: number;
  misses: number;
  done: boolean;
};

export const blockOf = (s: Pick<LiveMine, "height" | "prev" | "txs" | "nonce">): Block => ({ height: s.height, prev: s.prev, txs: s.txs, nonce: s.nonce });
export const minePuzzleOf = (s: Pick<LiveMine, "mode" | "stage">) => (s.mode === "puzzle" ? MINE_LADDER[s.stage] ?? null : null);

/** A puzzle's block: unmined from nonce 0, except "add", which starts mined so taking a payment in visibly breaks it. */
export function mineStart(p: MinePuzzle | null): Omit<LiveMine, "mode" | "stage" | "said"> {
  const at = p ?? { goal: "mine", zeros: 2, txs: [ANA_BEKA], pool: [NINO_GIO, GIO_ANA] };
  const base = { height: MINE_HEIGHT, prev: MINE_PREV, txs: [...at.txs], nonce: 0 };
  const nonce = at.goal === "add" ? minedFrom(base, at.zeros).nonce : 0;
  return { ...base, nonce, zeros: at.zeros, pool: [...at.pool], tries: 0, misses: 0, done: false };
}
export const MINE_START: LiveMine = { mode: "puzzle", stage: 0, said: null, ...mineStart(MINE_LADDER[0]) };

/** `most` more nonces, stopping at a win: the state after, keeping count of the tries. A mined block stays put. */
export function spin(s: LiveMine, most: number): LiveMine {
  if (mined(s)) return s;
  const { block, tries } = tryNonces(blockOf(s), s.zeros, most);
  return { ...s, nonce: block.nonce, tries: s.tries + tries };
}
export const mined = (s: LiveMine) => isMined(blockOf(s), s.zeros);
/** How many more a held press may try: none once mined, so the spin stops on the winning nonce. */
export const spinRoom = (s: LiveMine) => (mined(s) ? 0 : 16 * expectedTries(s.zeros));

/** A payment moved into the block from the pool (`into`) or back out: the block changes, so its tries start again. */
export function movePay(s: LiveMine, k: number, into: boolean): LiveMine {
  const [from, to] = into ? [s.pool, s.txs] : [s.txs, s.pool];
  const t = from[k];
  if (!t) return s;
  const left = from.filter((_, i) => i !== k);
  return into ? { ...s, pool: left, txs: [...to, t], tries: 0 } : { ...s, txs: left, pool: [...to, t], tries: 0 };
}

/** Why the network refuses the block, or null when it takes it. */
export function refusal(s: LiveMine, p: MinePuzzle | null): "unmined" | "missing" | null {
  if (!mined(s)) return "unmined";
  if (p?.goal === "add" && p.pool.some((t) => !s.txs.some((u) => txText(u) === txText(t)))) return "missing";
  return null;
}

const PEOPLE = ["Ana", "Beka", "Nino", "Gio"];
/** A new payment for the pool, made up from the height so free play never runs dry. */
export const payAt = (h: number): Tx => ({ from: PEOPLE[h % 4], to: PEOPLE[(h + 1 + (h % 3)) % 4], amount: ((h * 7) % 9) + 1 });
/** Free play: the block taken, the next one built on its hash, with the payments still waiting and one new one. */
export const nextBlock = (s: LiveMine): LiveMine => ({ ...s, height: s.height + 1, prev: hashOf(blockOf(s)), txs: [], pool: [...s.pool, payAt(s.height)].slice(-3), nonce: 0, tries: 0 });

export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
