// Secret stamps, signatures for little ones: every friend owns a stamp only they have (a shape in a colour). Notes
// arrive saying who gives whom what, each with a stamp; compare it with the stamp book and say real or fake. The fox
// forges some: a different shape, a different colour, or a star with one point too few.

export type Shape = "star5" | "star4" | "circle" | "square" | "triangle";
export type Stamp = { shape: Shape; color: string };
export const STAMP_BOOK: Readonly<Record<string, Stamp>> = {
  "🦁": { shape: "star5", color: "#e03131" },
  "🐻": { shape: "circle", color: "#1971c2" },
  "🐰": { shape: "square", color: "#2f9e44" },
  "🐸": { shape: "triangle", color: "#9c36b5" },
};
export type Diff = "shape" | "color" | "points";
export type Note = { from: string; to: string; gift: string; n: number; stamp: Stamp; diff?: Diff };

const real = (from: string, to: string, gift: string, n: number): Note => ({ from, to, gift, n, stamp: STAMP_BOOK[from] });
export const NOTES: readonly Note[] = [
  { ...real("🦁", "🦊", "🍬", 5), stamp: { shape: "circle", color: "#e03131" }, diff: "shape" },
  real("🐻", "🐰", "⭐", 2),
  { ...real("🐰", "🦊", "🍎", 3), stamp: { shape: "triangle", color: "#2f9e44" }, diff: "shape" },
  real("🐸", "🦊", "🍬", 1),
  real("🦁", "🐸", "⭐", 2),
  { ...real("🐻", "🦊", "🍬", 4), stamp: { shape: "circle", color: "#f08c00" }, diff: "color" },
  real("🐰", "🐻", "🍎", 1),
  { ...real("🦁", "🦊", "🍬", 9), stamp: { shape: "star4", color: "#e03131" }, diff: "points" },
];
export const isFake = (n: Note) => !!n.diff;

export type StampSaid = "realOk" | "fakeCaught" | "fakeMissed" | "realRefused";
export type LiveStampCheck = { at: number; right: number; said: { key: StampSaid; note: number } | null };
export const STAMP_START: LiveStampCheck = { at: 0, right: 0, said: null };

/** Your answer on the note in front of you: fake or real. Right or wrong, the next note comes. */
export function answer(s: LiveStampCheck, fake: boolean): LiveStampCheck {
  const note = NOTES[s.at];
  if (!note) return s;
  const ok = fake === isFake(note);
  const key: StampSaid = isFake(note) ? (fake ? "fakeCaught" : "fakeMissed") : fake ? "realRefused" : "realOk";
  return { at: s.at + 1, right: s.right + (ok ? 1 : 0), said: { key, note: s.at } };
}
