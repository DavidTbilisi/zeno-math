// Sign a transaction: each wallet has an RSA key pair small enough to see (n = p·q of two two-digit primes). A payment's
// hash is its SHA-256 taken mod the sender's n; the signature is s = h^d mod n with the private d, and the network checks
// s^e mod n = h with the public (n, e). Change the payment after signing and h changes; sign with another wallet's key
// and the check fails. With n this small a signature can be found by trying every s, which real 2048-bit keys rule out.
import { txText, type Tx } from "./blockchain";
import type { GameBase } from "./ladder";
import { sha256 } from "./sha256";

export type Who = "Ana" | "Beka";
export const WALLETS: readonly Who[] = ["Ana", "Beka"];
/** p·q = n; e·d ≡ 1 mod (p−1)(q−1). */
export const KEYS: Record<Who, { p: number; q: number; n: number; e: number; d: number }> = {
  Ana: { p: 61, q: 53, n: 3233, e: 17, d: 2753 },
  Beka: { p: 47, q: 59, n: 2773, e: 17, d: 157 },
};
export const other = (w: Who): Who => (w === "Ana" ? "Beka" : "Ana");

export function modPow(b: number, e: number, m: number): number {
  let r = 1;
  b %= m;
  for (; e > 0; e = Math.floor(e / 2)) {
    if (e % 2) r = (r * b) % m;
    b = (b * b) % m;
  }
  return r;
}
/** The payment's hash as a number below n: the first 8 hex digits of its SHA-256, mod n. */
export const hashNum = (t: Tx, n: number) => parseInt(sha256(txText(t)).slice(0, 8), 16) % n;
/** Signed with `by`'s private key: the hash mod `by`'s n, to the power d. */
export const signWith = (t: Tx, by: Who) => modPow(hashNum(t, KEYS[by].n), KEYS[by].d, KEYS[by].n);
/** What the network computes with the sender's public key, and the hash it must equal. */
export function check(t: Tx, s: number): { got: number; want: number; ok: boolean } {
  const k = KEYS[t.from as Who] ?? KEYS.Ana;
  const got = modPow(s, k.e, k.n);
  const want = hashNum(t, k.n);
  return { got, want, ok: got === want };
}

export type Sig = { by: Who | "guess"; s: number };
export type Signed = { tx: Tx; s: number; put: "chain" | "bin" | null };

export type SignPuzzle =
  | { goal: "pay"; tx: Tx }
  | { goal: "sort"; inbox: readonly Signed[] }
  | { goal: "forge"; tx: Tx };
const ab = (amount: number): Tx => ({ from: "Ana", to: "Beka", amount });
export const SIGN_LADDER: readonly SignPuzzle[] = [
  { goal: "pay", tx: ab(3) },
  {
    goal: "sort",
    inbox: [
      { tx: ab(2), s: signWith(ab(2), "Ana"), put: null },
      // Ana signed 5 coins to Gio; someone made it 50 on the way.
      { tx: { from: "Ana", to: "Gio", amount: 50 }, s: signWith({ from: "Ana", to: "Gio", amount: 5 }, "Ana"), put: null },
      // Beka wrote Ana's payment to himself and signed it with his own key.
      { tx: ab(9), s: signWith(ab(9), "Beka"), put: null },
      { tx: { from: "Beka", to: "Nino", amount: 1 }, s: signWith({ from: "Beka", to: "Nino", amount: 1 }, "Beka"), put: null },
    ],
  },
  { goal: "forge", tx: ab(8) },
];

export const SIGN_NOTICES = ["tamper", "wrongKey", "brute"] as const;
export type SignNotice = (typeof SIGN_NOTICES)[number];

export type LiveSign = GameBase<SignNotice> & {
  mode: "puzzle" | "free";
  coins: Record<Who, number>;
  tx: Tx;
  sig: Sig | null;
  inbox: Signed[];
  /** Which payments of the inbox have been checked with the sender's public key. */
  checked: number[];
  /** Signatures guessed so far (forge). */
  tries: number;
  misses: number;
  done: boolean;
};
export const signPuzzleOf = (s: Pick<LiveSign, "mode" | "stage">) => (s.mode === "puzzle" ? SIGN_LADDER[s.stage] ?? null : null);
export function signStart(p: SignPuzzle | null): Omit<LiveSign, "mode" | "stage" | "said"> {
  const base = { coins: { Ana: 10, Beka: 3 }, inbox: [] as Signed[], checked: [] as number[], tries: 0, misses: 0, done: false };
  if (p?.goal === "sort") return { ...base, tx: ab(0), sig: null, inbox: p.inbox.map((x) => ({ ...x })) };
  if (p?.goal === "forge") return { ...base, tx: p.tx, sig: { by: "guess", s: 0 } };
  return { ...base, tx: ab(0), sig: null };
}
export const SIGN_START: LiveSign = { mode: "puzzle", stage: 0, said: null, ...signStart(SIGN_LADDER[0]) };

/** A coin from `from`'s wallet into the payment (a new payment from them if it was the other way or empty). */
export function addCoin(s: LiveSign, from: Who): LiveSign {
  const fresh = s.tx.from !== from || s.tx.amount === 0;
  const amount = fresh ? 1 : s.tx.amount + 1;
  if (amount > s.coins[from]) return s;
  return { ...s, tx: { from, to: other(from), amount }, sig: fresh ? null : s.sig };
}
/** A coin taken back out of the payment. The signature stays, made for the old amount. */
export const takeCoin = (s: LiveSign): LiveSign => (s.tx.amount > 0 ? { ...s, tx: { ...s.tx, amount: s.tx.amount - 1 } } : s);
export const sign = (s: LiveSign, by: Who): LiveSign => ({ ...s, sig: { by, s: signWith(s.tx, by) } });

/** Why the network refuses the payment, or null when it takes it. */
export function refusal(s: Pick<LiveSign, "tx" | "sig" | "coins">): "empty" | "unsigned" | "badSig" | "broke" | null {
  if (s.tx.amount <= 0) return "empty";
  if (!s.sig) return "unsigned";
  if (!check(s.tx, s.sig.s).ok) return "badSig";
  if ((s.coins[s.tx.from as Who] ?? 0) < s.tx.amount) return "broke";
  return null;
}
/** The payment taken: coins move, and the next payment starts empty. */
export function accept(s: LiveSign): LiveSign {
  const { from, to, amount } = s.tx;
  const coins = { ...s.coins, [from]: s.coins[from as Who] - amount, [to]: (s.coins[to as Who] ?? 0) + amount } as Record<Who, number>;
  return { ...s, coins, tx: { from, to, amount: 0 }, sig: null };
}

/** Forging: the next `most` guesses of s, stopping at one that passes the check. */
export function guess(s: LiveSign, most: number): LiveSign {
  if (!s.sig || check(s.tx, s.sig.s).ok) return s;
  let g = s.sig.s;
  let k = 0;
  while (k < most && !check(s.tx, g).ok) {
    g = (g + 1) % KEYS[s.tx.from as Who].n;
    k++;
  }
  return { ...s, sig: { by: "guess", s: g }, tries: s.tries + k };
}
export const guessRoom = (s: LiveSign) => (s.sig && !check(s.tx, s.sig.s).ok ? KEYS[s.tx.from as Who].n : 0);

/** Sorting the inbox: right when a payment that passes the check goes on the chain and one that fails goes in the bin. */
export const rightPlace = (x: Signed) => (check(x.tx, x.s).ok ? "chain" : "bin");
export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
