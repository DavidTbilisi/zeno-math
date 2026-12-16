// The master's exam section: #/masters lists the 2025 NAEC papers (quantitative reasoning, logical reasoning and
// reading comprehension, two variants each), #/masters/<paper> works through one. Each item is answered first; then its solution opens one step at a time,
// a picture leading every step. The answers chosen are kept in this browser, so a paper can be left and picked up.
import { Fragment, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { SiteBar, SiteFoot } from "../components/SiteBar";
import { useI18n } from "../i18n";
import { latexToSvg } from "../math/latex";
import { renderLogic } from "../math/logic";
import { LETTERS, type ExamItem, type Paper, type Passage, type Pic } from "../math/masters/kit";
import { PAPERS, paperOf } from "../math/masters";
import { svgToDataUrl } from "../math/svg";
import { fill } from "../math/text";

type Chosen = Record<number, number>;
const storeKey = (id: string) => `masters:${id}`;
const loadChosen = (id: string): Chosen => {
  try {
    return JSON.parse(localStorage.getItem(storeKey(id)) ?? "{}") as Chosen;
  } catch {
    return {};
  }
};
const rightOf = (p: Paper, c: Chosen) => p.items.filter((it) => c[it.n] === it.answer).length;

/** Text with maths inside $…$ drawn by MathJax, inline. */
function MathText({ s }: { s: string }) {
  const parts = s.split("$");
  return (
    <>
      {parts.map((x, i) => {
        if (i % 2 === 0) return <span key={i}>{x}</span>;
        try {
          const r = latexToSvg(x);
          return <img key={i} className="ms-tex" src={svgToDataUrl(r.svg)} width={r.width} height={r.height} alt={x} />;
        } catch {
          return <code key={i}>{x}</code>;
        }
      })}
    </>
  );
}

function PicView({ pic, alt }: { pic: Pic; alt: string }) {
  const { t } = useI18n();
  const r = "logic" in pic ? renderLogic(pic.logic, t.logicWords) : pic;
  return <img className="ms-pic" src={svgToDataUrl(r.svg)} width={r.width} height={r.height} alt={alt} />;
}

const jumpTo = (id: string) => (e: MouseEvent) => (e.preventDefault(), document.getElementById(id)?.scrollIntoView({ block: "start" }));

function PassageView({ passage, i }: { passage: Passage; i: number }) {
  return (
    <section className="ms-text" id={`text${i}`}>
      <h2>{passage.title}</h2>
      {passage.paras.map((p, k) => (
        <p key={k}>{p}</p>
      ))}
    </section>
  );
}

/** The paper's items, each reading passage before the first item that asks about it. */
function withTexts(paper: Paper, item: (it: ExamItem, passage?: Passage) => ReactNode) {
  return paper.items.map((it, k) => {
    const passage = it.text === undefined ? undefined : paper.texts?.[it.text];
    const first = passage && paper.items[k - 1]?.text !== it.text;
    return (
      <Fragment key={it.n}>
        {first && <PassageView passage={passage} i={it.text!} />}
        {item(it, passage)}
      </Fragment>
    );
  });
}

/** A paragraph of the passage with the words a step points at highlighted. */
function Quote({ text, mark }: { text: string; mark: string }) {
  const at = text.indexOf(mark);
  if (at < 0) return <blockquote className="ms-quote">{text}</blockquote>;
  return (
    <blockquote className="ms-quote">
      {text.slice(0, at)}
      <mark>{mark}</mark>
      {text.slice(at + mark.length)}
    </blockquote>
  );
}

/**
 * One item. `exam`: a mock exam running, the answer can be changed and nothing is told. `reveal`: a finished mock
 * exam, so an item left blank shows its answer too.
 */
function Item({ item, chosen, onChoose, exam, reveal, passage }: { item: ExamItem; chosen?: number; onChoose: (i: number) => void; exam?: boolean; reveal?: boolean; passage?: Passage }) {
  const { t } = useI18n();
  const w = t.masters;
  const [shown, setShown] = useState(0);
  const done = !exam && (chosen !== undefined || !!reveal);
  return (
    <article className="ms-item" id={`q${item.n}`}>
      <header className="ms-item-head">
        <span className="ms-n">{item.n}</span>
        <span className="ms-topic">{item.topic}</span>
        {passage && (
          <a className="ms-to-text" href={`#text${item.text}`} onClick={jumpTo(`text${item.text}`)}>
            ↑ {passage.title}
          </a>
        )}
      </header>
      <p className="ms-q">
        <MathText s={item.q} />
      </p>
      {item.fig && <PicView pic={item.fig} alt={item.topic} />}
      <ol className="ms-options">
        {item.options.map((o, i) => {
          const tone = exam ? (i === chosen ? " on" : "") : !done ? "" : i === item.answer ? " right" : i === chosen ? " wrong" : " dim";
          return (
            <li key={i}>
              <button type="button" className={`ms-option${tone}`} disabled={done} aria-pressed={chosen === i} onClick={() => onChoose(i)}>
                <span className="ms-letter">({LETTERS[i]})</span> <MathText s={o} />
              </button>
            </li>
          );
        })}
      </ol>
      {done && (
        <p className={`ms-verdict ${chosen === item.answer ? "right" : "wrong"}`} role="status">
          {chosen === item.answer ? w.right : fill(chosen === undefined ? w.skipped : w.wrong, { a: LETTERS[item.answer] })}
        </p>
      )}
      {done && shown === 0 && (
        <button type="button" className="btn primary" onClick={() => setShown(1)}>
          {w.solve}
        </button>
      )}
      {shown > 0 && (
        <section className="ms-steps" aria-label={w.solve}>
          <ol>
            {item.steps.slice(0, shown).map((s, i) => (
              <li key={i} className="ms-step">
                <span className="ms-step-n">{fill(w.step, { i: i + 1, n: item.steps.length })}</span>
                {s.pic && <PicView pic={s.pic} alt={s.say} />}
                {s.quote && passage && <Quote text={passage.paras[s.quote.para]} mark={s.quote.mark} />}
                <p className="ms-say">
                  <MathText s={s.say} />
                </p>
                {s.tex && <MathText s={`$${s.tex}$`} />}
              </li>
            ))}
          </ol>
          <div className="ms-step-buttons">
            {shown < item.steps.length && (
              <>
                <button type="button" className="btn primary" onClick={() => setShown(shown + 1)}>
                  {w.next}
                </button>
                <button type="button" className="btn ghost" onClick={() => setShown(item.steps.length)}>
                  {w.allSteps}
                </button>
              </>
            )}
            <button type="button" className="btn ghost" onClick={() => setShown(0)}>
              {w.hide}
            </button>
          </div>
        </section>
      )}
    </article>
  );
}

function PaperView({ paper }: { paper: Paper }) {
  const { t } = useI18n();
  const w = t.masters;
  const [chosen, setChosen] = useState<Chosen>(() => loadChosen(paper.id));
  const save = (c: Chosen) => {
    setChosen(c);
    localStorage.setItem(storeKey(paper.id), JSON.stringify(c));
  };
  return (
    <>
      <a className="site-back" href="#/masters">← {w.back}</a>
      <h1 className="z-page-title">
        {w.papers[paper.kind]} · {fill(w.variant, { v: paper.variant === 1 ? "I" : "II" })}
      </h1>
      <MockLink paper={paper} />
      <p className="ms-score" role="status">
        {fill(w.score, { r: rightOf(paper, chosen), n: paper.items.length })}
        {Object.keys(chosen).length > 0 && (
          <button type="button" className="btn small ghost" onClick={() => save({})}>
            {w.reset}
          </button>
        )}
      </p>
      <nav className="ms-jump" aria-label={w.title}>
        {paper.items.map((it) => {
          const c = chosen[it.n];
          return (
            <a key={it.n} href={`#/masters/${paper.id}`} onClick={jumpTo(`q${it.n}`)} className={c === undefined ? "" : c === it.answer ? "right" : "wrong"}>
              {it.n}
            </a>
          );
        })}
      </nav>
      {/* key: Start again closes every open solution too. */}
      {withTexts(paper, (it, passage) => (
        <Item key={`${it.n}:${chosen[it.n] ?? ""}`} item={it} passage={passage} chosen={chosen[it.n]} onChoose={(i) => save({ ...chosen, [it.n]: i })} />
      ))}
    </>
  );
}

/** A mock exam in this browser: when it started, the answers so far, and when it ended (Finish or the time up). */
type Mock = { start: number; chosen: Chosen; end?: number };
const mockKey = (id: string) => `masters:${id}:mock`;
const loadMock = (id: string): Mock | null => {
  try {
    return JSON.parse(localStorage.getItem(mockKey(id)) ?? "null") as Mock | null;
  } catch {
    return null;
  }
};
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s % 60).padStart(2, "0")}`;
};

function MockLink({ paper }: { paper: Paper }) {
  const { t } = useI18n();
  const w = t.masters;
  const last = loadMock(paper.id);
  return (
    <p className="ms-mock-link">
      <a className="btn primary" href={`#/masters/${paper.id}/exam`}>
        {fill(w.mock, { m: paper.minutes })}
      </a>
      {last?.end !== undefined && <span className="ms-paper-score">{fill(w.lastMock, { r: rightOf(paper, last.chosen), n: paper.items.length })}</span>}
      {last && last.end === undefined && <span className="ms-paper-count">{w.running}</span>}
    </p>
  );
}

