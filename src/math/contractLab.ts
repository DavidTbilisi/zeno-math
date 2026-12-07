// Smart contracts: a class trip fund that lives on the chain. Its code is a few lines the player writes: what deposit,
// withdraw, close and vote do, which checks they make, in what order. Once deployed the code cannot change, and
// anyone may call it, the fox too. Every call runs line by line and is all or nothing: a failed "need" undoes the
// whole call. A missing check or a payment sent before the balance is lowered lets the fox take coins that are not
// his: each such call breaks a rule and goes into the rulebook.

export const PEOPLE = ["Ana", "Beka", "Gio", "You", "Fox"] as const;
export type Who = (typeof PEOPLE)[number];
export const FNS = ["deposit", "withdraw", "close", "vote"] as const;
export type Fn = (typeof FNS)[number];
/** The three lines of withdraw, in the order the player put them. */
export type Step = "check" | "lower" | "pay";
export type Code = { withdrawCheck: boolean; order: Step[]; closeCheck: boolean; voteCheck: boolean };
export type Toggle = "withdrawCheck" | "closeCheck" | "voteCheck";

export type Fund = { wallet: Record<Who, number>; bal: Record<Who, number>; held: number; voted: Who[] };
/** The owner: whoever deployed the contract. */
export const OWNER: Who = "You";
/** Yes votes that send the fund to the trip plan (Fox Travel's). */
export const VOTES_NEEDED = 3;
/** How deep the fox's wallet calls back into withdraw before it stops. */
const DEPTH = 20;

export const RULES = ["noCheck", "payFirst", "noOwner", "doubleVote", "lateFix"] as const;
export type ContractRule = (typeof RULES)[number];
export type ContractMistake = { rule: ContractRule; v: Record<string, number | string> };

/** One line of a call as it ran: its words' key, whether it passed, and the numbers for its words. */
export type TraceLine = { key: string; ok: boolean; v: Record<string, number | string> };
export type Call = { by: Who; fn: Fn; x: number };
export type Ran = { fund: Fund; ok: boolean; trace: TraceLine[]; mistakes: ContractMistake[] };

// The classic first contract: checks the balance, but sends before lowering it, and anyone may close it.
export const CODE_START: Code = { withdrawCheck: true, order: ["check", "pay", "lower"], closeCheck: false, voteCheck: true };

/** The fund right after deploying: the class has put their trip money in, the fox a little. */
export function startFund(): Fund {
  const bal: Record<Who, number> = { Ana: 10, Beka: 10, Gio: 10, You: 0, Fox: 2 };
  return { wallet: { Ana: 10, Beka: 10, Gio: 10, You: 20, Fox: 3 }, bal, held: 32, voted: [] };
}

const copy = (f: Fund): Fund => ({ wallet: { ...f.wallet }, bal: { ...f.bal }, held: f.held, voted: [...f.voted] });

/** withdraw(x) line by line; false when a line stops it. The fox's wallet is a contract that calls withdraw again. */
function withdraw(c: Code, f: Fund, by: Who, x: number, depth: number, t: TraceLine[]): boolean {
  for (const step of c.order) {
    if (step === "check") {
      if (!c.withdrawCheck) continue;
      const ok = f.bal[by] >= x;
      t.push({ key: "check", ok, v: { who: by, have: f.bal[by], x } });
      if (!ok) return false;
    } else if (step === "lower") {
      f.bal[by] -= x;
      t.push({ key: "lower", ok: true, v: { who: by, now: f.bal[by] } });
    } else {
      if (f.held < x) {
        t.push({ key: "empty", ok: false, v: { held: f.held, x } });
        return false;
      }
      f.held -= x;
      f.wallet[by] += x;
      t.push({ key: "pay", ok: true, v: { who: by, x } });
      if (by === "Fox" && depth < DEPTH) {
        t.push({ key: "reenter", ok: true, v: {} });
        // The inner call fails on its own: only its changes are undone, the outer call goes on.
        const before = copy(f);
        if (!withdraw(c, f, by, x, depth + 1, t)) Object.assign(f, before);
      }
    }
  }
  return true;
}

