// The lines of a proof as a picture: for the question (shuffled, lettered or numbered) and for its worked solution
// (in order, with the line that doesn't belong struck out, the reason under a marked line, or the first wrong line).
import { textLen, wrap } from "./chart";

/** How a line is drawn: plain, marked (asked about), right (in its place), out (doesn't belong) or wrong (the flaw). */
export type RowTone = "plain" | "mark" | "right" | "out" | "wrong";
export type ProofRow = { tag: string; text: string; tone?: RowTone; note?: string };
export type ProofSolution = { claim: string; rows: ProofRow[]; steps: string[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The picture is scaled to fit the card, so a wide one shrinks its text to a few pixels on a phone. Kept narrow, with
// the lines wrapped, it stays readable there and is no bigger than the rest of the question on a computer.
const W = 300;
const ROW = 21;
const GAP = 6;
const CHARS = 32;
// A rough width of a 16 px letter, for the line that strikes text out.
const LETTER = 8.4;
const FONT = `font-family="Arial, Helvetica, sans-serif"`;
const BG: Partial<Record<RowTone, string>> = { mark: "#fff3bf", right: "#ebfbee", wrong: "#ffe3e3" };
const TAG: Record<RowTone, string> = { plain: "#1971c2", mark: "#1971c2", right: "#2f9e44", out: "#868e96", wrong: "#e03131" };

/** The claim and the lines under it, each with its letter or number in front, `w` wide and `h` high. */
export function proofRows(claim: string, rows: ProofRow[]): { body: string; w: number; h: number } {
  const head = wrap(claim, 36);
  let y = head.length * ROW + 4;
  const parts = rows.map((row) => {
    const tone = row.tone ?? "plain";
    const text = wrap(row.text, CHARS);
    const note = row.note ? wrap(row.note, CHARS) : [];
    const top = y;
    const h = (text.length + note.length) * ROW + 4;
    y += h + GAP - 4;
    const bg = BG[tone] ? `<rect x="0" y="${top}" width="${W}" height="${h}" rx="4" fill="${BG[tone]}"/>` : "";
    const ink = tone === "out" ? "#868e96" : "#1e1e1e";
    const lines = text
      .map((p, j) => {
        const base = top + 17 + j * ROW;
        const strike = tone === "out" ? `<line x1="30" y1="${base - 6}" x2="${Math.min(W - 4, 34 + textLen(p) * LETTER)}" y2="${base - 6}" stroke="#e03131" stroke-width="1.5"/>` : "";
        return `<text x="32" y="${base}" ${FONT} font-size="16" fill="${ink}">${esc(p)}</text>${strike}`;
      })
      .join("");
    const notes = note
      .map((p, j) => `<text x="32" y="${top + 17 + (text.length + j) * ROW}" ${FONT} font-size="15" font-style="italic" fill="#2f9e44">${esc(p)}</text>`)
      .join("");
    return `${bg}<text x="6" y="${top + 17}" ${FONT} font-size="16" font-weight="700" fill="${TAG[tone]}">${esc(row.tag)}</text>${lines}${notes}`;
  });
  const claimSvg = head.map((p, j) => `<text x="6" y="${15 + j * ROW}" ${FONT} font-size="15" font-style="italic" fill="#495057">${esc(p)}</text>`).join("");
  return { body: claimSvg + parts.join(""), w: W, h: y };
}

/**
 * The worked solution: the proof drawn as it should be, with the working beneath. Each step is drawn at its own size
 * and shrunk only to the picture's width (the practice steps are drawn wide, which would shrink the proof on a phone).
 */
export function renderProof(spec: ProofSolution, steps: { svg: string; width: number; height: number }[]) {
  const pic = proofRows(spec.claim, spec.rows);
  const w = pic.w + 20;
  let y = pic.h + 20;
  const below = steps
    .map((st) => {
      const k = Math.min(1, (w - 20) / st.width);
      // Kept as an svg of its own: MathJax's drawing needs its viewBox. Only its place and size change.
      const g = st.svg.replace(/^<svg/, `<svg x="${(w - st.width * k) / 2}" y="${y}"`).replace(/ width="[\d.]+"/, ` width="${st.width * k}"`).replace(/ height="[\d.]+(ex)?"/, ` height="${st.height * k}"`);
      y += st.height * k + 12;
      return g;
    })
    .join("");
  const h = Math.ceil(y);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/><g transform="translate(10 10)">${pic.body}</g>${below}</svg>`,
    width: w,
    height: h,
  };
}
