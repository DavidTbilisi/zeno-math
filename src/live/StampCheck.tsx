// Secret stamps, signatures for little ones: the stamp book on top (every friend's real stamp), one note at a time
// under it with the stamp it carries, and Real / Fake to say which. Each answer is explained, the next note comes.
import { NOTES, STAMP_BOOK, STAMP_START, answer, isFake, type Stamp } from "../math/stampCheck";
import { GREEN, MUTED, Pill, RED } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 420;

function starPoints(cx: number, cy: number, r: number, n: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

/** A stamp: a ring with the owner's shape inside, both in the stamp's colour. */
export function StampMark({ cx, cy, r, stamp }: { cx: number; cy: number; r: number; stamp: Stamp }) {
  const { shape, color } = stamp;
  const s = r * 0.62;
  return (
    <g data-stamp-shape={shape} data-stamp-color={color}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={color} strokeWidth={r * 0.1} />
      {shape === "circle" && <circle cx={cx} cy={cy} r={s * 0.8} fill={color} />}
      {shape === "square" && <rect x={cx - s * 0.75} y={cy - s * 0.75} width={s * 1.5} height={s * 1.5} fill={color} />}
      {shape === "triangle" && <polygon points={`${cx},${cy - s} ${cx + s * 0.95},${cy + s * 0.7} ${cx - s * 0.95},${cy + s * 0.7}`} fill={color} />}
      {(shape === "star5" || shape === "star4") && <polygon points={starPoints(cx, cy, s * 1.1, shape === "star5" ? 5 : 4)} fill={color} />}
    </g>
  );
}

export function StampCheck({ state: d, set, w: words, svgRef }: PieceProps<"stampCheck">) {
  const w = words.stampCheck;
  const note = NOTES[d.at];
  const s = d.said;
  const was = s ? NOTES[s.note] : null;
  const said = s && was ? fill(w.said[s.key], { from: was.from, to: was.to, what: was.diff ? w.diffs[was.diff] : "" }) : w.hint;
  const tone = !s ? "info" : s.key === "realOk" || s.key === "fakeCaught" ? "ok" : "wrong";
  const owners = Object.keys(STAMP_BOOK);
  const bx0 = (W - owners.length * 150) / 2;

  return (
    <>
      <p className="live-said geo-prompt">{w.ask}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <text x={bx0} y={16} fontSize={13} fill={MUTED}>{w.book}</text>
        {owners.map((who, k) => (
          <g key={who} data-owner={who}>
            <rect x={bx0 + k * 150 + 4} y={24} width={142} height={70} rx={10} fill="#f8f9fa" stroke="#dee2e6" />
            <text x={bx0 + k * 150 + 44} y={70} fontSize={32} textAnchor="middle">{who}</text>
            <StampMark cx={bx0 + k * 150 + 108} cy={59} r={26} stamp={STAMP_BOOK[who]} />
          </g>
        ))}
        {note ? (
          <g data-note={d.at + 1} data-fake={isFake(note) ? "1" : "0"}>
            <rect x={170} y={116} width={380} height={196} rx={6} fill="#fffdf5" stroke="#d9c89e" strokeWidth={1.5} transform="rotate(-1.2 360 214)" />
            <text x={190} y={142} fontSize={12} fill={MUTED}>{fill(w.noteOf, { n: d.at + 1, all: NOTES.length })}</text>
            <text x={300} y={200} fontSize={44} textAnchor="middle">{`${note.from} ➜ ${note.to}`}</text>
            <text x={300} y={262} fontSize={34} textAnchor="middle">{`${note.gift} × ${note.n}`}</text>
            <StampMark cx={476} cy={240} r={44} stamp={note.stamp} />
            <text x={476} y={300} fontSize={11} textAnchor="middle" fill={MUTED}>{fill(w.stampOf, { who: note.from })}</text>
          </g>
        ) : (
          <g data-note="done">
            <rect x={170} y={116} width={380} height={196} rx={6} fill="#f4fce3" stroke={GREEN} strokeWidth={1.5} />
            <text x={360} y={200} fontSize={22} fontWeight={700} textAnchor="middle" fill={GREEN}>{w.allDone}</text>
            <text x={360} y={240} fontSize={18} textAnchor="middle" fill={INK}>{fill(w.score, { n: d.right, all: NOTES.length })}</text>
          </g>
        )}
        <Pill x={W / 2 - 200} y={334} w={190} h={42} size={18} text={`✓ ${w.real}`} disabled={!note} onTap={() => set(answer(d, false))} />
        <Pill x={W / 2 + 10} y={334} w={190} h={42} size={18} text={`✗ ${w.fake}`} disabled={!note} onTap={() => set(answer(d, true))} />
        {d.at > 0 && <text x={24} y={362} fontSize={14} fill={d.right === d.at ? GREEN : RED} data-right={d.right}>{fill(w.rightSoFar, { n: d.right, all: d.at })}</text>}
        <Pill x={W - 132} y={390} w={120} h={26} size={12} text={`↺ ${w.again}`} onTap={() => set(STAMP_START)} />
      </svg>
      <p className={`live-said ${tone}`} role="status" style={{ fontSize: 17, maxWidth: W, margin: "6px auto 0" }} data-said={s?.key ?? ""}>{said}</p>
    </>
  );
}
