// One live piece alone on a white page, in the state the address names, for build.mjs and course-shots.mjs to photograph:
//   piece.html?kind=dots&state={"k":5,"top":3,"bottom":1}   (state is laid over the piece's own start)
// &train=400 trains the network lab that many steps first, so its picture shows what it really learned.
import { createRoot } from "react-dom/client";
import { I18nProvider } from "../../src/i18n";
import { InlinePiece } from "../../src/live/InlinePiece";
import { initialLive, type LiveKind, type LiveStates } from "../../src/math/live";
import { trainMore, type LiveNn } from "../../src/math/nnLab";
import "../../src/styles.css";

const q = new URLSearchParams(location.search);
const kind = q.get("kind") as LiveKind;
const initial = { ...(initialLive(kind) as object), ...JSON.parse(q.get("state") ?? "{}") } as LiveStates[typeof kind];
const train = Number(q.get("train") ?? 0);
if (train) Object.assign(initial, trainMore(initial as unknown as LiveNn, train));
createRoot(document.getElementById("root")!).render(
  <I18nProvider>
    <InlinePiece kind={kind} initial={initial} />
  </I18nProvider>,
);
