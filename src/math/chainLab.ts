// Break the chain: five mined blocks, each holding the hash of the one before. Change one payment and that block's
// hash changes, so it is no longer mined, and so does every later block's (each holds the hash before it). Repairing
// means mining every one of them again, in order; the other nodes still hold the old chain, so a repaired copy is
// still not theirs.
import { GENESIS_PREV, hashOf, isMined, minedFrom, tryNonces, type Block, type Tx } from "./blockchain";
import type { GameBase } from "./ladder";

export const CHAIN_ZEROS = 2;
/** The payments of blocks 1 to 5, as mined at the start: what every other node holds. */
export const CHAIN_TXS: readonly (readonly Tx[])[] = [
  [{ from: "Ana", to: "Beka", amount: 5 }],
  [{ from: "Beka", to: "Nino", amount: 3 }, { from: "Ana", to: "Gio", amount: 4 }],
  [{ from: "Gio", to: "Ana", amount: 2 }],
  [{ from: "Nino", to: "Gio", amount: 6 }],
  [{ from: "Beka", to: "Ana", amount: 1 }, { from: "Gio", to: "Nino", amount: 7 }],
];

/** A block of the piece: its payments and nonce; its height and the hash before come from where it is in the chain. */
export type ChainBlock = { txs: Tx[]; nonce: number };
export const blocksOf = (chain: readonly ChainBlock[]): Block[] => {
  const out: Block[] = [];
  chain.forEach((c, k) => out.push({ height: k + 1, prev: k ? hashOf(out[k - 1]) : GENESIS_PREV, txs: c.txs, nonce: c.nonce }));
  return out;
};
export const chainHashes = (chain: readonly ChainBlock[]) => blocksOf(chain).map(hashOf);
export const minedFlags = (chain: readonly ChainBlock[]) => blocksOf(chain).map((b) => isMined(b, CHAIN_ZEROS));
export const firstBroken = (chain: readonly ChainBlock[]) => minedFlags(chain).indexOf(false);

/** Each block mined from nonce 0 in turn, on the hash of the one before: the chain every node starts with. */
export function minedChain(txs: readonly (readonly Tx[])[]): ChainBlock[] {
  const out: ChainBlock[] = [];
  txs.forEach((t) => {
    const prev = out.length ? hashOf(blocksOf(out)[out.length - 1]) : GENESIS_PREV;
    out.push({ txs: [...t], nonce: minedFrom({ height: out.length + 1, prev, txs: t, nonce: 0 }, CHAIN_ZEROS).nonce });
  });
  return out;
}
export const HONEST = minedChain(CHAIN_TXS);
export const HONEST_HASHES = chainHashes(HONEST);

/** Payment `t` of block `k` changed: its amount ten times as much, or back. */
export function tamper(chain: readonly ChainBlock[], k: number, t: number): ChainBlock[] {
  const was = CHAIN_TXS[k]?.[t]?.amount ?? chain[k].txs[t].amount;
  return chain.map((c, i) => (i !== k ? c : { ...c, txs: c.txs.map((x, j) => (j !== t ? x : { ...x, amount: x.amount === was ? was * 10 : was })) }));
}
/** Block `k` mined again from its nonce on, on whatever hash is before it now: the chain after and the tries it took. */
export function remine(chain: readonly ChainBlock[], k: number): { chain: ChainBlock[]; tries: number } {
  const b = blocksOf(chain)[k];
  const { block, tries } = tryNonces({ ...b, nonce: b.nonce }, CHAIN_ZEROS, 1_000_000);
  return { chain: chain.map((c, i) => (i === k ? { ...c, nonce: block.nonce } : c)), tries };
}
/** The blocks whose payments differ from the other nodes' copy. */
export const changedBlocks = (chain: readonly ChainBlock[]) =>
  chain.flatMap((c, k) => (c.txs.some((t, j) => t.amount !== CHAIN_TXS[k][j].amount) ? [k] : []));

export type ChainPuzzle = { goal: "find" | "repair" | "cheap"; tampered?: [block: number, tx: number] };
export const CHAIN_LADDER: readonly ChainPuzzle[] = [
  { goal: "find", tampered: [2, 0] },
  { goal: "repair" },
  { goal: "cheap" },
];

export const CHAIN_NOTICES = ["cascade", "order", "majority"] as const;
export type ChainNotice = (typeof CHAIN_NOTICES)[number];

export type LiveChain = GameBase<ChainNotice> & {
  mode: "puzzle" | "free";
  chain: ChainBlock[];
  /** Hashes tried while mining again: the work the cheat has cost. */
  work: number;
  /** How many times a block was mined again. */
  remined: number;
  misses: number;
  done: boolean;
};
export const chainPuzzleOf = (s: Pick<LiveChain, "mode" | "stage">) => (s.mode === "puzzle" ? CHAIN_LADDER[s.stage] ?? null : null);
export function chainStart(p: ChainPuzzle | null): Pick<LiveChain, "chain" | "work" | "remined" | "misses" | "done"> {
  const chain = p?.tampered ? tamper(HONEST, ...p.tampered) : HONEST.map((c) => ({ ...c, txs: [...c.txs] }));
  return { chain, work: 0, remined: 0, misses: 0, done: false };
}
export const CHAIN_START: LiveChain = { mode: "puzzle", stage: 0, said: null, ...chainStart(CHAIN_LADDER[0]) };

/** Repaired: some payment changed and every block mined. */
export const repaired = (chain: readonly ChainBlock[]) => changedBlocks(chain).length > 0 && firstBroken(chain) === -1;
export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
/** The cheapest cheat changes the last block, so only one block is mined again. */
export const cheapStars = (remined: number) => (remined <= 1 ? 3 : remined <= 3 ? 2 : 1);
