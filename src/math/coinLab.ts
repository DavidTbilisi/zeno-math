// Design your coin: set the rules of your own blockchain (work or stake, how often a block comes, its reward and when
// that halves, how many payments fit in a block, how many coins you keep as founder), launch it, and see 100 block
// times play out. Nothing is refused: each launch is judged, and every bad rule is explained with its numbers.
// The run has no dice: wasted blocks are spread evenly at their expected rate, so the same rules give the same result.

export const TIMES = [2, 5, 10, 30, 60, 120, 600] as const;
export const HALVINGS = [0, 25, 50, 100, 200] as const;
export const SIZES = [1, 2, 5, 10, 20, 50, 100, 200, 500] as const;
/**
 * Seconds a new block takes to reach every computer, longer for a bigger block: a block found sooner elsewhere is a
 * fork, and one side is wasted.
 */
export const newsTime = (size: number) => 2 + size / 50;
/** Payments people send per second. */
export const DEMAND = 0.5;
export const RUN = 100;
/** Over this share of blocks wasted, the rule is broken. */
export const WASTE_MAX = 0.2;
/** Over this average wait, in seconds, payments are jammed. */
export const WAIT_MAX = 1800;
export const LONG = 10_000;

export type CoinRules = { pos: boolean; time: number; reward: number; halving: number; size: number; founder: number };
export const RULES = ["tooFast", "jam", "endless", "noPay", "founderStake", "founderRich"] as const;
export type CoinRule = (typeof RULES)[number];
export type CoinMistake = { rule: CoinRule; v: Record<string, number> };

export type Run = {
  /** Blocks on the chain and blocks wasted in forks. */
  blocks: number;
  wasted: number;
  /** The block whose reward first reached 0, when it did (miners stop there). */
  stopAt: number | null;
  /** Coins in existence after each block time, founder's coins included. */
  supply: number[];
  /** Payments waiting after each block time. */
  queue: number[];
  /** Average seconds a payment waits for a block. */
  wait: number;
  founderCoins: number;
  /** Coins after LONG blocks, or the cap they never pass. */
  longRun: number;
  capped: boolean;
};

export const rewardAt = (r: CoinRules, height: number) => {
  const h = HALVINGS[r.halving];
  return h ? Math.floor(r.reward / 2 ** Math.floor(height / h)) : r.reward;
};
const mined = (r: CoinRules, blocks: number) => Array.from({ length: blocks }, (_, k) => rewardAt(r, k)).reduce((a, b) => a + b, 0);

/** The share of blocks lost in forks: the chance another block is found while this one is still spreading. */
export const waste = (r: CoinRules) => 1 - Math.exp(-newsTime(SIZES[r.size]) / TIMES[r.time]);

export function run(r: CoinRules): Run {
  const t = TIMES[r.time];
  const p = waste(r);
  // The founder keeps `founder` % of the coins there are after the run: made at the start, before any block.
  const paid = mined(r, Math.round(RUN * (1 - p)));
  const founderCoins = r.founder >= 100 ? 0 : Math.round((paid * r.founder) / (100 - r.founder));
  let [blocks, wasted, coins, queue, acc] = [0, 0, founderCoins, 0, 0];
  let stopAt: number | null = null;
  const supply: number[] = [];
  const queues: number[] = [];
  for (let k = 0; k < RUN; k++) {
    queue += DEMAND * t;
    const pay = rewardAt(r, blocks);
    if (pay === 0 && stopAt === null) stopAt = blocks;
    if (stopAt === null) {
      const lost = Math.floor(acc + p) > Math.floor(acc);
      acc += p;
      if (lost) wasted++;
      else {
        blocks++;
        coins += pay;
        queue -= Math.min(SIZES[r.size], queue);
      }
    }
    supply.push(coins);
    queues.push(Math.round(queue));
  }
  // Little's law: the average number waiting over the rate they arrive is the average wait.
  const wait = Math.round(queues.reduce((a, b) => a + b, 0) / RUN / DEMAND);
  const h = HALVINGS[r.halving];
  const capped = h > 0 || r.reward === 0;
  const longRun = founderCoins + mined(r, capped ? Math.max(1, h) * Math.max(1, Math.ceil(Math.log2(r.reward + 1)) + 1) : LONG);
  return { blocks, wasted, stopAt, supply, queue: queues, wait, founderCoins, longRun, capped };
}

/** Every rule the coin breaks, with the numbers its explanation is filled from. */
export function judge(r: CoinRules, x: Run = run(r)): CoinMistake[] {
  const t = TIMES[r.time];
  const out: CoinMistake[] = [];
  const share = x.wasted / RUN;
  const size = SIZES[r.size];
  if (share > WASTE_MAX) out.push({ rule: "tooFast", v: { t, news: Math.round(newsTime(size) * 10) / 10, p: Math.round(share * 100), size } });
  // More arrive per block time than the blocks carry, so the line only grows; or it is just very long.
  const fit = Math.floor(size * (1 - waste(r)));
  if (x.stopAt === null && (DEMAND * t > fit || x.wait > WAIT_MAX)) out.push({ rule: "jam", v: { a: Math.round(DEMAND * t), fit, w: Math.round(x.wait / 60) } });
  if (!x.capped) out.push({ rule: "endless", v: { reward: r.reward, n: x.longRun, long: LONG } });
  if (x.stopAt !== null) out.push({ rule: "noPay", v: { a: x.stopAt } });
  if (r.pos && r.founder > 33) out.push({ rule: "founderStake", v: { f: r.founder } });
  if (!r.pos && r.founder >= 50) out.push({ rule: "founderRich", v: { f: r.founder } });
  return out;
}

export type CoinEntry = { n: number; rules: CoinRules; mistakes: CoinMistake[] };
export type LiveCoin = {
  name: string;
  rules: CoinRules;
  /** The rules as launched last: the results show these, not the ones being changed. */
  launched: CoinRules | null;
  log: CoinEntry[];
  learned: CoinRule[];
  broken: Partial<Record<CoinRule, number>>;
};
const LOG_MAX = 8;
export const COIN_LAB_START: LiveCoin = {
  name: "",
  rules: { pos: false, time: 1, reward: 50, halving: 0, size: 1, founder: 0 },
  launched: null,
  log: [],
  learned: [],
  broken: {},
};

export function launch(s: LiveCoin): LiveCoin {
  const mistakes = judge(s.rules);
  const broken = { ...s.broken };
  mistakes.forEach((m) => (broken[m.rule] = (broken[m.rule] ?? 0) + 1));
  const learned = [...s.learned, ...RULES.filter((k) => !s.learned.includes(k) && mistakes.some((m) => m.rule === k))];
  const n = (s.log[0]?.n ?? 0) + 1;
  return { ...s, launched: s.rules, log: [{ n, rules: s.rules, mistakes }, ...s.log].slice(0, LOG_MAX), learned, broken };
}
