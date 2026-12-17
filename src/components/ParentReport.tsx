// The parent report (#1097): one printed page for a parent after a free check. It names the child, the grade the
// placement found, and the two or three skills the child is weakest on (parentReport.ts), each with a sentence on the
// level that doesn't go well yet and the practice in Zeno that works on it. No percentages and no colours: a parent
// reads words. It is reached only from the teacher page, so the child's answers stay with the teacher.
import type { ClassSummary, Dashboard } from "../api";
import type { Dict } from "../locales/en";
import type { PracticeWords } from "../math/practice";
import type { SkillId } from "../math/practiceSkills";
import { fill } from "../math/text";
import { weakestSkills } from "../model/parentReport";
import { gradeName } from "./GradeCard";

export function ParentReport({ klass, student, name, w, pw, lang, back }: {
  klass: ClassSummary;
  student: Dashboard["students"][number];
  /** The child's name as the teacher's page shows it. */
  name: string;
  w: Dict["teacher"];
  pw: PracticeWords;
  lang: string;
  /** Where its Back link goes (the browser's Back does the same). */
  back: string;
}) {
  const weak = weakestSkills(student.mastery, klass.skills);
  // The address the child opens practice at, printed in full so a parent can type it.
  const practiceAt = (k: SkillId, level: number) => new URL(`#/practice/${k}.${level}`, location.href).href;
  return (
    <main className="print-view" aria-label={w.parentReport}>
      <div className="print-actions field-row">
        <button className="btn primary" onClick={() => window.print()}>🖨 {w.print}</button>
        <a className="btn" href={back}>{w.close}</a>
      </div>
      <div className="print-sheet">
        <section className="print-page parent-report" data-student={student.id}>
          <h1>{fill(w.reportTitle, { student: name })}</h1>
          <p className="print-meta">
            {student.placed ? fill(w.reportGrade, { grade: gradeName(student.placed, pw.grades) }) : fill(w.reportNoGrade, { place: pw.grades.place })}
          </p>
          {!weak.length ? (
            <p>{fill(w.reportNone, { student: name, place: pw.grades.place })}</p>
          ) : (
            <>
              <p>{w.reportIntro}</p>
              <ol className="report-skills">
                {weak.map(({ skill, level }) => (
                  <li key={skill}>
                    <h2>{pw.skills[skill]}</h2>
                    <p>{w.reportCant[level]}</p>
                    <p>
                      {fill(w.reportPractise, { level: pw.levels[level] })} <span className="report-link">{practiceAt(skill, level)}</span>
                    </p>
                  </li>
                ))}
              </ol>
            </>
          )}
          <p className="print-note">{fill(w.reportFrom, { class: klass.name, date: new Date().toLocaleDateString(lang) })}</p>
        </section>
      </div>
    </main>
  );
}
