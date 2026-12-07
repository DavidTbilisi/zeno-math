// Run the network: the chain on top, the inbox of unchecked payments on the left, the player's block on the right, and
// under the picture what happened, why, and the rulebook that fills in as the player breaks rules. No move is refused:
// the other nodes judge the block when it is sent, and every rejection says which rule, with the numbers, and what to
// do next time.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { hashOf } from "../math/blockchain";
import {
  NEW,
  RULES,
  ZEROS,
  balances,
  blockWith,
  draftBlock,
  draftMined,
  moveOnTop,
  networkMines,
  putIn,
  send,
  setReward,
  sigCheck,
  spin,
  spinRoom,
  takeOut,
  throwAway,
  tipHash,
  toggleCheck,
  type Entry,
  type Mistake,
  type NetTx,
} from "../math/netLab";
import { BLUE, GREEN, MUTED, NumBox, Pill, RED, keyTap, useHold } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 500;
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const PURPLE = "#9c36b5";
const IX = 12;
const IW = 334;
const BX = 360;
const BW = 348;
const TOP = 84;
type Part = "chain" | "inbox" | "signature" | "block" | "prev" | "reward" | "nonce" | "hash";

/** A tappable SVG group: a role, a label, Enter, and taps kept from the board. */
function Tap({ label, onTap, children, data }: { label: string; onTap: () => void; children: ReactNode; data?: Record<string, string | number> }) {
  return (
    <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onTap(); }} onKeyDown={(e: KeyboardEvent) => keyTap(e, onTap)} {...data}>
      <title>{label}</title>
      {children}
    </g>
  );
}

