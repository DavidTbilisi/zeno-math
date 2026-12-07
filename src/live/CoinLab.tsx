// Design your coin: its name over the picture, the rules on the left (a number box each, ? for what it is), Launch,
// and on the right what 100 block times of the last launch did: blocks kept and wasted, waits, coins, the founder's
// share, with a chart of coins and one of payments waiting. Under it what happened and the rulebook.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { DEMAND, HALVINGS, LONG, RULES, RUN, SIZES, TIMES, judge, launch, run, type CoinEntry, type CoinRule, type CoinRules } from "../math/coinLab";
import { BLUE, MUTED, NumBox, Pill, RED, keyTap } from "./hand";
import { Lessons } from "./Lessons";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 470;
const IX = 14;
const RX = 372;
const RW = 336;
const ROW = 60;
type Part = "consensus" | "time" | "reward" | "halving" | "size" | "founder";

function Tap({ label, onTap, children, data }: { label: string; onTap: () => void; children: ReactNode; data?: Record<string, string> }) {
  return (
    <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onTap(); }} onKeyDown={(e: KeyboardEvent) => keyTap(e, onTap)} {...data}>
      <title>{label}</title>
      {children}
    </g>
  );
}

/** A line chart of `ys` in a box, its top value written at the top. */
function Chart({ x, y, w, h, ys, color, title }: { x: number; y: number; w: number; h: number; ys: number[]; color: string; title: string }) {
  const top = Math.max(1, ...ys);
  const pts = ys.map((v, k) => `${(x + (k / Math.max(1, ys.length - 1)) * w).toFixed(1)},${(y + h - (v / top) * h).toFixed(1)}`).join(" ");
  return (
    <g>
      <text x={x} y={y - 6} fontSize={12} fill={MUTED}>{`${title} · max ${top.toLocaleString()}`}</text>
      <rect x={x} y={y} width={w} height={h} fill="#f8f9fa" stroke="#e9ecef" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2.5} />
    </g>
  );
}

