import { lazy, StrictMode, Suspense, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { account } from "./account";
import { I18nProvider } from "./i18n";
import { useEpoch } from "./sync";
import { startUsage } from "./usage";
import { SiteHome } from "./pages/SiteHome";
import "./styles.css";

// Excalidraw + MathJax are heavy; load them only when a board is opened.
const BoardPage = lazy(() => import("./pages/BoardPage").then((m) => ({ default: m.BoardPage })));
const TeacherPage = lazy(() => import("./pages/TeacherPage").then((m) => ({ default: m.TeacherPage })));
const DemoClassPage = lazy(() => import("./pages/DemoClassPage").then((m) => ({ default: m.DemoClassPage })));
const SharedBoardPage = lazy(() => import("./pages/SharedBoardPage").then((m) => ({ default: m.SharedBoardPage })));
const LessonPage = lazy(() => import("./pages/LessonPage").then((m) => ({ default: m.LessonPage })));
const LessonHostPane = lazy(() => import("./pages/LessonPage").then((m) => ({ default: m.LessonHostPane })));
const LessonGuestPane = lazy(() => import("./pages/LessonPage").then((m) => ({ default: m.LessonGuestPane })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const PracticePage = lazy(() => import("./pages/PracticePage").then((m) => ({ default: m.PracticePage })));
const RoadmapPage = lazy(() => import("./pages/RoadmapPage").then((m) => ({ default: m.RoadmapPage })));
const BoardsPage = lazy(() => import("./pages/BoardsPage").then((m) => ({ default: m.BoardsPage })));
const MastersPage = lazy(() => import("./pages/MastersPage").then((m) => ({ default: m.MastersPage })));
const SymbolsPage = lazy(() => import("./pages/SymbolsPage").then((m) => ({ default: m.SymbolsPage })));
const ExplainPage = lazy(() => import("./pages/ExplainPage").then((m) => ({ default: m.ExplainPage })));
const LearnPage = lazy(() => import("./pages/LearnPage").then((m) => ({ default: m.LearnPage })));
const LibraryPage = lazy(() => import("./pages/LibraryPage").then((m) => ({ default: m.LibraryPage })));
const TodayPage = lazy(() => import("./pages/TodayPage").then((m) => ({ default: m.TodayPage })));
const ProgressPage = lazy(() => import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage })));
const AccountPage = lazy(() => import("./pages/AccountPage").then((m) => ({ default: m.AccountPage })));
const CoursePage = lazy(() => import("./pages/CoursePage").then((m) => ({ default: m.CoursePage })));
const SheetsPage = lazy(() => import("./pages/SheetsPage").then((m) => ({ default: m.SheetsPage })));
const HelpPage = lazy(() => import("./pages/HelpPage").then((m) => ({ default: m.HelpPage })));

