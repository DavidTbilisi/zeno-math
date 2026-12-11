// Equal bars: the target bar on top and empty bars of the same whole beneath; drag tiles of one size from the tray into
// each bar (or tap them: they go to the first bar not yet right) until every bar is as long as the target, each a size
// of its own. Tap a tile in a bar, or drag it out, to take it out; drag it to another bar to move it. Built on the game
// shell (useGame): the board is won when every bar is right, with three stars if no tile was taken out. Free play is for
// explaining: any top bar and any number of bars, nothing scored. Under the bars a ruler from 0 to 1 marks the cuts of
// every right bar, so they all land on the same point.
import { BAR_COLORS, BAR_SIZES, barInk, barText, EQBARS_LADDER, EQBARS_NOTICES, eqBarsNotice, eqBarsNow, fits, nextSize, rowStates, type LiveEqBars, type RowState } from "../math/equalBars";
import { starText } from "./ladderUi";
import { GREEN, keyTap, NumBox, RED, useDrag } from "./hand";
import { fill, FONT, INK, SvgFrac, type PieceProps } from "./ui";
import { GameActions, GameHead, Said, Stage, useGame, type Line } from "./useGame";

const W = 620;
/** One whole is BW wide; the bars' notes stand to its right. */
const [BX, BW, BH, TOP] = [20, 440, 44, 46];
const ROW = 56;
const [TW, TH] = [58, 46];
const FRESH: Partial<LiveEqBars> = { rows: [], outs: 0, best: 0, said: null };

/** A tile's label: 1 alone, else 1 over its bottom. */
const Label = ({ den, x, y, ink = barInk(den) }: { den: number; x: number; y: number; ink?: string }) =>
  den === 1 ? <text x={x} y={y + 7} fontSize={20} textAnchor="middle" fill={ink}>1</text> : <SvgFrac n={1} d={den} x={x} y={y} color={ink} />;