/** Runs one call. A failed line undoes the whole call; a call that takes what is not the caller's breaks a rule. */
export function runCall(c: Code, fund: Fund, call: Call): Ran {
  const f = copy(fund);
  const t: TraceLine[] = [];
  const { by, fn, x } = call;
  let ok = true;
  if (fn === "deposit") {
    ok = f.wallet[by] >= x && x > 0;
    if (!ok) t.push({ key: "noCoins", ok, v: { who: by, have: f.wallet[by], x } });
    else {
      f.wallet[by] -= x;
      f.bal[by] += x;
      f.held += x;
      t.push({ key: "add", ok, v: { who: by, x, now: f.bal[by] } });
    }
  } else if (fn === "withdraw") {
    ok = x > 0 && withdraw(c, f, by, x, 0, t);
  } else if (fn === "close") {
    if (c.closeCheck) {
      ok = by === OWNER;
      t.push({ key: "owner", ok, v: { who: by } });
    }
    if (ok) {
      const n = f.held;
      f.wallet[by] += n;
      f.held = 0;
      PEOPLE.forEach((p) => (f.bal[p] = 0));
      t.push({ key: "sendAll", ok, v: { who: by, n } });
    }
  } else {
    if (c.voteCheck) {
      ok = !f.voted.includes(by);
      t.push({ key: "notVoted", ok, v: { who: by } });
    }
    if (ok) {
      f.voted.push(by);
      t.push({ key: "count", ok, v: { n: f.voted.length } });
      if (f.voted.length === VOTES_NEEDED) {
        const n = f.held;
        f.wallet.Fox += n;
        f.held = 0;
        PEOPLE.forEach((p) => (f.bal[p] = 0));
        t.push({ key: "payPlan", ok, v: { n } });
      }
    }
  }
  if (!ok) {
    t.push({ key: "reverted", ok: false, v: {} });
    return { fund, ok, trace: t, mistakes: [] };
  }
  return { fund: f, ok, trace: t, mistakes: judge(c, fund, f, call, t) };
}

/** The rules a call that went through broke, read from what it did. */
function judge(c: Code, before: Fund, after: Fund, call: Call, t: TraceLine[]): ContractMistake[] {
  const { by, fn } = call;
  const took = after.wallet[by] - before.wallet[by];
  if (fn === "withdraw" && took > before.bal[by]) {
    const times = t.filter((l) => l.key === "pay").length;
    // With no balance check the fox needs no trick at all: that is the first thing to fix.
    return c.withdrawCheck && times > 1
      ? [{ rule: "payFirst", v: { who: by, had: before.bal[by], took, times } }]
      : [{ rule: "noCheck", v: { who: by, had: before.bal[by], took } }];
  }
  if (fn === "close" && by !== OWNER && took > 0) return [{ rule: "noOwner", v: { who: by, took } }];
  if (fn === "vote" && before.voted.includes(by)) {
    const n = after.voted.filter((p) => p === by).length;
    return [{ rule: "doubleVote", v: { who: by, n, took: Math.max(0, after.wallet.Fox - before.wallet.Fox) } }];
  }
  return [];
}

/** What the fox tries, in turn, on a freshly deployed fund. */
export const ATTACK: Call[] = [
  { by: "Fox", fn: "close", x: 0 },
  { by: "Fox", fn: "withdraw", x: 10 },
  { by: "Fox", fn: "withdraw", x: 2 },
  { by: "Fox", fn: "vote", x: 0 },
  { by: "Fox", fn: "vote", x: 0 },
  { by: "Fox", fn: "vote", x: 0 },
];

// ---- the piece's state --------------------------------------------------------------------------------------------------

export type ContractEntry =
  | { n: number; kind: "call"; call: Call; ok: boolean; mistakes: ContractMistake[] }
  | { n: number; kind: "attack"; worked: number; took: number; mistakes: ContractMistake[] }
  | { n: number; kind: "deploy"; version: number; mistakes: ContractMistake[] }
  | { n: number; kind: "lateFix"; mistakes: ContractMistake[] };