/**
 * The mock exam: the paper's own time on a clock, answers chosen and changed freely with nothing told, then the score
 * and every item with its answer and solution. The clock runs from the start time kept in the browser, so a reload or
 * a sleeping tab does not stop it.
 */
function ExamView({ paper }: { paper: Paper }) {
  const { t } = useI18n();
  const w = t.masters;
  const [mock, setMock] = useState<Mock | null>(() => loadMock(paper.id));
  const [now, setNow] = useState(Date.now);
  const limit = paper.minutes * 60_000;
  const save = (m: Mock | null) => {
    setMock(m);
    if (m) localStorage.setItem(mockKey(paper.id), JSON.stringify(m));
    else localStorage.removeItem(mockKey(paper.id));
  };
  const running = mock !== null && mock.end === undefined;
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [running]);
  // The time is up: the exam ends at its limit, whatever the clock says now.
  useEffect(() => {
    if (running && now - mock.start >= limit) save({ ...mock, end: mock.start + limit });
  });
  const title = (
    <>
      <a className="site-back" href={`#/masters/${paper.id}`}>← {w.papers[paper.kind]} · {fill(w.variant, { v: paper.variant === 1 ? "I" : "II" })}</a>
      <h1 className="z-page-title">{fill(w.mock, { m: paper.minutes })}</h1>
    </>
  );
  if (!mock)
    return (
      <>
        {title}
        <p className="course-lede">{fill(w.mockLede, { n: paper.items.length, m: paper.minutes })}</p>
        <button type="button" className="btn primary" onClick={() => (save({ start: Date.now(), chosen: {} }), setNow(Date.now()))}>
          {w.start}
        </button>
      </>
    );
  if (running) {
    const left = limit - (now - mock.start);
    const answered = Object.keys(mock.chosen).length;
    return (
      <>
        {title}
        <div className={`ms-clock${left < 5 * 60_000 ? " low" : ""}`}>
          <span role="timer" aria-label={w.left}>{clock(left)}</span>
          <span className="ms-clock-count">{fill(w.answered, { a: answered, n: paper.items.length })}</span>
          <button type="button" className="btn primary" onClick={() => save({ ...mock, end: Date.now() })}>
            {w.finish}
          </button>
        </div>
        <nav className="ms-jump" aria-label={w.title}>
          {paper.items.map((it) => (
            <a key={it.n} href={`#/masters/${paper.id}/exam`} onClick={jumpTo(`q${it.n}`)} className={mock.chosen[it.n] === undefined ? "" : "on"}>
              {it.n}
            </a>
          ))}
        </nav>
        {withTexts(paper, (it, passage) => (
          <Item key={it.n} item={it} passage={passage} exam chosen={mock.chosen[it.n]} onChoose={(i) => save({ ...mock, chosen: { ...mock.chosen, [it.n]: i } })} />
        ))}
      </>
    );
  }
  return (
    <>
      {title}
      <div className="ms-result" role="status">
        {mock.end! - mock.start >= limit && <p>{w.timeUp}</p>}
        <strong>{fill(w.result, { r: rightOf(paper, mock.chosen), n: paper.items.length, t: clock(mock.end! - mock.start) })}</strong>
        <button type="button" className="btn ghost" onClick={() => save(null)}>
          {w.again}
        </button>
      </div>
      <nav className="ms-jump" aria-label={w.title}>
        {paper.items.map((it) => {
          const c = mock.chosen[it.n];
          return (
            <a key={it.n} href={`#/masters/${paper.id}/exam`} onClick={jumpTo(`q${it.n}`)} className={c === it.answer ? "right" : "wrong"}>
              {it.n}
            </a>
          );
        })}
      </nav>
      {withTexts(paper, (it, passage) => (
        <Item key={it.n} item={it} passage={passage} reveal chosen={mock.chosen[it.n]} onChoose={() => {}} />
      ))}
    </>
  );
}

