// The master's exam section: #/masters lists the 2025 NAEC papers (quantitative reasoning, logical reasoning,
// reading comprehension and analytical writing, two variants each, plus a third practice variant of Zeno's own;
// writing has its own view below), #/masters/<paper> works through one. Each item is answered first; then its solution opens one step at a time,
// a picture leading every step. The answers chosen are kept in this browser, so a paper can be left and picked up.
import { Fragment, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { SiteBar, SiteFoot } from "../components/SiteBar";
import { useI18n } from "../i18n";
import { latexToSvg } from "../math/latex";
import { renderLogic } from "../math/logic";
import { lettersIn, type Essay, type ExamItem, type Paper, type PaperId, type Passage, type Pic, type Step } from "../math/masters/kit";
import { paperOf, papersIn, topicKa } from "../math/masters";
import { argOf, boardOf, guideIn, guideOf, toolsOf } from "../math/masters/guides";
import { ruleBoardOf } from "../math/ruleBoard";
import { condChainOf } from "../math/condChain";
import { condOf } from "../math/masters/conds";
import { liarsOf } from "../math/liars";
import { argMapOf } from "../math/logicArgue";
import { setOf } from "../math/masters/sets";
import { suffSpecOf } from "../math/masters/suff";
import { suffOf } from "../math/suffHunt";
import { vennSpecOf } from "../math/masters/venn";
import { vennOf } from "../math/vennCount";
import { motionSpecOf } from "../math/masters/motion";
import { motionOf } from "../math/motion";
import { pairSpecOf } from "../math/masters/pairs";
import { pairsOf } from "../math/pairBars";
import { passOf } from "../math/passMark";
import { essayOf } from "../math/essayPlan";
import { essaySpecOf } from "../math/masters/plans";
import { setsOf } from "../math/sets";
import { liarOf } from "../math/masters/liars";
import { InlinePiece } from "../live/InlinePiece";
import { entryName, libEntry } from "../library";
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
const ROMAN = { 1: "I", 2: "II", 3: "III" } as const;
const size = (p: Paper) => p.essays?.length ?? p.items.length;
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

/** A worked solution or guide opened one step at a time, a picture leading each step. */
function Steps({ steps, shown, setShown, passage, label, hide }: { steps: Step[]; shown: number; setShown: (n: number) => void; passage?: Passage; label?: string; hide?: string }) {
  const { t } = useI18n();
  const w = t.masters;
  return (
    <section className="ms-steps" aria-label={label ?? w.solve}>
      <ol>
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className="ms-step">
            <span className="ms-step-n">{fill(w.step, { i: i + 1, n: steps.length })}</span>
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
        {shown < steps.length && (
          <>
            <button type="button" className="btn primary" onClick={() => setShown(shown + 1)}>
              {w.next}
            </button>
            <button type="button" className="btn ghost" onClick={() => setShown(steps.length)}>
              {w.allSteps}
            </button>
          </>
        )}
        <button type="button" className="btn ghost" onClick={() => setShown(0)}>
          {hide ?? w.hide}
        </button>
      </div>
    </section>
  );
}

/**
 * One item. `exam`: a mock exam running, the answer can be changed and nothing is told. `reveal`: a finished mock
 * exam, so an item left blank shows its answer too.
 */
function Item({ paperId, item, chosen, onChoose, exam, reveal, passage }: { paperId: PaperId; item: ExamItem; chosen?: number; onChoose: (i: number) => void; exam?: boolean; reveal?: boolean; passage?: Passage }) {
  const { t, lang } = useI18n();
  const LETTERS = lettersIn(lang);
  // Guides and tools are found by the Georgian tag, whatever language the item is shown in.
  const topic = topicKa(paperId, item.n) || item.topic;
  const w = t.masters;
  const [shown, setShown] = useState(0);
  const [guideShown, setGuideShown] = useState(0);
  const [hand, setHand] = useState(false);
  const done = !exam && (chosen !== undefined || !!reveal);
  // Not while the clock runs: the guide and the tools would tell more than the exam does.
  // Every reading item shares one guide: its tags ("თანმიმდევრობა") would otherwise catch a logic or maths guide.
  const guideId = exam ? undefined : paperId.startsWith("read") ? "reading" : guideOf(topic);
  const guide = guideId && guideIn(guideId, lang);
  const tools = exam ? [] : toolsOf(topic).flatMap((p) => libEntry(p) ?? []);
  const game = exam ? undefined : boardOf(item);
  const cond = exam ? undefined : condOf(paperId, item.n, lang);
  const liar = exam ? undefined : liarOf(paperId, item.n, lang, item.options);
  const arg = exam ? undefined : argOf(item);
  const sets = exam ? undefined : setOf(paperId, item.n, lang, item.options);
  const suff = exam ? undefined : suffSpecOf(paperId, item.n, lang, item.options, item.answer);
  const vennSpec = exam ? undefined : vennSpecOf(paperId, item.n, lang, item.options, item.answer);
  const motion = exam ? undefined : motionSpecOf(paperId, item.n, lang, item.options, item.answer);
  const pairSpec = exam ? undefined : pairSpecOf(paperId, item.n, lang, item.options, item.answer);
  const keys = item.steps.flatMap((s) => (s.quote ? [s.quote] : []));
  const passSpec = exam || !passage || !keys.length ? undefined : { ask: item.q, paras: passage.paras, keys, answer: `(${LETTERS[item.answer]}) ${item.options[item.answer]}` };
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
      {(guide || game || cond || liar || arg || sets || suff || vennSpec || motion || pairSpec || passSpec || tools.length > 0) && (
        <p className="ms-help">
          {guide && guideShown === 0 && (
            <button type="button" className="btn small ghost" onClick={() => setGuideShown(1)}>
              {w.howType}
            </button>
          )}
          {(game || cond || liar || arg || sets || suff || vennSpec || motion || pairSpec || passSpec) && (
            <button type="button" className="btn small" aria-expanded={hand} onClick={() => setHand(!hand)}>
              🧩 {w.byHand}
            </button>
          )}
          {tools.length > 0 && <span className="ms-tools-word">{w.tools}</span>}
          {tools.map((e) => (
            <a key={e.path} className="ms-tool" href={`#/library/${e.path}`}>
              {e.icon} {entryName(t, e)}
            </a>
          ))}
        </p>
      )}
      {guide && guideShown > 0 && (
        <section className="ms-guide">
          <h3>{guide.title}</h3>
          <p>{guide.lede}</p>
          <Steps steps={guide.steps} shown={guideShown} setShown={setGuideShown} label={guide.title} hide={w.hideGuide} />
        </section>
      )}
      {game && hand && <InlinePiece kind="ruleBoard" label={w.byHand} initial={ruleBoardOf(game)} />}
      {cond && hand && <InlinePiece kind="condChain" label={w.byHand} initial={condChainOf(cond, t.logicWords)} />}
      {liar && hand && <InlinePiece kind="liars" label={w.byHand} initial={liarsOf(liar)} />}
      {arg && hand && <InlinePiece kind="argMap" label={w.byHand} initial={argMapOf(arg)} />}
      {sets && hand && <InlinePiece kind="setMap" label={w.byHand} initial={setsOf(sets)} />}
      {suff && hand && <InlinePiece kind="suffHunt" label={w.byHand} initial={suffOf(suff)} />}
      {vennSpec && hand && <InlinePiece kind="vennCount" label={w.byHand} initial={vennOf(vennSpec)} />}
      {motion && hand && <InlinePiece kind="motionRoad" label={w.byHand} initial={motionOf(motion)} />}
      {pairSpec && hand && <InlinePiece kind="pairBars" label={w.byHand} initial={pairsOf(pairSpec)} />}
      {passSpec && hand && <InlinePiece kind="passMark" label={w.byHand} initial={passOf(passSpec)} />}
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
      {shown > 0 && <Steps steps={item.steps} shown={shown} setShown={setShown} passage={passage} />}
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
        {w.papers[paper.kind]} · {fill(w.variant, { v: ROMAN[paper.variant] })}
      </h1>
      {paper.own && <p className="ms-own">{w.own}</p>}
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
        <Item key={`${it.n}:${chosen[it.n] ?? ""}`} paperId={paper.id} item={it} passage={passage} chosen={chosen[it.n]} onChoose={(i) => save({ ...chosen, [it.n]: i })} />
      ))}
    </>
  );
}

