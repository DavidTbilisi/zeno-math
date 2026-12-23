// Each student's homework on paper (issue #297), for students without a device: one page per student with their own
// questions and a line for each answer, then an answer key per student for the teacher. The questions are the ones the
// student's browser would ask (rebuilt from skill, level and seed). The browser's print dialog makes the PDF; on screen
// it is a page of its own (#562) with Print and Back, as for the tests (PrintableTests). Under the questions sits an
// answer bank: the student's own answers, mixed up, so a child checks the work without an adult and without a key.
import { useMemo } from "react";
import type { ClassSummary, Dashboard } from "../api";
import type { Dict } from "../locales/en";
import { fill } from "../math/text";
import { latexToSvg } from "../math/latex";
import { shuffled } from "../math/mulDivKit";
import { areaOf, exercise, renderPractice, type Level, type PracticeWords, type SkillId } from "../math/practice";
import { rngOf } from "../math/practiceKit";
import { svgToDataUrl } from "../math/svg";
import { SpokenMath } from "./SpokenMath";

/** One question on paper: its card as drawn on the sheet, and its answer for the key (also used by the free sheets). */
export function printItem(skill: SkillId, level: Level, seed: number, pw: PracticeWords) {
  const ex = exercise(skill, level, seed, pw);
  const card = renderPractice({ area: areaOf(skill), skill, level, seed, count: 1, answers: false }, pw).svg;
  return { ex, card: svgToDataUrl(card), answer: svgToDataUrl(latexToSvg(ex.show).svg) };
}

export function PrintableHomework({ klass, rows, nameOf, w, pw, back }: {
  klass: ClassSummary;
  rows: Dashboard["homework"]["rows"];
  /** How a student is named on their sheet: their number in the class list, else their number in the study. */
  nameOf: (id: string) => string;
  w: Dict["teacher"];
  pw: PracticeWords;
  /** Where its Back link goes (the browser's Back does the same). */
  back: string;
}) {
  const sheets = useMemo(
    () =>
      rows.map((r) => {
        const items = r.items.map((it) => printItem(it.skill, it.level, it.seed, pw));
        // Seeded by the questions, so a reprint mixes the bank the same way.
        const bank = shuffled(rngOf(r.items.reduce((a, it) => a + it.seed, 0)), items);
        return { student: r.student, items, bank };
      }),
    [rows, pw],
  );
  return (
    <main className="print-view" aria-label={w.homeworkPrint}>
      <div className="print-actions field-row">
        <button className="btn primary" onClick={() => window.print()}>🖨 {w.print}</button>
        <a className="btn" href={back}>{w.close}</a>
      </div>
      <div className="print-sheet">
        {sheets.map(({ student, items, bank }) => (
          <section key={student} className="print-page" data-student={student}>
            <h1>{fill(w.homeworkPrintTitle, { name: klass.name, student: nameOf(student) })}</h1>
            <p className="print-note">{w.homeworkPrintNote}</p>
            <ol className="print-items">
              {items.map(({ ex, card }, i) => (
                <li key={i}>
                  <img src={card} alt="" />
                  <SpokenMath text={ex.prompt} tex={ex.q} />
                  <div className="print-line" />
                </li>
              ))}
            </ol>
            {bank.length > 0 && (
              <div className="print-bank" data-bank={student}>
                <h2>{w.homeworkPrintBank}</h2>
                <p className="print-note">{w.homeworkPrintBankNote}</p>
                <ul>
                  {bank.map(({ ex, answer }, i) => (
                    <li key={i}><img src={answer} alt={ex.plain} /></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
        {sheets.map(({ student, items }) => (
          <section key={`key-${student}`} className="print-page print-key" data-key={student}>
            <h2>{fill(w.homeworkPrintKey, { student: nameOf(student) })}</h2>
            <ol>
              {items.map(({ ex, answer }, i) => (
                <li key={i}>
                  <img src={answer} alt={ex.plain} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
