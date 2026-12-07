// Smart contract sandbox: the trip fund's code on the left (tap a "need" line to turn the check on or off, ↑ to move a
// withdraw line up, then deploy), on the right who has what, a call to send as anyone, the fox's attack and how the
// last call ran line by line. Under it what happened and the rulebook.
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { FNS, PEOPLE, RULES, VOTES_NEEDED, attack, deploy, moveUp, newVersion, send, toggle, type ContractEntry, type Step, type Toggle } from "../math/contractLab";
import { BLUE, GREEN, MUTED, NumBox, Pill, RED, keyTap } from "./hand";
import { Lessons } from "./Lessons";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 720;
const H = 470;
const IX = 12;
const CW = 348;
const RX = 372;
const RW = 336;
const ROW = 26;
const MONO = "ui-monospace, Menlo, Consolas, monospace";
type Part = "code" | "call" | "attack";

function Tap({ label, onTap, children, data }: { label: string; onTap: () => void; children: ReactNode; data?: Record<string, string> }) {
  return (
    <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "pointer" }} onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onTap(); }} onKeyDown={(e: KeyboardEvent) => keyTap(e, onTap)} {...data}>
      <title>{label}</title>
      {children}
    </g>
  );
}

export function ContractLab({ state: d, set, w: words, svgRef }: PieceProps<"contractLab">) {
  const w = words.contractLab;
  const [info, setInfo] = useState<Part | null>(null);
  const c = d.code;
  const live = d.deployed > 0;
  const who = (p: (typeof PEOPLE)[number]) => w.people[p];

  const ask = (part: Part, x: number, y: number) => (
    <Tap label={fill(w.whatIs, { part: w.partNames[part] })} onTap={() => setInfo(info === part ? null : part)} data={{ "data-part": part }}>
      <rect x={x - 9} y={y - 9} width={18} height={18} rx={9} fill={info === part ? BLUE : "#fff"} stroke={info === part ? BLUE : "#dee2e6"} />
      <text x={x} y={y + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill={info === part ? "#fff" : MUTED} pointerEvents="none">?</text>
    </Tap>
  );

  // ---- the code -----------------------------------------------------------------------------------------------------
  const y0 = 44;
  const head = (k: number, text: string) => (
    <text key={`h${k}`} x={IX + 10} y={y0 + k * ROW + 17} fontSize={13} fontWeight={700} fontFamily={MONO} fill={INK}>{text}</text>
  );
  // A line of code; a "need" line can be switched off (struck through), a withdraw line moved up.
  const line = (k: number, text: string, opts: { check?: Toggle; up?: number; key: string }) => {
    const y = y0 + k * ROW;
    const on = opts.check ? c[opts.check] : true;
    const body = (
      <>
        <rect x={IX + 22} y={y + 2} width={CW - 60} height={ROW - 4} rx={5} fill={opts.check ? (on ? "#ebfbee" : "#fff5f5") : "#f8f9fa"} stroke={opts.check ? (on ? "#b2f2bb" : "#ffc9c9") : "#e9ecef"} />
        {opts.check && <text x={IX + 32} y={y + 18} fontSize={13} fill={on ? GREEN : RED} pointerEvents="none">{on ? "☑" : "☐"}</text>}
        <text x={IX + (opts.check ? 50 : 32)} y={y + 17} fontSize={12} fontFamily={MONO} fill={on ? INK : MUTED} style={{ textDecoration: on ? undefined : "line-through" }} pointerEvents="none">{text}</text>
      </>
    );
    return (
      <g key={opts.key} data-line={opts.key} data-on={on ? "1" : "0"}>
        {opts.check ? <Tap label={fill(w.lineToggle, { line: text })} onTap={() => set(toggle(d, opts.check!))}>{body}</Tap> : body}
        {opts.up !== undefined && opts.up > 0 && (
          <Tap label={fill(w.moveUp, { line: text })} onTap={() => set(moveUp(d, opts.up!))} data={{ "data-up": opts.key }}>
            <rect x={IX + CW - 34} y={y + 2} width={26} height={ROW - 4} rx={5} fill="#fff" stroke="#ced4da" />
            <text x={IX + CW - 21} y={y + 18} fontSize={13} textAnchor="middle" fill={INK} pointerEvents="none">↑</text>
          </Tap>
        )}
      </g>
    );
  };
  const stepLine = (s: Step, k: number, at: number) =>
    line(at, w.lines[s], { check: s === "check" ? "withdrawCheck" : undefined, up: k, key: s });
  const code = (
    <g>
      <rect x={IX} y={8} width={CW} height={H - 16} rx={12} fill="#fff" stroke={live ? "#adb5bd" : BLUE} strokeWidth={live ? 1 : 1.5} data-deployed={d.deployed} />
      <text x={IX + 12} y={30} fontSize={15} fontWeight={700} fill={INK}>{fill(w.title, { v: live ? d.deployed : d.versions + 1 })}</text>
      {ask("code", IX + 160, 25)}
      <text x={IX + CW - 12} y={30} fontSize={11} textAnchor="end" fill={live ? MUTED : BLUE}>{live ? w.live : w.draft}</text>
      {head(0, "deposit(x)")}
      {line(1, w.lines.add, { key: "add" })}
      {head(2, "withdraw(x)")}
      {c.order.map((s, k) => stepLine(s, k, 3 + k))}
      {head(6, "close()")}
      {line(7, w.lines.owner, { check: "closeCheck", key: "owner" })}
      {line(8, w.lines.sendAll, { key: "sendAll" })}
      {head(9, "vote()")}
      {line(10, w.lines.notVoted, { check: "voteCheck", key: "notVoted" })}
      {line(11, w.lines.count, { key: "count" })}
      {line(12, fill(w.lines.payPlan, { need: VOTES_NEEDED }), { key: "payPlan" })}
      {live
        ? <Pill x={IX + 12} y={H - 56} w={CW - 24} h={40} size={15} text={w.newVersion} onTap={() => set(newVersion(d))} />
        : <Pill x={IX + 12} y={H - 56} w={CW - 24} h={40} size={16} text={w.deploy} strong onTap={() => set(deploy(d))} />}
    </g>
  );

  // ---- who has what, a call, the fox -------------------------------------------------------------------------------------
  const f = d.fund;
  const table = (
    <g>
      <text x={RX + 12} y={24} fontSize={13} fontWeight={700} fill={INK}>{w.tableTitle}</text>
      <text x={RX + 200} y={24} fontSize={11} textAnchor="end" fill={MUTED}>{w.wallet}</text>
      <text x={RX + 300} y={24} fontSize={11} textAnchor="end" fill={MUTED}>{w.inFund}</text>
      {PEOPLE.map((p, k) => (
        <g key={p} data-person={p} data-wallet={f.wallet[p]} data-bal={f.bal[p]}>
          <text x={RX + 12} y={44 + k * 19} fontSize={12} fill={p === "Fox" ? "#e8590c" : INK}>{who(p)}</text>
          <text x={RX + 200} y={44 + k * 19} fontSize={12} textAnchor="end" fill={INK}>{live ? f.wallet[p] : "–"}</text>
          <text x={RX + 300} y={44 + k * 19} fontSize={12} textAnchor="end" fill={f.bal[p] < 0 ? RED : INK}>{live ? f.bal[p] : "–"}</text>
        </g>
      ))}
      <text x={RX + 12} y={146} fontSize={13} fontWeight={700} fill={INK} data-held={live ? f.held : ""}>{live ? fill(w.holds, { n: f.held }) : w.deployFirst}</text>
      {live && <text x={RX + 12} y={164} fontSize={11} fill={MUTED}>{fill(w.votes, { n: f.voted.length, need: VOTES_NEEDED })}</text>}
    </g>
  );
  const amount = d.fn === "deposit" || d.fn === "withdraw";
  const call = (
    <g>
      <text x={RX + 12} y={190} fontSize={13} fontWeight={700} fill={INK}>{w.callTitle}</text>
      {ask("call", RX + 12 + w.callTitle.length * 7.2 + 12, 186)}
      {PEOPLE.map((p, k) => (
        <Pill key={p} x={RX + 8 + k * 64} y={198} w={60} h={26} size={11} text={who(p)} on={d.caller === p} disabled={!live} onTap={() => set({ ...d, caller: p })} />
      ))}
      {FNS.map((fn, k) => (
        <Pill key={fn} x={RX + 8 + k * 80} y={230} w={76} h={26} size={12} text={fn} on={d.fn === fn} disabled={!live} onTap={() => set({ ...d, fn })} />
      ))}
      {amount && (
        <g data-box="x" data-value={d.x}>
          <NumBox x={RX + 8} y={262} w={110} h={30} size={14} value={d.x} min={1} max={30} label={w.amount} show={(v) => fill(w.coins, { n: v })} onChange={(x) => set({ ...d, x })} />
        </g>
      )}
      <Pill x={RX + (amount ? 126 : 8)} y={262} w={amount ? 202 : 320} h={30} size={13} text={fill(w.sendCall, { fn: d.fn })} strong disabled={!live} onTap={() => set(send(d))} />
      <Pill x={RX + 8} y={300} w={RW - 40} h={32} size={14} text={w.attack} disabled={!live} onTap={() => set(attack(d))} />
      {ask("attack", RX + RW - 18, 316)}
    </g>
  );
  // How the last call ran: its first lines and its last, the rest counted.
  const t = d.trace;
  const shown = t.length > 6 ? [...t.slice(0, 4), null, t[t.length - 1]] : t;
  const trace = (
    <g data-trace={t.length}>
      <rect x={RX} y={344} width={RW} height={H - 352} rx={10} fill="#f8f9fa" stroke="#e9ecef" />
      <text x={RX + 10} y={362} fontSize={12} fontWeight={700} fill={MUTED}>{w.traceTitle}</text>
      {shown.map((l, k) => (
        <text key={k} x={RX + 10} y={380 + k * 15} fontSize={11} fontFamily={MONO} fill={!l ? MUTED : l.ok ? INK : RED}>
          {!l ? fill(w.more, { n: t.length - 5 }) : `${l.ok ? "✓" : "✗"} ${fill(w.trace[l.key as keyof typeof w.trace], { ...l.v, who: l.v.who ? who(l.v.who as (typeof PEOPLE)[number]) : "" })}`}
        </text>
      ))}
    </g>
  );

  const [last, ...older] = d.log;
  const said = (e: ContractEntry) =>
    e.kind === "call" ? fill(e.ok ? w.log.callOk : w.log.callFail, { who: who(e.call.by), fn: e.call.fn })
    : e.kind === "attack" ? fill(e.worked ? w.log.attackBad : w.log.attackGood, { worked: e.worked, took: e.took })
    : e.kind === "deploy" ? fill(w.log.deploy, { v: e.version })
    : fill(w.log.lateFix, e.mistakes[0]?.v ?? {});
  return (
    <>
      <p className="live-said geo-prompt">{w.intro}</p>
      <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        {code}
        {table}
        {call}
        {trace}
      </svg>
      <Lessons w={w} rules={w.rules} all={RULES} learned={d.learned} broken={d.broken}
        info={info && { part: info, name: w.partNames[info], text: w.parts[info] }}
        head={last && { what: last.kind, text: said(last), tone: last.mistakes.length ? "bad" : last.kind === "attack" ? "good" : "plain" }}
        lessons={last ? last.mistakes.map((m) => ({ rule: m.rule, v: m.v })) : []}
        older={older.slice(0, 2).map(said)} />
    </>
  );
}
