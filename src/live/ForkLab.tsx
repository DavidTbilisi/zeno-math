// Forks and the longest chain: the blocks as a tree, height left to right, each branch in its own lane. Tap a block to
// mine a new one on top of it. The chain every node follows (the longest; first seen on a tie) is green, the rest grey,
// and two branches at the top height split the nodes. In the attack puzzles your blocks are a secret branch and the
// honest network mines its share after each of yours.
import { useState, type KeyboardEvent } from "react";
import {
  FORK_LADDER,
  FORK_NOTICES,
  attackStep,
  beforePay,
  forkPuzzleOf,
  forkStart,
  gap,
  heightOf,
  lanes,
  longest,
  mainChain,
  mineOn,
  payKept,
  split,
  starsFor,
  tips,
  yours,
  type ForkBlock,
} from "../math/forkLab";
import { BLUE, GREEN, MUTED, RED, Tabs, keyTap } from "./hand";
import { starText } from "./ladderUi";
import { fill, FONT, INK, type PieceProps } from "./ui";
import { GameActions, GameHead, Said, Stage, useGame, type Line } from "./useGame";

const W = 700;
const H = 400;
const BW = 58;
const BH = 42;
const STEP = 74;
const SHOWN = 9;
const LANE0 = 70;
const LANE = 74;
const NODES = 6;
// Names for the tied tips, so "follows #4" says which #4.
const TIE = ["A", "B", "C"];

