// The teacher's page for the class study (#/teacher): make classes, each testing one feature (arms.ts), and hand out
// their codes, run the protocol (open practice, pre-test, timed sessions, post-test, delayed post-test), then follow
// each class: the two arms side by side, the tests by intention to treat, mastery by skill for every student, and
// whether the learner model's predictions come true. A teacher signs in with their own account (#687) and sees the
// classes they made or were given; an admin sees every class, and sets the roles (#/teacher/people).
// In the site's look (#448): the classes in a side list, the class's header (its code, join link, board), then four
// tabs: Today (the protocol's steps, who is stuck, who rushes), Progress (the class on each topic, mastery by skill),
// Homework, and Study (the arms, the tests, paper answers, calibration).
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { api as boardApi, ApiError, studentName, teacherApi, type ClassBoard, type ClassSummary, type Dashboard, type Who } from "../api";
import { Countdown } from "../components/Countdown";
import { HeatLegend, MasteryHeatmap } from "../components/MasteryHeatmap";
import { StuckList } from "../components/StuckList";
import { PaceList } from "../components/PaceList";
import { PlateauList } from "../components/PlateauList";
import { PredictionList } from "../components/PredictionList";
import { HomeworkCard } from "../components/HomeworkCard";
import { GamesCard } from "../components/GamesCard";
import { PaperWorkCard } from "../components/PaperWorkCard";
import { PaymentsCard } from "../components/PaymentsCard";
import { JoinLink } from "../components/JoinLink";
import { SiteBar } from "../components/SiteBar";
import { Track } from "../components/Track";
import { Tabs } from "../components/ui";
import { useI18n } from "../i18n";
import type { Dict } from "../locales/en";
import { fill } from "../math/text";
import type { Phase } from "../learner";
import { AREAS, type Area, type SkillId } from "../math/practiceSkills";
import { GRADES, skillsOfGrade } from "../model/curriculum";
import { DEFAULT_TEST_LENGTH, MAX_TEST_LENGTH, MIN_TEST_LENGTH, TEST_PHASES } from "../model/testForms";
import { ARMS, FEATURES, type Feature } from "../model/arms";
import { MASTERED_AT } from "../model/policy";
import { classTopics, topicOf, type TopicId } from "../model/topics";
import { classRoad } from "../model/classRoad";
import { GOALS, isGoal, type GoalId } from "../model/roadmap";
import { openOnStageBoard } from "../stageBoards";
import { account as accounts, useAccount } from "../account";
import { BarIcon } from "../components/BarIcon";
import { HelpButton, Welcome } from "../components/Help";
import { SOURCE_URL } from "../components/SiteBar";
import { UndoToast, useUndoDelete } from "../components/UndoDelete";

// Printing the tests renders every question with MathJax, and the calibration chart has its own code: both load when
// first shown, so the dashboard itself doesn't carry them.
const PrintableTests = lazy(() => import("../components/PrintableTests").then((m) => ({ default: m.PrintableTests })));
const PrintableHomework = lazy(() => import("../components/PrintableHomework").then((m) => ({ default: m.PrintableHomework })));
const ParentReport = lazy(() => import("../components/ParentReport").then((m) => ({ default: m.ParentReport })));
const PaperTest = lazy(() => import("../components/PaperTest").then((m) => ({ default: m.PaperTest })));
const UsageReport = lazy(() => import("../components/UsageReport").then((m) => ({ default: m.UsageReport })));
const PeopleCard = lazy(() => import("../components/PeopleCard").then((m) => ({ default: m.PeopleCard })));
const CalibrationChart = lazy(() => import("../components/CalibrationChart").then((m) => ({ default: m.CalibrationChart })));

/**
 * A class's sheets to print are a page of their own (#562), so Back closes them: #/teacher/<code>/tests/print, and a
 * student's parent report (#1097) #/teacher/<code>/report/s12/print.
 */