export function EqualBars({ state: d, set, w: words, svgRef }: PieceProps<"equalBars">) {
  const [w, g] = [words.equalBars, words.game];
  const game = useGame({ key: "zeno.equalbars.v1", size: EQBARS_LADDER.length, notices: EQBARS_NOTICES, modes: ["puzzle", "endless", "free"], state: d, set, fresh: FRESH });
  const t = eqBarsNow(d);
  const rows = Array.from({ length: t.rows }, (_, i) => d.rows[i] ?? []);
  const states = rowStates(t, rows);
  const rowY = (i: number) => TOP + ROW * (i + 1);
  const free = d.mode === "free";
  /** The ruler's line, under the bars; the tray under it. */
  const RL = rowY(t.rows) + 26;
  const TY = RL + 60;
  const H = TY + TH + 12;
  const f = t.n === t.d ? "1" : `${t.n}/${t.d}`;

  const put = (next: number[][], out = false) => {
    const outs = d.outs + (out ? 1 : 0);
    if (free || !rowStates(t, next).every((s) => s === "right")) return set({ ...d, rows: next, outs, said: null });
    const stars = outs ? 2 : 3;
    if (stars > d.best) return game.win({ stars, clean: stars === 3, counts: d.best === 0, notice: (streak) => eqBarsNotice(t, next, streak), patch: { rows: next, outs, best: stars } });
    game.spot({ rows: next, outs }, null);
  };
  const add = (r: number, den: number) => fits(rows[r], den) && put(rows.map((row, i) => (i === r ? [...row, den] : row)));
  const take = (r: number, at: number, to: number | null) =>
    put(rows.map((row, i) => (i === r ? row.filter((_, j) => j !== at) : i === to ? [...row, rows[r][at]] : row)), true);
  const tapIn = (den: number) => {
    const r = rows.findIndex((row, i) => states[i] !== "right" && row.every((x) => x === den) && fits(row, den));
    if (r >= 0) add(r, den);
  };
  const barAt = (y: number) => {
    const r = Math.floor((y - TOP - ROW + 6) / ROW);
    return r >= 0 && r < t.rows ? r : null;
  };

  // A tray tile tapped goes to the first bar not yet right that is empty or all its size and has room; dragged, to the bar it is let go on. A bar's tile
  // tapped, or dragged off its bar, comes out (into another bar if let go on one).
  const { drag, begin, svgProps } = useDrag<{ den: number; from: { r: number; at: number } | null }>((p) => {
    const to = barAt(p.y);
    if (!p.from) {
      if (!p.moved) tapIn(p.den);
      else if (to !== null) add(to, p.den);
      return;
    }
    if (p.moved && to === p.from.r) return;
    take(p.from.r, p.from.at, p.moved && to !== null && fits(rows[to], p.den) ? to : null);
  });
  const into = drag?.moved ? barAt(drag.y) : null;

  const note = (s: RowState, row: number[]) =>
    s === "right" ? fill(w.right, { f: `${row.length}/${row[0]}` }) : s === "over" ? w.over : s === "mixed" ? w.mixed : s === "same" ? w.same : "";
  const found = states.filter((s) => s === "right").length;
  const done = found === t.rows;
  const line: Line = {
    tone: d.said?.kind === "notice" ? "notice" : done ? "ok" : "hint",
    text: `${d.said?.kind === "notice" ? `${w.notices[d.said.key]} ` : ""}${done ? (free ? fill(w.freeDone, { f }) : fill(w.done, { f, stars: starText(d.outs ? 2 : 3) })) : found ? fill(w.found, { k: found, n: t.rows }) : w.hint}`,
  };
  const ask = t.rows === 1 ? fill(w.askOne, { f }) : fill(w.ask, { k: t.rows, f });
  const end = BX + (BW * t.n) / t.d;
  const bar = (y: number, tiles: number[], s: RowState | null, r: number | null) => {
    let x = BX;
    return tiles.map((den, at) => {
      const tw = BW / den;
      const rect = { x, w: tw };
      x += tw;
      const past = s !== null && rect.x + rect.w > end + 0.5;
      const away = drag?.moved && drag.from?.r === r && drag.from.at === at;
      return (
        <g key={at} role={r === null ? undefined : "button"} tabIndex={r === null ? undefined : 0} aria-label={r === null ? undefined : fill(w.takeOut, { f: `1/${den}` })}
          opacity={away ? 0.35 : 1} style={{ cursor: r === null ? "default" : "grab" }}
          onPointerDown={r === null ? undefined : (e) => begin(e, { den, from: { r, at } })} onKeyDown={r === null ? undefined : (e) => keyTap(e, () => take(r, at, null))}>
          <rect x={rect.x} y={y} width={rect.w} height={BH} fill={past ? "#ffc9c9" : BAR_COLORS[den]} stroke={past ? RED : "#00000040"} strokeWidth={1.5} />
          {rect.w >= 24 && <Label den={den} x={rect.x + rect.w / 2} y={y + BH / 2} ink={past ? INK : undefined} />}
        </g>
      );
    });
  };

  return (
    <>
      <GameHead game={game} g={g} />
      <Stage game={game} stars={d.best} done={done} g={g} notices={w.notices}>
        <svg ref={svgRef} width={W} height={H} viewBox={`0 0 ${W} ${H}`} fontFamily={FONT} className="hand-pic" style={{ touchAction: "none" }} {...svgProps} aria-label={ask}>
          <rect width={W} height={H} fill="#fff" />
          {free ? (
            <g fontSize={16} fill={INK}>
              {/* The teacher's top bar and how many bars: a new choice empties the bars. */}
              <text x={BX} y={28}>{w.top}</text>
              <NumBox x={BX + 90} y={4} w={44} h={36} size={18} value={t.n} min={1} max={t.d} label={w.topN} onChange={(n) => set({ ...d, n, rows: [], said: null })} />
              <text x={BX + 142} y={28} fontSize={22}>/</text>
              <NumBox x={BX + 156} y={4} w={44} h={36} size={18} value={t.d} min={1} max={12} label={w.topD}
                onChange={(v) => { const dd = nextSize(t.d, v); set({ ...d, d: dd, n: Math.min(t.n, dd), rows: [], said: null }); }} />
              <text x={BX + 240} y={28}>{w.bars}</text>
              <NumBox x={BX + 330} y={4} w={44} h={36} size={18} value={t.rows} min={1} max={6} label={w.bars} onChange={(bars) => set({ ...d, bars, rows: d.rows.slice(0, bars), said: null })} />
            </g>
          ) : (
            <text x={W / 2} y={26} fontSize={20} fontWeight={700} textAnchor="middle" fill="#1971c2">{ask}</text>
          )}
          {/* The target: one whole with its tiles in it. */}
          <rect x={BX} y={TOP} width={BW} height={BH} fill="#fff" stroke={INK} strokeWidth={2.5} />
          {bar(TOP, Array<number>(t.n).fill(t.d), null, null)}
          <rect x={BX} y={TOP} width={BW} height={BH} fill="none" stroke={INK} strokeWidth={2.5} />
          <SvgFrac n={t.n} d={t.d} x={BX + BW + 40} y={TOP + BH / 2} size={18} />
          {/* Where the target ends, down through every bar. */}
          <line x1={end} y1={TOP + BH} x2={end} y2={rowY(t.rows) - ROW + BH} stroke="#868e96" strokeWidth={1.5} strokeDasharray="5 4" pointerEvents="none" />
          {rows.map((row, r) => {
            const y = rowY(r);
            const s = states[r];
            return (
              <g key={r} aria-label={fill(w.bar, { n: r + 1 })}>
                <rect x={BX} y={y} width={BW} height={BH} fill={into === r ? "#e7f5ff" : "#fff"} />
                {bar(y, row, s, r)}
                <rect x={BX} y={y} width={BW} height={BH} fill="none" stroke={s === "right" ? GREEN : into === r ? "#1971c2" : "#495057"} strokeWidth={s === "right" ? 3 : 2} pointerEvents="none" />
                <text x={BX + BW + 12} y={y + BH / 2 + 6} fontSize={16} fontWeight={s === "right" ? 700 : 400} fill={s === "right" ? GREEN : s === "short" || s === "empty" ? INK : RED}>{note(s, row)}</text>
              </g>
            );
          })}
          {/* The ruler: 0 to 1 at the bars' scale, each right bar's cuts in its colour, all meeting at the target. */}
          <g pointerEvents="none">
            <line x1={BX} y1={RL} x2={BX + BW} y2={RL} stroke={INK} strokeWidth={2} />
            {rows.flatMap((row, r) => (states[r] === "right" ? Array.from({ length: row[0] - 1 }, (_, k) => (
              <line key={`${r}.${k}`} x1={BX + (BW * (k + 1)) / row[0]} y1={RL - 12 - 5 * r} x2={BX + (BW * (k + 1)) / row[0]} y2={RL} stroke={BAR_COLORS[row[0]]} strokeWidth={2} />
            )) : []))}
            {[0, 1].map((v) => <line key={v} x1={BX + BW * v} y1={RL - 10} x2={BX + BW * v} y2={RL + 6} stroke={INK} strokeWidth={2} />)}
            <text x={BX} y={RL + 22} fontSize={14} textAnchor="middle" fill={INK}>0</text>
            {end < BX + BW - 1 && <text x={BX + BW} y={RL + 22} fontSize={14} textAnchor="middle" fill={INK}>1</text>}
            <line x1={end} y1={RL - 22} x2={end} y2={RL + 8} stroke={INK} strokeWidth={3} />
            <text x={Math.min(Math.max(end, 150), W - 150)} y={RL + 42} fontSize={17} fontWeight={700} textAnchor="middle" fill={INK}>
              {f}
              {rows.map((row, r) => states[r] === "right" && <tspan key={r}> = <tspan fill={barText(row[0])}>{row.length}/{row[0]}</tspan></tspan>)}
            </text>
          </g>
          {/* The tray: one tile of every size. */}
          {BAR_SIZES.map((den, i) => {
            const x = BX + i * (TW + 8);
            return (
              <g key={den} role="button" tabIndex={0} aria-label={den === 1 ? "1" : `1/${den}`} style={{ cursor: "grab" }}
                onPointerDown={(e) => begin(e, { den, from: null })}
                onKeyDown={(e) => keyTap(e, () => tapIn(den))}>
                <rect x={x} y={TY} width={TW} height={TH} rx={6} fill={BAR_COLORS[den]} stroke="#00000040" strokeWidth={2} />
                <Label den={den} x={x + TW / 2} y={TY + TH / 2} />
              </g>
            );
          })}
          {drag?.moved && (
            <g pointerEvents="none" opacity={0.85}>
              <rect x={drag.x - TW / 2} y={drag.y - TH / 2} width={TW} height={TH} rx={6} fill={drag.from && into === null ? "#ffc9c9" : BAR_COLORS[drag.den]} stroke={drag.from && into === null ? RED : "#00000040"} strokeWidth={2} />
              <Label den={drag.den} x={drag.x} y={drag.y} ink={drag.from && into === null ? INK : undefined} />
            </g>
          )}
        </svg>
      </Stage>
      <GameActions game={game} g={g} done={d.best > 0} />
      <Said line={line} pulse={game.fx.pulse} found={{ game, notices: w.notices, g }} />
    </>
  );
}
