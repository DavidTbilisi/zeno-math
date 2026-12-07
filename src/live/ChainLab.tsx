// Break the chain: five blocks in a row, each showing the hash of the block before, its payments, its nonce and its
// own hash. Tap an amount to change it (ten times as much, or back): that block and every later one turn red. Tap a
// block's pick to mine it again. Under the chain, the other nodes' copy: a repaired chain is still not theirs.
import { useState, type KeyboardEvent } from "react";
import {
  CHAIN_LADDER,
  CHAIN_NOTICES,
  CHAIN_TXS,
  HONEST_HASHES,
  chainHashes,
  chainPuzzleOf,
  chainStart,
  changedBlocks,
  cheapStars,
  firstBroken,
  minedFlags,
  remine,
  repaired,
  starsFor,
  tamper,
} from "../math/chainLab";
import { GREEN, MUTED, Pill, RED, keyTap } from "./hand";
import { starText } from "./ladderUi";
import { fill, FONT, INK, type PieceProps } from "./ui";
import { GameActions, GameHead, Said, Stage, useGame, type Line } from "./useGame";

const W = 700;
const H = 420;
const BW = 128;
const GAP = 15;
const X0 = (W - 5 * BW - 4 * GAP) / 2;
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const short = (h: string) => `${h.slice(0, 10)}…`;

