// The demo class (#1098, #/teacher/demo): what the teacher page shows of a class, filled in, for a tutor or a centre
// who has no class yet. The class is made in this browser from a fixed seed (src/model/demoClass.ts), so the page asks
// the server for nothing, saves nothing, and anyone can open it, signed in or not. It shows the mastery by skill with
// its marks, the tests, and each student's parent report (#/teacher/demo/report/s3/print), under a banner saying the
// students are made up. Nothing on it can be changed.
import { lazy, Suspense, useMemo, useState } from "react";
import { studentName } from "../api";
import { HeatLegend, MasteryHeatmap } from "../components/MasteryHeatmap";
import { SiteBar } from "../components/SiteBar";
import { TestsCard } from "../components/TestsCard";
import { useI18n } from "../i18n";
import { fill } from "../math/text";
import { demoClass } from "../model/demoClass";

const ParentReport = lazy(() => import("../components/ParentReport").then((m) => ({ default: m.ParentReport })));

export function DemoClassPage({ hash }: { hash: string }) {
  const { t, lang } = useI18n();
  const w = t.teacher;
  const d = w.demo;
  const [showNumbers, setShowNumbers] = useState(false);
  // The same class every time; only its name and the students' names are in the reader's language.
  const demo = useMemo(demoClass, []);
  const klass = { ...demo.klass, name: d.className };
  const data = useMemo(
    () => ({ ...demo.data, class: { ...demo.data.class, name: d.className }, students: demo.data.students.map((s, i) => ({ ...s, name: d.names[i] })) }),
    [demo, d],
  );
  const pct = useMemo(() => {
    const f = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });
    return (v: number) => f.format(v);
  }, [lang]);
  const num = (v: number | null, digits = 0) => (v === null ? "—" : v.toLocaleString(lang, { maximumFractionDigits: digits }));
  const share = (v: number | null) => (v === null ? "—" : pct(Math.round(v * 100) / 100 || 0));
  const banner = <p className="demo-banner" role="note">{d.banner}</p>;

  const report = hash.match(/^#\/teacher\/demo\/report\/(s\d+)\/print$/)?.[1];
  if (report) {
    const s = data.students.find((x) => x.id === report);
    return (
      <div className="z z-wide print-view-page">
        {banner}
        <Suspense fallback={<p className="muted">{t.loading}</p>}>
          {s ? (
            <ParentReport klass={klass} student={s} name={s.name ?? studentName(s.id, s)} w={w} pw={t.pracWords} lang={lang} back="#/teacher/demo" />
          ) : (
            <p className="error" role="alert">{w.loadFailed}</p>
          )}
        </Suspense>
      </div>
    );
  }

  return (
    <div className="z z-wide">
      <SiteBar here="teacher" teacher />
      <div className="z-page teacher">
        <h1 className="z-page-title">{d.title}</h1>
        {banner}
        <section className="class-head">
          <div className="class-head-name">
            <h2>{klass.name}</h2>
            <p className="muted">{fill(t.site.teach.feature, { feature: w.features[klass.feature].name })}</p>
            <p className="muted small">{fill(w.studentsCount, { n: klass.students, a: klass.on, f: klass.off })}</p>
          </div>
          <div className="field-row wrap class-head-go">
            <a className="btn primary" href="#/teacher">{d.makeOwn}</a>
          </div>
        </section>
        <section className="card">
          <h3>{w.mastery}</h3>
          <p className="hint">{w.masteryHint}</p>
          <div className="field-row wrap">
            <HeatLegend pct={pct} noAnswers={w.noAnswers} holds={w.holds} />
            <label className="check inline">
              <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} />
              <span>{w.showNumbers}</span>
            </label>
          </div>
          <MasteryHeatmap data={data} words={w} skillName={(k) => t.pracWords.skills[k]} pct={pct} showNumbers={showNumbers} showCodes={false} />
        </section>
        <TestsCard data={data} w={w} share={share} num={num} />
      </div>
    </div>
  );
}
