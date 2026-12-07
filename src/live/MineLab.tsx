// Mine a block: a block card with its payments, the hash of the block before, the nonce and its own SHA-256. Tap the
// nonce for one try or hold it to spin through many, until the hash starts with enough zeros (it stops on a win);
// tap a payment to take it out or put a waiting one in, which changes the hash completely; then send it to the network.
import { useState, type KeyboardEvent } from "react";
import { expectedTries, hashOf, leadingZeros, type Tx } from "../math/blockchain";
import {
  MAX_ZEROS,
  MINE_LADDER,
  MINE_NOTICES,
  blockOf,
  mineStart,
  minePuzzleOf,
  mined,
  movePay,
  nextBlock,
  refusal,
  spin,
  spinRoom,
  starsFor,
  type LiveMine,
} from "../math/mineLab";
import { BLUE, GREEN, MUTED, Pill, RED, keyTap, useHold } from "./hand";
import { starText } from "./ladderUi";
import { fill, FONT, INK, type PieceProps } from "./ui";
import { GameActions, GameHead, Said, Stage, useGame, type Line } from "./useGame";

const W = 700;
const H = 470;
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const CH = 11.5;
const CHIP_W = 158;

export function MineLab({ state, set, w: words, svgRef }: PieceProps<"mineLab">) {
  const [w, g] = [words.mineLab, words.game];
  const p = minePuzzleOf(state);
  const game = useGame({
    key: "zeno.minelab.v1", size: MINE_LADDER.length, notices: MINE_NOTICES, modes: ["puzzle", "free"], state, set,
    fresh: { said: null }, stagePatch: (k) => mineStart(MINE_LADDER[k]), freePatch: mineStart(null),
  });
  const [said, setSaid] = useState<{ text: string; tone: "ok" | "wrong"; on: unknown } | null>(null);

  // A held nonce spins here and goes to the board once let go: one undo step.
  const put = (s: LiveMine) => {
    const patch = { nonce: s.nonce, tries: s.tries };
    if (mined(s) && !mined(state)) {
      setSaid({ text: fill(w.found, { n: s.tries.toLocaleString(), nonce: s.nonce }), tone: "ok", on: s.nonce });
      return game.step(patch);
    }
    game.tap(patch);
  };
  const { shown: d, hand } = useHold(state, spin, spinRoom, put, w.nonceLabel);
  const last = said && said.on === d.nonce ? said : null;

  const hash = hashOf(blockOf(d));
  const ok = mined(d);
  const zs = "0".repeat(d.zeros);
  const payName = (t: Tx) => fill(w.pay, { from: t.from, to: t.to, amount: t.amount });

  // ---- moves ----------------------------------------------------------------------------------------------------
  const move = (k: number, into: boolean) => {
    if (d.done) return;
    const s = movePay(d, k, into);
    const patch = { txs: s.txs, pool: s.pool, tries: s.tries };
    const broke = ok && !mined(s);
    setSaid({ text: broke ? (into ? w.brokeIn : w.brokeOut) : into ? w.putIn : w.tookOut, tone: broke ? "wrong" : "ok", on: s.nonce });
    game.spot(patch, broke ? "avalanche" : null);
  };
  const send = () => {
    if (d.done) return;
    const why = refusal(d, p);
    if (why) {
      setSaid({ text: why === "missing" ? w.missing : fill(w.refused, { got: leadingZeros(hash), z: d.zeros }), tone: "wrong", on: d.nonce });
      return p ? game.miss({ misses: d.misses + 1 }) : game.tap({});
    }
    setSaid({ text: fill(w.taken, { h: d.height }), tone: "ok", on: p ? d.nonce : 0 });
    if (!p) return game.spot(nextBlock(d), "lottery");
    game.win({ stars: starsFor(d.misses), patch: { done: true }, notice: () => (d.zeros >= 3 ? "sixteen" : "lottery") });
  };
  const setZeros = (z: number) => !p && game.tap({ zeros: z, tries: 0 });

  // ---- words --------------------------------------------------------------------------------------------------------
  const stars = p && d.done ? starsFor(d.misses) : 0;
  const line: Line =
    p && d.done ? { tone: "ok", text: `${last?.text ?? ""} ${fill(w.right, { stars: starText(stars) })}`.trim() }
    : last ? { tone: last.tone, text: last.text }
    : d.said?.kind === "notice" ? { tone: "notice", text: w.notices[d.said.key] }
    : { tone: "hint", text: ok ? w.hintSend : w.hint };
  const ask = p ? w.asks[`p${state.stage + 1}` as keyof typeof w.asks] : w.freeAsk;

  // ---- drawing --------------------------------------------------------------------------------------------------------
  const chip = (t: Tx, k: number, x: number, y: number, into: boolean) => {
    const label = fill(into ? w.payIn : w.payOut, { pay: payName(t) });
    return (
      <g key={`${into}${k}`} data-pay={into ? "pool" : "block"} role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }}
        onClick={() => move(k, into)} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => move(k, into))}>
        <title>{label}</title>
        <rect x={x} y={y} width={CHIP_W - 8} height={30} rx={8} fill={into ? "#fff9db" : "#e7f5ff"} stroke={into ? "#fab005" : BLUE} strokeDasharray={into ? "5 3" : undefined} />
        <text x={x + (CHIP_W - 8) / 2} y={y + 20} fontSize={14} fontWeight={600} textAnchor="middle" fill={INK} pointerEvents="none">{payName(t)}</text>
      </g>
    );
  };
  const hashRow = (row: number) => [...hash.slice(row * 32, row * 32 + 32)].map((c, i) => {
    const at = row * 32 + i;
    const need = at < d.zeros;
    const x = 268 + i * CH;
    const y = 232 + row * 26;
    return (
      <g key={at}>
        {need && <rect x={x - 1} y={y - 17} width={CH} height={22} rx={3} fill={c === "0" ? "#d3f9d8" : "#ffe3e3"} stroke={c === "0" ? GREEN : RED} />}
        <text x={x + CH / 2 - 1} y={y} fontSize={16} fontFamily={MONO} textAnchor="middle" fill={need ? (c === "0" ? GREEN : RED) : INK} fontWeight={need ? 700 : 400}>{c}</text>
      </g>
    );
  });

  return (
    <>
      <GameHead game={game} g={g} />
      <Said line={{ tone: "prompt", text: ask }} />
      <Stage game={game} stars={stars} done={d.done && !!p} g={g} notices={w.notices}>
        <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
          <rect width={W} height={H} fill="#fff" />
          {/* The block. */}
          <rect x={12} y={8} width={W - 24} height={318} rx={12} fill="#f8f9fa" stroke={ok ? GREEN : "#adb5bd"} strokeWidth={ok ? 3 : 1.5} data-mined={ok ? "1" : "0"} />
          <text x={32} y={38} fontSize={18} fontWeight={700} fill={INK}>{fill(w.block, { h: d.height })}</text>
          <text x={W - 32} y={38} fontSize={13} textAnchor="end" fill={MUTED} data-tries={d.tries}>{fill(w.tries, { n: d.tries.toLocaleString(), e: expectedTries(d.zeros).toLocaleString() })}</text>
          <text x={32} y={64} fontSize={12} fill={MUTED}>{w.prev}</text>
          <text x={32} y={82} fontSize={12} fontFamily={MONO} fill={INK}>{d.prev}</text>
          <text x={32} y={108} fontSize={12} fill={MUTED}>{w.pays}</text>
          {d.txs.length ? d.txs.map((t, k) => chip(t, k, 32 + k * CHIP_W, 116, false)) : <text x={32} y={136} fontSize={13} fill={MUTED}>{w.noPays}</text>}
          {/* The nonce: tap for one try, hold to spin. */}
          <text x={32} y={174} fontSize={12} fill={MUTED}>{w.nonce}</text>
          <g role="button" tabIndex={0} aria-label={hand.label} style={{ cursor: "pointer" }} data-nonce={d.nonce} {...hand.props}>
            <title>{hand.label}</title>
            <rect x={32} y={182} width={210} height={64} rx={12} fill={hand.hot ? "#d0ebff" : "#fff"} stroke={BLUE} strokeWidth={2} />
            <text x={137} y={224} fontSize={30} fontWeight={700} fontFamily={MONO} textAnchor="middle" fill={INK} pointerEvents="none">{d.nonce.toLocaleString()}</text>
          </g>
          <text x={137} y={264} fontSize={11} textAnchor="middle" fill={MUTED}>{w.nonceHow}</text>
          {/* Its hash, the digits that must be zeros boxed. */}
          <text x={268} y={174} fontSize={12} fill={MUTED}>{w.hash}</text>
          <g data-hash={hash}>{hashRow(0)}{hashRow(1)}</g>
          <text x={W / 2} y={306} fontSize={15} fontWeight={700} textAnchor="middle" fill={ok ? GREEN : RED}>{fill(ok ? w.minedYes : w.minedNo, { zs })}</text>
          {/* Payments waiting to go into a block. */}
          <text x={32} y={354} fontSize={12} fill={MUTED}>{w.waiting}</text>
          {d.pool.length ? d.pool.map((t, k) => chip(t, k, 32 + k * CHIP_W, 362, true)) : <text x={32} y={382} fontSize={13} fill={MUTED}>{w.noWaiting}</text>}
          {/* How many zeros the network asks for: set in free play. */}
          <text x={W - 32} y={354} fontSize={12} textAnchor="end" fill={MUTED}>{w.target}</text>
          {Array.from({ length: MAX_ZEROS }, (_, k) => {
            const on = k < d.zeros;
            const x = W - 32 - (MAX_ZEROS - k) * 36;
            const pick = () => setZeros(k + 1);
            return (
              <g key={k} role={p ? undefined : "button"} tabIndex={p ? undefined : 0} aria-label={fill(w.zerosLabel, { z: k + 1 })} aria-pressed={p ? undefined : d.zeros === k + 1}
                style={{ cursor: p ? "default" : "pointer" }} onClick={pick} onKeyDown={(e: KeyboardEvent) => keyTap(e, pick)}>
                <rect x={x} y={362} width={30} height={30} rx={6} fill={on ? "#d3f9d8" : "#fff"} stroke={on ? GREEN : "#ced4da"} strokeDasharray={on ? undefined : "4 3"} />
                <text x={x + 15} y={383} fontSize={17} fontFamily={MONO} fontWeight={700} textAnchor="middle" fill={on ? GREEN : "#ced4da"} pointerEvents="none">{on ? "0" : "?"}</text>
              </g>
            );
          })}
          <Pill x={W / 2 - 130} y={420} w={260} h={36} text={`📡 ${w.send}`} title={w.send} strong disabled={d.done} onTap={send} />
        </svg>
      </Stage>
      <GameActions game={game} g={g} done={d.done && !!p} />
      <Said line={line} pulse={game.fx.pulse} found={{ game, notices: w.notices, g }} />
    </>
  );
}