function useHashRoute(): string {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    // A library coming back from libraries.excalidraw.com ("#addLibrary=…") is the open board's business: its
    // library handler takes it and puts the board's address back, so the route stays where it is.
    const onHash = () => !location.hash.includes("addLibrary=") && setHash(location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return hash;
}

/**
 * The pages read the learner's progress from the browser as they open. When it changes under them (#607: someone signs
 * in or out, or the account's progress arrives as the app starts), they are opened afresh. A board is left as it is:
 * it has work of its own on screen, and its pieces read their progress when they are next opened.
 */
function App() {
  const hash = useHashRoute();
  const epoch = useEpoch();
  return <Pages key={/^#\/(?:b|s|l|lv|lw)\//.test(hash) ? "board" : epoch} hash={hash} />;
}

function Pages({ hash }: { hash: string }) {
  const boardId = hash.match(/^#\/b\/([\w-]+)/)?.[1];
  const shareToken = hash.match(/^#\/s\/([\w-]+)/)?.[1];
  // A lesson (two boards side by side), and the followers its two sides are shown in.
  const lesson = hash.match(/^#\/(l|lv)\/([\w-]+)$/);
  const lessonGuest = hash.match(/^#\/lw\/([\w-]+)\/([\w-]+)$/);
  if (lesson || lessonGuest)
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        {lessonGuest ? <LessonGuestPane key={lessonGuest[2]} token={lessonGuest[1]} board={lessonGuest[2]} />
          : lesson![1] === "l" ? <LessonPage key={lesson![2]} token={lesson![2]} />
          : <LessonHostPane key={lesson![2]} token={lesson![2]} />}
      </Suspense>
    );
  if (shareToken)
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <SharedBoardPage key={shareToken} token={shareToken} />
      </Suspense>
    );
  const practice = hash.match(/^#\/practice(?:\/([\w.]+))?$/);
  if (practice)
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <PracticePage key={practice[1]} start={practice[1]} />
      </Suspense>
    );
  // A class's join link: the practice page, with the class code typed into its join box. With a student code after it,
  // a student the teacher added by name: joining takes that record over.
  const [, invite, claim] = hash.match(/^#\/join\/([A-Za-z0-9]+)(?:\/([A-Za-z0-9-]+))?$/) ?? [];
  if (invite)
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <PracticePage key={hash} invite={invite.toUpperCase()} claim={claim?.toUpperCase()} />
      </Suspense>
    );
  const roadmap = hash.match(/^#\/roadmaps(?:\/([a-z]+))?$/);
  if (roadmap)
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <RoadmapPage key={roadmap[1] ?? ""} goal={roadmap[1]} />
      </Suspense>
    );
  // The site (#448): the boards, the topics, the library of tools and games, and the learner's progress.
  const site = (page: ReactNode) => <Suspense fallback={<div className="center-msg">…</div>}>{page}</Suspense>;
  if (hash === "#/boards") return site(<BoardsPage />);
  const learn = hash.match(/^#\/learn(?:\/([a-zA-Z]+))?$/);
  if (learn) return site(<LearnPage key={learn[1] ?? ""} topic={learn[1]} />);
  if (hash === "#/explain") return site(<ExplainPage />);
  const symbols = hash.match(/^#\/symbols(?:\/([a-zA-Z]+))?$/);
  if (symbols) return site(<SymbolsPage id={symbols[1]} />);
  const masters = hash.match(/^#\/masters(?:\/(\w+)(\/exam)?)?$/);
  if (masters) return site(<MastersPage key={hash} id={masters[1]} exam={!!masters[2]} />);
  // Free worksheets (anyone, no account): a grade, then a topic; an unknown one shows the choice above it.
  const sheets = hash.match(/^#\/sheets(?:\/(\d+)(?:\/(\w+))?)?$/);
  if (sheets) return site(<SheetsPage key={hash} grade={sheets[1]} skill={sheets[2]} />);
  const library = hash.match(/^#\/library(?:\/((?:live|tool)\/[\w-]+(?:\/[\w.-]+)?))?$/);
  if (library) return site(<LibraryPage key={library[1] ?? ""} path={library[1]} />);
  if (hash === "#/progress") return site(<ProgressPage />);
  // The account (#605), and the two links the server mails: a new password, and confirming the address.
  const acct = hash.match(/^#\/account(?:\/(reset|verify)\/([\w-]+))?$/);
  if (acct) return site(<AccountPage key={acct[2] ?? ""} link={acct[1] ? { kind: acct[1] as "reset" | "verify", token: acct[2] } : undefined} />);
  if (hash === "#/today") return site(<TodayPage />);
  if (hash === "#/course")
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <CoursePage />
      </Suspense>
    );
  if (hash === "#/help")
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <HelpPage />
      </Suspense>
    );
  // /about is the same front page at an address the server lets anyone open (#/about needs the password).
  if (hash === "#/about" || location.pathname === "/about")
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <AboutPage />
      </Suspense>
    );
  // The demo class (#1098) needs no sign-in and no server: the teacher page's own checks don't come into it.
  if (hash === "#/teacher/demo" || hash.startsWith("#/teacher/demo/"))
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <DemoClassPage hash={hash} />
      </Suspense>
    );
  if (hash.startsWith("#/teacher"))
    return (
      <Suspense fallback={<div className="center-msg">…</div>}>
        <TeacherPage />
      </Suspense>
    );
  return boardId ? (
    <Suspense fallback={<div className="center-msg">…</div>}>
      <BoardPage key={boardId} id={boardId} />
    </Suspense>
  ) : (
    <SiteHome />
  );
}

// Anonymous counts of what gets used (#615).
startUsage("app");
// Who is signed in, asked once as the app starts; until the answer the bar shows the name this browser last knew.
void account.refresh().catch(() => {});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);
