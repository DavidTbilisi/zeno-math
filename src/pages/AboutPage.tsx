// The front page for schools inside the app (#/about, and /about, which the server opens to anyone). Its links go to the
// app at /, so from the open /about they lead to the password rather than past it.
import { BrandBar } from "../components/BrandBar";
import { Landing } from "../components/Landing";
import { useI18n } from "../i18n";
import { pageLang } from "../langs";

export function AboutPage() {
  const { t } = useI18n();
  const a = t.about;
  // A link sent with ?lang= isn't a saved choice, so the pages it leads to are told the language too.
  const asked = pageLang();
  const to = (hash: string) => `/${asked ? `?lang=${asked}` : ""}${hash}`;
  return (
    <Landing
      a={a}
      bar={
        <BrandBar home={to("#/")}>
          <a href={to("#/")}>{t.myBoards}</a>
        </BrandBar>
      }
      ctas={
        <>
          <a className="z-btn z-btn-ink" href={to("#/practice")}>{a.tryPractice}</a>
          <a className="z-btn z-btn-line" href={to("#/teacher")}>{a.forTeachers}</a>
        </>
      }
      endCta={<a className="z-btn z-btn-ink" href={to("#/practice")}>{a.tryPractice}</a>}
      tutorCtas={
        <>
          <a className="z-btn z-btn-ink" href={to("#/teacher/demo/report/s3/print")}>{a.tutorReport}</a>
          <a className="z-btn z-btn-line" href={to("#/teacher/demo")}>{a.tutorDemo}</a>
          <a className="z-btn z-btn-line" href={to("#/sheets/6")}>{a.tutorSheets}</a>
        </>
      }
      topicHref={(id) => to(`#/learn/${id}`)}
    />
  );
}
