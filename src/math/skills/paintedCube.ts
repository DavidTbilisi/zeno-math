// Practice: The painted cube. A big cube is built of n × n × n small cubes and painted on the outside: the 8 corner
// cubes have three painted faces, the n − 2 between the corners on each of the 12 edges have two, the (n − 2)² in the
// middle of each of the 6 faces have one, and the (n − 2)³ inside have none. Easy: how many small cubes, and how many
// have three painted faces. Medium: two faces and one face. Hard: no face, at least one face, and back from the
// unpainted ones to the whole cube. The corners counted on the edges, the edge squares counted on the faces and one
// layer peeled off in place of two are the slips.
import { C, fill, r2 } from "../chart";
import type { Gen, Part, Trap } from "../practiceTypes";

type Pic = NonNullable<Part["pic"]>;

/** The big cube drawn in oblique view, the small cubes marked by a grid on its three visible faces. */
export function cubePic(n: number): Pic {
  const s = Math.min(40, 140 / n);
  const [dx, dy] = [s * 0.5, s * 0.4];
  const N = n * s;
  const [x0, y0] = [12, 8 + n * dy];
  const line = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="${C.ink}" stroke-width="1"/>`;
  const poly = (pts: [number, number][], fill: string) => `<polygon points="${pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ")}" fill="${fill}" stroke="${C.ink}" stroke-width="1.6"/>`;
  let body = poly([[x0, y0], [x0 + N, y0], [x0 + N, y0 + N], [x0, y0 + N]], "#74c0fc");
  body += poly([[x0, y0], [x0 + n * dx, y0 - n * dy], [x0 + N + n * dx, y0 - n * dy], [x0 + N, y0]], "#a5d8ff");
  body += poly([[x0 + N, y0], [x0 + N + n * dx, y0 - n * dy], [x0 + N + n * dx, y0 + N - n * dy], [x0 + N, y0 + N]], "#339af0");
  for (let i = 1; i < n; i++) {
    // The front face, the top and the right side, each cut into n by n.
    body += line(x0 + i * s, y0, x0 + i * s, y0 + N) + line(x0, y0 + i * s, x0 + N, y0 + i * s);
    body += line(x0 + i * s, y0, x0 + i * s + n * dx, y0 - n * dy) + line(x0 + i * dx, y0 - i * dy, x0 + N + i * dx, y0 - i * dy);
    body += line(x0 + N + i * dx, y0 - i * dy, x0 + N + i * dx, y0 + N - i * dy) + line(x0 + N, y0 + i * s, x0 + N + n * dx, y0 + i * s - n * dy);
  }
  const [w, h] = [x0 + N + n * dx + 12, y0 + N + 8];
  return { svg: (x, y) => `<g transform="translate(${r2(x)} ${r2(y)})">${body}</g>`, w, h };
}

const gen: Gen = (r, L, w) => {
  const W = w.paintedCube;
  const n = L === 1 ? r.int(2, 4) : L === 2 ? r.int(3, 6) : r.int(3, 7);
  const m = n - 2;
  const ask = (question: string, v: number, steps: string[], slip?: { id: Trap["id"]; x: number; vars: Record<string, string | number> }, pic = true): Part => {
    const traps: Trap[] = slip && slip.x !== v ? [{ id: slip.id, a: { k: "num", v: slip.x, tol: 1e-9 }, vars: { x: slip.x, n, m, v, ...slip.vars } }] : [];
    return {
      prompt: pic ? `${fill(W.built, { n })} ${question}` : question,
      q: "",
      answer: { k: "num", v, tol: 1e-9, traps },
      show: String(v),
      plain: String(v),
      format: "number",
      steps,
      ...(pic ? { pic: cubePic(n) } : {}),
    };
  };
  const text = (s: string) => `\\text{${s}}`;

  if (L === 1) {
    if (r.next() < 0.5) return ask(W.total, n ** 3, [`${n} \\times ${n} \\times ${n} = ${n ** 3}`]);
    return ask(W.three, 8, [text(W.corners)]);
  }
  if (L === 2) {
    if (r.next() < 0.5) return ask(W.two, 12 * m, [text(fill(W.edges, { m })), `12 \\times (${n} - 2) = ${12 * m}`], { id: "edgeWithCorners", x: 12 * n, vars: {} });
    return ask(W.one, 6 * m * m, [text(fill(W.faces, { m })), `6 \\times (${n} - 2)^2 = ${6 * m * m}`], { id: "faceWithBorder", x: 6 * n * n, vars: {} });
  }
  const kind = r.int(0, 2);
  if (kind === 0) return ask(W.none, m ** 3, [text(fill(W.inside, { m })), `(${n} - 2)^3 = ${m ** 3}`], { id: "insideOneLayer", x: (n - 1) ** 3, vars: { k: n - 1 } });
  if (kind === 1) return ask(W.some, n ** 3 - m ** 3, [`${n}^3 = ${n ** 3}`, `(${n} - 2)^3 = ${m ** 3}`, `${n ** 3} - ${m ** 3} = ${n ** 3 - m ** 3}`], { id: "insideOneLayer", x: n ** 3 - (n - 1) ** 3, vars: { k: n - 1 } });
  // Back from the unpainted cubes inside to the whole cube: the inside is two shorter along each edge.
  return ask(fill(W.back, { k: m ** 3 }), n ** 3, [`${m ** 3} = ${m}^3`, `${m} + 2 = ${n}`, `${n}^3 = ${n ** 3}`], undefined, false);
};

export default gen;