export function MastersPage({ id, exam }: { id?: string; exam?: boolean }) {
  const { t } = useI18n();
  const w = t.masters;
  const paper = id ? paperOf(id) : undefined;
  const scores = useMemo(() => Object.fromEntries(PAPERS.map((p) => [p.id, rightOf(p, loadChosen(p.id))])), []);
  return (
    <div className="z site">
      <SiteBar here="masters" />
      <main className="z-page site-masters">
        {paper ? (
          exam ? <ExamView key={paper.id} paper={paper} /> : <PaperView key={paper.id} paper={paper} />
        ) : (
          <>
            <h1 className="z-page-title">{w.title}</h1>
            <p className="course-lede">{w.lede}</p>
            <ul className="ms-papers">
              {PAPERS.map((p) => (
                <li key={p.id}>
                  <a className={`ms-paper${p.items.length ? "" : " soon"}`} href={`#/masters/${p.id}`} aria-disabled={!p.items.length}>
                    <strong>{w.papers[p.kind]}</strong>
                    <span>{fill(w.variant, { v: p.variant === 1 ? "I" : "II" })}</span>
                    <span className="ms-paper-count">{p.items.length ? fill(w.count, { n: p.items.length, m: p.minutes }) : w.soon}</span>
                    {scores[p.id] > 0 && <span className="ms-paper-score">{fill(w.score, { r: scores[p.id], n: p.items.length })}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
      <SiteFoot />
    </div>
  );
}