export function ForkLab({ state: d, set, w: words, svgRef }: PieceProps<"forkLab">) {
  const [w, g] = [words.forkLab, words.game];
  const p = forkPuzzleOf(d);
  const game = useGame({
    key: "zeno.forklab.v1", size: FORK_LADDER.length, notices: FORK_NOTICES, modes: ["puzzle", "free"], state: d, set,
    fresh: { said: null }, stagePatch: (k) => forkStart(FORK_LADDER[k]), freePatch: forkStart(null),
  });
  const [said, setSaid] = useState<{ text: string; tone: "ok" | "wrong"; on: unknown } | null>(null);
  const last = said && said.on === d.blocks ? said : null;
  const say = (text: string, ok: boolean, on: unknown) => setSaid({ text, tone: ok ? "ok" : "wrong", on });

  const main = new Set(mainChain(d.blocks));
  const top = longest(d.blocks);
  const isSplit = split(d.blocks);
  const h = (b: ForkBlock) => heightOf(d.blocks, b.id);
  const maxH = Math.max(...d.blocks.map(h));
  const lo = Math.max(1, maxH - SHOWN + 1);
  const lane = lanes(d.blocks);
  // Lanes in use on screen, closed up so a branch that scrolled away leaves no gap.
  // shortcut: more than 3 lanes on screen (free play, many forks) run into the node row; scroll or shrink lanes if that happens in class.
  const rows = [...new Set(d.blocks.filter((b) => h(b) >= lo).map((b) => lane.get(b.id)!))].sort((a, b) => a - b);
  const at = (b: ForkBlock) => [16 + (h(b) - lo) * STEP, LANE0 + rows.indexOf(lane.get(b.id)!) * LANE] as const;

  // ---- moves ----------------------------------------------------------------------------------------------------
  const tap = (b: ForkBlock) => {
    if (d.done) return;
    if (!p) {
      const blocks = mineOn(d.blocks, b.id, d.by);
      const was = isSplit;
      say(fill(split(blocks) ? w.nowSplit : w.onTop, { n: h(b) + 1 }), true, blocks);
      return game.spot({ blocks }, was && !split(blocks) ? "longest" : !payKept(blocks) && payKept(d.blocks) ? "doubleSpend" : null);
    }
    if (p.goal === "tie") {
      const blocks = mineOn(d.blocks, b.id, "honest");
      if (!tips(d.blocks).some((t) => t.id === b.id)) {
        say(fill(w.notTip, { n: h(b) + 1 }), false, d.blocks);
        return game.miss({ misses: d.misses + 1 });
      }
      say(fill(w.agreed, { n: h(b) + 1 }), true, blocks);
      return game.win({ stars: starsFor(d.misses), patch: { blocks, done: true }, notice: () => "longest" });
    }
    // The attack: your branch must leave the chain before your payment, and grow from your own tip after that.
    const mine = d.blocks.filter((x) => x.by === "you");
    const myTip = mine.length ? tips(d.blocks).find((t) => t.by === "you") : null;
    if (!mine.length && !beforePay(d.blocks, b.id)) {
      say(w.keepsPay, false, d.blocks);
      return game.miss({ misses: d.misses + 1 });
    }
    if (myTip && b.id !== myTip.id) {
      say(w.ownTip, false, d.blocks);
      return game.miss({ misses: d.misses + 1 });
    }
    const step = attackStep(d.blocks, b.id, d.owed, p.pace);
    const patch = { blocks: step.blocks, owed: step.owed };
    if (!payKept(step.blocks)) {
      say(w.reversed, true, step.blocks);
      return game.win({ stars: starsFor(d.misses), patch: { ...patch, done: true }, notice: () => "doubleSpend" });
    }
    if (p.need && yours(step.blocks) >= p.need) {
      say(fill(w.stillBehind, { gap: gap(step.blocks) }), true, step.blocks);
      return game.win({ stars: starsFor(d.misses), patch: { ...patch, done: true }, notice: () => "majority" });
    }
    say(fill(w.behind, { gap: gap(step.blocks) }), true, step.blocks);
    game.step(patch);
  };

  // ---- words --------------------------------------------------------------------------------------------------------
  const stars = p && d.done ? starsFor(d.misses) : 0;
  const line: Line =
    p && d.done ? { tone: "ok", text: `${last?.text ?? ""} ${fill(w.right, { stars: starText(stars) })}`.trim() }
    : last ? { tone: last.tone, text: last.text }
    : d.said?.kind === "notice" ? { tone: "notice", text: w.notices[d.said.key] }
    : { tone: "hint", text: p?.goal === "attack" ? w.hintAttack : w.hint };
  const ask = p ? w.asks[`p${d.stage + 1}` as keyof typeof w.asks] : w.freeAsk;

  // ---- drawing --------------------------------------------------------------------------------------------------------
  const shown = d.blocks.filter((b) => h(b) >= lo);
  const follow = (k: number) => (isSplit && k >= NODES / 2 ? top[1] : top[0]);
  return (
    <>
      <GameHead game={game} g={g} />
      <Said line={{ tone: "prompt", text: ask }} />
      <Stage game={game} stars={stars} done={d.done && !!p} g={g} notices={w.notices}>
        <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
          <rect width={W} height={H} fill="#fff" />
          {!p && <Tabs x={16} y={8} keys={["honest", "you"] as const} on={d.by} names={w.miners} onPick={(by) => game.tap({ by })} size={13} />}
          {lo > 1 && <text x={6} y={LANE0 + 26} fontSize={16} fill={MUTED}>…</text>}
          {/* Links to the parent. */}
          {shown.map((b) => {
            const parent = d.blocks.find((x) => x.id === b.parent);
            if (!parent || h(parent) < lo) return null;
            const [x, y] = at(b);
            const [px, py] = at(parent);
            const on = main.has(b.id) && main.has(parent.id);
            return <path key={`l${b.id}`} d={`M${px + BW} ${py + BH / 2}C${px + BW + 10} ${py + BH / 2} ${x - 10} ${y + BH / 2} ${x} ${y + BH / 2}`} fill="none" stroke={on ? GREEN : "#adb5bd"} strokeWidth={on ? 3 : 2} />;
          })}
          {shown.map((b) => {
            const [x, y] = at(b);
            const on = main.has(b.id);
            const tied = isSplit && top.some((t) => t.id === b.id);
            const mineB = b.by === "you";
            const fillC = mineB ? "#f3d9fa" : on ? "#ebfbee" : "#f1f3f5";
            const stroke = tied ? "#f08c00" : mineB ? "#9c36b5" : on ? GREEN : "#adb5bd";
            const label = fill(w.blockLabel, { n: h(b), who: mineB ? w.miners.you : w.miners.honest, state: on ? w.onMain : w.offMain });
            return (
              <g key={b.id} data-fork={b.id} data-height={h(b)} data-main={on ? "1" : "0"} data-by={b.by} role="button" tabIndex={0} aria-label={label}
                style={{ cursor: "pointer" }} onClick={() => tap(b)} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => tap(b))}>
                <title>{label}</title>
                <rect x={x} y={y} width={BW} height={BH} rx={8} fill={fillC} stroke={stroke} strokeWidth={tied || on ? 2.5 : 1.5} strokeDasharray={mineB && !on ? "5 3" : undefined} />
                <text x={x + BW / 2} y={y + 19} fontSize={14} fontWeight={700} textAnchor="middle" fill={INK} pointerEvents="none">{`#${h(b)}`}</text>
                <text x={x + BW / 2} y={y + 34} fontSize={10} textAnchor="middle" fill={b.pay ? RED : MUTED} pointerEvents="none">{b.pay ? w.payTag : mineB ? w.secretTag : tied ? TIE[top.findIndex((t) => t.id === b.id)] : ""}</text>
              </g>
            );
          })}
          {/* The nodes: whom each follows. */}
          <text x={16} y={H - 64} fontSize={13} fontWeight={700} fill={isSplit ? "#e8590c" : GREEN}>
            {isSplit ? w.splitLine : fill(w.agreeLine, { n: heightOf(d.blocks, top[0].id) })}
          </text>
          {Array.from({ length: NODES }, (_, k) => {
            const t = follow(k);
            const x = 30 + k * 40;
            const b = isSplit && k >= NODES / 2;
            const said = `${fill(w.follows, { n: heightOf(d.blocks, t.id) })}${isSplit ? ` ${TIE[top.indexOf(t)]}` : ""}`;
            return (
              <g key={k} data-node={k} data-follows={t.id}>
                <title>{said}</title>
                <circle cx={x} cy={H - 34} r={14} fill={b ? "#ffe8cc" : "#d3f9d8"} stroke={b ? "#f08c00" : GREEN} strokeWidth={1.5} />
                <text x={x} y={H - 29} fontSize={12} fontWeight={700} textAnchor="middle" fill={b ? "#e8590c" : GREEN}>{isSplit ? TIE[top.indexOf(t)] : "✓"}</text>
              </g>
            );
          })}
          {p?.goal === "attack" && (
            <text x={16} y={30} fontSize={14} fontWeight={600} fill={payKept(d.blocks) ? BLUE : RED} data-pay-kept={payKept(d.blocks) ? "1" : "0"}>
              {!payKept(d.blocks) ? w.payGone : yours(d.blocks) ? fill(w.payOnGap, { gap: gap(d.blocks) }) : w.payOn}
            </text>
          )}
        </svg>
      </Stage>
      <GameActions game={game} g={g} done={d.done && !!p} />
      <Said line={line} pulse={game.fx.pulse} found={{ game, notices: w.notices, g }} />
    </>
  );
}
