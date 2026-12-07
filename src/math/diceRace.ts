// Dice race, mining for little ones: you and three animals roll three dice each, every tap one roll for everyone. The
// first whose three dice show the same face writes the next page of the notebook. Finding it takes many rolls (1 in
// 36); checking it takes one look, so a claim with dice that don't match is refused at once.
import { rand } from "./netLab";

export const PLAYERS = ["🧒", "🐻", "🐰", "🦊"] as const;
export const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"] as const;
export const MAX_PAGES = 5;

export type Page = { by: string; face: number; rolls: number };
export type LiveDiceRace = {
  seed: number;
  /** Each player's three dice, 0 to 5. */
  dice: number[][];
  /** Rolls since the last page was written. */
  rolls: number;
  pages: Page[];
  said: { key: DiceSaid; who?: string; n?: number; a?: string } | null;
};
export type DiceSaid = "rolling" | "close" | "youWon" | "theyWon" | "badClaim" | "already" | "full";

export const DICE_START: LiveDiceRace = { seed: 7, dice: PLAYERS.map(() => [0, 1, 2]), rolls: 0, pages: [], said: null };
export const allSame = (d: readonly number[]) => d.every((x) => x === d[0]);

/** One roll for everyone; the first player in turn with three the same writes the page. */
export function roll(s: LiveDiceRace): LiveDiceRace {
  if (s.pages.length >= MAX_PAGES) return { ...s, said: { key: "full" } };
  let seed = s.seed;
  const dice = PLAYERS.map(() => [0, 1, 2].map(() => {
    const [r, next] = rand(seed);
    seed = next;
    return Math.floor(r * 6);
  }));
  const rolls = s.rolls + 1;
  const k = dice.findIndex(allSame);
  const close = new Set(dice[0]).size === 2;
  if (k === -1) return { ...s, seed, dice, rolls, said: { key: close ? "close" : "rolling", n: rolls } };
  const pages = [...s.pages, { by: PLAYERS[k], face: dice[k][0], rolls }];
  return { seed, dice, rolls: 0, pages, said: { key: k === 0 ? "youWon" : "theyWon", who: PLAYERS[k], n: rolls } };
}

/** You shout that you found it with the dice you have: the others check them in one look. */
export function claim(s: LiveDiceRace): LiveDiceRace {
  const mine = s.dice[0];
  // Three the same are written the moment they are rolled, so a match here is the page already won.
  if (allSame(mine)) return { ...s, said: { key: "already" } };
  return { ...s, said: { key: "badClaim", a: mine.map((x) => FACES[x]).join(" ") } };
}
