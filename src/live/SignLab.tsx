// Sign a transaction: Ana's and Beka's wallets, each with coins, a private key and a public key, and the payment between
// them. Tap coins into the payment, drag a private key onto it to sign, send it to the network, which checks the
// signature with the sender's public key (the sum written out). Sorting: check four payments that came in and drag each
// to the next block or the bin. Forging: hold the signature to try every s until the check passes.
import { useState, type KeyboardEvent } from "react";
import { txText } from "../math/blockchain";
import {
  KEYS,
  SIGN_LADDER,
  SIGN_NOTICES,
  WALLETS,
  accept,
  addCoin,
  check,
  guess,
  guessRoom,
  hashNum,
  refusal,
  rightPlace,
  sign,
  signPuzzleOf,
  signStart,
  starsFor,
  takeCoin,
  type LiveSign,
  type Who,
} from "../math/signLab";
import { BLUE, GREEN, MUTED, Pill, RED, inBox, keyTap, useDrag, useHold } from "./hand";
import { starText } from "./ladderUi";
import { fill, FONT, INK, type PieceProps } from "./ui";
import { GameActions, GameHead, Said, Stage, useGame, type Line } from "./useGame";

const W = 700;
const H = 420;
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const WALLET = { w: 200, h: 228 };
const wx = (who: Who) => (who === "Ana" ? 16 : W - 16 - WALLET.w);
const CARD = { x: 232, y: 10, w: 236, h: 228 };
const ZONES = { chain: { x: 16, y: 240, w: 326, h: 120 }, bin: { x: 358, y: 240, w: 326, h: 120 } };

type Drag = { key: Who } | { card: number };

