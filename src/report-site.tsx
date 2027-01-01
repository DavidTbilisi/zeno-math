// A sample parent report published on its own (GitHub Pages, vite.landing.config.ts), beside the front page: what a
// tutor can show a parent, filled in for a made-up student, with no server behind it. The practice it names is the
// one published beside it.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrandBar } from "./components/BrandBar";
import { DemoReport, SAMPLE_STUDENT } from "./components/DemoReport";
import { I18nProvider, useI18n } from "./i18n";
import { pageLang } from "./langs";
import { frontPath, practicePath } from "./sitePaths";
import { startUsage } from "./usage";
import "./styles.css";

function Page() {
  const { t } = useI18n();
  // Reached in a language by its address (?lang=), the links keep it.
  const asked = pageLang() ?? "en";
  const front = `../${frontPath(asked)}`;
  return (
    <div className="z">
      <BrandBar home={front}><a href={front}>{t.aboutLink}</a></BrandBar>
      <DemoReport id={SAMPLE_STUDENT} back={front} backWord={t.aboutLink} practiceAt={(skill, level) => new URL(`../${practicePath(asked, skill, level)}`, location.href).href} />
    </div>
  );
}

// Counted only when the build was told which Zeno server to report to (VITE_USAGE_URL, see usage.ts).
startUsage("report page", import.meta.env.VITE_USAGE_URL as string | undefined);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <Page />
    </I18nProvider>
  </StrictMode>,
);
