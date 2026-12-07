// Toy boxes, blockchain for little ones: a toy shelf on top, four boxes in a row, the friends' boxes under them. Pick a
// toy, tap a toy in a box to swap it, and watch that box's fingerprint change and the next box's sticker stop matching.
// A new sticker fixes one box but changes its fingerprint, so the break moves on to the next.
import type { KeyboardEvent } from "react";
import { FRIEND_PRINTS, TOYS, TOY_START, firstBroken, hold, matches, prints, putToy, stamp } from "../math/toyChain";
import { GREEN, MUTED, Pill, RED, keyTap } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 470;
const BW = 140;
const GAP = 36;
const X0 = (W - 4 * BW - 3 * GAP) / 2;
const SHELF = 52;

export function ToyChain({ state: d, set, w: words, svgRef }: PieceProps<"toyChain">) {
  const w = words.toyChain;
  const p = prints(d);
  const ok = matches(d);
  const broken = firstBroken(d);
  const sx0 = (W - TOYS.length * SHELF) / 2;
  const said = d.said ? fill(w.said[d.said.key], { n: d.said.n ?? 0, b: d.said.b ?? 0 }) : d.held ? w.nowTap : w.hint;
  const tone = !d.said ? "info" : ["changed", "stamped", "early"].includes(d.said.key) ? "wrong" : "ok";

  return (
    <>
      <p className="live-said geo-prompt">{w.ask}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <text x={sx0} y={16} fontSize={13} fill={MUTED}>{w.shelf}</text>
        {TOYS.map((t, i) => {
          const x = sx0 + i * SHELF;
          const on = d.held === t;
          return (
            <g key={t} data-shelf={t} role="button" tabIndex={0} aria-label={fill(w.pick, { toy: t })} aria-pressed={on} style={{ cursor: "pointer" }}
              onClick={() => set(hold(d, t))} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => set(hold(d, t)))}>
              <rect x={x + 3} y={24} width={SHELF - 6} height={SHELF - 6} rx={12} fill={on ? "#fff3bf" : "#f8f9fa"} stroke={on ? "#f08c00" : "#dee2e6"} strokeWidth={on ? 3 : 1.5} />
              <text x={x + SHELF / 2} y={24 + SHELF / 2 + 7} fontSize={26} textAnchor="middle">{t}</text>
            </g>
          );
        })}
        {d.boxes.map((toys, k) => {
          const x = X0 + k * (BW + GAP);
          const good = ok[k];
          const changed = p[k] !== FRIEND_PRINTS[k];
          return (
            <g key={k} data-box={k + 1} data-ok={good ? "1" : "0"}>
              {k > 0 && <text x={x - GAP / 2} y={146} fontSize={22} textAnchor="middle">{good ? "🔗" : "💥"}</text>}
              <rect x={x} y={92} width={BW} height={258} rx={14} fill={good ? "#f4fce3" : "#fff5f5"} stroke={good ? GREEN : RED} strokeWidth={2.5} />
              <text x={x + BW / 2} y={116} fontSize={16} fontWeight={700} textAnchor="middle" fill={INK}>{fill(w.box, { n: k + 1 })}</text>
              {/* The sticker: the fingerprint the box before had when this box was stamped. */}
              <text x={x + 12} y={140} fontSize={12} fill={MUTED}>{w.sticker}</text>
              <rect x={x + 10} y={146} width={BW - 20} height={34} rx={8} fill="#fff" stroke={good ? "#adb5bd" : RED} strokeDasharray={k ? undefined : "4 3"} />
              <text x={x + BW / 2} y={170} fontSize={k ? 20 : 12} textAnchor="middle" fill={k ? INK : MUTED} data-sticker={d.stickers[k]}>{k ? d.stickers[k] : w.none}</text>
              {toys.map((t, j) => {
                const tx = x + 14 + j * 60;
                return (
                  <g key={j} data-toy={`${k + 1}-${j + 1}`} role="button" tabIndex={0} aria-label={fill(w.toyLabel, { toy: t, n: k + 1 })}
                    style={{ cursor: d.held ? "pointer" : "default" }} onClick={() => set(putToy(d, k, j))} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => set(putToy(d, k, j)))}>
                    <rect x={tx} y={190} width={52} height={52} rx={10} fill={d.held ? "#fff9db" : "#fff"} stroke={d.held ? "#f08c00" : "#ced4da"} strokeDasharray={d.held ? "5 3" : undefined} />
                    <text x={tx + 26} y={226} fontSize={30} textAnchor="middle">{t}</text>
                  </g>
                );
              })}
              <text x={x + 12} y={262} fontSize={12} fill={MUTED}>{w.print}</text>
              <rect x={x + 10} y={268} width={BW - 20} height={34} rx={8} fill={changed ? "#fff3bf" : "#f8f9fa"} stroke="#adb5bd" />
              <text x={x + BW / 2} y={292} fontSize={20} textAnchor="middle" data-print={p[k]}>{p[k]}</text>
              {k > 0 && <g data-stamp={k + 1}><Pill x={x + 10} y={312} w={BW - 20} h={30} size={13} text={`🏷 ${w.newSticker}`} title={fill(w.newStickerLabel, { n: k + 1 })} strong={!good} onTap={() => set(stamp(d, k))} /></g>}
            </g>
          );
        })}
        {/* The friends kept the old boxes: a box that changed no longer looks like theirs. */}
        <text x={X0} y={376} fontSize={13} fill={MUTED}>{w.friends}</text>
        {FRIEND_PRINTS.map((f, k) => {
          const x = X0 + k * (BW + GAP);
          const same = f === p[k];
          return (
            <g key={k} data-same={same ? "1" : "0"}>
              <rect x={x} y={384} width={BW} height={34} rx={8} fill={same ? "#f8f9fa" : "#fff9db"} stroke={same ? "#dee2e6" : "#fab005"} />
              <text x={x + 12} y={407} fontSize={18}>{f}</text>
              <text x={x + BW - 12} y={407} fontSize={18} fontWeight={700} textAnchor="end" fill={same ? GREEN : "#e8590c"}>{same ? "=" : "≠"}</text>
            </g>
          );
        })}
        <text x={W / 2} y={448} fontSize={16} fontWeight={700} textAnchor="middle" fill={broken === -1 ? GREEN : RED} data-chain={broken === -1 ? "ok" : broken + 1}>
          {broken === -1 ? w.allOk : fill(w.broken, { n: broken + 1 })}
        </text>
        <Pill x={W - 130} y={432} w={118} h={28} size={12} text={`↺ ${w.again}`} onTap={() => set(TOY_START)} />
      </svg>
      <p className={`live-said ${tone}`} role="status" style={{ fontSize: 17, maxWidth: W, margin: "6px auto 0" }} data-said={d.said?.key ?? ""}>{said}</p>
    </>
  );
}
