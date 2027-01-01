// The free worksheets published on their own (GitHub Pages, vite.landing.config.ts), beside the front page: ten
// questions and an answer key to print, with no server behind them. A grade and a topic are in the address as they are
// in the app, #/sheets/<grade>/<skill>.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { I18nProvider } from "./i18n";
import { SheetsPage } from "./pages/SheetsPage";
import { startUsage } from "./usage";
import "./styles.css";

function Page() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onHash = () => setHash(location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const at = hash.match(/^#\/sheets\/(\d+)(?:\/(\w+))?$/);
  return <SheetsPage key={hash} standalone grade={at?.[1]} skill={at?.[2]} />;
}

// Counted only when the build was told which Zeno server to report to (VITE_USAGE_URL, see usage.ts).
startUsage("worksheet page", import.meta.env.VITE_USAGE_URL as string | undefined);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <Page />
    </I18nProvider>
  </StrictMode>,
);
