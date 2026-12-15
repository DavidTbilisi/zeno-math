// Practice: How the result changes, a sum or a difference whose numbers are made bigger or smaller: does the result
// go up or down, and by how much? The numbers themselves are never given, only the changes, so the answer comes from
// reasoning: in a + b both changes push the sum their own way; in a − b a bigger b makes the difference smaller. Easy:
// whole numbers, one number sometimes left as it is. Medium: fractions and mixed numbers. Hard: decimals. The two
// changes added whatever their direction, and b's change taken the same way as a's in a difference, are the slips.
import { fill } from "../chart";
import type { Frac } from "../fraction";
import type { MistakeId } from "../mistakes";
import { pickText } from "../mulDivKit";
import { fr, tidy } from "../practiceKit";
import type { Gen } from "../practiceTypes";
import { mixed, shown } from "./fractionStories";

const gen: Gen = (r, L, w) => {
  const W = w.resultChange;
  /** How much a number changes by: a whole number, a fraction or mixed number, or a decimal. */
  const amount = (): Frac => (L === 1 ? fr(r.pick([5, 10, 15, 20, 25, 35, 45, 60, 75, 105])) : L === 2 ? mixed(r, 0, 3, [2, 3, 4, 5, 6, 10]).f : fr(r.next() < 0.3 ? r.int(1, 39) * 5 : r.int(1, 49) * 10, 100));
  const txt = (f: Frac) => (L === 3 ? tidy(f.n / f.d) : shown(f).txt);
  const tex = (f: Frac) => (L === 3 ? tidy(f.n / f.d) : shown(f).tex);
  const sign = (f: Frac) => (f.n < 0 ? "-" : "+");

  const a = amount();
  let b = amount();
  while (b.sub(a).isZero()) b = amount();
  const isSum = r.next() < 0.5;
  // With whole numbers one of the two is sometimes left as it is: the first thing to see is which way each one pushes.
  const kept = L === 1 && r.next() < 0.35 ? r.pick(["a", "b"] as const) : null;
  const da = kept === "a" ? fr(0) : r.next() < 0.6 ? a : a.neg();
  const db = kept === "b" ? fr(0) : r.next() < 0.5 ? b : b.neg();
  const net = isSum ? da.add(db) : da.sub(db);

  const option = (f: Frac) => fill(f.n > 0 ? W.grows : W.shrinks, { x: txt(f.abs()) });
  const right = option(net);
  // The slip: in a sum the two sizes added though the changes pull apart; in a difference b's change taken as a's is.
  const slip: [MistakeId, Frac] | null = isSum ? (!kept && da.n > 0 !== db.n > 0 ? ["changesJustAdded", da.n > 0 ? a.add(b) : a.add(b).neg()] : null) : db.isZero() ? null : ["subtrahendSameWay", da.add(db)];
  const slips = slip ? [{ text: option(slip[1]), id: slip[0], vars: { v: right } }] : [];
  const sizes = kept ? [kept === "a" ? b : a] : [a.add(b), a.sub(b).abs()];
  const taken = [right, ...slips.map((s) => s.text)];
  const others = [...sizes.flatMap((s) => [option(s), option(s.neg())]), ...(kept ? [W.same] : [])].filter((o) => !taken.includes(o));

  const said = (d: Frac) => (d.isZero() ? W.kept : fill(d.n > 0 ? W.up : W.down, { x: txt(d.abs()) }));
  const part = (letter: string, d: Frac) => (d.isZero() ? letter : `\\left(${letter} ${sign(d)} ${tex(d.abs())}\\right)`);
  const op = isSum ? "+" : "-";
  // After the brackets are opened b's change keeps its sign in a sum and turns round in a difference.
  const opened = [da, isSum ? db : db.neg()].filter((d) => !d.isZero()).map((d) => `${sign(d)} ${tex(d.abs())}`).join(" ");
  const total = `a ${op} b ${sign(net)} ${tex(net.abs())}`;
  const first = `${part("a", da)} ${op} ${part("b", db)} = a ${op} b ${opened}`;
  return pickText(r, fill(isSum ? W.sum : W.difference, { a: said(da), b: said(db) }), right, slips, others, { steps: first.endsWith(total) ? [first] : [first, `= ${total}`] });
};

export default gen;
