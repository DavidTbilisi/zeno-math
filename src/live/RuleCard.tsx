// The fraction rule cards (src/math/ruleCard.ts): the rule in a sentence, the question, and under it the working in
// colour, tops blue, bottoms red, the answer green, with arrows for what is multiplied with what. Each step is asked
// under the card and answered by tapping a tile; the card fills in as the steps are answered. Tabs pick ×, ÷, + or −,
// the die deals new numbers.
import { gcd, RULE_OPS, ruleTap, ruleTask, type RuleOp } from "../math/ruleCard";
import { DieButton, GREEN, Pill, RED, Tabs, wrapWords } from "./hand";
import { fill, FONT, INK, type PieceProps } from "./ui";

const W = 640;
const H = 600;
const BLUE = "#1c5fd4";
const ORANGE = "#e8590c";
const GREY = "#adb5bd";
const SIZE = 34;
/** The fraction bars of the question and of the working. */
const [Y1, Y2] = [160, 330];
/** Where the fractions of the working stand. */
const X = { eq0: 92, f1: 150, op: 215, f2: 280, eq1: 350, f3: 420, eq2: 490, f4: 560 };
const SIGN: Record<RuleOp, string> = { "×": "×", "÷": "÷", "+": "+", "-": "−" };

type Part = { t: string; c: string };
const hide = (t: string | number, shown: boolean, c: string): Part => (shown ? { t: String(t), c } : { t: "?", c: GREY });

function Frac({ x, y, top, bot }: { x: number; y: number; top: Part; bot: Part }) {
  const w = Math.max(top.t.length, bot.t.length) * SIZE * 0.6 + 12;
  return (
    <g fontSize={SIZE} fontWeight={700} textAnchor="middle">
      <text x={x} y={y - 8} fill={top.c}>{top.t}</text>
      <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={INK} strokeWidth={3} />
      <text x={x} y={y + SIZE} fill={bot.c}>{bot.t}</text>
    </g>
  );
}

const Sym = ({ x, y, t, c = INK }: { x: number; y: number; t: string; c?: string }) => (
  <text x={x} y={y + 11} fontSize={SIZE} textAnchor="middle" fill={c}>{t}</text>
);

/** An arc from one top to the other (up) or one bottom to the other (down), with what it works out written on it. */
function Arc({ x1, x2, y, up, c, label }: { x1: number; x2: number; y: number; up: boolean; c: string; label: string }) {
  const s = up ? -1 : 1;
  const [y0, peak] = [y + s * 48, y + s * 82];
  return (
    <g>
      <path d={`M${x1} ${y0} Q${(x1 + x2) / 2} ${peak} ${x2 - 6} ${y0}`} fill="none" stroke={c} strokeWidth={2.5} />
      <path d={`M${x2 - 6} ${y0} l${-11} ${s * -1} M${x2 - 6} ${y0} l${-3} ${s * -11}`} stroke={c} strokeWidth={2.5} strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={up ? peak - 10 : peak + 26} fontSize={20} fontWeight={700} textAnchor="middle" fill={c}>{label}</text>
    </g>
  );
}

