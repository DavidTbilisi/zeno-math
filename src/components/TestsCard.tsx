// The class's tests by arm (Study tab of the teacher page, and the demo class, #1098): each test reached, each arm's
// mean and SD by intention to treat with how many finished, Cohen's d between the arms, and the check that forms A and
// B were equally hard on the pre-test.
import type { Dashboard } from "../api";
import type { Dict } from "../locales/en";
import { fill } from "../math/text";
import { ARMS } from "../model/arms";
import type { DemoDashboard } from "../model/demoClass";
import { TEST_PHASES } from "../model/testForms";

type Stat = { n: number; mean: number | null; sd: number | null };

export function TestsCard({ data, w, share, num }: {
  data: Pick<Dashboard | DemoDashboard, "class" | "tests" | "arms">;
  w: Dict["teacher"];
  share: (v: number | null) => string;
  num: (v: number | null, digits?: number) => string;
}) {
  const armName = w.features[data.class.feature];
  const reached = TEST_PHASES.filter((p) => data.tests.started[p] !== null);
  const describe = (g: Stat) => (g.n ? fill(w.meanSd, { mean: share(g.mean), sd: g.sd === null ? "—" : num(g.sd * 100, 1), n: g.n }) : "—");
  return (
    <section className="card tests-card">
      <h3>{w.tests}</h3>
      <p className="hint">{w.testsHint}</p>
      {reached.length ? (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th />
                {ARMS.map((a) => <th key={a} scope="col">{armName[a]}</th>)}
                <th scope="col" title={w.effect}>d</th>
              </tr>
            </thead>
            <tbody>
              {reached.map((p) => (
                <tr key={p} data-test={p}>
                  <th scope="row">{w[p]}</th>
                  {ARMS.map((a) => (
                    <td key={a}>
                      {describe(data.arms[a][p])}
                      <br />
                      <span className="muted small">{fill(w.finished, { k: data.arms[a][p].finished, n: data.arms[a][p].n })}</span>
                    </td>
                  ))}
                  <td>{num(data.tests.effect[p], 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">d: {w.effect}. {w.effectHint}</p>
          <h3>{w.formCheck}</h3>
          <table className="data-table">
            <tbody>
              <tr><th scope="row">{w.formA}</th><td>{describe(data.tests.forms.A)}</td></tr>
              <tr><th scope="row">{w.formB}</th><td>{describe(data.tests.forms.B)}</td></tr>
            </tbody>
          </table>
        </>
      ) : (
        <p className="muted">{w.noTests}</p>
      )}
    </section>
  );
}