/** A mock exam in this browser: when it started, the answers so far, and when it ended (Finish or the time up). */
type Mock = { start: number; chosen: Chosen; end?: number };
type WriteMock = { start: number; texts: Texts; end?: number };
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
      <a className="site-back" href={`#/masters/${paper.id}`}>← {w.papers[paper.kind]} · {fill(w.variant, { v: ROMAN[paper.variant] })}</a>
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
          <Item key={it.n} paperId={paper.id} item={it} passage={passage} exam chosen={mock.chosen[it.n]} onChoose={(i) => save({ ...mock, chosen: { ...mock.chosen, [it.n]: i } })} />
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
        <Item key={it.n} paperId={paper.id} item={it} passage={passage} reveal chosen={mock.chosen[it.n]} onChoose={() => {}} />
      ))}
    </>
  );
}

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
type Texts = Record<number, string>;

/**
 * One writing task: the prompt, a box to write in with a word count, then the guide (pictures, a step at a time), a
 * model answer and a list to check one's own text against. `locked`: a mock exam is running, so no guide yet.
 */
function EssayCard({ paperId, essay, text, onText, locked, readOnly }: { paperId: PaperId; essay: Essay; text: string; onText: (s: string) => void; locked?: boolean; readOnly?: boolean }) {
  const { t } = useI18n();
  const w = t.masters;
  const [shown, setShown] = useState(0);
  const [model, setModel] = useState(false);
  const [hand, setHand] = useState(false);
  const words = wordCount(text);
  return (
    <article className="ms-item" id={`q${essay.n}`}>
      <header className="ms-item-head">
        <span className="ms-n">{essay.n}</span>
        <span className="ms-topic">{essay.title}</span>
      </header>
      <blockquote className="ms-prompt">{essay.prompt}</blockquote>
      <p className="ms-q">{essay.task}</p>
      {!locked && (
        <p className="ms-help">
          <button type="button" className="btn small" aria-expanded={hand} onClick={() => setHand(!hand)}>
            🧩 {w.planByHand}
          </button>
        </p>
      )}
      {!locked && hand && <InlinePiece kind="essayPlan" label={w.planByHand} initial={essayOf(essaySpecOf(paperId, essay))} />}
      <textarea className="ms-essay" rows={12} value={text} readOnly={readOnly} placeholder={w.writeHere} aria-label={w.writeHere} onChange={(e) => onText(e.target.value)} />
      <p className={`ms-words${words < essay.minWords ? " short" : ""}`} role="status">
        {fill(w.words, { w: words, m: essay.minWords })}
      </p>
      {!locked && shown === 0 && (
        <button type="button" className="btn primary" onClick={() => setShown(1)}>
          {w.guide}
        </button>
      )}
      {shown > 0 && <Steps steps={essay.steps} shown={shown} setShown={setShown} label={w.guide} />}
      {!locked && shown >= essay.steps.length && (
        <>
          <button type="button" className="btn ghost" aria-expanded={model} onClick={() => setModel(!model)}>
            {w.model}
          </button>
          {model && <blockquote className="ms-model">{essay.model}</blockquote>}
          <fieldset className="ms-check">
            <legend>{w.checkTitle}</legend>
            {essay.check.map((c, i) => (
              <label key={i}>
                <input type="checkbox" /> {c}
              </label>
            ))}
          </fieldset>
        </>
      )}
    </article>
  );
}

