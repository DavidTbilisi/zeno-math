// Toy boxes, blockchain for little ones: four boxes in a row, each with two toys and a sticker copied from the box
// before it. Every box shows a fingerprint, three pictures made from its toys and its sticker (a real SHA-256, cut down
// to pictures). Swap a toy and that box's fingerprint changes, so the next box's sticker no longer matches; copying the
// new fingerprint onto it changes that box's fingerprint too, and so on to the end. The friends keep the old boxes.
import { sha256 } from "./sha256";

/** One picture per hex digit, so a fingerprint is the hash's first three digits drawn. */
export const FP = ["🍎", "🌙", "⭐", "🐟", "🌸", "🍀", "🔥", "💧", "🎈", "🍩", "🐞", "🌈", "❄️", "🍄", "🐚", "🎵"] as const;
export const TOYS = ["🧸", "🚗", "⚽", "🪀", "🦆", "🎨", "🪁", "🥁"] as const;
const START_BOXES = [["🧸", "🚗"], ["⚽", "🦆"], ["🎨", "🪁"], ["🥁", "🪀"]];

// shortcut: three pictures of 16 is 4096 fingerprints, so about 1 swap in 4096 keeps the same one; four pictures if a child ever meets it.
export const fingerprint = (toys: readonly string[], sticker: string) => [...sha256(`${toys.join("")}|${sticker}`).slice(0, 3)].map((c) => FP[parseInt(c, 16)]).join("");

export type LiveToyChain = {
  boxes: string[][];
  /** Sticker k is the fingerprint box k-1 had when box k was stamped; box 0's is empty (nothing before it). */
  stickers: string[];
  /** The toy picked from the shelf, waiting to go into a box. */
  held: string | null;
  /** New stickers put on since the start. */
  stamps: number;
  said: { key: SaidKey; n?: number; b?: number } | null;
};
export type SaidKey = "changed" | "changedLast" | "same" | "stamped" | "fixed" | "early" | "already" | "first";

export const prints = (s: Pick<LiveToyChain, "boxes" | "stickers">) => s.boxes.map((t, k) => fingerprint(t, s.stickers[k]));
/** Whether box k's sticker matches the fingerprint of the box before it (box 0 always does). */
export const matches = (s: Pick<LiveToyChain, "boxes" | "stickers">) => {
  const p = prints(s);
  return s.stickers.map((st, k) => k === 0 || st === p[k - 1]);
};
export const firstBroken = (s: Pick<LiveToyChain, "boxes" | "stickers">) => matches(s).indexOf(false);

/** Each box stamped with the fingerprint of the one before, in order: the boxes every friend starts with. */
function stamped(boxes: string[][]): string[] {
  const stickers = [""];
  for (let k = 1; k < boxes.length; k++) stickers.push(fingerprint(boxes[k - 1], stickers[k - 1]));
  return stickers;
}
const START_STICKERS = stamped(START_BOXES);
/** The friends' copy: the boxes as they were, which never change. */
export const FRIEND_PRINTS = prints({ boxes: START_BOXES, stickers: START_STICKERS });
export const TOY_START: LiveToyChain = { boxes: START_BOXES.map((b) => [...b]), stickers: START_STICKERS, held: null, stamps: 0, said: null };

export const hold = (s: LiveToyChain, toy: string): LiveToyChain => ({ ...s, held: s.held === toy ? null : toy, said: null });

/** The held toy put into box k, place j: that box's fingerprint changes, and the next sticker stops matching. */
export function putToy(s: LiveToyChain, k: number, j: number): LiveToyChain {
  if (!s.held) return s;
  const boxes = s.boxes.map((b, i) => (i !== k ? b : b.map((t, x) => (x === j ? s.held! : t))));
  const next = { ...s, boxes, held: null };
  const same = prints(next)[k] === prints(s)[k];
  const key: SaidKey = same ? "same" : k === s.boxes.length - 1 ? "changedLast" : "changed";
  return { ...next, said: { key, n: k + 1 } };
}

/** Box k gets a new sticker: the fingerprint the box before it has now. Its own fingerprint changes with it. */
export function stamp(s: LiveToyChain, k: number): LiveToyChain {
  if (k === 0) return { ...s, said: { key: "first", n: 1 } };
  const want = prints(s)[k - 1];
  if (s.stickers[k] === want) return { ...s, said: { key: "already", n: k + 1 } };
  const next = { ...s, stickers: s.stickers.map((st, i) => (i === k ? want : st)), stamps: s.stamps + 1 };
  const broken = firstBroken(next);
  // Stamped while a box before it is still broken: fixing that one changes its fingerprint, and this sticker breaks again.
  const before = matches(s).slice(0, k).indexOf(false);
  if (before !== -1) return { ...next, said: { key: "early", n: k + 1, b: before + 1 } };
  if (broken === -1) return { ...next, said: { key: "fixed", n: next.stamps } };
  return { ...next, said: { key: "stamped", n: k + 1, b: broken + 1 } };
}
