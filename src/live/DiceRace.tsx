// Dice race, mining for little ones: the notebook's pages on top, then you and three animals with three dice each. Roll
// taps one roll for everyone; three the same writes the next page. "I found it!" with dice that don't match is checked
// by everyone in one look and refused.
import { DICE_START, MAX_PAGES, PLAYERS, allSame, claim, roll } from "../math/diceRace";
import { GREEN, MUTED, Pill } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 450;
const DIE = 52;
const ROW = 64;
const TOP = 126;
const PIPS: readonly (readonly [number, number])[][] = [
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
];

function Die({ x, y, face, size, tone }: { x: number; y: number; face: number; size: number; tone: string }) {
  const r = size * 0.09;
  return (
    <g data-face={face + 1}>
      <rect x={x} y={y} width={size} height={size} rx={size * 0.18} fill="#fff" stroke={tone} strokeWidth={tone === GREEN ? 3.5 : 2} />
      {PIPS[face].map(([a, b], i) => <circle key={i} cx={x + size / 2 + a * size * 0.27} cy={y + size / 2 + b * size * 0.27} r={r} fill={INK} />)}
    </g>
  );
}

export function DiceRace({ state: d, set, w: words, svgRef }: PieceProps<"diceRace">) {
  const w = words.diceRace;
  const s = d.said;
  const said = s ? fill(w.said[s.key], { who: s.who ?? "", n: s.n ?? 0, a: s.a ?? "" }) : w.hint;
  const tone = !s ? "info" : s.key === "badClaim" ? "wrong" : s.key === "theyWon" ? "info" : s.key === "close" ? "near" : "ok";
  const PW = 124;
  const px0 = (W - MAX_PAGES * PW - (MAX_PAGES - 1) * 8) / 2;

  return (
    <>
      <p className="live-said geo-prompt">{w.ask}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <text x={px0} y={16} fontSize={13} fill={MUTED}>{w.notebook}</text>
        {Array.from({ length: MAX_PAGES }, (_, k) => {
          const x = px0 + k * (PW + 8);
          const p = d.pages[k];
          return (
            <g key={k} data-page={k + 1} data-by={p?.by ?? ""}>
              <rect x={x} y={24} width={PW} height={70} rx={8} fill={p ? "#fffdf5" : "#f8f9fa"} stroke={p ? "#d9c89e" : "#e9ecef"} strokeDasharray={p ? undefined : "5 4"} />
              {p ? (
                <>
                  <text x={x + 10} y={50} fontSize={15} fontWeight={700} fill={INK}>{fill(w.page, { n: k + 1 })}</text>
                  <text x={x + PW - 10} y={52} fontSize={22} textAnchor="end">{p.by}</text>
                  {[0, 1, 2].map((j) => <Die key={j} x={x + 10 + j * 22} y={62} face={p.face} size={18} tone={GREEN} />)}
                  <text x={x + PW - 10} y={76} fontSize={11} textAnchor="end" fill={MUTED}>{fill(w.rolls, { n: p.rolls })}</text>
                </>
              ) : <text x={x + PW / 2} y={64} fontSize={13} textAnchor="middle" fill={MUTED}>{fill(w.page, { n: k + 1 })}</text>}
            </g>
          );
        })}
        {PLAYERS.map((who, k) => {
          const y = TOP + k * ROW;
          const dice = d.dice[k];
          const same = allSame(dice) && d.said?.who === who;
          const won = d.pages.filter((p) => p.by === who).length;
          return (
            <g key={who} data-player={who} data-won={won}>
              <rect x={120} y={y - 6} width={480} height={ROW - 6} rx={12} fill={k === 0 ? "#e7f5ff" : "#f8f9fa"} />
              <text x={150} y={y + 34} fontSize={34} textAnchor="middle">{who}</text>
              <text x={190} y={y + 32} fontSize={14} fill={INK} fontWeight={k === 0 ? 700 : 400}>{k === 0 ? w.you : ""}</text>
              {dice.map((f, j) => <Die key={j} x={260 + j * (DIE + 14)} y={y} face={f} size={DIE - 6} tone={same ? GREEN : "#adb5bd"} />)}
              <text x={584} y={y + 32} fontSize={16} textAnchor="end" fill={INK}>{`📄 × ${won}`}</text>
            </g>
          );
        })}
        <Pill x={W / 2 - 200} y={TOP + 4 * ROW + 10} w={190} h={40} size={18} text={`🎲 ${w.roll}`} strong onTap={() => set(roll(d))} />
        <Pill x={W / 2 + 10} y={TOP + 4 * ROW + 10} w={190} h={40} size={16} text={`📣 ${w.claim}`} onTap={() => set(claim(d))} />
        <text x={24} y={TOP + 4 * ROW + 36} fontSize={13} fill={MUTED} data-rolls={d.rolls}>{fill(w.thisRound, { n: d.rolls })}</text>
        <Pill x={W - 132} y={TOP + 4 * ROW + 16} w={120} h={28} size={12} text={`↺ ${w.again}`} onTap={() => set(DICE_START)} />
      </svg>
      <p className={`live-said ${tone}`} role="status" style={{ fontSize: 17, maxWidth: W, margin: "6px auto 0" }} data-said={s?.key ?? ""}>{said}</p>
    </>
  );
}
