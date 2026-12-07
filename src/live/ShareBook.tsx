// Everyone's notebook, blockchain for little ones: five animals, each with a copy of the same notebook of gifts. Tap
// an animal to give it your candy (every copy writes it down); tap a gift in one notebook to change that copy only;
// Compare lets the animals vote line by line, and more than half wins.
import type { KeyboardEvent } from "react";
import { BOOK_START, ME, MAX_LINES, OWNERS, compare, give, myCandy, scribble } from "../math/shareBook";
import { MUTED, Pill, RED, keyTap } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 390;
const BW = 132;
const GAP = 10;
const X0 = (W - 5 * BW - 4 * GAP) / 2;
const TOP = 112;
const LH = 30;

export function ShareBook({ state: d, set, w: words, svgRef }: PieceProps<"shareBook">) {
  const w = words.shareBook;
  const candy = myCandy(d.lines);
  const s = d.said;
  const said = s ? fill(w.said[s.key], { who: s.who ?? "", to: s.to ?? "", first: s.first ?? "", gift: s.gift ?? "", n: s.n ?? 0 }) : w.hint;
  const tone = !s ? "info" : s.key === "spentTwice" || s.key === "cheatWon" || s.key === "noMajority" ? "wrong" : "ok";

  return (
    <>
      <p className="live-said geo-prompt">{w.ask}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <text x={W / 2} y={26} fontSize={18} fontWeight={700} textAnchor="middle" fill={INK} data-candy={candy}>{fill(w.youHave, { me: ME, n: candy })}</text>
        {OWNERS.map((who, c) => {
          const x = X0 + c * (BW + GAP);
          const label = fill(w.giveLabel, { who });
          return (
            <g key={who} data-book={who}>
              <g data-give={who} role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }}
                onClick={() => set(give(d, who))} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => set(give(d, who)))}>
                <title>{label}</title>
                <circle cx={x + BW / 2} cy={66} r={26} fill="#fff9db" stroke="#f08c00" strokeWidth={2} />
                <text x={x + BW / 2} y={77} fontSize={30} textAnchor="middle">{who}</text>
                <text x={x + BW / 2 + 30} y={50} fontSize={14}>🍬</text>
              </g>
              <rect x={x} y={TOP - 14} width={BW} height={30 + MAX_LINES * LH} rx={10} fill="#fffdf5" stroke="#d9c89e" strokeWidth={1.5} />
              <text x={x + BW / 2} y={TOP + 4} fontSize={12} textAnchor="middle" fill={MUTED}>{fill(w.book, { who })}</text>
              {d.lines.map((l, i) => {
                const y = TOP + 14 + i * LH;
                const gift = d.copies[c][i];
                const odd = gift !== l.gift;
                const gl = fill(w.giftLabel, { who, from: l.from, to: l.to, gift });
                return (
                  <g key={i} data-line={`${c + 1}-${i + 1}`} data-gift={gift} opacity={l.void ? 0.55 : 1}>
                    <text x={x + 10} y={y + 20} fontSize={17}>{`${l.from}→${l.to}`}</text>
                    <g role="button" tabIndex={0} aria-label={gl} style={{ cursor: "pointer" }}
                      onClick={() => set(scribble(d, c, i))} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => set(scribble(d, c, i)))}>
                      <title>{gl}</title>
                      <rect x={x + BW - 42} y={y + 2} width={34} height={26} rx={6} fill={odd ? "#ffe8cc" : "#fff"} stroke={odd ? "#e8590c" : "#dee2e6"} />
                      <text x={x + BW - 25} y={y + 21} fontSize={17} textAnchor="middle">{gift}</text>
                    </g>
                    {l.void && <path d={`M${x + 6} ${y + 15}h${BW - 12}`} stroke={RED} strokeWidth={2.5} />}
                  </g>
                );
              })}
            </g>
          );
        })}
        <Pill x={W / 2 - 120} y={TOP + 32 + MAX_LINES * LH} w={240} h={36} size={16} text={`🔎 ${w.compare}`} strong onTap={() => set(compare(d))} />
        <Pill x={W - 132} y={TOP + 36 + MAX_LINES * LH} w={120} h={28} size={12} text={`↺ ${w.again}`} onTap={() => set(BOOK_START)} />
      </svg>
      <p className={`live-said ${tone}`} role="status" style={{ fontSize: 17, maxWidth: W, margin: "6px auto 0" }} data-said={s?.key ?? ""}>{said}</p>
    </>
  );
}
