// Proof of stake, by hand: the chain on top, the validators and the lottery on the left, this slot's blocks and votes
// on the right, and under the picture what happened and the rulebook. No move is refused: ending the slot applies the
// rules, and every rule broken is shown with its numbers, why it exists and what to do next time.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import {
  MIN_STAKE,
  OTHERS,
  REPORT_PAY,
  RULES,
  counts,
  endSlot,
  flaw,
  needed,
  propose,
  report,
  setStake,
  tickets,
  toggleCheck,
  totalStake,
  vote,
  voteStake,
  type Entry,
  type Mistake,
  type Other,
  type Prop,
  type Who,
} from "../math/stakeLab";
import { BLUE, GREEN, MUTED, NumBox, Pill, RED, keyTap } from "./hand";
import { Lessons } from "./Lessons";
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
const COLOR: Record<Who, string> = { Ana: "#a5d8ff", Beka: "#b2f2bb", Gio: "#ffd8a8", Nino: "#fcc2d7", You: "#e5dbff" };
type Part = "chain" | "stake" | "lottery" | "block" | "vote" | "report";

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

export function StakeLab({ state: d, set, w: words, svgRef }: PieceProps<"stakeLab">) {
  const w = words.stakeLab;
  const [info, setInfo] = useState<Part | null>(null);
  const name = (who: Who | undefined) => (who === "You" ? w.you : who ?? "?");
  const total = totalStake(d);
  const need = needed(d);
  const tix = tickets(d);

  const ask = (part: Part, x: number, y: number) => (
    <Tap label={fill(w.whatIs, { part: w.partNames[part] })} onTap={() => setInfo(info === part ? null : part)} data={{ "data-part": part }}>
      <rect x={x - 9} y={y - 9} width={18} height={18} rx={9} fill={info === part ? BLUE : "#fff"} stroke={info === part ? BLUE : "#dee2e6"} />
      <text x={x} y={y + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={info === part ? "#fff" : MUTED} pointerEvents="none">?</text>
    </Tap>
  );
  const after = (x: number, title: string, size = 13) => x + title.length * size * 0.55 + 16;

  // ---- the chain ------------------------------------------------------------------------------------------------------
  const chainRow = (
    <g>
      <text x={IX} y={16} fontSize={13} fontWeight={700} fill={INK}>{w.chainTitle}</text>
      {ask("chain", after(IX, w.chainTitle), 12)}
      {d.chain.slice(-5).map((b, k) => {
        const x = IX + 8 + k * 140;
        const mine = b.by === "You";
        return (
          <g key={b.height} data-chain={b.height} data-by={b.by}>
            {k > 0 && <line x1={x - 16} y1={48} x2={x} y2={48} stroke={MUTED} strokeWidth={2} />}
            <rect x={x} y={26} width={124} height={46} rx={8} fill={mine ? "#f3d9fa" : "#f1f3f5"} stroke={mine ? PURPLE : "#adb5bd"} />
            <text x={x + 8} y={42} fontSize={13} fontWeight={700} fill={INK}>{`#${b.height}`}</text>
            <text x={x + 116} y={42} fontSize={10} textAnchor="end" fill={mine ? PURPLE : MUTED}>{fill(w.by, { who: name(b.by) })}</text>
            <text x={x + 8} y={64} fontSize={10} fontFamily={MONO} fill={INK}>{`${b.hash.slice(0, 14)}…`}</text>
          </g>
        );
      })}
    </g>
  );

  // ---- validators and the lottery --------------------------------------------------------------------------------------
  let at = 0;
  const barY = TOP + 24;
  const rowY = TOP + 108;
  const validators = (
    <g>
      <text x={IX} y={TOP + 12} fontSize={14} fontWeight={700} fill={INK}>{w.validatorsTitle}</text>
      {ask("stake", after(IX, w.validatorsTitle, 14), TOP + 8)}
      {tix.map((t) => {
        const x = IX + (at / total) * IW;
        const bw = (t.stake / total) * IW;
        at += t.stake;
        return (
          <g key={t.who} data-ticket={t.who}>
            <rect x={x} y={barY} width={bw} height={26} fill={COLOR[t.who]} stroke="#fff" strokeWidth={2} />
            {bw > 30 && <text x={x + bw / 2} y={barY + 17} fontSize={11} textAnchor="middle" fill={INK} pointerEvents="none">{name(t.who)}</text>}
          </g>
        );
      })}
      <path d={`M ${IX + ((d.roll + 0.5) / total) * IW} ${barY + 28} l -6 10 h 12 z`} fill={INK} />
      <text x={IX} y={barY + 56} fontSize={11} fontFamily={MONO} fill={INK} data-picked={d.picked ?? ""}>
        {fill(w.lottery, { h: d.chain.length, slot: d.slot, total, roll: d.roll, who: name(d.picked ?? undefined) })}
      </text>
      {ask("lottery", IX + IW - 10, barY + 52)}
      {[...OTHERS, "You" as const].map((who, k) => {
        const y = rowY + k * 30;
        const stake = who === "You" ? d.slotStake : d.stakes[who];
        const inIt = who === "You" ? counts(d) : stake >= MIN_STAKE;
        return (
          <g key={who} data-validator={who}>
            <rect x={IX} y={y - 16} width={14} height={14} rx={3} fill={COLOR[who]} stroke="#868e96" />
            <text x={IX + 22} y={y - 4} fontSize={13} fontWeight={600} fill={INK}>{name(who)}</text>
            <text x={IX + 80} y={y - 4} fontSize={12} fill={inIt ? INK : RED}>
              {inIt ? fill(w.staked, { n: stake, p: Math.round((stake / total) * 100) }) : fill(w.notValidator, { n: stake, min: MIN_STAKE })}
            </text>
            {who !== "You" && d.asleep.includes(who) && <text x={IX + 184} y={y - 4} fontSize={12} fill={MUTED}>{w.asleep}</text>}
            {who !== "You" && reportButton(who, y)}
          </g>
        );
      })}
      <text x={IX} y={rowY + 5 * 30 + 4} fontSize={13} fontWeight={600} fill={INK}>{w.yourStake}</text>
      <g data-stake={d.stake}>
        <NumBox x={IX + 120} y={rowY + 5 * 30 - 16} w={96} h={30} size={15} value={d.stake} min={0} max={d.coins} label={w.yourStake} onChange={(v) => set(setStake(d, v))} />
      </g>
      {d.stake !== d.slotStake && <text x={IX + 226} y={rowY + 5 * 30 + 4} fontSize={11} fill={BLUE}>{w.nextSlot}</text>}
      <text x={IX} y={rowY + 5 * 30 + 36} fontSize={13} fill={INK} data-coins={d.coins}>{fill(w.coins, { coins: d.coins, stake: d.slotStake })}</text>
      {ask("report", IX + IW - 10, TOP + 8)}
    </g>
  );
  function reportButton(who: Other, y: number) {
    const done = d.reports.includes(who);
    return (
      <Tap label={fill(w.reportLabel, { who })} onTap={() => set(report(d, who))} data={{ "data-report": who }}>
        <rect x={IX + IW - 86} y={y - 20} width={86} height={22} rx={11} fill={done ? "#ffe3e3" : "#fff5f5"} stroke={done ? RED : "#ffa8a8"} />
        <text x={IX + IW - 43} y={y - 5} fontSize={11} textAnchor="middle" fill={done ? RED : INK} pointerEvents="none">{done ? w.reported : w.reportShort}</text>
      </Tap>
    );
  }

  // ---- this slot ------------------------------------------------------------------------------------------------------
  const slotTitle = d.picked === "You" ? fill(w.slotYou, { slot: d.slot }) : fill(w.slotTitle, { slot: d.slot, who: name(d.picked ?? undefined) });
  let y = TOP + 34;
  const card = (p: Prop) => {
    const open = d.checked === p.id;
    const f = flaw(d.chain, p);
    const lines = open
      ? [
          { text: fill(w.checkParent, { a: p.parent, b: d.chain.length }), ok: f?.kind !== "parent" },
          { text: fill(w.checkReward, { a: p.reward, b: 2 }), ok: f?.kind !== "reward" },
        ]
      : [];
    const top = y;
    const h = 80 + lines.length * 15;
    y += h + 8;
    const v = voteStake(d, p);
    const mine = p.votes.includes("You");
    const barW = BW - 40;
    const label = fill(w.blockTitle, { id: p.id, who: name(p.by), p: p.parent });
    return (
      <g key={p.id} data-block={p.id} data-votes={v}>
        <Tap label={fill(w.voteLabel, { block: label })} onTap={() => set(vote(d, p.id))}>
          <rect x={BX + 10} y={top} width={BW - 20} height={h} rx={8} fill="#fff" stroke={mine ? GREEN : open ? BLUE : "#ced4da"} strokeWidth={mine || open ? 2 : 1} />
          <text x={BX + 20} y={top + 17} fontSize={13} fontWeight={700} fill={INK}>{label}</text>
          <text x={BX + 20} y={top + 33} fontSize={11} fill={MUTED}>{fill(w.blockLine, { n: p.pays })}</text>
          {lines.map((l, k) => (
            <text key={k} x={BX + 20} y={top + 49 + k * 15} fontSize={11} fontFamily={MONO} fill={l.ok ? GREEN : RED}>{`${l.text} ${l.ok ? "✓" : "✗"}`}</text>
          ))}
          <rect x={BX + 20} y={top + h - 22} width={barW} height={10} rx={5} fill="#f1f3f5" />
          <rect x={BX + 20} y={top + h - 22} width={Math.min(1, v / total) * barW} height={10} rx={5} fill={v >= need ? GREEN : BLUE} />
          <line x1={BX + 20 + (need / total) * barW} y1={top + h - 26} x2={BX + 20 + (need / total) * barW} y2={top + h - 8} stroke={INK} strokeWidth={2} />
          <text x={BX + 20} y={top + h - 27} fontSize={10} fill={INK}>{fill(w.votesLine, { v, need })}</text>
          {mine && <text x={BX + BW - 20} y={top + 17} fontSize={12} fontWeight={700} textAnchor="end" fill={GREEN}>{w.youVoted}</text>}
        </Tap>
        <Tap label={fill(w.checkLabel, { id: p.id })} onTap={() => set(toggleCheck(d, p.id))} data={{ "data-check": p.id }}>
          <rect x={BX + BW - 64} y={top + 22} width={40} height={22} rx={11} fill={open ? BLUE : "#e7f5ff"} stroke={BLUE} />
          <text x={BX + BW - 44} y={top + 38} fontSize={12} textAnchor="middle" pointerEvents="none">🔍</text>
        </Tap>
      </g>
    );
  };
  const slot = (
    <g>
      <rect x={BX} y={TOP} width={BW} height={H - TOP - 8} rx={12} fill="#f8f9fa" stroke="#adb5bd" />
      <text x={BX + 12} y={TOP + 22} fontSize={14} fontWeight={700} fill={d.picked === "You" ? PURPLE : INK}>{slotTitle}</text>
      {ask("block", after(BX + 12, slotTitle, 14), TOP + 17)}
      {!d.props.length && <text x={BX + 16} y={TOP + 52} fontSize={12} fill={MUTED}>{d.picked === "You" ? w.proposeHint : w.noBlock}</text>}
      {d.props.slice(0, 3).map(card)}
      {d.props.length > 3 && <text x={BX + 16} y={y + 4} fontSize={11} fill={MUTED}>{`+${d.props.length - 3}`}</text>}
      {ask("vote", BX + BW - 18, TOP + 17)}
      <Pill x={BX + 10} y={H - 104} w={BW - 20} h={32} size={14} text={w.propose} onTap={() => set(propose(d))} />
      <Pill x={BX + 10} y={H - 62} w={BW - 20} h={40} text={w.endSlot} strong onTap={() => set(endSlot(d))} />
    </g>
  );

  const [head, ...older] = d.log;
  const line = (e: Entry) =>
    `${e.added ? fill(w.slotAdded, { slot: e.slot, n: e.added.height, who: name(e.added.by) }) : fill(w.slotEmpty, { slot: e.slot })} ${e.won || e.lost ? fill(w.coinsChange, { won: e.won, lost: e.lost }) : ""}${
      e.cheat ? ` ${fill(e.cheat.reported ? w.cheatCaught : w.cheatMissed, { who: e.cheat.who, pay: REPORT_PAY })}` : ""}`;
  const vars = (m: Mistake) => ({
    a: m.a ?? "", b: m.b ?? "", id: m.id ?? "", who: name(m.who), cost: m.cost,
    what: m.kind ? fill(m.kind === "parent" ? w.checkParent : w.checkReward, { a: m.a ?? "", b: m.b ?? "" }) : "",
  });

  return (
    <>
      <p className="live-said geo-prompt">{w.intro}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        {chainRow}
        {validators}
        {slot}
      </svg>
      <Lessons w={w} rules={w.rules} all={RULES} learned={d.learned} broken={d.broken}
        info={info && { part: info, name: w.partNames[info], text: w.parts[info] }}
        head={head && { what: head.mistakes.length ? "mistakes" : head.added ? "added" : "empty", text: line(head), tone: head.mistakes.length ? "bad" : head.added ? "good" : "plain" }}
        lessons={head ? head.mistakes.map((m) => ({ rule: m.rule, v: vars(m) })) : []}
        older={older.slice(0, 4).map(line)} />
    </>
  );
}
