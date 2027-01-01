// Free worksheets for tutors (#/sheets/<grade>/<skill>): ten questions and an answer key to print, no account. The
// sheet's foot points back to Zeno, so a printed sheet that goes home is how a tutor hears of the marked homework.
// Published on its own (sheets-site.tsx) its links, and the printed one, lead to the front page beside it.
import { useMemo, useState } from "react";
import { BrandBar } from "../components/BrandBar";
import { gradeName } from "../components/GradeCard";
import { printItem } from "../components/PrintableHomework";
import { SiteBar, SiteFoot } from "../components/SiteBar";
import { SpokenMath } from "../components/SpokenMath";
import { useI18n } from "../i18n";
import { pageLang } from "../langs";
import { fill } from "../math/text";
import { seen } from "../usage";
import { GRADES } from "../model/curriculum";
import { sheetItems, sheetTopics } from "../model/sheets";

export function SheetsPage({ grade: asked, skill, standalone }: { grade?: string; skill?: string; standalone?: boolean }) {
  const { t } = useI18n();
  const grade = GRADES.find((g) => String(g) === asked);
  const w = t.sheets;
  const pw = t.pracWords;
  const topics = useMemo(() => (grade ? sheetTopics(grade) : []), [grade]);
  const topic = topics.find((x) => x.skill === skill);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const items = useMemo(
    () => (topic ? sheetItems(topic.skill, topic.level, seed).map((it) => printItem(it.skill, it.level, it.seed, pw)) : []),
    [topic, seed, pw],
  );
  const lang = pageLang();
  const front = `${standalone ? "../" : "/about"}${lang ? `?lang=${lang}` : ""}`;
  const url = new URL(front, location.href).href;
  const title = topic && grade ? `${pw.skills[topic.skill]} · ${gradeName(grade, pw.grades)}` : "";
  const print = () => {
    seen("tool", "sheet");
    window.print();
  };

  return (
    <div className="z site">
      {standalone ? <BrandBar home={front}><a href={front}>{t.aboutLink}</a></BrandBar> : <SiteBar />}
      <main className="z-page">
        <h1 className="z-page-title">{w.title}</h1>
        <p className="course-lede">{w.lede}</p>
        <nav className="site-lesson-chips" aria-label={w.grade}>
          {GRADES.map((g) => (
            <a key={g} className={`btn small${g === grade ? " on" : " ghost"}`} aria-current={g === grade ? "page" : undefined} href={`#/sheets/${g}`}>
              {gradeName(g, pw.grades)}
            </a>
          ))}
        </nav>
        {grade && (
          <nav className="site-lesson-chips" aria-label={w.topic}>
            {topics.map((x) => (
              <a key={x.skill} className={`btn small${x.skill === skill ? " on" : " ghost"}`} aria-current={x.skill === skill ? "page" : undefined} href={`#/sheets/${grade}/${x.skill}`}>
                {pw.skills[x.skill]}
              </a>
            ))}
          </nav>
        )}
        {topic && (
          <div className="print-view">
            <div className="print-actions field-row">
              <button className="btn" onClick={() => setSeed((s) => s + 1)}>↻ {w.again}</button>
              <button className="btn primary" onClick={print}>🖨 {w.print}</button>
            </div>
            <div className="print-sheet">
              <section className="print-page">
                <h1>{title}</h1>
                <p className="print-meta">{w.name}: <span className="print-blank" /> {w.date}: <span className="print-blank short" /></p>
                <ol className="print-items">
                  {items.map(({ ex, card }, i) => (
                    <li key={i}>
                      <img src={card} alt="" />
                      <SpokenMath text={ex.prompt} tex={ex.q} />
                      <div className="print-line" />
                    </li>
                  ))}
                </ol>
                <p className="print-note">{fill(w.foot, { url })}</p>
              </section>
              <section className="print-page print-key">
                <h2>{fill(w.key, { topic: pw.skills[topic.skill] })}</h2>
                <ol>
                  {items.map(({ ex, answer }, i) => (
                    <li key={i}><img src={answer} alt={ex.plain} /></li>
                  ))}
                </ol>
                <p className="print-note">{fill(w.foot, { url })}</p>
              </section>
            </div>
          </div>
        )}
      </main>
      {!standalone && <SiteFoot />}
    </div>
  );
}