export function NetLab({ state, set, w: words, svgRef }: PieceProps<"netLab">) {
  const w = words.netLab;
  const [info, setInfo] = useState<Part | null>(null);
  const { shown: d, hand } = useHold(state, spin, spinRoom, set, w.nonceLabel);

  const bal = balances(d.chain);
  const tip = tipHash(d.chain);
  const hash = hashOf(draftBlock(d.block));
  const mined = draftMined(d);
  const onTip = d.block.prev === tip;
  const prevAt = d.chain.findIndex((b) => hashOf(b) === d.block.prev) + 1;
  const payText = (t: NetTx) => fill(w.pay, { id: t.id, from: t.from, to: t.to, amount: t.amount });

  // A "?" that explains a part below the picture; `named` also writes the part's name, where two sit together.
  const ask = (part: Part, x: number, y: number, named = false) => {
    const text = named ? `? ${w.partNames[part]}` : "?";
    const bw = named ? text.length * 6.5 + 14 : 18;
    return (
      <Tap label={fill(w.whatIs, { part: w.partNames[part] })} onTap={() => setInfo(info === part ? null : part)} data={{ "data-part": part }}>
        <rect x={x - 9} y={y - 9} width={bw} height={18} rx={9} fill={info === part ? BLUE : "#e7f5ff"} stroke={BLUE} />
        <text x={x - 9 + bw / 2} y={y + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={info === part ? "#fff" : BLUE} pointerEvents="none">{text}</text>
      </Tap>
    );
  };
  // Where a "?" goes after a title: titles are about 7 units a letter at 13–14 px.
  const after = (title: string, size = 13) => IX + title.length * size * 0.55 + 16;

  // ---- the chain ------------------------------------------------------------------------------------------------------
  const shownChain = d.chain.slice(-5);
  const chainRow = (
    <g>
      <text x={IX} y={16} fontSize={13} fontWeight={700} fill={INK}>{w.chainTitle}</text>
      {ask("chain", after(w.chainTitle), 12)}
      {shownChain.map((b, k) => {
        const x = IX + 8 + k * 140;
        const mine = b.by === "you";
        return (
          <g key={b.height} data-chain={b.height} data-by={b.by}>
            {k > 0 && <line x1={x - 16} y1={48} x2={x} y2={48} stroke={MUTED} strokeWidth={2} />}
            <rect x={x} y={26} width={124} height={46} rx={8} fill={mine ? "#f3d9fa" : "#f1f3f5"} stroke={mine ? PURPLE : "#adb5bd"} />
            <text x={x + 8} y={42} fontSize={13} fontWeight={700} fill={INK}>{`#${b.height}`}</text>
            <text x={x + 116} y={42} fontSize={10} textAnchor="end" fill={mine ? PURPLE : MUTED}>{mine ? w.byYou : w.byNet}</text>
            <text x={x + 8} y={56} fontSize={10} fill={MUTED}>{fill(w.payments, { n: b.txs.filter((t) => t.from !== NEW).length })}</text>
            <text x={x + 8} y={68} fontSize={10} fontFamily={MONO} fill={INK}>{`${hashOf(b).slice(0, 12)}…`}</text>
          </g>
        );
      })}
    </g>
  );

  // ---- the inbox ------------------------------------------------------------------------------------------------------
  let y = TOP + 26;
  const inbox = (
    <g>
      <text x={IX} y={TOP + 12} fontSize={14} fontWeight={700} fill={INK}>{fill(w.inboxTitle, { n: d.inbox.length })}</text>
      {ask("inbox", after(fill(w.inboxTitle, { n: d.inbox.length }), 14), TOP + 8)}
      {ask("signature", after(fill(w.inboxTitle, { n: d.inbox.length }), 14) + 26, TOP + 8, true)}
      {!d.inbox.length && <text x={IX} y={y + 16} fontSize={12} fill={MUTED}>{w.inboxEmpty}</text>}
      {d.inbox.map((t) => {
        const open = d.checked.includes(t.id);
        const c = sigCheck(t);
        const has = bal[t.from] ?? 0;
        const old = blockWith(d.chain, t.id);
        const lines: { text: string; ok: boolean }[] = open
          ? [
              { text: fill(w.checkSig, { s: t.s, e: c.e, n: c.n, got: c.got, want: c.want }), ok: c.ok },
              { text: fill(w.checkCoins, { from: t.from, has, amount: t.amount }), ok: has >= t.amount },
              old ? { text: fill(w.checkCopy, { n: old.height }), ok: false } : { text: w.checkNew, ok: true },
            ]
          : [];
        const top = y;
        const h = 42 + lines.length * 15 + (open ? 4 : 0);
        y += h + 6;
        return (
          <g key={t.id} data-inbox={t.id}>
            <Tap label={fill(w.putInLabel, { pay: payText(t) })} onTap={() => set(putIn(d, t.id))}>
              <rect x={IX} y={top} width={IW} height={h} rx={8} fill="#fff" stroke={open ? BLUE : "#ced4da"} strokeWidth={open ? 2 : 1} />
              <text x={IX + 10} y={top + 17} fontSize={13} fontWeight={700} fill={INK}>{payText(t)}</text>
              <text x={IX + 10} y={top + 33} fontSize={11} fontFamily={MONO} fill={MUTED}>{fill(w.sigLine, { s: t.s })}</text>
              {lines.map((l, k) => (
                <text key={k} x={IX + 10} y={top + 50 + k * 15} fontSize={11} fontFamily={MONO} fill={l.ok ? GREEN : RED}>{`${l.text} ${l.ok ? "✓" : "✗"}`}</text>
              ))}
            </Tap>
            <Tap label={fill(open ? w.uncheckLabel : w.checkLabel, { pay: payText(t) })} onTap={() => set(toggleCheck(d, t.id))} data={{ "data-check": t.id }}>
              <rect x={IX + IW - 78} y={top + 6} width={40} height={26} rx={13} fill={open ? BLUE : "#e7f5ff"} stroke={BLUE} />
              <text x={IX + IW - 58} y={top + 24} fontSize={13} textAnchor="middle" pointerEvents="none">🔍</text>
            </Tap>
            <Tap label={fill(w.throwLabel, { pay: payText(t) })} onTap={() => set(throwAway(d, t.id))} data={{ "data-throw": t.id }}>
              <rect x={IX + IW - 34} y={top + 6} width={28} height={26} rx={13} fill="#fff5f5" stroke="#ffa8a8" />
              <text x={IX + IW - 20} y={top + 24} fontSize={12} textAnchor="middle" pointerEvents="none">🗑</text>
            </Tap>
          </g>
        );
      })}
    </g>
  );

  // ---- the player's block ---------------------------------------------------------------------------------------------
  const by = TOP;
  const txTop = by + 110;
  const block = (
    <g>
      <rect x={BX} y={by} width={BW} height={H - by - 8} rx={12} fill="#fcf7fe" stroke={PURPLE} strokeWidth={1.5} />
      <text x={BX + 12} y={by + 22} fontSize={15} fontWeight={700} fill={INK}>{fill(w.yourBlock, { n: d.block.height })}</text>
      {ask("block", BX + 150, by + 17)}
      <Tap label={onTip ? w.onTipLabel : fill(w.behind, { n: d.chain.length })} onTap={() => set(moveOnTop(d))} data={{ "data-prev": onTip ? "tip" : "behind" }}>
        <rect x={BX + 10} y={by + 32} width={BW - 20} height={38} rx={8} fill={onTip ? "#ebfbee" : "#fff5f5"} stroke={onTip ? GREEN : RED} />
        <text x={BX + 20} y={by + 48} fontSize={12} fill={INK}>{fill(w.onTop, { n: prevAt || "?", hash: d.block.prev.slice(0, 12) })}</text>
        <text x={BX + 20} y={by + 63} fontSize={11} fontWeight={600} fill={onTip ? GREEN : RED}>{onTip ? w.newest : fill(w.behind, { n: d.chain.length })}</text>
      </Tap>
      {ask("prev", BX + BW - 22, by + 51)}
      <text x={BX + 14} y={by + 96} fontSize={13} fill={INK}>{w.rewardLabel}</text>
      {ask("reward", BX + 168, by + 92)}
      <g data-reward={d.block.reward}>
        <NumBox x={BX + 190} y={by + 76} w={100} h={32} size={16} value={d.block.reward} min={0} max={50} label={w.rewardLabel} onChange={(v) => set(setReward(d, v))} />
      </g>
      {!d.block.txs.length && <text x={BX + 14} y={txTop + 14} fontSize={11} fill={MUTED}>{w.blockEmpty}</text>}
      {d.block.txs.slice(0, 6).map((t, k) => (
        <Tap key={t.id} label={fill(w.takeOutLabel, { pay: payText(t) })} onTap={() => set(takeOut(d, t.id))} data={{ "data-in-block": t.id }}>
          <rect x={BX + 10} y={txTop + k * 20} width={BW - 20} height={18} rx={4} fill="#fff" stroke="#e9ecef" />
          <text x={BX + 18} y={txTop + k * 20 + 13} fontSize={12} fill={INK}>{payText(t)}</text>
          <text x={BX + BW - 20} y={txTop + k * 20 + 13} fontSize={12} textAnchor="end" fill={MUTED}>✕</text>
        </Tap>
      ))}
      {d.block.txs.length > 6 && <text x={BX + 18} y={txTop + 6 * 20 + 2} fontSize={10} fill={MUTED}>{`+${d.block.txs.length - 6}`}</text>}
      <g role="button" tabIndex={0} aria-label={hand.label} style={{ cursor: "pointer" }} data-nonce={d.block.nonce} data-mined={mined ? "1" : "0"} {...hand.props}>
        <title>{hand.label}</title>
        <rect x={BX + 10} y={by + 236} width={BW - 20} height={48} rx={10} fill={hand.hot ? "#d0ebff" : "#fff"} stroke={BLUE} strokeWidth={2} />
        <text x={BX + 22} y={by + 257} fontSize={15} fontWeight={700} fill={INK} pointerEvents="none">{fill(w.nonce, { n: d.block.nonce })}</text>
        <text x={BX + 22} y={by + 276} fontSize={11} fill={MUTED} pointerEvents="none">{mined ? w.minedHint : fill(w.holdHint, { n: d.tries.toLocaleString() })}</text>
      </g>
      {ask("nonce", BX + BW - 22, by + 248)}
      {[0, 1].map((r) => (
        <text key={r} x={BX + 14} y={by + 304 + r * 15} fontSize={11.5} fontFamily={MONO} fill={INK} data-hash={r === 0 ? hash : undefined}>
          {hash.slice(r * 32, r * 32 + 32).split("").map((ch, k) => (
            <tspan key={k} fill={r === 0 && k < ZEROS ? (ch === "0" ? GREEN : RED) : INK} fontWeight={r === 0 && k < ZEROS ? 700 : 400}>{ch}</tspan>
          ))}
        </text>
      ))}
      {ask("hash", BX + BW - 22, by + 300)}
      <Pill x={BX + 10} y={by + 330} w={BW - 20} h={34} text={w.send} strong onTap={() => set(send(d))} />
      <Pill x={BX + 10} y={by + 372} w={BW - 20} h={30} size={13} text={w.wait} onTap={() => set(networkMines(d))} />
    </g>
  );

  return (
    <>
      <p className="live-said geo-prompt">{w.intro}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        {chainRow}
        {inbox}
        {block}
      </svg>
      <div className="net-notes" style={{ fontFamily: FONT, color: INK, maxHeight: 400, overflowY: "auto", padding: "4px 12px", fontSize: 14, lineHeight: 1.45, textAlign: "left" }}>
        {info && (
          <div data-info={info} style={{ background: "#e7f5ff", border: `1px solid ${BLUE}`, borderRadius: 8, padding: "8px 10px", marginBottom: 10 }}>
            <b>{w.partNames[info]}.</b> {w.parts[info]}
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16, alignItems: "start" }}>
          <Happened log={d.log} w={w} coins={bal.You} />
          <Rulebook w={w} learned={d.learned} broken={d.broken} />
        </div>
      </div>
    </>
  );
}

type NetWords = PieceProps<"netLab">["w"]["netLab"];

function Picture({ m, w }: { m: Mistake; w: NetWords }) {
  const t = m.tx;
  const v = { a: m.a ?? "", b: m.b ?? "", hash: (m.hash ?? "").slice(0, 16), id: t?.id ?? "", from: t?.from ?? "", amount: t?.amount ?? "" };
  return <code style={{ display: "inline-block", background: "#fff5f5", border: "1px solid #ffc9c9", borderRadius: 6, padding: "2px 8px", margin: "2px 0" }}>{fill(w.rules[m.rule].pic, v)}</code>;
}

function Happened({ log, w, coins }: { log: Entry[]; w: NetWords; coins: number }) {
  if (!log.length) return <div style={{ color: MUTED }}>{w.nothingYet}</div>;
  const [last, ...rest] = log;
  const line = (e: Entry) =>
    e.what === "accepted" ? fill(w.accepted, { n: e.height, coins })
    : e.what === "network" ? `${fill(w.network, { n: e.height, took: e.took })}${e.stale ? ` ${w.networkStale}` : ""}`
    : fill(w.rejected, { n: e.height, k: e.mistakes.length });
  return (
    <div data-happened={last.what} style={{ marginBottom: 10 }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{w.happened}</div>
      <div style={{ color: last.what === "rejected" ? RED : last.what === "accepted" ? GREEN : INK, fontWeight: 600 }}>{line(last)}</div>
      {last.what === "rejected" &&
        last.mistakes.map((m, k) => {
          const t = m.tx;
          const v = { a: m.a ?? "", b: m.b ?? "", id: t?.id ?? "", from: t?.from ?? "", amount: t?.amount ?? "" };
          return (
            <div key={k} data-mistake={m.rule} style={{ borderLeft: `3px solid ${RED}`, padding: "4px 0 4px 10px", margin: "6px 0" }}>
              <div style={{ fontWeight: 700 }}>{`✗ ${w.rules[m.rule].title}`}</div>
              <Picture m={m} w={w} />
              <div>{fill(w.rules[m.rule].why, v)}</div>
              <div><b>{w.nextTime}</b> {fill(w.rules[m.rule].next, v)}</div>
            </div>
          );
        })}
      {rest.slice(0, 4).map((e, k) => (
        <div key={k} style={{ color: MUTED, fontSize: 12 }}>{line(e)}</div>
      ))}
    </div>
  );
}

function Rulebook({ w, learned, broken }: { w: NetWords; learned: readonly (typeof RULES)[number][]; broken: Partial<Record<(typeof RULES)[number], number>> }) {
  return (
    <div data-rulebook={learned.length}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{fill(w.rulebook, { k: learned.length, all: RULES.length })}</div>
      <ol style={{ margin: 0, paddingLeft: 22 }}>
        {learned.map((r) => (
          <li key={r} data-rule={r}>{w.rules[r].rule} <span style={{ color: MUTED, fontSize: 12 }}>{fill(w.times, { n: broken[r] ?? 0 })}</span></li>
        ))}
        {RULES.filter((r) => !learned.includes(r)).map((r) => (
          <li key={r} style={{ color: MUTED }}>{w.locked}</li>
        ))}
      </ol>
    </div>
  );
}
