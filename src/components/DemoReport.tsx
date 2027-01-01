// One made-up student's parent report (#1098), under the banner saying so: in the app's demo class
// (pages/DemoClassPage.tsx), and published on its own (report-site.tsx). The class is made in this browser from a fixed
// seed (model/demoClass.ts), so it needs no server.
import { lazy, Suspense, useMemo, type ComponentProps } from "react";
import { studentName } from "../api";
import { useI18n } from "../i18n";
import { demoClass } from "../model/demoClass";
import type { ParentReport as Report } from "./ParentReport";

const ParentReport = lazy(() => import("./ParentReport").then((m) => ({ default: m.ParentReport })));

/** The student whose report the front page shows as its sample. */
export const SAMPLE_STUDENT = "s3";

/** The same class every time; only its name and the students' names are in the reader's language. */
export function useDemoClass() {
  const d = useI18n().t.teacher.demo;
  const demo = useMemo(demoClass, []);
  const klass = { ...demo.klass, name: d.className };
  const data = useMemo(
    () => ({ ...demo.data, class: { ...demo.data.class, name: d.className }, students: demo.data.students.map((s, i) => ({ ...s, name: d.names[i] })) }),
    [demo, d],
  );
  return { klass, data };
}

export function DemoReport({ id, back, backWord, practiceAt }: { id: string } & Pick<ComponentProps<typeof Report>, "back" | "backWord" | "practiceAt">) {
  const { t, lang } = useI18n();
  const w = t.teacher;
  const { klass, data } = useDemoClass();
  const s = data.students.find((x) => x.id === id);
  return (
    <div className="z z-wide print-view-page">
      <p className="demo-banner" role="note">{w.demo.banner}</p>
      <Suspense fallback={<p className="muted">{t.loading}</p>}>
        {s ? (
          <ParentReport klass={klass} student={s} name={s.name ?? studentName(s.id, s)} w={w} pw={t.pracWords} lang={lang} back={back} backWord={backWord} practiceAt={practiceAt} />
        ) : (
          <p className="error" role="alert">{w.loadFailed}</p>
        )}
      </Suspense>
    </div>
  );
}