export function CoinLab({ state: d, set, w: words, svgRef }: PieceProps<"coinLab">) {
  const w = words.coinLab;
  const [info, setInfo] = useState<Part | null>(null);
  const r = d.rules;
  const coin = d.name.trim() || w.defaultName;
  const put = (patch: Partial<CoinRules>) => set({ ...d, rules: { ...r, ...patch } });

  const ask = (part: Part, x: number, y: number) => (
    <Tap label={fill(w.whatIs, { part: w.partNames[part] })} onTap={() => setInfo(info === part ? null : part)} data={{ "data-part": part }}>
      <rect x={x - 9} y={y - 9} width={18} height={18} rx={9} fill={info === part ? BLUE : "#fff"} stroke={info === part ? BLUE : "#dee2e6"} />
      <text x={x} y={y + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={info === part ? "#fff" : MUTED} pointerEvents="none">?</text>
    </Tap>
  );
  const row = (k: number, part: Part, control: ReactNode, note?: string) => {
    const y = 40 + k * ROW;
    return (
      <g key={part} data-rule-row={part}>
        <text x={IX} y={y + 14} fontSize={13} fontWeight={700} fill={INK}>{w.partNames[part]}</text>
        {ask(part, IX + w.partNames[part].length * 7.4 + 18, y + 10)}
        {control}
        {note && <text x={IX + 176} y={y + 46} fontSize={11} fill={MUTED}>{note}</text>}
      </g>
    );
  };
  const box = (k: number, part: Part, value: number, min: number, max: number, show: (v: number) => string, on: (v: number) => void) => (
    <g data-box={part} data-value={value}>
      <NumBox x={IX} y={40 + k * ROW + 22} w={160} h={34} size={17} value={value} min={min} max={max} label={w.partNames[part]} show={show} onChange={on} />
    </g>
  );

  // ---- the rules ----------------------------------------------------------------------------------------------------
  const rules = (
    <g>
      <text x={IX} y={20} fontSize={15} fontWeight={700} fill={INK}>{fill(w.rulesTitle, { coin })}</text>
      {row(0, "consensus", (
        <g data-pos={r.pos ? "1" : "0"}>
          <Pill x={IX} y={62} w={160} h={32} size={13} text={`⛏ ${w.pow}`} on={!r.pos} onTap={() => put({ pos: false })} />
          <Pill x={IX + 170} y={62} w={160} h={32} size={13} text={`🪙 ${w.pos}`} on={r.pos} onTap={() => put({ pos: true })} />
        </g>
      ))}
      {row(1, "time", box(1, "time", r.time, 0, TIMES.length - 1, (v) => fill(w.seconds, { n: TIMES[v] }), (time) => put({ time })), w.bitcoinTime)}
      {row(2, "reward", box(2, "reward", r.reward, 0, 100, (v) => fill(w.coins, { n: v }), (reward) => put({ reward })), w.bitcoinReward)}
      {row(3, "halving", box(3, "halving", r.halving, 0, HALVINGS.length - 1, (v) => (HALVINGS[v] ? fill(w.blocks, { n: HALVINGS[v] }) : w.never), (halving) => put({ halving })), w.bitcoinHalving)}
      {row(4, "size", box(4, "size", r.size, 0, SIZES.length - 1, (v) => fill(w.payments, { n: SIZES[v] }), (size) => put({ size })), fill(w.demand, { n: DEMAND * 60 }))}
      {row(5, "founder", box(5, "founder", r.founder / 10, 0, 9, (v) => `${v * 10} %`, (v) => put({ founder: v * 10 })), w.founderNote)}
      <Pill x={IX} y={H - 52} w={330} h={42} size={17} text={`🚀 ${fill(w.launch, { coin })}`} strong onTap={() => set(launch(d))} />
    </g>
  );

  // ---- what the last launch did -------------------------------------------------------------------------------------------
  const L = d.launched;
  const x = L && run(L);
  const bad = new Set<CoinRule>(L ? judge(L, x!).map((m) => m.rule) : []);
  const stat = (k: number, rule: CoinRule | null, text: string, key: string) => {
    const wrong = rule !== null && bad.has(rule);
    return (
      <text key={key} x={RX + 12} y={62 + k * 24} fontSize={13} fill={wrong ? RED : INK} data-stat={key} data-bad={wrong ? "1" : "0"}>
        {`${wrong ? "✗" : "✓"} ${text}`}
      </text>
    );
  };
  const results = (
    <g>
      <rect x={RX} y={8} width={RW} height={H - 16} rx={12} fill="#fcfcfd" stroke="#dee2e6" />
      {!L || !x ? (
        <text x={RX + RW / 2} y={H / 2} fontSize={14} textAnchor="middle" fill={MUTED}>{w.notYet}</text>
      ) : (
        <>
          <text x={RX + 12} y={32} fontSize={15} fontWeight={700} fill={INK}>{fill(w.resultTitle, { coin, n: d.log[0]?.n ?? 1, run: RUN })}</text>
          {stat(0, "tooFast", fill(w.statBlocks, { blocks: x.blocks, wasted: x.wasted }), "blocks")}
          {stat(1, x.stopAt === null ? "jam" : "noPay", x.stopAt === null ? fill(w.statWait, { w: x.wait < 120 ? fill(w.secs, { n: x.wait }) : fill(w.mins, { n: Math.round(x.wait / 60) }) }) : fill(w.statStopped, { a: x.stopAt }), "wait")}
          {stat(2, null, fill(w.statCoins, { n: (x.supply.at(-1) ?? 0).toLocaleString() }), "coins")}
          {stat(3, "endless", x.capped ? fill(w.statCap, { n: x.longRun.toLocaleString() }) : fill(w.statEndless, { n: x.longRun.toLocaleString(), long: LONG.toLocaleString() }), "end")}
          {stat(4, L.pos ? "founderStake" : "founderRich", fill(w.statFounder, { n: x.founderCoins.toLocaleString(), f: L.founder }), "founder")}
          <Chart x={RX + 14} y={210} w={RW - 28} h={90} ys={x.supply} color="#f08c00" title={w.chartCoins} />
          <Chart x={RX + 14} y={340} w={RW - 28} h={90} ys={x.queue} color={BLUE} title={w.chartQueue} />
          {JSON.stringify(L) !== JSON.stringify(r) && <text x={RX + RW / 2} y={H - 18} fontSize={12} textAnchor="middle" fill={MUTED}>{w.changed}</text>}
        </>
      )}
    </g>
  );

  const [head, ...older] = d.log;
  const line = (e: CoinEntry) => fill(e.mistakes.length ? w.launchBad : w.launchGood, { n: e.n, k: e.mistakes.length });
  return (
    <>
      <label className="live-field" style={{ display: "block", textAlign: "center", margin: "0 0 6px" }}>
        {`${w.nameLabel} `}
        <input value={d.name} maxLength={20} placeholder={w.defaultName} aria-label={w.nameLabel} spellCheck={false} onChange={(e) => set({ ...d, name: e.target.value })} />
      </label>
      <p className="live-said geo-prompt">{w.intro}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        {rules}
        {results}
      </svg>
      <Lessons w={w} rules={w.rules} all={RULES} learned={d.learned} broken={d.broken}
        info={info && { part: info, name: w.partNames[info], text: w.parts[info] }}
        head={head && { what: head.mistakes.length ? "mistakes" : "good", text: line(head), tone: head.mistakes.length ? "bad" : "good" }}
        lessons={head ? head.mistakes.map((m) => ({ rule: m.rule, v: m.v })) : []}
        older={older.slice(0, 4).map(line)} />
    </>
  );
}