export function SignLab({ state, set, w: words, svgRef }: PieceProps<"signLab">) {
  const [w, g] = [words.signLab, words.game];
  const p = signPuzzleOf(state);
  const game = useGame({
    key: "zeno.signlab.v1", size: SIGN_LADDER.length, notices: SIGN_NOTICES, modes: ["puzzle", "free"], state, set,
    fresh: { said: null }, stagePatch: (k) => signStart(SIGN_LADDER[k]), freePatch: signStart(null),
  });
  const [said, setSaid] = useState<{ text: string; tone: "ok" | "wrong"; on: unknown } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  // Forging: the signature held spins through guesses, handed to the board when let go.
  const putGuess = (s: LiveSign) => {
    const patch = { sig: s.sig, tries: s.tries };
    if (s.sig && check(s.tx, s.sig.s).ok) {
      setSaid({ text: fill(w.guessed, { n: s.tries.toLocaleString(), s: s.sig.s }), tone: "ok", on: s.sig });
      return game.step(patch);
    }
    game.tap(patch);
  };
  const { shown: d, hand } = useHold(state, guess, guessRoom, putGuess, w.guessLabel);
  const last = said && said.on === (p?.goal === "sort" ? d.inbox : d.sig) ? said : null;

  const say = (text: string, ok: boolean, on: unknown) => setSaid({ text, tone: ok ? "ok" : "wrong", on });
  const from = d.tx.from as Who;
  const key = KEYS[from];
  const sum = d.sig ? check(d.tx, d.sig.s) : null;

  // ---- moves ----------------------------------------------------------------------------------------------------
  const coinIn = (who: Who) => {
    if (d.done || p?.goal === "forge" || (p?.goal === "pay" && who !== "Ana")) return;
    const s = addCoin(d, who);
    if (s === d) return say(fill(w.noCoins, { who }), false, d.sig);
    const tampered = !!d.sig && s.sig === d.sig;
    if (tampered) say(w.changedAfter, false, s.sig);
    game.spot({ tx: s.tx, sig: s.sig }, tampered ? "tamper" : null);
  };
  const coinOut = () => {
    if (d.done || p?.goal === "forge" || d.tx.amount === 0) return;
    const s = takeCoin(d);
    if (d.sig) say(w.changedAfter, false, s.sig);
    game.spot({ tx: s.tx }, d.sig ? "tamper" : null);
  };
  const signBy = (by: Who) => {
    if (d.done || p?.goal === "sort" || p?.goal === "forge") return;
    if (d.tx.amount === 0) return say(w.nothingToSign, false, d.sig);
    const s = sign(d, by);
    const ok = check(s.tx, s.sig!.s).ok;
    say(fill(ok ? w.signedOk : w.signedWrong, { by, from }), ok, s.sig);
    game.spot({ sig: s.sig }, ok ? null : "wrongKey");
  };
  const send = () => {
    if (d.done) return;
    const why = refusal(d);
    if (why) {
      say(fill(w.refused[why], { from }), false, d.sig);
      return p ? game.miss({ misses: d.misses + 1 }) : game.tap({});
    }
    const s = accept(d);
    say(fill(w.accepted, { pay: txText(d.tx) }), true, s.sig);
    if (!p) return game.spot({ coins: s.coins, tx: s.tx, sig: s.sig }, null);
    if (p.goal === "pay" && txText(d.tx) !== txText(p.tx)) {
      say(fill(w.notAsked, { pay: txText(p.tx) }), false, d.sig);
      return game.miss({ misses: d.misses + 1 });
    }
    game.win({ stars: starsFor(d.misses), patch: { coins: s.coins, tx: d.tx, done: true }, notice: () => (p.goal === "forge" ? "brute" : null) });
  };
  const checkCard = (k: number) => {
    if (d.done) return;
    setPicked(k);
    if (!d.checked.includes(k)) game.tap({ checked: [...d.checked, k] });
  };
  const place = (k: number, put: "chain" | "bin") => {
    const x = d.inbox[k];
    if (d.done || !x || x.put) return;
    setPicked(null);
    if (rightPlace(x) !== put) {
      say(fill(put === "chain" ? w.notThis : w.wasGood, { pay: txText(x.tx) }), false, d.inbox);
      return game.miss({ misses: d.misses + 1 });
    }
    const inbox = d.inbox.map((y, i) => (i === k ? { ...y, put } : y));
    say(fill(put === "chain" ? w.onChain : w.binned, { pay: txText(x.tx) }), true, inbox);
    if (inbox.every((y) => y.put)) return game.win({ stars: starsFor(d.misses), patch: { inbox, done: true } });
    // The two to refuse: one changed after it was signed (to Gio), one signed with the wrong wallet's key.
    return put === "bin" ? game.spot({ inbox }, x.tx.to === "Gio" ? "tamper" : "wrongKey") : game.step({ inbox });
  };

  const { drag, begin, svgProps } = useDrag<Drag>((e) => {
    if ("key" in e) {
      if (!e.moved || inBox(CARD, e.x, e.y)) signBy(e.key);
      return;
    }
    if (!e.moved) return checkCard(e.card);
    if (inBox(ZONES.chain, e.x, e.y)) place(e.card, "chain");
    else if (inBox(ZONES.bin, e.x, e.y)) place(e.card, "bin");
  });

  // ---- words --------------------------------------------------------------------------------------------------------
  const stars = p && d.done ? starsFor(d.misses) : 0;
  const hint = p?.goal === "sort" ? w.hintSort : p?.goal === "forge" ? w.hintForge : d.sig ? w.hintSend : w.hint;
  const line: Line =
    p && d.done ? { tone: "ok", text: `${last?.text ?? ""} ${fill(w.right, { stars: starText(stars) })}`.trim() }
    : last ? { tone: last.tone, text: last.text }
    : d.said?.kind === "notice" ? { tone: "notice", text: w.notices[d.said.key] }
    : { tone: "hint", text: hint };
  const ask = p ? w.asks[`p${state.stage + 1}` as keyof typeof w.asks] : w.freeAsk;

  // ---- drawing --------------------------------------------------------------------------------------------------------
  const coin = (cx: number, cy: number, k: string, onTap?: () => void, label?: string) => (
    <g key={k} role={onTap ? "button" : undefined} tabIndex={onTap ? 0 : undefined} aria-label={label} style={{ cursor: onTap ? "pointer" : "default" }}
      onClick={onTap} onKeyDown={onTap ? (e: KeyboardEvent) => keyTap(e, onTap) : undefined}>
      <circle cx={cx} cy={cy} r={12} fill="#ffe066" stroke="#f08c00" strokeWidth={1.5} />
      <text x={cx} y={cy + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill="#a65e00" pointerEvents="none">1</text>
    </g>
  );
  const wallet = (who: Who) => {
    const x = wx(who);
    const k = KEYS[who];
    // Coins in the payment have left the wallet, until the payment is sent or taken back.
    const n = d.coins[who] - (d.tx.from === who ? d.tx.amount : 0);
    const canPay = p?.goal !== "forge" && !(p?.goal === "pay" && who !== "Ana");
    const canSign = p?.goal !== "forge";
    return (
      <g key={who} data-wallet={who} data-coins={n}>
        <rect x={x} y={10} width={WALLET.w} height={WALLET.h} rx={12} fill="#f8f9fa" stroke="#adb5bd" />
        <text x={x + 14} y={34} fontSize={16} fontWeight={700} fill={INK}>{fill(w.wallet, { who })}</text>
        <text x={x + WALLET.w - 14} y={34} fontSize={13} textAnchor="end" fill={MUTED}>{fill(w.coins, { n })}</text>
        {Array.from({ length: Math.min(n, 15) }, (_, i) => coin(x + 26 + (i % 6) * 29, 58 + Math.floor(i / 6) * 28, `${who}${i}`,
          canPay ? () => coinIn(who) : undefined, canPay ? fill(w.coinLabel, { who }) : undefined))}
        {canSign && (
          <g data-key={who} role="button" tabIndex={0} aria-label={fill(w.keyLabel, { who })} style={{ cursor: "grab" }}
            onPointerDown={(e) => begin(e, { key: who })} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => signBy(who))}>
            <title>{fill(w.keyLabel, { who })}</title>
            <rect x={x + 14} y={142} width={WALLET.w - 28} height={34} rx={8} fill="#fff4e6" stroke="#e8590c" strokeWidth={1.5} />
            <text x={x + WALLET.w / 2} y={164} fontSize={13} fontWeight={700} textAnchor="middle" fill="#d9480f" pointerEvents="none">{fill(w.privateKey, { d: k.d })}</text>
          </g>
        )}
        <text x={x + 14} y={200} fontSize={12} fill={INK}>{fill(w.publicKey, { n: k.n, e: k.e })}</text>
        <text x={x + 14} y={220} fontSize={10} fill={MUTED}>{fill(w.keyMath, { p: k.p, q: k.q, n: k.n })}</text>
      </g>
    );
  };

  const payCard = () => (
    <g data-pay={txText(d.tx)}>
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={12} fill="#fff" stroke={BLUE} strokeWidth={2}
        strokeDasharray={drag && "key" in drag ? "6 4" : undefined} />
      <text x={CARD.x + 14} y={34} fontSize={16} fontWeight={700} fill={INK}>{w.payment}</text>
      <text x={CARD.x + CARD.w / 2} y={62} fontSize={18} fontWeight={700} textAnchor="middle" fill={INK}>{fill(w.payLine, { from: d.tx.from, to: d.tx.to, amount: d.tx.amount })}</text>
      {d.tx.amount === 0 ? <text x={CARD.x + CARD.w / 2} y={92} fontSize={12} textAnchor="middle" fill={MUTED}>{w.tapCoins}</text>
        : Array.from({ length: Math.min(d.tx.amount, 14) }, (_, i) => coin(CARD.x + 30 + (i % 7) * 29, 86 + Math.floor(i / 7) * 28, `p${i}`,
          p?.goal === "forge" ? undefined : coinOut, w.coinBack))}
      <line x1={CARD.x + 12} x2={CARD.x + CARD.w - 12} y1={148} y2={148} stroke="#dee2e6" />
      {p?.goal === "forge" ? (
        <g role="button" tabIndex={0} aria-label={hand.label} style={{ cursor: "pointer" }} data-sig={d.sig?.s} {...hand.props}>
          <title>{hand.label}</title>
          <rect x={CARD.x + 14} y={158} width={CARD.w - 28} height={60} rx={10} fill={hand.hot ? "#d0ebff" : "#f1f3f5"} stroke={BLUE} strokeWidth={2} />
          <text x={CARD.x + CARD.w / 2} y={184} fontSize={13} textAnchor="middle" fill={MUTED} pointerEvents="none">{w.guessHow}</text>
          <text x={CARD.x + CARD.w / 2} y={208} fontSize={20} fontWeight={700} fontFamily={MONO} textAnchor="middle" fill={INK} pointerEvents="none">{`s = ${d.sig?.s ?? 0}`}</text>
        </g>
      ) : d.sig ? (
        <g data-sig={d.sig.s}>
          <text x={CARD.x + 14} y={176} fontSize={13} fill={MUTED}>{fill(w.signedBy, { by: d.sig.by })}</text>
          <text x={CARD.x + CARD.w / 2} y={206} fontSize={22} fontWeight={700} fontFamily={MONO} textAnchor="middle" fill="#d9480f">{`s = ${d.sig.s}`}</text>
        </g>
      ) : <text x={CARD.x + CARD.w / 2} y={192} fontSize={13} textAnchor="middle" fill={MUTED}>{w.dragKey}</text>}
    </g>
  );

  const network = () => {
    const h = hashNum(d.tx, key.n);
    return (
      <g data-check={sum?.ok ? "1" : "0"}>
        <rect x={16} y={250} width={W - 32} height={92} rx={10} fill={sum ? (sum.ok ? "#ebfbee" : "#fff5f5") : "#f8f9fa"} stroke={sum ? (sum.ok ? GREEN : RED) : "#dee2e6"} />
        <text x={30} y={272} fontSize={13} fontWeight={700} fill={INK}>{fill(w.networkChecks, { from })}</text>
        <text x={30} y={294} fontSize={13} fontFamily={MONO} fill={INK}>{fill(w.hashLine, { n: key.n, h })}</text>
        <text x={30} y={316} fontSize={13} fontFamily={MONO} fill={INK}>{sum ? fill(w.powLine, { s: d.sig!.s, e: key.e, n: key.n, got: sum.got }) : w.noSig}</text>
        {sum && <text x={W - 30} y={316} fontSize={15} fontWeight={700} textAnchor="end" fill={sum.ok ? GREEN : RED}>{sum.ok ? fill(w.match, { h }) : fill(w.noMatch, { got: sum.got, h })}</text>}
      </g>
    );
  };

  const sortView = () => (
    <g>
      {(["chain", "bin"] as const).map((z) => {
        const r = ZONES[z];
        const act = () => picked !== null && place(picked, z);
        return (
          <g key={z} data-zone={z} role="button" tabIndex={0} aria-label={w.zones[z]} style={{ cursor: picked !== null ? "pointer" : "default" }}
            onClick={act} onKeyDown={(e: KeyboardEvent) => keyTap(e, act)}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={12} fill={z === "chain" ? "#ebfbee" : "#fff5f5"} stroke={z === "chain" ? GREEN : RED} strokeDasharray="6 4" />
            <text x={r.x + 14} y={r.y + 24} fontSize={14} fontWeight={700} fill={z === "chain" ? GREEN : RED}>{w.zones[z]}</text>
            {d.inbox.filter((x) => x.put === z).map((x, i) => (
              <text key={i} x={r.x + 14} y={r.y + 50 + i * 20} fontSize={12} fontFamily={MONO} fill={INK}>{fill(w.payLine, { from: x.tx.from, to: x.tx.to, amount: x.tx.amount })}</text>
            ))}
          </g>
        );
      })}
      {d.inbox.map((x, k) => {
        if (x.put) return null;
        const at = drag && "card" in drag && drag.card === k && drag.moved ? [drag.x - 80, drag.y - 20] : [16 + k * 170, 14];
        const c = check(x.tx, x.s);
        const n = KEYS[x.tx.from as Who].n;
        const seen = d.checked.includes(k);
        return (
          <g key={k} data-inbox={k} role="button" tabIndex={0} aria-label={fill(w.cardLabel, { pay: fill(w.payLine, { from: x.tx.from, to: x.tx.to, amount: x.tx.amount }) })}
            aria-pressed={picked === k} style={{ cursor: "grab" }} onPointerDown={(e) => begin(e, { card: k })} onKeyDown={(e: KeyboardEvent) => keyTap(e, () => checkCard(k))}>
            <rect x={at[0]} y={at[1]} width={160} height={210} rx={10} fill="#fff" stroke={picked === k ? BLUE : "#adb5bd"} strokeWidth={picked === k ? 3 : 1.5} />
            <text x={at[0] + 80} y={at[1] + 26} fontSize={14} fontWeight={700} textAnchor="middle" fill={INK} pointerEvents="none">{fill(w.payLine, { from: x.tx.from, to: x.tx.to, amount: x.tx.amount })}</text>
            <text x={at[0] + 80} y={at[1] + 52} fontSize={14} fontFamily={MONO} textAnchor="middle" fill="#d9480f" pointerEvents="none">{`s = ${x.s}`}</text>
            {seen ? (
              <g pointerEvents="none">
                <text x={at[0] + 10} y={at[1] + 86} fontSize={11} fill={MUTED}>{fill(w.withKey, { from: x.tx.from })}</text>
                <text x={at[0] + 10} y={at[1] + 106} fontSize={12} fontFamily={MONO} fill={INK}>{`h = ${hashNum(x.tx, n)}`}</text>
                <text x={at[0] + 10} y={at[1] + 126} fontSize={12} fontFamily={MONO} fill={INK}>{`s^17 mod ${n}`}</text>
                <text x={at[0] + 10} y={at[1] + 146} fontSize={12} fontFamily={MONO} fill={INK}>{`= ${c.got} ${c.ok ? "= h" : "≠ h"}`}</text>
                <text x={at[0] + 80} y={at[1] + 180} fontSize={15} fontWeight={700} textAnchor="middle" fill={c.ok ? GREEN : RED}>{c.ok ? w.cardOk : w.cardBad}</text>
              </g>
            ) : <text x={at[0] + 80} y={at[1] + 120} fontSize={12} textAnchor="middle" fill={MUTED} pointerEvents="none">{w.tapToCheck}</text>}
          </g>
        );
      })}
    </g>
  );

  const heldKey = drag && "key" in drag && drag.moved ? drag : null;
  return (
    <>
      <GameHead game={game} g={g} />
      <Said line={{ tone: "prompt", text: ask }} />
      <Stage game={game} stars={stars} done={d.done && !!p} g={g} notices={w.notices}>
        <svg ref={svgRef} className="hand-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} style={{ userSelect: "none", touchAction: "none" }} {...svgProps}>
          <rect width={W} height={H} fill="#fff" />
          {p?.goal === "sort" ? sortView() : (
            <g>
              {WALLETS.map(wallet)}
              {payCard()}
              {network()}
              <Pill x={W / 2 - 120} y={364} w={240} h={36} text={`📡 ${w.send}`} title={w.send} strong disabled={d.done} onTap={send} />
            </g>
          )}
          {heldKey && (
            <g pointerEvents="none" opacity={0.85}>
              <rect x={heldKey.x - 60} y={heldKey.y - 17} width={120} height={34} rx={8} fill="#fff4e6" stroke="#e8590c" strokeWidth={2} />
              <text x={heldKey.x} y={heldKey.y + 5} fontSize={13} fontWeight={700} textAnchor="middle" fill="#d9480f">{fill(w.privateKey, { d: KEYS[heldKey.key].d })}</text>
            </g>
          )}
        </svg>
      </Stage>
      <GameActions game={game} g={g} done={d.done && !!p} />
      <Said line={line} pulse={game.fx.pulse} found={{ game, notices: w.notices, g }} />
    </>
  );
}
