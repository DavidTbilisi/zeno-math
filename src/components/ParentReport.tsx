// The parent report (#1097): one printed page for a parent after a free check. It names the child, the grade the
// placement found, and the two or three skills the child is weakest on (parentReport.ts), each with a sentence on the
// level that doesn't go well yet and the practice in Zeno that works on it. Where the child repeats a mistake the
// checker knows, the report shows it: a question, the child's own answer, and what Zeno tells the child about it. No
// percentages and no colours: a parent reads words. It is reached only from the teacher page, so the child's answers stay with the teacher.
import { useMemo } from "react";
import type { ClassSummary, Dashboard } from "../api";
import type { Dict } from "../locales/en";
import { latexToSvg } from "../math/latex";
import { check, exercise, type PracticeWords } from "../math/practice";
import type { SkillId } from "../math/practiceSkills";
import { svgToDataUrl } from "../math/svg";
import { fill } from "../math/text";
import type { Level } from "../model/elo";
import { weakestSkills } from "../model/parentReport";
import type { Example } from "../model/stuckList";
import { gradeName } from "./GradeCard";
import { SpokenMath } from "./SpokenMath";

/** Practice in the app, at whatever address it is served from. */
const appPractice = (k: SkillId, level: Level) => new URL(`#/practice/${k}.${level}`, location.href).href;

/** A mistake the child repeats, on the latest question that had it, rebuilt from its seed in the page's language. */
function RepeatedMistake({ example, w, pw }: { example: Example; w: Dict["teacher"]; pw: PracticeWords }) {
  const { skill, seed, input } = example;
  const level = example.level as Level;
  const { ex, hint, pic } = useMemo(() => {
    const ex = exercise(skill, level, seed, pw);
    const p = ex.pic;
    return {
      ex,
      hint: check(ex, input, pw).hint,
      pic: p && svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}">${p.svg(0, 0)}</svg>`),
    };
  }, [skill, level, seed, input, pw]);
  // An option picked in another language isn't one of this page's, so there is nothing to say about it.
  if (!hint) return null;
  const a = ex.answer;
  // An answer drawn, shaded or given by letter is stored as a code that says nothing to a parent.
  const coded = !!ex.play || a.k === "lines" || a.k === "counter" || a.k === "decide";
  const picked = a.k === "pick" || a.k === "near" ? a.options.find((o) => o.plain === input) : undefined;
  return (
    <div className="report-mistake">
      <p>{w.reportMistake}</p>
      <div className="report-question">
        {ex.prompt} {ex.q && <img className="report-tex" src={svgToDataUrl(latexToSvg(ex.q).svg)} alt="" />}
        <SpokenMath tex={ex.q} />
        {pic && <img className="report-pic" src={pic} alt="" />}
      </div>
      {!coded && (
        <p>
          {w.reportAnswered}{" "}
          {picked?.text.includes("\\") ? <img className="report-tex" src={svgToDataUrl(latexToSvg(picked.tex).svg)} alt={picked.plain} /> : <strong>{picked?.text ?? input}</strong>}
        </p>
      )}
      <p>{w.reportTold} {hint}</p>
    </div>
  );
}

export function ParentReport({ klass, student, name, w, pw, lang, back, backWord = w.close, practiceAt = appPractice }: {
  klass: ClassSummary;
  student: Dashboard["students"][number];
  /** The child's name as the teacher's page shows it. */
  name: string;
  w: Dict["teacher"];
  pw: PracticeWords;
  lang: string;
  /** Where its Back link goes (the browser's Back does the same). */
  back: string;
  /** What that link says, when it doesn't go back to a class. */
  backWord?: string;
  /** The address the child opens practice at, printed in full so a parent can type it. */
  practiceAt?: (skill: SkillId, level: Level) => string;
}) {
  const weak = weakestSkills(student.mastery, klass.skills);
  return (
    <main className="print-view" aria-label={w.parentReport}>
      <div className="print-actions field-row">
        <button className="btn primary" onClick={() => window.print()}>🖨 {w.print}</button>
        <a className="btn" href={back}>{backWord}</a>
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
                    {student.repeats[skill] && <RepeatedMistake example={student.repeats[skill]} w={w} pw={pw} />}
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