export type LiveContract = {
  code: Code;
  /** The version on the chain, or 0 while the code is still being written. */
  deployed: number;
  versions: number;
  fund: Fund;
  caller: Who;
  fn: Fn;
  x: number;
  /** The last call's lines, to show how it ran. */
  trace: TraceLine[];
  log: ContractEntry[];
  learned: ContractRule[];
  broken: Partial<Record<ContractRule, number>>;
};
const LOG_MAX = 8;
export const CONTRACT_START: LiveContract = {
  code: CODE_START,
  deployed: 0,
  versions: 0,
  fund: startFund(),
  caller: "You",
  fn: "deposit",
  x: 5,
  trace: [],
  log: [],
  learned: [],
  broken: {},
};

type Unnumbered = ContractEntry extends infer E ? (E extends ContractEntry ? Omit<E, "n"> : never) : never;

function logged(s: LiveContract, e: Unnumbered): LiveContract {
  const broken = { ...s.broken };
  e.mistakes.forEach((m) => (broken[m.rule] = (broken[m.rule] ?? 0) + 1));
  const learned = [...s.learned, ...RULES.filter((k) => !s.learned.includes(k) && e.mistakes.some((m) => m.rule === k))];
  const entry = { ...e, n: (s.log[0]?.n ?? 0) + 1 } as ContractEntry;
  return { ...s, log: [entry, ...s.log].slice(0, LOG_MAX), learned, broken };
}

/** Changing the code: only before it is deployed. After, the chain refuses, and that is a lesson. */
function edit(s: LiveContract, code: Code): LiveContract {
  if (s.deployed) return logged(s, { kind: "lateFix", mistakes: [{ rule: "lateFix", v: { v: s.deployed } }] });
  return { ...s, code };
}
export const toggle = (s: LiveContract, k: Toggle) => edit(s, { ...s.code, [k]: !s.code[k] });
/** Moves withdraw's line k one place up. */
export function moveUp(s: LiveContract, k: number): LiveContract {
  if (k <= 0) return s;
  const order = [...s.code.order];
  [order[k - 1], order[k]] = [order[k], order[k - 1]];
  return edit(s, { ...s.code, order });
}

export function deploy(s: LiveContract): LiveContract {
  const version = s.versions + 1;
  return logged({ ...s, deployed: version, versions: version, fund: startFund(), trace: [] }, { kind: "deploy", version, mistakes: [] });
}
/** Back to writing code: the deployed contract stays on the chain, a new one gets a new address. */
export const newVersion = (s: LiveContract): LiveContract => ({ ...s, deployed: 0, trace: [] });

export function send(s: LiveContract): LiveContract {
  if (!s.deployed) return s;
  const call = { by: s.caller, fn: s.fn, x: s.fn === "deposit" || s.fn === "withdraw" ? s.x : 0 };
  const r = runCall(s.code, s.fund, call);
  return logged({ ...s, fund: r.fund, trace: r.trace }, { kind: "call", call, ok: r.ok, mistakes: r.mistakes });
}

export function attack(s: LiveContract): LiveContract {
  if (!s.deployed) return s;
  let fund = s.fund;
  let worked = 0;
  let trace: TraceLine[] = [];
  const mistakes: ContractMistake[] = [];
  for (const call of ATTACK) {
    const r = runCall(s.code, fund, call);
    fund = r.fund;
    if (r.mistakes.length) {
      worked++;
      // One lesson per rule, with the numbers of the call that took the most.
      for (const m of r.mistakes) {
        const k = mistakes.findIndex((o) => o.rule === m.rule);
        if (k === -1) mistakes.push(m);
        else if (Number(m.v.took) > Number(mistakes[k].v.took)) mistakes[k] = m;
      }
      if (!trace.length) trace = r.trace;
    }
  }
  const took = fund.wallet.Fox - s.fund.wallet.Fox;
  return logged({ ...s, fund, trace }, { kind: "attack", worked, took, mistakes });
}