export function RuleCard({ state: s, set, w: words, svgRef }: PieceProps<"ruleCard">) {
  const w = words.ruleCard;
  const t = ruleTask(s.op, s.seed);
  const { a, b, c, d, steps } = t;
  const at = (ask: string) => steps.findIndex((x) => x.ask === ask);
  const did = (ask: string) => at(ask) >= 0 && s.done > at(ask);
  const now = steps[s.done];
  const finished = !now;
  const times = s.op === "×" || s.op === "÷";
  const sign = SIGN[s.op];

  // The working line's two fractions: as they are for ×, the second flipped for ÷, over the common bottom for + and −.
  const flipped = did("flip");
  const L = (b * d) / gcd(b, d);
  const common = b === d || did("common");
  const renamed = (ask: "renameA" | "renameB") => common && (at(ask) < 0 || did(ask));
  const f1 = times
    ? { top: hide(a, true, BLUE), bot: hide(b, true, RED) }
    : { top: hide((a * L) / b, renamed("renameA"), BLUE), bot: hide(L, common, RED) };
  const f2 =
    s.op === "×" ? { top: hide(c, true, BLUE), bot: hide(d, true, RED) }
    : s.op === "÷" ? { top: hide(d, flipped, BLUE), bot: hide(c, flipped, RED) }
    : { top: hide((c * L) / d, renamed("renameB"), BLUE), bot: hide(L, common, RED) };
  const [n, m] = times ? [a * (s.op === "÷" ? d : c), b * (s.op === "÷" ? c : d)] : [s.op === "+" ? (a * L) / b + (c * L) / d : (a * L) / b - (c * L) / d, L];
  const f3 = times
    ? { top: hide(n, did("tops"), GREEN), bot: hide(m, did("bottoms"), GREEN) }
    : { top: hide(n, did("sum"), GREEN), bot: hide(m, did("sum"), GREEN) };
  const low = at("lowest") >= 0;
  const g = gcd(n, m);

  const pass = (text: string) => set(ruleTap(s, text));
  const rule = wrapWords(w.rule[s.op], 64);
  const vars = { a, b, c, d, o: sign, ...(now?.vars ?? {}) };
  const q = `${a}/${b} ${sign} ${c}/${d}`;
  const answer = t.answer[1] === 1 ? `${t.answer[0]}` : `${t.answer[0]}/${t.answer[1]}`;
  const tileW = 110;
  const tilesX = (W - (now?.choices.length ?? 0) * (tileW + 12) + 12) / 2;
  const say = s.miss ? { text: fill(w.why[s.miss], { ...vars, L }), c: RED } : finished ? { text: fill(w.done, { q, r: answer }), c: GREEN } : null;

  return (
    <>
      <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} className="hand-pic" role="img" aria-label={`${w.rule[s.op]} ${q}`}
        style={{ userSelect: "none" }}>
        <rect width={W} height={H} fill="#fff" />
        <Tabs x={14} y={10} keys={RULE_OPS} on={s.op} names={w.ops} onPick={(op) => set({ op, seed: s.seed, done: 0, miss: null })} />
        <DieButton x={W - 52} y={6} s={36} title={w.die} onTap={() => set({ ...s, seed: s.seed + 1, done: 0, miss: null })} />
        <rect x={14} y={50} width={W - 28} height={14 + rule.length * 22} rx={8} fill="#fff9db" stroke="#f59f00" />
        {rule.map((l, i) => <text key={i} x={W / 2} y={72 + i * 22} fontSize={18} fontWeight={700} textAnchor="middle" fill={INK}>{l}</text>)}

        {/* The question. */}
        <Frac x={X.f1} y={Y1} top={{ t: `${a}`, c: INK }} bot={{ t: `${b}`, c: INK }} />
        <Sym x={X.op} y={Y1} t={sign} />
        <Frac x={X.f2} y={Y1} top={{ t: `${c}`, c: INK }} bot={{ t: `${d}`, c: INK }} />
        <Sym x={X.eq1 - 10} y={Y1} t="=" />
        {finished && t.answer[1] !== 1
          ? <Frac x={X.f3 - 20} y={Y1} top={{ t: `${t.answer[0]}`, c: GREEN }} bot={{ t: `${t.answer[1]}`, c: GREEN }} />
          : <Sym x={X.f3 - 20} y={Y1} t={finished ? answer : "?"} c={finished ? GREEN : INK} />}

        {/* Between the lines: what turns the question into the working. */}
        {s.op === "÷" && (
          <g fill={ORANGE} stroke={ORANGE}>
            <path d={`M${X.f2} ${Y1 + 50} V${Y2 - 62} m-6 -9 l6 9 l6 -9`} fill="none" strokeWidth={2.5} />
            <text x={X.f2 + 12} y={(Y1 + Y2) / 2 + 6} fontSize={18} fontWeight={700} stroke="none">↻ {w.flip}</text>
          </g>
        )}
        {!times && b !== d && ([[X.f1, L / b, "renameA"], [X.f2, L / d, "renameB"]] as const).map(([x, k, ask]) => (
          <g key={ask} opacity={common ? 1 : 0.25}>
            <path d={`M${x} ${Y1 + 50} V${Y2 - 62} m-6 -9 l6 9 l6 -9`} fill="none" stroke={INK} strokeWidth={2} />
            {k > 1 && common && <text x={x - 12} y={(Y1 + Y2) / 2 - 2} fontSize={17} fontWeight={700} textAnchor="end" fill={BLUE}>×{k}</text>}
            {k > 1 && common && <text x={x - 12} y={(Y1 + Y2) / 2 + 18} fontSize={17} fontWeight={700} textAnchor="end" fill={RED}>×{k}</text>}
          </g>
        ))}

        {/* The working. */}
        <Sym x={X.eq0} y={Y2} t="=" />
        <Frac x={X.f1} y={Y2} {...f1} />
        <Sym x={X.op} y={Y2} t={times ? "×" : sign} c={s.op === "÷" ? ORANGE : INK} />
        <Frac x={X.f2} y={Y2} {...f2} />
        <Sym x={X.eq1} y={Y2} t="=" />
        <Frac x={X.f3} y={Y2} {...f3} />
        {times && (s.op === "×" || flipped) && (
          <>
            <Arc x1={X.f1} x2={X.f2} y={Y2} up c={BLUE} label={`${a} × ${f2.top.t} = ${did("tops") ? n : "?"}`} />
            {(did("tops") || now?.ask === "bottoms") && <Arc x1={X.f1} x2={X.f2} y={Y2} up={false} c={RED} label={`${b} × ${f2.bot.t} = ${did("bottoms") ? m : "?"}`} />}
          </>
        )}
        {!times && common && (now?.ask === "sum" || did("sum")) && (
          <>
            <text x={X.f3} y={Y2 - 62} fontSize={20} fontWeight={700} textAnchor="middle" fill={BLUE}>{`${f1.top.t} ${sign} ${f2.top.t} = ${did("sum") ? n : "?"}`}</text>
            <text x={X.f3} y={Y2 + 78} fontSize={20} fontWeight={700} textAnchor="middle" fill={RED}>{fill(w.stays, { L })}</text>
          </>
        )}
        {low && (now?.ask === "lowest" || finished) && (
          <g fontSize={18} fontWeight={700} textAnchor="middle">
            <text x={X.eq2} y={Y2 - 22} fill={BLUE}>÷{g}</text>
            <text x={X.eq2} y={Y2 + 34} fill={RED}>÷{g}</text>
          </g>
        )}
        {low && (now?.ask === "lowest" || finished) && (
          <>
            <Sym x={X.eq2} y={Y2} t="=" />
            <Frac x={X.f4} y={Y2} top={hide(n / g, finished, GREEN)} bot={hide(m / g, finished, GREEN)} />
          </>
        )}

        {/* The step to answer, its tiles, and what was said. */}
        <line x1={14} y1={448} x2={W - 14} y2={448} stroke="#dee2e6" />
        {now && <text x={W / 2} y={478} fontSize={17} textAnchor="middle" fill={INK}>{fill(w.ask[now.ask], vars)}</text>}
        {now?.choices.map((ch, i) => (
          <Pill key={ch.text} x={tilesX + i * (tileW + 12)} y={494} w={tileW} h={42} size={20} text={ch.text} title={fill(w.tile, { t: ch.text })} onTap={() => pass(ch.text)} />
        ))}
        {say && wrapWords(say.text, 70).map((l, i) => <text key={i} x={W / 2} y={(finished ? 490 : 562) + i * 20} fontSize={16} textAnchor="middle" fill={say.c}>{l}</text>)}
      </svg>
      <p className="live-hint">{w.hint}</p>
    </>
  );
}

