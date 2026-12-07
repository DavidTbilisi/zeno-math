// Forks and the longest chain: blocks as a tree, each on top of one parent. Every node follows the longest branch
// (on a tie, the one it saw first), so two blocks at the same height split the network until one branch grows. A
// double spend is a secret branch from before the payment that outgrows the honest one, which needs more mining power
// than everyone else together.
import type { GameBase } from "./ladder";

export type ForkBlock = { id: number; parent: number; by: "honest" | "you"; pay?: boolean };
/** How many blocks the honest network mines for each one of yours, in the attack puzzles. */
export type Pace = { yours: number; theirs: number };

export const heightOf = (blocks: readonly ForkBlock[], id: number): number => {
  let h = 0;
  for (let at = id; at >= 0; at = blocks.find((b) => b.id === at)?.parent ?? -1) h++;
  return h;
};
export const tips = (blocks: readonly ForkBlock[]) => blocks.filter((b) => !blocks.some((c) => c.parent === b.id));
/**
 * The tips at the greatest height, first seen first: more than one is a split network. A secret block is seen only
 * when it is published, so on a tie the nodes stay with the honest one.
 */
export function longest(blocks: readonly ForkBlock[]): ForkBlock[] {
  const ts = tips(blocks);
  const top = Math.max(...ts.map((t) => heightOf(blocks, t.id)));
  const seen = (b: ForkBlock) => (b.by === "you" ? 1 : 0);
  return ts.filter((t) => heightOf(blocks, t.id) === top).sort((a, b) => seen(a) - seen(b) || a.id - b.id);
}
/** The ids from the first block to `tip`. */
export function pathTo(blocks: readonly ForkBlock[], tip: number): number[] {
  const out: number[] = [];
  for (let at = tip; at >= 0; at = blocks.find((b) => b.id === at)?.parent ?? -1) out.unshift(at);
  return out;
}
/** The chain the nodes follow: to the first of the longest tips. */
export const mainChain = (blocks: readonly ForkBlock[]) => pathTo(blocks, longest(blocks)[0].id);
export const split = (blocks: readonly ForkBlock[]) => longest(blocks).length > 1;
export const mineOn = (blocks: readonly ForkBlock[], parent: number, by: ForkBlock["by"]): ForkBlock[] => [
  ...blocks,
  { id: Math.max(...blocks.map((b) => b.id)) + 1, parent, by },
];
/** Whether the payment is on the chain the nodes follow. */
export const payKept = (blocks: readonly ForkBlock[]) => mainChain(blocks).some((id) => blocks.find((b) => b.id === id)?.pay);

/** Lanes to draw the tree in: a block takes its parent's lane if it is the parent's first child, else a new one. */
export function lanes(blocks: readonly ForkBlock[]): Map<number, number> {
  const lane = new Map<number, number>();
  let next = 0;
  for (const b of [...blocks].sort((a, c) => a.id - c.id)) {
    const first = blocks.filter((c) => c.parent === b.parent).sort((a, c) => a.id - c.id)[0];
    lane.set(b.id, b.parent >= 0 && first.id === b.id ? lane.get(b.parent)! : b.parent < 0 ? 0 : ++next);
  }
  return lane;
}

const line = (n: number, pay?: number): ForkBlock[] => Array.from({ length: n }, (_, k) => ({ id: k, parent: k - 1, by: "honest", ...(k === pay ? { pay: true } : {}) }));
export type ForkPuzzle = { goal: "tie" } | { goal: "attack"; pace: Pace; need?: number };
export const FORK_LADDER: readonly ForkPuzzle[] = [
  { goal: "tie" },
  { goal: "attack", pace: { yours: 2, theirs: 1 } },
  { goal: "attack", pace: { yours: 1, theirs: 1 }, need: 6 },
];
export function forkBlocks(p: ForkPuzzle | null): ForkBlock[] {
  if (p?.goal === "tie") return [...line(3), { id: 3, parent: 2, by: "honest" }, { id: 4, parent: 2, by: "honest" }];
  if (p?.goal === "attack") return line(5, 2);
  return line(3);
}

export const FORK_NOTICES = ["longest", "doubleSpend", "majority"] as const;
export type ForkNotice = (typeof FORK_NOTICES)[number];

export type LiveFork = GameBase<ForkNotice> & {
  mode: "puzzle" | "free";
  blocks: ForkBlock[];
  /** Your blocks since the honest network last mined: it mines after every `pace.yours` of them. */
  owed: number;
  /** Free play: who mines the next block tapped on. */
  by: ForkBlock["by"];
  misses: number;
  done: boolean;
};
export const forkPuzzleOf = (s: Pick<LiveFork, "mode" | "stage">) => (s.mode === "puzzle" ? FORK_LADDER[s.stage] ?? null : null);
export const forkStart = (p: ForkPuzzle | null): Pick<LiveFork, "blocks" | "owed" | "by" | "misses" | "done"> =>
  ({ blocks: forkBlocks(p), owed: 0, by: p?.goal === "attack" ? "you" : "honest", misses: 0, done: false });
export const FORK_START: LiveFork = { mode: "puzzle", stage: 0, said: null, ...forkStart(FORK_LADDER[0]) };

/** Your block on `parent`, then the honest network's share on its own longest honest tip. */
export function attackStep(blocks: readonly ForkBlock[], parent: number, owed: number, pace: Pace): { blocks: ForkBlock[]; owed: number } {
  let out = mineOn(blocks, parent, "you");
  let n = owed + 1;
  if (n >= pace.yours) {
    for (let k = 0; k < pace.theirs; k++) {
      const honest = out.filter((b) => b.by === "honest");
      const top = longest(honest)[0];
      out = mineOn(out, top.id, "honest");
    }
    n = 0;
  }
  return { blocks: out, owed: n };
}
/** Your blocks in the tree, and how far the honest chain is ahead of your longest branch. */
export const yours = (blocks: readonly ForkBlock[]) => blocks.filter((b) => b.by === "you").length;
export function gap(blocks: readonly ForkBlock[]): number {
  const h = (by: ForkBlock["by"]) => Math.max(0, ...blocks.filter((b) => b.by === by).map((b) => heightOf(blocks, b.id)));
  return h("honest") - h("you");
}
/** Your branch must leave the chain before the payment: its fork point is below the payment block. */
export const beforePay = (blocks: readonly ForkBlock[], parent: number) => !pathTo(blocks, parent).some((id) => blocks.find((b) => b.id === id)?.pay);
export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