const printRoute = () => location.hash.match(/^#\/teacher\/([\w-]+)\/(tests|homework|report\/(s\d+))\/print$/);

const PHASES: Phase[] = ["open", "pretest", "session", "posttest", "delayed", "closed"];
const DAY = 86_400_000;

const TABS = ["today", "progress", "homework", "payments", "study"] as const;
type Tab = (typeof TABS)[number];
const TAB_KEY = "zeno.teacher.tab";
const savedTab = (): Tab => {
  try {
    const v = localStorage.getItem(TAB_KEY) as Tab;
    return TABS.includes(v) ? v : "today";
  } catch {
    return "today";
  }
};

/** signIn: nobody signed in; notTeacher: signed in to a student's account. */
type Access = "checking" | "signIn" | "notTeacher" | "open" | "offline";

/** An area or a year to practise, on or off. */
function PickChip({ pick, picks, setPicks, title, children }: { pick: string; picks: string[]; setPicks: (f: (s: string[]) => string[]) => void; title?: string; children: ReactNode }) {
  const on = picks.includes(pick);
  return (
    <button type="button" className={`chip text${on ? " selected" : ""}`} aria-pressed={on} title={title}
      onClick={() => setPicks((s) => (on ? s.filter((x) => x !== pick) : [...s, pick]))}>
      {children}
    </button>
  );
}

/** A student's account on the teacher's page (#873): why an admin decides, and the one button that asks. */
function AskToTeach({ w }: { w: Dict["teacher"] }) {
  const { lang } = useI18n();
  const { account } = useAccount();
  const [failed, setFailed] = useState(false);
  const asked = !!account?.wantsTeach;
  return (
    <div className="teacher-login">
      <p><strong>{w.notTeacher}</strong></p>
      <p>{w.notTeacherWhy}</p>
      {asked ? (
        <p className="acct-ok" role="status">{w.askedTeach}</p>
      ) : (
        <button className="btn primary" onClick={() => accounts.askTeach(lang).then(() => setFailed(false), () => setFailed(true))}>{w.askTeach}</button>
      )}
      {failed && <p className="error" role="alert">{w.loadFailed}</p>}
    </div>
  );
}

export function TeacherPage() {
  const { t, lang } = useI18n();
  const w = t.teacher;
  const { account, known } = useAccount();
  const [access, setAccess] = useState<Access>("checking");
  const [typingPaper, setTypingPaper] = useState(false);
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [name, setName] = useState("");
  // Areas and years of the syllabus ("P4") the new class practises, as the server takes them.
  const [picks, setPicks] = useState<string[]>([]);
  const [showNumbers, setShowNumbers] = useState(false);
  const [showCodes, setShowCodes] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [testLength, setTestLength] = useState(DEFAULT_TEST_LENGTH);
  const [feature, setFeature] = useState<Feature>("policy");
  const [minutes, setMinutes] = useState(20);
  const [askMinutes, setAskMinutes] = useState(false);
  const [tab, setTabState] = useState(savedTab);
  const setTab = (k: Tab) => {
    setTabState(k);
    try {
      localStorage.setItem(TAB_KEY, k);
    } catch {
      /* not remembered: the page still switches */
    }
  };
  // The topic the mastery table is cut to on the Progress tab (null: every skill of the class).
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [opening, setOpening] = useState(false);
  const tw = t.site.teach;
  const api = useMemo(() => teacherApi(), []);
  // An admin's account; nobody signed in and still let in means an open server, where anyone is an admin.
  const admin = !account || account.role === "admin";
  const numbers = useMemo(() => new Map<string, Who>(data?.students.map((r) => [r.id, { number: r.number, name: r.name }]) ?? []), [data]);

  const pct = useMemo(() => {
    const f = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });
    return (v: number) => f.format(v);
  }, [lang]);
  const num = (v: number | null, digits = 0) => (v === null ? "—" : v.toLocaleString(lang, { maximumFractionDigits: digits }));
  // Rounded first, so a tiny negative shows as 0 % rather than "-0 %".
  const share = (v: number | null) => (v === null ? "—" : pct(Math.round(v * 100) / 100 || 0));
  const areaLabel = (a: Area) =>
    ({ number: t.practiceNumber, algebra: t.practiceAlgebra, geometry: t.practiceGeometry, calculus: t.practiceCalculus, data: t.practiceData })[a];
  const skillName = (k: SkillId) => t.pracWords.skills[k];

  /** Opens on the account's session: the class list loads, or the server says this account doesn't teach. */
  const unlock = async () => {
    try {
      const list = await api.classes();
      setClasses(list);
      setAccess("open");
      setSelected((s) => s ?? printRoute()?.[1] ?? list.at(-1)?.code ?? null);
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      setAccess(status === 403 ? (account ? "notTeacher" : "signIn") : "offline");
    }
  };
  useEffect(() => {
    // Again whenever someone signs in or out (in this tab or another).
    if (known) void unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [known, account?.email, account?.role]);

  const load = async (code: string) => {
    setLoading(true);
    setFailed(false);
    try {
      // The class list too: its counts of students (in the header and the side list) change as students join.
      const [dashboard, list] = await Promise.all([api.dashboard(code), api.classes()]);
      setData(dashboard);
      setClasses(list);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (access === "open" && selected) void load(selected);
    // load is a plain function of this render; the class shown changes only with access and selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [access, selected]);

  const create = async () => {
    try {
      const made = await api.create(name.trim(), picks.length ? picks : undefined, testLength, feature);
      setName("");
      setPicks([]);
      setTestLength(DEFAULT_TEST_LENGTH);
      setFeature("policy");
      setClasses(await api.classes());
      setSelected(made.code);
    } catch {
      setFailed(true);
    }
  };
  /** Moves the selected class on, then shows it as the server now has it. */
  const moveTo = async (phase: Phase) => {
    if (!selected) return;
    try {
      await api.setPhase(selected, phase, phase === "session" ? minutes : undefined);
      setAskMinutes(false);
      setClasses(await api.classes());
    } catch {
      setFailed(true);
    }
  };
  /**
   * Deletes a class at once, with a few seconds to undo it (#562): the server hears of it only when they are up. Only
   * one nobody has joined, which the server checks too.
   */
  const deleting = useUndoDelete(async (klass: ClassSummary) => {
    try {
      await api.remove(klass.code);
      setClasses(await api.classes());
    } catch {
      setFailed(true);
    }
  });
  const removeClass = (klass: ClassSummary) => {
    if (klass.students > 0) return;
    deleting.start(klass);
    setData(null);
    setSelected(classes.filter((c) => c.code !== klass.code).at(-1)?.code ?? null);
  };
  const undoRemove = (klass: ClassSummary) => {
    deleting.undo();
    setSelected(klass.code);
  };
  /** Takes a stuck student off the list, then shows the class as the server now has it. */
  const seen = async (row: { student: string; skill: string; through: number }) => {
    if (!selected) return;
    try {
      await api.seen(selected, row.student, row.skill, row.through);
      await load(selected);
    } catch {
      setFailed(true);
    }
  };
  const download = async (kind: "attempts" | "tests") => {
    try {
      const blob = await api.csv(kind, selected ?? undefined);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `zeno-${kind}-${selected ?? "all"}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      setFailed(true);
    }
  };

  // A running session's clock.
  const sessionEnds = classes.find((c) => c.code === selected && c.phase === "session")?.sessionEnds ?? null;

  // A fresh board straight from here, so a teacher about to explain something doesn't detour through the boards list.
  const newBoard = async () => {
    setFailed(false);
    try {
      const b = await boardApi.create(t.untitled);
      location.hash = `#/b/${b.id}`;
    } catch {
      setFailed(true);
    }
  };

  /** The class's own board, kept for this browser: made the first time, then the same one each time. */
  const classBoard = async (klass: ClassSummary) => {
    setOpening(true);
    setFailed(false);
    try {
      await openOnStageBoard("zeno.teacher.boards", klass.code, fill(tw.classBoardName, { name: klass.name }), "");
    } catch {
      setFailed(true);
      setOpening(false);
    }
  };

  const bar = (
    <SiteBar here="teacher" teacher>
      <button className="z-btn z-btn-marker small" onClick={() => void newBoard()}>+ {t.newBoard}</button>
    </SiteBar>
  );
  const header = <h1 className="z-page-title">{w.title}</h1>;

  if (access !== "open")
    return (
      <div className="z z-wide">
        {bar}
        <div className="z-page teacher">
          {header}
          {access === "checking" ? (
            <p className="muted">{t.loading}</p>
          ) : access === "offline" ? (
            <p className="error" role="alert">{w.loadFailed}</p>
          ) : access === "notTeacher" ? (
            <AskToTeach w={w} />
          ) : (
            <div className="teacher-login">
              <p>{w.signIn}</p>
              <a className="btn primary" href="#/account">{w.signInLink}</a>
            </div>
          )}
        </div>
      </div>
    );

  // A class just deleted is gone from the page while its Undo is up.
  const listed = classes.filter((c) => c.code !== deleting.pending?.code);
  const current = listed.find((c) => c.code === selected);

  // Who teaches and whose each class is (#687), an admin's page.
  if (location.hash === "#/teacher/people")
    return (
      <div className="z z-wide">
        {bar}
        <div className="z-page teacher">
          <Suspense fallback={<p className="muted">{t.loading}</p>}>
            <PeopleCard api={api} w={w.people} onChange={() => void unlock()} />
          </Suspense>
        </div>
      </div>
    );

  // The anonymous usage counts (#615), a page of its own, an admin's.
  if (location.hash === "#/teacher/usage")
    return (
      <div className="z z-wide">
        {bar}
        <div className="z-page teacher">
          <Suspense fallback={<p className="muted">{t.loading}</p>}>
            <UsageReport api={api} />
          </Suspense>
        </div>
      </div>
    );

  // The sheets to print, as the whole page; the browser's Back (or the link on it) is the way out.
  const route = printRoute();
  if (route) {
    const klass = classes.find((c) => c.code === route[1]);
    const back = "#/teacher";
    const wait = <p className="muted">{t.loading}</p>;
    return (
      <div className="z z-wide print-view-page">
        <Suspense fallback={wait}>
          {!klass ? (
            <p className="error" role="alert">{w.loadFailed}</p>
          ) : route[2] === "tests" ? (
            <PrintableTests klass={klass} w={w} pw={t.pracWords} back={back} />
          ) : data?.class.code !== klass.code ? (
            wait
          ) : route[3] ? (
            (() => {
              const s = data.students.find((x) => x.id === route[3]);
              return s ? (
                <ParentReport klass={klass} student={s} name={s.name ?? studentName(s.id, s)} w={w} pw={t.pracWords} lang={lang} back={back} />
              ) : (
                <p className="error" role="alert">{w.loadFailed}</p>
              );
            })()
          ) : (
            <PrintableHomework klass={klass} rows={data.homework.rows} nameOf={(id) => studentName(id, numbers.get(id))} w={w} pw={t.pracWords} back={back} />
          )}
        </Suspense>
      </div>
    );
  }
  // A topic chosen for another class may not be one this class practises: then every skill shows.
  const shownTopic = topic && data?.class.skills.some((k) => topicOf(topic).skills.includes(k)) ? topic : null;
  const describe = (g: { n: number; mean: number | null; sd: number | null }) =>
    g.n ? fill(w.meanSd, { mean: share(g.mean), sd: g.sd === null ? "—" : num(g.sd * 100, 1), n: g.n }) : "—";
  const groups = data && ARMS.map((a) => [a, data.arms[a]] as const);
  const armName = data ? w.features[data.class.feature] : null;
  // The tests the class has reached, and how long after the post-test the delayed one came (or how long it has been).
  const reached = data ? TEST_PHASES.filter((p) => data.tests.started[p] !== null) : [];
  const days = (from: number, to: number) => Math.floor((to - from) / DAY);
  const { post: postStart, delayed: delayedStart } = data?.tests.started ?? { post: null, delayed: null };
  type Group = Dashboard["arms"]["on"];
  const rows: (readonly [string, (g: Group) => string])[] = [
    [w.metrics.students, (g) => num(g.students)],
    [w.metrics.answered, (g) => num(g.answered)],
    [w.metrics.classPractice, (g) => num(g.classPractice)],
    // Only a class testing step-down has any.
    ...(data?.class.feature === "stepdown" ? [[w.metrics.stepDown, (g: Group) => num(g.stepDown)] as const] : []),
    // Only a class testing "where it breaks" has any.
    ...(data?.class.feature === "breaks"
      ? [[w.metrics.breaks, (g: Group) => num(g.breaks)] as const, [w.metrics.breaksRight, (g: Group) => share(g.breaksRight)] as const]
      : []),
    [w.metrics.kept, (g) => num(g.kept, 1)],
    [w.metrics.mastered, (g) => num(g.mastered, 1)],
    [w.metrics.rightFirst, (g) => share(g.rightFirst)],
    [w.metrics.predicted, (g) => share(g.predicted)],
    [w.metrics.offTarget, (g) => share(g.offTarget)],
    [w.metrics.medianTime, (g) => (g.medianSeconds === null ? "—" : fill(w.seconds, { n: num(g.medianSeconds) }))],
    [w.metrics.solutionViewed, (g) => share(g.solutionViewed)],
    [w.metrics.skipped, (g) => share(g.skipped)],
    [w.practiceMinutes, (g) => (g.practiceMinutes === null ? "—" : fill(w.minutesValue, { n: num(g.practiceMinutes, 1) }))],
  ];

  return (
    <div className="z z-wide">
      {bar}
      <div className="z-page teacher">
        <div className="help-title">
          {header}
          <HelpButton id="teacher" />
          {admin && <a className="z-btn z-btn-line small" href="#/teacher/people">{w.people.link}</a>}
          {admin && <a className="z-btn z-btn-line small" href="#/teacher/usage">{t.site.usage.title}</a>}
        </div>
        {failed && <p className="error" role="alert">{w.loadFailed}</p>}
        <div className="teacher-grid">
          <aside className="teacher-side">
            <h2>{w.classes}</h2>
            {listed.length ? (
              <ul className="class-list">
                {listed.map((c) => (
                  <li key={c.code}>
                    <button className={`class-item${c.code === selected ? " selected" : ""}`} aria-pressed={c.code === selected} onClick={() => setSelected(c.code)}>
                      <strong>{c.name}</strong>
                      <span className="mono small">{c.code}</span>
                      <span className="muted small">{w.features[c.feature].name}{!c.study && ` · ${w.notInStudy}`}</span>
                      <span className="muted small">{fill(w.studentsCount, { n: c.students, a: c.on, f: c.off })}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">{w.noClasses}</p>
            )}
            <form
              className="new-class"
              onSubmit={(e) => {
                e.preventDefault();
                void create();
              }}
            >
              <h3>{w.newClass}</h3>
              <label className="field">
                <span>{w.className}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
              </label>
              <details className="new-class-more">
              <summary>{w.moreSettings}</summary>
              <label className="field">
                <span>{w.testLength}</span>
                <input type="number" min={MIN_TEST_LENGTH} max={MAX_TEST_LENGTH} value={testLength}
                  onChange={(e) => setTestLength(Math.min(MAX_TEST_LENGTH, Math.max(MIN_TEST_LENGTH, Math.round(Number(e.target.value) || DEFAULT_TEST_LENGTH))))} />
              </label>
              <label className="field">
                <span>{w.feature}</span>
                <select value={feature} onChange={(e) => setFeature(e.target.value as Feature)}>
                  {FEATURES.map((f) => <option key={f} value={f}>{w.features[f].name}</option>)}
                </select>
              </label>
              <span className="hint">{w.features[feature].hint} {w.featureHint}</span>
              <span className="hint">{w.skillsHint}</span>
              <div className="snippets">
                {AREAS.map((a) => (
                  <PickChip key={a} pick={a} picks={picks} setPicks={setPicks}>
                    {areaLabel(a)}
                  </PickChip>
                ))}
              </div>
              <span className="hint">{w.yearsHint}</span>
              <div className="snippets">
                {GRADES.map((g) => (
                  <PickChip key={g} pick={`G${g}`} picks={picks} setPicks={setPicks} title={skillsOfGrade(g).map(skillName).join(", ")}>
                    {g === 13 ? w.university : g === 10 || g === 12 ? fill(w.years, { a: g - 1, b: g }) : fill(w.year, { n: g })}
                  </PickChip>
                ))}
              </div>
              </details>
              <button className="btn primary" type="submit">{w.create}</button>
            </form>
          </aside>

          <main className={`teacher-main${loading ? " refreshing" : ""}`}>
            <Welcome id="teacher" title={w.welcome.title} steps={[
              { pic: <BarIcon name="insert" />, text: w.welcome.make },
              { pic: <BarIcon name="share" />, text: w.welcome.share },
              { pic: <BarIcon name="search" />, text: w.welcome.watch },
            ]}>
              <a href={`${SOURCE_URL}/blob/main/docs/teacher-guide.md`} target="_blank" rel="noopener noreferrer">{w.welcome.guide} →</a>
            </Welcome>
            {current && (
              <section className="class-head">
                <div className="class-head-name">
                  <h2>{current.name}</h2>
                  <p className="muted">{fill(tw.feature, { feature: w.features[current.feature].name })}{!current.study && ` · ${w.notInStudy}`}</p>
                  <p className="muted small">{fill(w.studentsCount, { n: current.students, a: current.on, f: current.off })}</p>
                </div>
                <div className="class-head-code">
                  <p className="class-code">
                    <span className="muted">{w.code}</span> <strong className="mono">{current.code}</strong>
                  </p>
                  <p className="hint">{w.codeHint}</p>
                  <JoinLink key={current.code} code={current.code} name={current.name} w={w} />
                </div>
                <div className="field-row wrap class-head-go">
                  <button className="z-btn z-btn-marker small" disabled={opening} onClick={() => void classBoard(current)}>{tw.classBoard}</button>
                  <button className="btn" onClick={() => selected && void load(selected)}>{w.refresh}</button>
                  <button className="btn" onClick={() => void download("attempts")}>⤓ {w.download}</button>
                  <button className="btn" onClick={() => void download("tests")}>⤓ {w.downloadTests}</button>
                  <a className="btn" href={`#/teacher/${current.code}/tests/print`}>{w.printTests}</a>
                  <button className="btn danger" disabled={current.students > 0} title={current.students > 0 ? w.deleteClassHasStudents : undefined}
                    onClick={() => removeClass(current)}>
                    {w.deleteClass}
                  </button>
                </div>
              </section>
            )}
            {deleting.pending && (
              <UndoToast text={fill(w.classDeleted, { name: deleting.pending.name })} undo={t.undo} onUndo={() => undoRemove(deleting.pending!)} />
            )}

            {current && (
              <>
                <Tabs items={TABS} value={tab} onChange={setTab} label={(k) => tw.tabs[k]} />
                <div className="teacher-panel" role="tabpanel" aria-label={tw.tabs[tab]}>
                  {tab === "today" && (
                    <>
                      <section className="card phase-card">
                        <h3>{w.phase}</h3>
                        <ol className="phase-steps" role="group" aria-label={w.phase}>
                          {PHASES.map((p, n) => {
                            const at = PHASES.indexOf(current.phase);
                            return (
                              <li key={p} className={n < at ? "past" : n === at ? "now" : ""}>
                                <button className="phase-step" aria-pressed={current.phase === p} onClick={() => (p === "session" ? setAskMinutes(true) : void moveTo(p))}>
                                  <span className="phase-n" aria-hidden="true">{n < at ? "✓" : n + 1}</span>
                                  {w.phases[p]}
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                        {askMinutes && (
                          <div className="field-row">
                            <label className="field-row">
                              <span>{w.minutes}</span>
                              <input type="number" min={1} max={240} value={minutes} style={{ width: 80 }}
                                onChange={(e) => setMinutes(Math.min(240, Math.max(1, Math.round(Number(e.target.value) || 20))))} />
                            </label>
                            <button className="btn primary small" onClick={() => void moveTo("session")}>{w.start}</button>
                          </div>
                        )}
                        {sessionEnds !== null && <Countdown until={sessionEnds} left={(time) => fill(w.sessionLeft, { time })} ended={w.sessionEnded} />}
                        {data?.class.code === selected && postStart !== null && (
                          <p className="hint delayed-when">
                            {delayedStart !== null ? fill(w.delayedAfter, { n: days(postStart, delayedStart) }) : fill(w.delayedWhen, { n: days(postStart, Date.now()) })}
                          </p>
                        )}
                        <p className="hint">{w.phaseHint}</p>
                      </section>
                      {data && data.class.code === selected && !!data.students.length && (
                            <StuckList stuck={data.stuck} numbers={numbers} t={t} skillName={skillName} showCodes={showCodes} onSeen={(r) => void seen(r)} />
                      )}
                      {data && data.class.code === selected && <PaceList pace={data.pace} numbers={numbers} t={t} showCodes={showCodes} />}
                      {data && data.class.code === selected && <PlateauList plateau={data.plateau} numbers={numbers} t={t} skillName={skillName} showCodes={showCodes} />}
                      {data && data.class.code === selected && <PredictionList predictions={data.predictions} numbers={numbers} t={t} showCodes={showCodes} />}
                      {data && data.class.code === selected && !data.students.length && <p className="muted">{w.noStudents}</p>}
                    </>
                  )}
                  {tab === "progress" && data && data.class.code === selected && (
                    !data.students.length ? (
                      <p className="muted">{w.noStudents}</p>
                    ) : (
                      <>
                        {current && (
                          <ClassGoalCard key={current.code} klass={current} data={data} api={api} pct={pct} showCodes={showCodes} onChanged={() => void api.classes().then(setClasses, () => setFailed(true))} />
                        )}
                        <ClassTopicsCard data={data} pick={shownTopic} onPick={setTopic} pct={pct} />
                          <section className="card">
                            <h3>{w.mastery}</h3>
                            <p className="hint">{w.masteryHint}</p>
                            <div className="field-row wrap">
                              <HeatLegend pct={pct} noAnswers={w.noAnswers} holds={w.holds} />
                              <label className="check inline">
                                <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} />
                                <span>{w.showNumbers}</span>
                              </label>
                              <label className="check inline">
                                <input type="checkbox" checked={showCodes} onChange={(e) => setShowCodes(e.target.checked)} />
                                <span>{w.showCodes}</span>
                              </label>
                            </div>
                            <MasteryHeatmap data={data} words={w} skillName={skillName} pct={pct} showNumbers={showNumbers} showCodes={showCodes} only={shownTopic ? topicOf(shownTopic).skills : undefined} />
                          </section>

                        <FindCode students={data.students} w={w} />
                        <StudentBoards key={data.class.code} code={data.class.code} api={api} w={w} />
                      </>
                    )
                  )}
                  {tab === "homework" && data && data.class.code === selected && (
                    <>
                      <HomeworkCard klass={current} data={data} api={api} t={t} lang={lang} showCodes={showCodes} onChanged={() => {
                        if (selected) void load(selected);
                        void api.classes().then(setClasses, () => setFailed(true));
                      }} />
                      <GamesCard key={current.code} klass={current} data={data} api={api} t={t} showCodes={showCodes} onChanged={() => {
                        if (selected) void load(selected);
                      }} />
                      {!!data.students.length && <PaperWorkCard key={current.code} klass={current} data={data} api={api} t={t} onSaved={() => void load(current.code)} />}
                    </>
                  )}
                  {tab === "payments" && data && data.class.code === selected && (
                    <PaymentsCard key={current.code} klass={current} data={data} api={api} t={t} lang={lang} showCodes={showCodes} admin={admin} onStudentAdded={() => void load(current.code)} />
                  )}
                  {tab === "study" && data && data.class.code === selected && (
                    <>
                        {!!data.students.length && current && (
                          <details key={current.code} className="card paper-card" onToggle={(e) => setTypingPaper(e.currentTarget.open)}>
                            <summary><h3>{w.paperTest}</h3></summary>
                            <p className="hint">{w.paperTestHint}</p>
                            {typingPaper && (
                              <Suspense fallback={null}>
                                <PaperTest klass={current} students={data.students} api={api} w={w} pw={t.pracWords} onSaved={() => selected && void load(selected)} />
                              </Suspense>
                            )}
                          </details>
                        )}

                        <section className="card">
                          <h3>{w.groups}</h3>
                          <p className="hint">{fill(w.groupsHint, { feature: armName!.name })}</p>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th />
                                {groups!.map(([a]) => <th key={a} scope="col">{armName![a]}</th>)}
                              </tr>
                            </thead>
                            <tbody>
                              {rows.map(([label, value]) => (
                                <tr key={label}>
                                  <th scope="row">{label}</th>
                                  {groups!.map(([c, g]) => <td key={c}>{value(g)}</td>)}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </section>

                        <section className="card tests-card">
                          <h3>{w.tests}</h3>
                          <p className="hint">{w.testsHint}</p>
                          {reached.length ? (
                            <>
                              <table className="data-table">
                                <thead>
                                  <tr>
                                    <th />
                                    {groups!.map(([a]) => <th key={a} scope="col">{armName![a]}</th>)}
                                    <th scope="col" title={w.effect}>d</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {reached.map((p) => (
                                    <tr key={p} data-test={p}>
                                      <th scope="row">{w[p]}</th>
                                      {groups!.map(([a, g]) => (
                                        <td key={a}>
                                          {describe(g[p])}
                                          <br />
                                          <span className="muted small">{fill(w.finished, { k: g[p].finished, n: g[p].n })}</span>
                                        </td>
                                      ))}
                                      <td>{num(data.tests.effect[p], 2)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                              <p className="hint">d: {w.effect}. {w.effectHint}</p>
                              <h3>{w.formCheck}</h3>
                              <table className="data-table">
                                <tbody>
                                  <tr><th scope="row">{w.formA}</th><td>{describe(data.tests.forms.A)}</td></tr>
                                  <tr><th scope="row">{w.formB}</th><td>{describe(data.tests.forms.B)}</td></tr>
                                </tbody>
                              </table>
                            </>
                          ) : (
                            <p className="muted">{w.noTests}</p>
                          )}
                        </section>

                        <section className="card">
                          <h3>{w.calibration}</h3>
                          <p className="hint">{w.calibrationHint}</p>
                          {data.calibration.n ? (
                            <div className="calib-row">
                              <Suspense fallback={<div className="calib-chart" />}>
                                <CalibrationChart bins={data.calibration.bins} words={w} pct={pct} />
                              </Suspense>
                              <div className="calib-side">
                                <dl className="stat-tiles">
                                  <div><dt>{w.answers}</dt><dd>{num(data.calibration.n)}</dd></div>
                                  <div><dt>{w.logLoss}</dt><dd>{num(data.calibration.logLoss, 3)}</dd></div>
                                  <div><dt>{w.auc}</dt><dd>{num(data.calibration.auc, 3)}</dd></div>
                                </dl>
                                <label className="check inline">
                                  <input type="checkbox" checked={showTable} onChange={(e) => setShowTable(e.target.checked)} />
                                  <span>{w.showTable}</span>
                                </label>
                                {showTable && (
                                  <table className="data-table">
                                    <thead>
                                      <tr>
                                        <th scope="col">{w.bin}</th>
                                        <th scope="col">{w.predictedAxis}</th>
                                        <th scope="col">{w.observedAxis}</th>
                                        <th scope="col">{w.answers}</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {data.calibration.bins.filter((b) => b.n).map((b) => (
                                        <tr key={b.from}>
                                          <th scope="row">{pct(b.from)}–{pct(b.to)}</th>
                                          <td>{pct(b.predicted)}</td>
                                          <td>{pct(b.observed)}</td>
                                          <td>{num(b.n)}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            </div>
                          ) : (
                            <p className="muted">{w.noPredictions}</p>
                          )}
                        </section>
                    </>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

/**
 * The class on each topic its skills reach (#448): a bar of the class mean (the share of the topic's levels the learner
 * model counts as mastered) and how many students are well behind it. Choosing a topic cuts the mastery table to it.
 */
function ClassTopicsCard({ data, pick, onPick, pct }: { data: Dashboard; pick: TopicId | null; onPick: (id: TopicId | null) => void; pct: (v: number) => string }) {
  const { t } = useI18n();
  const tw = t.site.teach;
  const rows = classTopics(data.class.skills, data.students, MASTERED_AT);
  return (
    <section className="card class-topics">
      <h3>{tw.topics}</h3>
      <p className="hint">{fill(tw.topicsHint, { at: pct(MASTERED_AT) })}</p>
      <ul className="class-topic-list">
        <li>
          <button className={`class-topic all${pick === null ? " on" : ""}`} aria-pressed={pick === null} onClick={() => onPick(null)}>
            <strong>{tw.allTopics}</strong>
          </button>
        </li>
        {rows.map((r) => (
          <li key={r.id}>
            <button className={`class-topic${pick === r.id ? " on" : ""}`} aria-pressed={pick === r.id} onClick={() => onPick(pick === r.id ? null : r.id)}>
              <span className="site-topic-icon" aria-hidden="true">{topicOf(r.id).icon}</span>
              <strong>{t.site.topics[r.id].name}</strong>
              <span className="class-topic-pct">{pct(r.mean)}</span>
              <Track p={{ done: r.mean, behind: 0, total: 1 }} />
              {r.behind > 0 && <span className="class-topic-behind" title={tw.behindHint}>{fill(tw.behind, { n: r.behind })}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The class's roadmap goal (#461): the teacher picks one, its students' site opens on it until they choose their own,
 * and each student shows on the roadmap's skills the class practises, as the learner model counts them mastered.
 */
function ClassGoalCard({ klass, data, api, pct, showCodes, onChanged }: {
  klass: ClassSummary; data: Dashboard; api: ReturnType<typeof teacherApi>; pct: (v: number) => string; showCodes: boolean; onChanged: () => void;
}) {
  const { t } = useI18n();
  const tw = t.site.teach;
  const [goal, setGoal] = useState<GoalId | null>(klass.goal);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  // How the bars count, kept behind a "?" so the card opens on the picker, not a paragraph.
  const [how, setHow] = useState(false);
  const pick = async (g: GoalId | null) => {
    setSaving(true);
    setFailed(false);
    try {
      setGoal((await api.goal(klass.code, g)).goal);
      onChanged();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };
  const road = goal ? classRoad(goal, data.class.skills, data.students, MASTERED_AT) : null;
  return (
    <section className="card class-goal">
      <h3>{tw.goal}</h3>
      <div className="class-goal-hint">
        <p className="hint">{tw.goalHint}</p>
        <button type="button" className="class-goal-how" aria-expanded={how} aria-controls="class-goal-how" aria-label={tw.goalHowLabel} title={tw.goalHowLabel} onClick={() => setHow(!how)}>?</button>
      </div>
      {how && <p id="class-goal-how" className="hint class-goal-how-text">{fill(tw.goalHow, { at: pct(MASTERED_AT) })}</p>}
      <label className="class-goal-pick">
        <span className="sr-only">{tw.goal}</span>
        <select value={goal ?? ""} disabled={saving} onChange={(e) => void pick(isGoal(e.target.value) ? e.target.value : null)}>
          <option value="">{tw.goalNone}</option>
          {GOALS.map((g) => <option key={g} value={g}>{t.roadmap.goals[g].name}</option>)}
        </select>
      </label>
      {failed && <p className="error" role="alert">{tw.goalFailed}</p>}
      {road && !road.total && <p className="muted">{tw.goalNoSkills}</p>}
      {road && !!road.total && (
        <ul className="class-goal-list">
          {data.students.map((s, n) => (
            <li key={s.id}>
              <span className="class-goal-who">{studentName(s.id, s, showCodes ? s.code : undefined)}</span>
              <Track p={{ done: road.done[n], behind: 0, total: road.total }} />
              <span className="class-goal-count">{fill(tw.goalCount, { done: road.done[n], total: road.total })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * The class's students' boards, closed until opened and fetched then. A board opens read only: the teacher looks at
 * the work, and only the student changes it (the server refuses the teacher's saves).
 */
function StudentBoards({ code, api, w }: { code: string; api: ReturnType<typeof teacherApi>; w: Dict["teacher"] }) {
  const [boards, setBoards] = useState<ClassBoard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setFailed(false);
    api.boards(code).then(setBoards, () => setFailed(true));
  };
  return (
    <details className="card student-boards" onToggle={(e) => e.currentTarget.open && load()}>
      <summary><h3>{w.studentBoards}</h3></summary>
      <p className="hint">{w.studentBoardsNote}</p>
      {failed && <p className="error" role="alert">{w.loadFailed}</p>}
      {boards && !boards.length && <p className="muted">{w.noStudentBoards}</p>}
      {!!boards?.length && (
        <ul className="student-board-list">
          {boards.map((b) => (
            <li key={b.id}>
              <a href={`#/b/${b.id}`}>{b.title}</a> <span className="muted small">{studentName(b.student, b)}</span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

/**
 * A student who lost their code tells the teacher their number in the class list, and the teacher reads the code from
 * here (closed until opened, so the codes aren't shown on a projector). A number given twice is flagged: two records
 * for one student (who joined again on another device), or a typo; the one with the answers is usually theirs.
 */
function FindCode({ students, w }: { students: Dashboard["students"]; w: Dict["teacher"] }) {
  const twice = new Set(students.map((r) => r.number).filter((n, i, all) => n !== null && all.indexOf(n) !== i));
  const sorted = [...students].sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || (a.name ?? "").localeCompare(b.name ?? ""));
  return (
    <details className="card find-code">
      <summary><h3>{w.findCode}</h3></summary>
      <p className="hint">{w.findCodeHint}</p>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">{w.listNo}</th>
            <th scope="col">{w.studentNameCol}</th>
            <th scope="col">{w.studentCode}</th>
            <th scope="col">{w.answers}</th>
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.number ?? "—"}</th>
              <td>{r.name ?? "—"}</td>
              <td className="mono">{r.code}</td>
              <td>{r.answered}</td>
              <td className="hint">{r.number !== null && twice.has(r.number) ? w.sameNumber : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
