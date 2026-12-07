// Blocks for the blockchain pieces: a block is its height, the hash of the block before it, its payments and a nonce,
// and its own hash is the SHA-256 of all four written out. A block counts as mined when its hash starts with
// `zeros` hex zeros (Bitcoin's difficulty, in whole hex digits: each zero is 16 times the work).
import { sha256 } from "./sha256";

export type Tx = { from: string; to: string; amount: number };
export type Block = { height: number; prev: string; txs: readonly Tx[]; nonce: number };

export const GENESIS_PREV = "0".repeat(64);
export const txText = (t: Tx) => `${t.from}→${t.to}:${t.amount}`;
export const blockText = (b: Block) => `${b.height}|${b.prev}|${b.txs.map(txText).join(";")}|${b.nonce}`;
export const hashOf = (b: Block) => sha256(blockText(b));
export const meets = (hash: string, zeros: number) => hash.startsWith("0".repeat(zeros));
/** How many of the hash's first digits are zeros. */
export const leadingZeros = (hash: string) => hash.length - hash.replace(/^0+/, "").length;
export const isMined = (b: Block, zeros: number) => meets(hashOf(b), zeros);
/** Tries a hash must expect for `zeros` leading hex zeros. */
export const expectedTries = (zeros: number) => 16 ** zeros;

/**
 * Up to `most` more nonces after the block's own, stopping at the first that is mined: the block with that nonce and
 * how many were tried. A miner stops at a win, so a held press never runs past one.
 */
export function tryNonces(b: Block, zeros: number, most: number): { block: Block; tries: number } {
  for (let k = 1; k <= most; k++) {
    const next = { ...b, nonce: b.nonce + k };
    if (isMined(next, zeros)) return { block: next, tries: k };
  }
  return { block: { ...b, nonce: b.nonce + most }, tries: most };
}

/** The first mined nonce from 0 on: for puzzles that start from a block already mined. */
export const minedFrom = (b: Block, zeros: number) => (isMined({ ...b, nonce: 0 }, zeros) ? { ...b, nonce: 0 } : tryNonces({ ...b, nonce: 0 }, zeros, 16 ** (zeros + 3)).block);