/** Writing in practice: the texts are kept in the browser as they are typed. */
function WritingView({ paper }: { paper: Paper }) {
  const { t } = useI18n();
  const w = t.masters;
  const [texts, setTexts] = useState<Texts>(() => loadChosen(paper.id) as unknown as Texts);
  const save = (x: Texts) => {
    setTexts(x);
    localStorage.setItem(storeKey(paper.id), JSON.stringify(x));
  };
  return (
    <>
      <a className="site-back" href="#/masters">← {w.back}</a>
      <h1 className="z-page-title">
        {w.papers[paper.kind]} · {fill(w.variant, { v: ROMAN[paper.variant] })}
      </h1>
      {paper.own && <p className="ms-own">{w.own}</p>}
      <p className="ms-mock-link">
        <a className="btn primary" href={`#/masters/${paper.id}/exam`}>
          {fill(w.mock, { m: paper.minutes })}
        </a>
      </p>
      {(paper.essays ?? []).map((e) => (
        <EssayCard key={e.n} paperId={paper.id} essay={e} text={texts[e.n] ?? ""} onText={(s) => save({ ...texts, [e.n]: s })} />
      ))}
    </>
  );
}

/** The writing mock: the paper's time on the clock and no guide until Finish or the time is up. */
function WritingExam({ paper }: { paper: Paper }) {
  const { t } = useI18n();
  const w = t.masters;
  const [mock, setMock] = useState<WriteMock | null>(() => loadMock(paper.id) as WriteMock | null);
  const [now, setNow] = useState(Date.now);
  const limit = paper.minutes * 60_000;
  const save = (m: WriteMock | null) => {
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
  useEffect(() => {
    if (running && now - mock.start >= limit) save({ ...mock, end: mock.start + limit });
  });
  const essays = paper.essays ?? [];
  return (
    <>
      <a className="site-back" href={`#/masters/${paper.id}`}>← {w.papers[paper.kind]} · {fill(w.variant, { v: ROMAN[paper.variant] })}</a>
      <h1 className="z-page-title">{fill(w.mock, { m: paper.minutes })}</h1>
      {!mock ? (
        <>
          <p className="course-lede">{fill(w.writeLede, { n: essays.length, m: paper.minutes })}</p>
          <button type="button" className="btn primary" onClick={() => (save({ start: Date.now(), texts: {} }), setNow(Date.now()))}>
            {w.start}
          </button>
        </>
      ) : running ? (
        <>
          <div className={`ms-clock${limit - (now - mock.start) < 5 * 60_000 ? " low" : ""}`}>
            <span role="timer" aria-label={w.left}>{clock(limit - (now - mock.start))}</span>
            <button type="button" className="btn primary" onClick={() => save({ ...mock, end: Date.now() })}>
              {w.finish}
            </button>
          </div>
          {essays.map((e) => (
            <EssayCard key={e.n} paperId={paper.id} essay={e} locked text={mock.texts[e.n] ?? ""} onText={(s) => save({ ...mock, texts: { ...mock.texts, [e.n]: s } })} />
          ))}
        </>
      ) : (
        <>
          <div className="ms-result" role="status">
            {mock.end! - mock.start >= limit && <p>{w.timeUp}</p>}
            <strong>{fill(w.written, { t: clock(mock.end! - mock.start) })}</strong>
            <button type="button" className="btn ghost" onClick={() => save(null)}>
              {w.again}
            </button>
          </div>
          {essays.map((e) => (
            <EssayCard key={e.n} paperId={paper.id} essay={e} readOnly text={mock.texts[e.n] ?? ""} onText={() => {}} />
          ))}
        </>
      )}
    </>
  );
}

export function MastersPage({ id, exam }: { id?: string; exam?: boolean }) {
  const { t, lang } = useI18n();
  const w = t.masters;
  const paper = id ? paperOf(id, lang) : undefined;
  const papers = papersIn(lang);
  const scores = useMemo(() => Object.fromEntries(papers.map((p) => [p.id, rightOf(p, loadChosen(p.id))])), [papers]);
  return (
    <div className="z site">
      <SiteBar here="masters" />
      <main className="z-page site-masters">
        {paper ? (
          paper.kind === "write" ? (
            exam ? <WritingExam key={paper.id} paper={paper} /> : <WritingView key={paper.id} paper={paper} />
          ) : exam ? (
            <ExamView key={paper.id} paper={paper} />
          ) : (
            <PaperView key={paper.id} paper={paper} />
          )
        ) : (
          <>
            <h1 className="z-page-title">{w.title}</h1>
            <p className="course-lede">{w.lede}</p>
            <ul className="ms-papers">
              {papers.map((p) => (
                <li key={p.id}>
                  <a className={`ms-paper${size(p) ? "" : " soon"}`} href={`#/masters/${p.id}`} aria-disabled={!size(p)}>
                    <strong>{w.papers[p.kind]}</strong>
                    <span>
                      {fill(w.variant, { v: ROMAN[p.variant] })}
                      {p.own && <em className="ms-own-tag">{w.ownTag}</em>}
                    </span>
                    <span className="ms-paper-count">{size(p) ? fill(p.essays ? w.tasks : w.count, { n: size(p), m: p.minutes }) : w.soon}</span>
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