export function ChainLab({ state: d, set, w: words, svgRef }: PieceProps<"chainLab">) {
  const [w, g] = [words.chainLab, words.game];
  const p = chainPuzzleOf(d);
  const game = useGame({
    key: "zeno.chainlab.v1", size: CHAIN_LADDER.length, notices: CHAIN_NOTICES, modes: ["puzzle", "free"], state: d, set,
    fresh: { said: null }, stagePatch: (k) => chainStart(CHAIN_LADDER[k]), freePatch: chainStart(null),
  });
  const [said, setSaid] = useState<{ text: string; tone: "ok" | "wrong"; on: unknown } | null>(null);
  const last = said && said.on === d.chain ? said : null;

  const hashes = chainHashes(d.chain);
  const ok = minedFlags(d.chain);
  const broken = firstBroken(d.chain);
  const changed = changedBlocks(d.chain);

  // ---- moves ----------------------------------------------------------------------------------------------------
  const pick = (k: number) => {
    if (d.done || p?.goal !== "find") return;
    if (k === broken) {
      setSaid({ text: fill(w.foundIt, { n: k + 1 }), tone: "ok", on: d.chain });
      return game.win({ stars: starsFor(d.misses), patch: { done: true }, notice: () => "cascade" });
    }
    setSaid({ text: fill(ok[k] ? w.stillMined : w.onlyAfter, { n: k + 1 }), tone: "wrong", on: d.chain });
    game.miss({ misses: d.misses + 1 });
  };
  const change = (k: number, t: number) => {
    if (d.done || p?.goal === "find") return;
    const chain = tamper(d.chain, k, t);
    const now = firstBroken(chain);
    setSaid({ text: now === -1 ? w.allMined : fill(w.broke, { n: now + 1 }), tone: now === -1 ? "ok" : "wrong", on: chain });
    game.spot({ chain }, now !== -1 && now < 4 ? "cascade" : null);
  };
  const mine = (k: number) => {
    if (d.done || p?.goal === "find" || ok[k]) return;
    const { chain, tries } = remine(d.chain, k);
    const patch = { chain, work: d.work + tries, remined: d.remined + 1 };
    // Mined while a block before it is still broken: its hash before will change again, so this work is thrown away.
    if (broken !== -1 && broken < k) {
      setSaid({ text: fill(w.wasted, { n: k + 1, b: broken + 1 }), tone: "wrong", on: chain });
      return p ? game.miss({ ...patch, misses: d.misses + 1 }, { notice: () => "order" }) : game.spot(patch, "order");
    }
    const want = p?.goal !== "repair" || changed.includes(1);
    if (repaired(chain) && want && p) {
      setSaid({ text: fill(w.repairedText, { work: patch.work.toLocaleString() }), tone: "ok", on: chain });
      const stars = p.goal === "cheap" ? cheapStars(patch.remined) : starsFor(d.misses);
      return game.win({ stars, patch: { ...patch, done: true }, notice: () => "majority" });
    }
    setSaid({ text: fill(w.minedOne, { n: k + 1, tries: tries.toLocaleString() }), tone: "ok", on: chain });
    if (repaired(chain) && !p) return game.spot(patch, "majority");
    game.step(patch);
  };

  // ---- words --------------------------------------------------------------------------------------------------------
  const stars = p && d.done ? (p.goal === "cheap" ? cheapStars(d.remined) : starsFor(d.misses)) : 0;
  const line: Line =
    p && d.done ? { tone: "ok", text: `${last?.text ?? ""} ${fill(w.right, { stars: starText(stars) })}`.trim() }
    : last ? { tone: last.tone, text: last.text }
    : d.said?.kind === "notice" ? { tone: "notice", text: w.notices[d.said.key] }
    : { tone: "hint", text: p?.goal === "find" ? w.hintFind : w.hint };
  const ask = p ? w.asks[`p${d.stage + 1}` as keyof typeof w.asks] : w.freeAsk;

  // ---- drawing --------------------------------------------------------------------------------------------------------
  return (
    <>
      <GameHead game={game} g={g} />
      <Said line={{ tone: "prompt", text: ask }} />
      <Stage game={game} stars={stars} done={d.done && !!p} g={g} notices={w.notices}>
        <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
          <rect width={W} height={H} fill="#fff" />
          {d.chain.map((c, k) => {
            const x = X0 + k * (BW + GAP);
            const good = ok[k];
            const col = good ? GREEN : RED;
            const label = fill(w.blockName, { n: k + 1, state: good ? w.mined : w.notMined });
            return (
              <g key={k} data-block={k + 1} data-mined={good ? "1" : "0"}>
                {k > 0 && <path d={`M${x - GAP} 80h${GAP - 2}`} stroke={good && ok[k - 1] ? "#868e96" : RED} strokeWidth={3} />}
                <g role={p?.goal === "find" ? "button" : undefined} tabIndex={p?.goal === "find" ? 0 : undefined} aria-label={label}
                  style={{ cursor: p?.goal === "find" ? "pointer" : "default" }} onClick={() => pick(k)} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => pick(k))}>
                  <title>{label}</title>
                  <rect x={x} y={10} width={BW} height={262} rx={10} fill={good ? "#ebfbee" : "#fff5f5"} stroke={col} strokeWidth={2.5} />
                  <text x={x + 10} y={32} fontSize={15} fontWeight={700} fill={INK}>{fill(w.block, { n: k + 1 })}</text>
                  <text x={x + BW - 10} y={32} fontSize={15} fontWeight={700} textAnchor="end" fill={col}>{good ? "✓" : "✗"}</text>
                  <text x={x + 10} y={52} fontSize={10} fill={MUTED}>{w.prev}</text>
                  <text x={x + 10} y={66} fontSize={11} fontFamily={MONO} fill={INK}>{short(k ? hashes[k - 1] : "0".repeat(64))}</text>
                  <text x={x + 10} y={90} fontSize={10} fill={MUTED}>{w.pays}</text>
                </g>
                {c.txs.map((t, j) => {
                  const cheat = p?.goal !== "find" && t.amount !== CHAIN_TXS[k][j].amount;
                  const tl = fill(w.payLabel, { from: t.from, to: t.to, amount: t.amount });
                  const can = p?.goal !== "find" && !d.done;
                  return (
                    <g key={j} data-pay={`${k + 1}-${j + 1}`} role={can ? "button" : undefined} tabIndex={can ? 0 : undefined} aria-label={tl}
                      style={{ cursor: can ? "pointer" : "default" }} onClick={() => change(k, j)} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => change(k, j))}>
                      <title>{tl}</title>
                      <rect x={x + 8} y={96 + j * 32} width={BW - 16} height={28} rx={7} fill={cheat ? "#ffe3e3" : "#fff"} stroke={cheat ? RED : "#adb5bd"} />
                      <text x={x + 14} y={114 + j * 32} fontSize={11} fill={INK}>{`${t.from}→${t.to}`}</text>
                      <text x={x + BW - 14} y={115 + j * 32} fontSize={14} fontWeight={700} textAnchor="end" fill={cheat ? RED : INK}>{t.amount}</text>
                    </g>
                  );
                })}
                <text x={x + 10} y={178} fontSize={10} fill={MUTED}>{fill(w.nonce, { n: c.nonce })}</text>
                <text x={x + 10} y={198} fontSize={10} fill={MUTED}>{w.hash}</text>
                <text x={x + 10} y={212} fontSize={11} fontFamily={MONO} fontWeight={700} fill={col} data-hash={hashes[k]}>{short(hashes[k])}</text>
                {p?.goal !== "find" && (
                  <Pill x={x + 10} y={230} w={BW - 20} h={30} size={13} text={`⛏ ${w.mine}`} title={fill(w.mineLabel, { n: k + 1 })} strong={!good} disabled={good || d.done} onTap={() => mine(k)} />
                )}
              </g>
            );
          })}
          {/* The other nodes' copy, block by block: a repaired chain still differs from it. */}
          <text x={X0} y={302} fontSize={12} fill={MUTED}>{w.others}</text>
          {HONEST_HASHES.map((h, k) => {
            const x = X0 + k * (BW + GAP);
            const same = h === hashes[k];
            return (
              <g key={k} data-same={same ? "1" : "0"}>
                <rect x={x} y={310} width={BW} height={30} rx={6} fill={same ? "#f8f9fa" : "#fff9db"} stroke={same ? "#dee2e6" : "#fab005"} />
                <text x={x + 10} y={330} fontSize={11} fontFamily={MONO} fill={INK}>{short(h)}</text>
                <text x={x + BW - 8} y={330} fontSize={13} textAnchor="end" fill={same ? GREEN : "#e8590c"}>{same ? "=" : "≠"}</text>
              </g>
            );
          })}
          <text x={W / 2} y={372} fontSize={14} fontWeight={700} textAnchor="middle" fill={broken === -1 ? GREEN : RED}>
            {broken === -1 ? w.chainOk : fill(w.chainBroken, { n: broken + 1 })}
          </text>
          <text x={W / 2} y={398} fontSize={12} textAnchor="middle" fill={MUTED} data-work={d.work}>{fill(w.work, { work: d.work.toLocaleString(), n: d.remined })}</text>
        </svg>
      </Stage>
      <GameActions game={game} g={g} done={d.done && !!p} />
      <Said line={line} pulse={game.fx.pulse} found={{ game, notices: w.notices, g }} />
    </>
  );
}
