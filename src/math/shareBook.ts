// Everyone's notebook, blockchain for little ones: five animals each keep a copy of the same notebook of gifts. Change
// one copy and, when they compare, four copies outvote it; change three the same way and the lie wins, which is why a
// cheat needs more than half. Your one candy can be given only once: the notebook shows it is gone, so a second gift
// is crossed out (a double spend).

export const OWNERS = ["🐻", "🐰", "🦊", "🐸", "🐼"] as const;
export const ME = "🧒";
export const GIFTS = ["⭐", "🍬", "🍎"] as const;
export const MAX_LINES = 6;

export type BookLine = { from: string; to: string; gift: string; void?: boolean };
export type LiveShareBook = {
  /** The lines as everyone agreed them: who gave whom, and the gift until a vote changes it. */
  lines: BookLine[];
  /** Copy c's gift on line i: the only thing a copy can get wrong. */
  copies: string[][];
  said: { key: BookSaid; who?: string; to?: string; first?: string; gift?: string; n?: number } | null;
};
export type BookSaid = "gave" | "spentTwice" | "changed" | "agree" | "outvoted" | "cheatWon" | "noMajority" | "full";

const START_LINES: BookLine[] = [
  { from: "🐻", to: ME, gift: "🍬" },
  { from: "🐰", to: "🦊", gift: "⭐" },
  { from: "🐸", to: "🐼", gift: "🍎" },
];
const copiesOf = (lines: readonly BookLine[]) => OWNERS.map(() => lines.map((l) => l.gift));
export const BOOK_START: LiveShareBook = { lines: START_LINES, copies: copiesOf(START_LINES), said: null };

/** Candies you hold by the agreed notebook: given to you, less given away, crossed-out lines not counting. */
export const myCandy = (lines: readonly BookLine[]) =>
  lines.reduce((n, l) => (l.void || l.gift !== "🍬" ? n : n + (l.to === ME ? 1 : 0) - (l.from === ME ? 1 : 0)), 0);

/** The gift more than half of the copies show on line i, or null when none has more than half. */
export function majority(copies: readonly string[][], i: number): { gift: string; n: number } | null {
  const n = new Map<string, number>();
  copies.forEach((c) => n.set(c[i], (n.get(c[i]) ?? 0) + 1));
  const [gift, most] = [...n].sort((a, b) => b[1] - a[1])[0];
  return most * 2 > copies.length ? { gift, n: most } : null;
}

/** Your candy given to an animal: written in every copy, crossed out when you have none left. */
export function give(s: LiveShareBook, to: string): LiveShareBook {
  if (s.lines.length >= MAX_LINES) return { ...s, said: { key: "full" } };
  const has = myCandy(s.lines) > 0;
  const first = [...s.lines].reverse().find((l) => l.from === ME && !l.void && l.gift === "🍬")?.to;
  const lines = [...s.lines, { from: ME, to, gift: "🍬", void: !has }];
  const copies = s.copies.map((c) => [...c, "🍬"]);
  return { lines, copies, said: has ? { key: "gave", to } : { key: "spentTwice", to, first } };
}

/** Copy c's gift on line i changed to the next one: a secret change in one notebook only. */
export function scribble(s: LiveShareBook, c: number, i: number): LiveShareBook {
  const next = GIFTS[(GIFTS.indexOf(s.copies[c][i] as (typeof GIFTS)[number]) + 1) % GIFTS.length];
  return { ...s, copies: s.copies.map((g, k) => (k !== c ? g : g.map((x, j) => (j === i ? next : x)))), said: { key: "changed", who: OWNERS[c] } };
}

/** The animals compare line by line: more than half wins and every copy is fixed to it. */
export function compare(s: LiveShareBook): LiveShareBook {
  const votes = s.lines.map((_, i) => majority(s.copies, i));
  if (votes.some((v) => !v)) return { ...s, said: { key: "noMajority" } };
  const won = votes.findIndex((v, i) => v!.gift !== s.lines[i].gift);
  const losers = OWNERS.filter((_, c) => s.copies[c].some((g, i) => g !== votes[i]!.gift));
  const lines = s.lines.map((l, i) => ({ ...l, gift: votes[i]!.gift }));
  const copies = copiesOf(lines);
  if (won !== -1) return { lines, copies, said: { key: "cheatWon", gift: votes[won]!.gift, n: votes[won]!.n } };
  if (losers.length) {
    const i = s.lines.findIndex((_, j) => s.copies.some((c) => c[j] !== votes[j]!.gift));
    return { lines, copies, said: { key: "outvoted", who: losers.join(""), gift: votes[i]!.gift, n: votes[i]!.n } };
  }
  return { ...s, said: { key: "agree" } };
}
