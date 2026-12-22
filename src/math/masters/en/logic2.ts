// NAEC 2025 master's exam, logical reasoning, variant II (17 items, 1 h 10 min).
import { arrow, wrap } from "../../chart";
import type { LogicSpec } from "../../logic";
import type { BoardSpec } from "../../logicPuzzles";
import type { SwSpec } from "../../logicArgue";
import { C, pale, svgOf, table, tex, txt, type Paper, type Pic } from "../kit";

// ---------- small pictures of our own ----------

type Card = { text: string; color: string; head?: string; dashed?: boolean; mark?: "✓" | "✗" };

/** Rows of cards with arrows from each row to the next: premises on top, the conclusion at the bottom. */
function flow(rows: Card[][], o: { w?: number; links?: ({ color?: string; label?: string; dashed?: boolean } | undefined)[] } = {}) {
  const w = o.w ?? 560;
  const gap = 16;
  let body = "";
  let y = 8;
  let prev: { cx: number; bottom: number }[] = [];
  rows.forEach((row, ri) => {
    const cw = (w - 16 - gap * (row.length - 1)) / row.length;
    const laid = row.map((c, i) => {
      const lines = wrap(c.text, Math.floor((cw - 20) / 7.4));
      const h = 16 + (c.head ? 20 : 0) + lines.length * 19;
      return { c, lines, h, x: 8 + i * (cw + gap) };
    });
    const rowH = Math.max(...laid.map((l) => l.h));
    if (ri > 0) {
      const link = o.links?.[ri - 1];
      const color = link?.color ?? C.grey;
      const top = y + 34;
      const targets = laid.map((l) => l.x + cw / 2);
      for (const p of prev) for (const t of prev.length === laid.length ? [targets[prev.indexOf(p)]] : laid.length === 1 ? targets : [p.cx]) body += arrow(p.cx, p.bottom + 4, t, top - 4, color, 2.2, link?.dashed);
      if (link?.label) body += txt(w / 2 + 12, y + 17, link.label, color, 13, "start");
      y = top;
    }
    prev = laid.map((l) => {
      const { c } = l;
      body += `<rect x="${l.x}" y="${y}" width="${cw}" height="${rowH}" rx="8" fill="${pale(c.color)}" stroke="${c.color}" stroke-width="2"${c.dashed ? ` stroke-dasharray="6 4"` : ""}/>`;
      let ty = y + 18;
      if (c.head) (body += txt(l.x + 10, ty, c.head, c.color, 13, "start", 700)), (ty += 20);
      for (const line of l.lines) (body += txt(l.x + 10, ty, line, C.ink, 13, "start", 500)), (ty += 19);
      if (c.mark) body += txt(l.x + cw - 16, y + 16, c.mark, c.mark === "✓" ? C.green : C.red, 20);
      return { cx: l.x + cw / 2, bottom: y + rowH };
    });
    y += rowH;
  });
  return svgOf(w, y + 8, body);
}

type Circle = { cx: number; cy: number; r: number; color: string; label: string; lx?: number; ly?: number };
type Spot = { x: number; y: number; color: string; label: string; dx?: number };

/** Sets as circles (Euler diagram) with named points: where a thing can or cannot be. */
function euler(circles: Circle[], spots: Spot[], o: { w?: number; h?: number; title?: string; titleColor?: string } = {}) {
  const w = o.w ?? 460;
  const h = o.h ?? 230;
  let body = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="#ffffff" stroke="${C.grey}"/>`;
  for (const c of circles) body += `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${c.color}" fill-opacity="0.13" stroke="${c.color}" stroke-width="2.5"/>`;
  for (const c of circles) body += txt(c.lx ?? c.cx, c.ly ?? c.cy - c.r + 18, c.label, c.color, 14);
  for (const s of spots) body += `<circle cx="${s.x}" cy="${s.y}" r="6" fill="${s.color}"/>` + txt(s.x + (s.dx ?? 10), s.y, s.label, s.color, 13, (s.dx ?? 10) < 0 ? "end" : "start");
  if (o.title) body += txt(w / 2, h - 16, o.title, o.titleColor ?? C.ink, 14);
  return svgOf(w, h, body);
}

/** One truth table comparing several formulas with the given one: equal columns green, the rows where one differs red. */
function compare(vars: string[], given: { tex: string; f: (...v: boolean[]) => boolean }, cols: { head: string; tex: string; f: (...v: boolean[]) => boolean }[]) {
  const rows = Array.from({ length: 2 ** vars.length }, (_, r) => vars.map((_, k) => ((r >> (vars.length - 1 - k)) & 1) === 0));
  const [vw, cw, hh, rh] = [34, 88, 52, 30];
  const w = vars.length * vw + (cols.length + 1) * cw + 8;
  let body = "";
  const cell = (x: number, y: number, cwid: number, fill: string) => `<rect x="${x}" y="${y}" width="${cwid}" height="${rh}" fill="${fill}" stroke="#dee2e6"/>`;
  vars.forEach((v, k) => (body += `<rect x="${4 + k * vw}" y="4" width="${vw}" height="${hh}" fill="#f1f3f5" stroke="#dee2e6"/>` + tex(v, 4 + k * vw + vw / 2, 4 + hh / 2)));
  const all = [{ head: "given", tex: given.tex, f: given.f }, ...cols];
  const same = all.map((c) => rows.every((r) => c.f(...r) === given.f(...r)));
  all.forEach((c, j) => {
    const x = 4 + vars.length * vw + j * cw;
    const color = j === 0 ? C.blue : same[j] ? C.green : C.red;
    body += `<rect x="${x}" y="4" width="${cw}" height="${hh}" fill="${pale(color)}" stroke="#dee2e6"/>`;
    body += txt(x + cw / 2, 16, c.head, color, 12) + tex(c.tex, x + cw / 2, 38, color, 0.8);
  });
  rows.forEach((r, i) => {
    const y = 4 + hh + i * rh;
    r.forEach((v, k) => (body += cell(4 + k * vw, y, vw, "#ffffff") + txt(4 + k * vw + vw / 2, y + rh / 2, v ? "1" : "0", C.ink, 14)));
    all.forEach((c, j) => {
      const x = 4 + vars.length * vw + j * cw;
      const v = c.f(...r);
      const differs = j > 0 && v !== given.f(...r);
      body += cell(x, y, cw, differs ? pale(C.red) : "#ffffff") + txt(x + cw / 2, y + rh / 2, v ? "1" : "0", differs ? C.red : j === 0 ? C.blue : C.ink, 14);
    });
  });
  return svgOf(w, 8 + hh + rows.length * rh, body);
}

/** Semesters in the paper's order: autumn and spring of years 1–4. */
const TERMS = ["I-aut", "I-spr", "II-aut", "II-spr", "III-aut", "III-spr", "IV-aut", "IV-spr"];
const YEARS = ["Year 1", "Year 2", "Year 3", "Year 4"];

/** Study plans drawn as the paper's tables: two rows (autumn, spring), a column per year; cells by slot index 0–7. */
function plans(list: { label: string; seq: string[]; red?: number[]; green?: number[]; note?: string; noteColor?: string }[]) {
  const [lw, sw, cw, rh] = [36, 84, 128, 26];
  const w = lw + sw + 4 * cw + 8;
  let body = "";
  let y = 4;
  for (const p of list) {
    body += txt(4 + lw / 2, y + rh * 2, p.label, C.ink, 14);
    YEARS.forEach((yr, k) => (body += `<rect x="${4 + lw + sw + k * cw}" y="${y}" width="${cw}" height="${rh}" fill="#f1f3f5" stroke="#adb5bd"/>` + txt(4 + lw + sw + k * cw + cw / 2, y + rh / 2, yr, C.ink, 12)));
    ["Autumn", "Spring"].forEach((s, row) => {
      const ry = y + rh * (row + 1);
      body += `<rect x="${4 + lw}" y="${ry}" width="${sw}" height="${rh}" fill="#f1f3f5" stroke="#adb5bd"/>` + txt(4 + lw + sw / 2, ry + rh / 2, s, C.ink, 12);
      for (let k = 0; k < 4; k++) {
        const slot = k * 2 + row;
        const color = p.red?.includes(slot) ? C.red : p.green?.includes(slot) ? C.green : undefined;
        const s2 = p.seq[slot] ?? "";
        body += `<rect x="${4 + lw + sw + k * cw}" y="${ry}" width="${cw}" height="${rh}" fill="${color ? pale(color) : "#ffffff"}" stroke="#adb5bd"/>`;
        body += txt(4 + lw + sw + k * cw + cw / 2, ry + rh / 2, s2 === "P" ? "work practice" : s2, color ?? C.ink, s2 === "P" ? 10.5 : 13);
      }
    });
    y += rh * 3;
    if (p.note) (body += txt(4 + lw + sw, y + 13, p.note, p.noteColor ?? C.red, 12.5, "start")), (y += 22);
    y += 10;
  }
  return svgOf(w, y, body);
}

/** A table with its own width per column, a row coloured by `mark`. */
function cases(head: string[], rows: string[][], mark: (r: number) => string) {
  const colW = [76, 150, 220, 150];
  const rh = 30;
  const w = colW.reduce((a, b) => a + b, 0) + 8;
  let body = "";
  const row = (cells: string[], y: number, color: string, fill: string) => {
    let x = 4;
    cells.forEach((c, i) => ((body += `<rect x="${x}" y="${y}" width="${colW[i]}" height="${rh}" fill="${fill}" stroke="#adb5bd"/>` + txt(x + colW[i] / 2, y + rh / 2, c, color, 13)), (x += colW[i])));
  };
  row(head, 4, C.ink, "#f1f3f5");
  rows.forEach((r, i) => row(r, 4 + (i + 1) * rh, mark(i), pale(mark(i))));
  return svgOf(w, (rows.length + 1) * rh + 8, body);
}

// ---------- Logic tool specs ----------

const L = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
const spec = (topic: LogicSpec["topic"], f: string, g = ""): Pic => ({ logic: { topic, f, g, vals: "", tf: true } });
const board = (b: Partial<BoardSpec> & { places: string; pool: string }): Pic => ({ logic: { topic: "board", f: "", g: "", vals: "", tf: true, board: { mode: "bins", rules: "", ask: "", options: "", ...b } } });
const sw = (b: SwSpec): Pic => ({ logic: { topic: "strengthen", f: "", g: "", vals: "", tf: true, sw: b } });


// Items 8: the seven sagas, revealed one rule at a time.
const SAGAS = { mode: "slots" as const, places: "7", pool: "Baldr Thor Loki Odin Tyr Freya Heimdall" };
const SAGA_RULES = ["Heimdall@3", "Odin@1 ∨ Odin@7", "([Loki·Baldr] ∧ [Baldr·Thor]) ∨ ([Thor·Baldr] ∧ [Baldr·Loki])", "[Freya·Tyr]"];

// Items 12–14: the zoo.
const ZOO = {
  places: "A(3), B(1), C(3)",
  pool: "cheetah tiger jaguar caracal lion lynx snowleopard",
  rules: L(`snowleopard@A
    lynx=caracal
    snowleopard≠jaguar
    tiger@C → lion@A`),
};
const ZOO_TEXT =
  "Seven animals of the cat family − cheetah, tiger, jaguar, caracal, lion, lynx and snow leopard − are to be placed in three sections of a zoo: A, B and C. Sections A and C hold three cats each, and section B holds one. It is known that:\n• The snow leopard is placed in section A.\n• The lynx and the caracal are placed in the same section.\n• The snow leopard and the jaguar are placed in different sections.\n• If the tiger is placed in section C, then the lion is placed in section A.\n\n";

// Items 15–17: eight semesters, seven modules and the practice (P).
const STUDY = {
  mode: "slots" as const,
  places: TERMS.join(" "),
  pool: "A B C D E F G practice",
  rules: L(`[B·A]
    E@III-spr
    C ∉ spr
    D ∉ spr
    G < B
    F < E → E < C`),
};
const STUDY_TEXT =
  "Over 4 years of study, a student must take seven modules in all – A, B, C, D, E, F, G – and a work practice. It is known that:\n• Every year has two semesters: autumn and spring.\n• In each semester the student can take either only the work practice or only one module.\n• The work practice and each module take exactly one semester.\n• Module B must be taken in the semester right before A.\n• Module E must be taken in the spring semester of year 3.\n• Neither module C nor module D is taken in a spring semester.\n• G must be taken earlier than B.\n• If E is taken later than F, then C is taken later than E.\n\n";
// The five plans of item 15, in slot order (autumn 1, spring 1, autumn 2, …).
const PLAN15 = ["G F B A C E D P", "C G D B A E P F", "D G B A F E P C", "D G B P A E C F", "B A D F G E C P"].map((s) => s.split(" "));
const planText = (seq: string[]) => {
  const name = (x: string) => (x === "P" ? "work practice" : x);
  return `Autumn: ${[0, 2, 4, 6].map((i) => name(seq[i])).join(", ")}; spring: ${[1, 3, 5, 7].map((i) => name(seq[i])).join(", ")}`;
};
const seqOpt = (seq: string[]) => seq.map((x) => (x === "P" ? "practice" : x)).join(" ");

export const LOGIC2: Paper = {
  id: "logic2",
  kind: "logic",
  variant: 2,
  minutes: 70,
  items: [
    {
      n: 1,
      q: "Consider the sentence:\n• Attending the training is not mandatory for employees who hold a level C certificate.\nWhich of the following is equivalent to the given sentence?",
      options: [
        "Employees who are required to attend the training hold a level C certificate.",
        "If attending the training is not mandatory for an employee, then that employee holds a level C certificate.",
        "An employee with a level C certificate has the right not to attend the training.",
        "If an employee does not hold a level C certificate, then that employee is not required to attend the training.",
        "No employee who is not required to attend the training holds a level C certificate.",
      ],
      answer: 2,
      topic: "Equivalent sentence",
      steps: [
        {
          pic: table(
            ["", "formula"],
            [
              ["given", "c \\to \\lnot o"],
              ["(A)", "o \\to c"],
              ["(B)", "\\lnot o \\to c"],
              ["(C)", "c \\to \\lnot o"],
              ["(D)", "\\lnot c \\to \\lnot o"],
              ["(E)", "\\lnot o \\to \\lnot c"],
            ],
            { colW: 130, mark: (r) => (r === 0 ? C.blue : undefined) },
          ),
          say: "c: holds a C certificate, o: attendance is mandatory. Given: has the certificate → not mandatory. “Has the right not to attend” means “is not mandatory”.",
        },
        {
          pic: compare(["c", "o"], { tex: "c\\to\\lnot o", f: (c, o) => !c || !o }, [
            { head: "(A)", tex: "o\\to c", f: (c, o) => !o || c },
            { head: "(B)", tex: "\\lnot o\\to c", f: (c, o) => o || c },
            { head: "(C)", tex: "c\\to\\lnot o", f: (c, o) => !c || !o },
            { head: "(D)", tex: "\\lnot c\\to\\lnot o", f: (c, o) => c || !o },
            { head: "(E)", tex: "\\lnot o\\to\\lnot c", f: (c, o) => o || !c },
          ]),
          say: "In all four cases only column (C) matches the given one. The others change value in a red cell.",
        },
        {
          pic: spec("equiv", "c -> ~o", "~o -> ~c"),
          say: "Trap (E): “not required → no certificate” means “anyone with the certificate is required”, which is the opposite. The red row shows this. Answer (C).",
        },
      ],
    },
    {
      n: 2,
      q: "It is known that:\n• An activist claims that the factory broke environmental regulations, because it did not renew the filters at every one of its sites.\nWhich of the following follows from the given, if it is known that environmental regulations require factories, as one of their duties, to renew the filters at every site?",
      options: [
        "If the factory broke any condition of the environmental regulations, then the activist's claim is true.",
        "If the factory renewed the filters at some of its sites, then the activist's claim cannot be true.",
        "If the activist's claim is false, then the factory has broken the conditions of the environmental regulations.",
        "If the activist's claim is false, then the factory has renewed the filters at every site.",
        "If the activist's claim is true, then the factory has not broken the conditions of the environmental regulations.",
      ],
      answer: 3,
      topic: "Conditional reasoning",
      steps: [
        {
          pic: flow(
            [
              [
                { head: "Rule", text: "Filters not renewed at every site (¬f) ⇒ regulations broken (v)", color: C.blue },
                { head: "Activist (a)", text: "Filters not renewed everywhere (¬f), so the rules were broken (v)", color: C.orange },
              ],
              [{ text: "The activist is right exactly when the filters were not renewed everywhere: a ⇔ ¬f", color: C.purple }],
              [{ text: "The claim is false (¬a) ⇒ the filters were renewed everywhere (f)", color: C.green, mark: "✓" }],
            ],
            { links: [undefined, { color: C.green }] },
          ),
          say: "“Broke the rules” follows from the rule by itself when ¬f is true. So only f decides whether the claim holds.",
          tex: "a \\leftrightarrow (\\lnot f \\land v),\\quad \\lnot f \\to v",
        },
        {
          pic: spec("argument", "a <-> (~f & v); ~f -> v", "~a -> f"),
          say: "In every row where both premises are true, (D) “¬a → f” is true: the argument is valid.",
        },
        {
          pic: spec("argument", "a <-> (~f & v); ~f -> v", "v -> a"),
          say: "(A) does not follow: the factory could have broken some other condition and still renewed the filters everywhere (v, f, ¬a). Answer (D).",
        },
      ],
    },
    {
      n: 3,
      q: "Given:\n• Every juice made with fruit purée contains kiwi.\n• No juice made with fruit purée contains both plum and kiwi.\nWhich conclusion follows from the given?",
      options: [
        "If a juice contains kiwi, then it is made with fruit purée.",
        "If a juice contains plum, then it does not contain kiwi.",
        "If a juice contains plum, then it is not made with fruit purée.",
        "If a juice contains kiwi, then it also contains plum.",
        "If a juice contains kiwi, then it is not made with fruit purée.",
      ],
      answer: 2,
      topic: "Sets, conclusion",
      steps: [
        {
          pic: euler(
            [
              { cx: 190, cy: 112, r: 92, color: C.green, label: "kiwi", ly: 34 },
              { cx: 160, cy: 124, r: 48, color: C.orange, label: "with purée", ly: 112 },
              { cx: 330, cy: 112, r: 70, color: C.purple, label: "plum", lx: 340, ly: 70 },
            ],
            [],
            { title: "Purée juices never touch plum" },
          ),
          say: "The purée juices sit inside the kiwi circle. They never have plum and kiwi together, and they all have kiwi, so they have no plum at all.",
        },
        {
          pic: spec("argument", "j -> k; j -> ~(p & k)", "p -> ~j"),
          say: "j: made with purée, k: kiwi, p: plum. In every row where the premises are true, (C) “p → ¬j” is true.",
        },
        {
          pic: euler(
            [
              { cx: 190, cy: 112, r: 92, color: C.green, label: "kiwi", ly: 34 },
              { cx: 160, cy: 124, r: 48, color: C.orange, label: "with purée", ly: 112 },
              { cx: 330, cy: 112, r: 70, color: C.purple, label: "plum", lx: 340, ly: 70 },
            ],
            [
              { x: 268, y: 130, color: C.red, label: "x", dx: 10 },
              { x: 160, y: 146, color: C.red, label: "y", dx: 10 },
            ],
            { title: "x breaks (A) and (B), y breaks (D) and (E)", titleColor: C.red },
          ),
          say: "x: plum and kiwi, no purée. y: with purée and kiwi, no plum. Both are allowed, so the other four do not follow. Answer (C).",
        },
      ],
    },
    {
      n: 4,
      q: "Given:\nThe operating system should be updated only if the new operating system is better than the old one in terms of security. Also, flaws in the new system are fixed faster than flaws in the old one. However, there are proven, safe programs that are compatible with the old system but not with the new one.\nAccording to the given, which of the following is an argument for replacing the old operating system with the new one?",
      options: [
        "If the new operating system beats the old one on more criteria than the old one beats the new one, then the old one should be updated.",
        "One important criterion for changing an operating system is the polished visual design of the new system.",
        "In terms of security, the speed of fixing flaws and the number of compatible programs are equally important.",
        "In terms of security, compatibility with proven programs is a criterion of an operating system's advantage.",
        "In terms of security, how fast a system's flaws are fixed is a sign of that system's advantage.",
      ],
      answer: 4,
      topic: "Argument, criterion",
      steps: [
        {
          pic: flow(
            [
              [
                { head: "For the new one", text: "The new one's flaws are fixed faster", color: C.green },
                { head: "For the old one", text: "Proven safe programs work only with the old one", color: C.red },
              ],
              [{ head: "Gap in the argument", text: "Does speed count as a security advantage?", color: C.purple, dashed: true }],
              [{ head: "Rule", text: "We update only if the new one is better on security", color: C.blue }],
            ],
            { links: [{ color: C.purple, dashed: true }, { color: C.blue }] },
          ),
          say: "Replacement is allowed only on security grounds. The new system's one plus (speed) lacks one thing: that it is a security criterion.",
        },
        {
          pic: sw({
            ask: "strengthen",
            pattern: "criterion",
            legend: L(`n: flaws in the new system are fixed faster
              o: proven safe programs work only with the old system
              s: the new system is better than the old one on security
              a: the system better on more criteria should be installed
              b: visual design is an important criterion for a change
              g: speed and compatibility are equally important
              d: compatibility is a criterion of security advantage
              x: fixing flaws fast is a security advantage`),
            premises: "n; o",
            links: "(n & x) -> s; (d & ~x) -> ~s",
            conclusion: "s",
            options: "(A) a\n(B) b\n(C) g\n(D) d\n(E) x",
          }),
          say: "(E) closes the gap: speed is a security plus, and the new system has it. (D) plays for the old system, (A) and (B) are not about security, (C) balances the scales. Answer (E).",
        },
      ],
    },
    {
      n: 5,
      q: "In a laboratory, scientists show test subjects photos of objects (e.g. an apple, cars...). At the same time, they record the subjects' brain activity. They assume that different objects activate different groups of neurons, which gives a unique coded record. The scientists' goal is to be able, in the future, to decode a record of a person's brain activity in real, everyday conditions and tell what that person was looking at or thinking about at that moment.\nWhich of the following gives a direct reason to assume that the described method will not be sufficient to reach the goal?",
      options: [
        "The combination of neurons activated on seeing an object depends not only on the object but also on the “scenario”, that is, on the processes during which the eye sees the object.",
        "Because every individual's brain is unique, each individual perceives the outside world differently from others; however, the mechanism for coding visual objects is universal in humans.",
        "The MRI and EEG technologies used to measure neuron activity keep improving, and their resolution is now much higher than even a few years ago.",
        "The brain perceives objects through a hierarchy of edges−shapes−categories. So, recognising a particular object requires decoding several layers of the corresponding neural activity.",
        "In real conditions we have a fast-changing stream of visual data, and decoding it requires huge computing power that is only now becoming achievable.",
      ],
      answer: 0,
      topic: "Plan and goal",
      steps: [
        {
          pic: flow(
            [
              [{ head: "Laboratory", text: "Photo of an apple → its own group of neurons → the apple's code", color: C.blue }],
              [{ head: "Hidden assumption", text: "In real life an apple gives the same code as in the photo", color: C.purple, dashed: true }],
              [{ head: "Goal", text: "Tell from an everyday record what the person was looking at", color: C.green }],
            ],
            { links: [{ color: C.purple, dashed: true }, { color: C.purple, dashed: true }] },
          ),
          say: "The method carries the lab codes over to real life. That works only if an object's code is the same everywhere.",
        },
        {
          pic: flow(
            [
              [
                { head: "Laboratory", text: "Apple in a photo → code 1", color: C.blue },
                { head: "Real life (A)", text: "Apple + “scenario” (eating, buying…) → a different code", color: C.red, mark: "✗" },
              ],
              [{ text: "Code 1 ≠ the real-life code: the lab dictionary cannot read a real record", color: C.red }],
            ],
            { links: [{ color: C.red }] },
          ),
          say: "(A) breaks the assumption directly: the code also depends on the scenario, so codes built from photos are not enough.",
        },
        {
          pic: sw({
            ask: "weaken",
            pattern: "plan",
            legend: L(`r: in the lab each object activates its own group of neurons
              u: the same object gives the same code in real life
              g: they tell from an everyday record what the person was looking at
              a: the neuron combination also depends on the “scenario”
              b: the coding mechanism is universal in humans
              c: MRI and EEG keep getting more precise
              d: several layers of activity must be decoded
              e: the needed computing power is only now becoming reachable`),
            premises: "r",
            links: "(r & u) -> g; g -> u; a -> ~u",
            conclusion: "g",
            options: "(A) a\n(B) b\n(C) c\n(D) d\n(E) e",
          }),
          say: "(B), (C) and (E) do not go against the method, and (D) only makes the task harder. Only (A) separates the lab code from real life. Answer (A).",
        },
      ],
    },
    {
      n: 6,
      q: "Which of the following arguments is logically valid?\nI. Every granite is a stone. This rock is not granite. Therefore, this rock is not a stone.\nII. If every stone is granite, and this rock is not granite, then this rock is not a stone.\nIII. If this rock is not a stone, and no stone is granite, then this rock is not granite.",
      options: ["Only I", "Only II", "Only I and II", "Only II and III", "Each of them"],
      answer: 1,
      topic: "Valid argument",
      steps: [
        {
          pic: euler(
            [
              { cx: 200, cy: 112, r: 90, color: C.blue, label: "stone", ly: 36 },
              { cx: 170, cy: 124, r: 40, color: C.orange, label: "granite", ly: 124 },
            ],
            [{ x: 250, y: 120, color: C.red, label: "this rock?", dx: 10 }],
            { title: "I ✗: outside granite, but it can be inside stone", titleColor: C.red },
          ),
          say: "I: granite is inside stone. The rock is outside granite, but it can still fall in the stone circle. The conclusion does not follow.",
          tex: "g\\to s,\\ \\lnot g\\ \\not\\vDash\\ \\lnot s",
        },
        {
          pic: euler(
            [
              { cx: 200, cy: 112, r: 90, color: C.orange, label: "granite", ly: 36 },
              { cx: 170, cy: 124, r: 40, color: C.blue, label: "stone", ly: 124 },
            ],
            [{ x: 340, y: 112, color: C.green, label: "this rock", dx: 10 }],
            { title: "II ✓: outside granite ⇒ outside stone too", titleColor: C.green },
          ),
          say: "II: now stone is inside granite. The rock is outside granite, so it is outside stone too. Valid.",
          tex: "s\\to g,\\ \\lnot g\\ \\vDash\\ \\lnot s",
        },
        {
          pic: euler(
            [
              { cx: 140, cy: 112, r: 72, color: C.blue, label: "stone" },
              { cx: 320, cy: 112, r: 72, color: C.orange, label: "granite" },
            ],
            [{ x: 320, y: 124, color: C.red, label: "this rock?", dx: 10 }],
            { title: "III ✗: outside stone, but it could be granite", titleColor: C.red },
          ),
          say: "III: stone and granite are apart. The rock is outside stone, but it can be in the granite circle. The conclusion does not follow. Only II is valid: answer (B).",
          tex: "\\lnot s,\\ s\\to\\lnot g\\ \\not\\vDash\\ \\lnot g",
        },
      ],
    },
    {
      n: 7,
      q: "Given:\n• If the painter uses bright colours, then, if the painter paints a landscape, that landscape will be dynamic.\n• If a landscape looks gloomy, then it cannot be dynamic.\nWhich of the following follows from the given?",
      options: [
        "If the painter uses bright colours, then, if a landscape the painter paints does not look gloomy, that landscape will not be dynamic.",
        "If the painter does not use bright colours, then, if a landscape the painter paints looks gloomy, that landscape will be dynamic.",
        "If the painter does not use bright colours, then, if the painter painted a landscape, that landscape looks gloomy.",
        "If the painter does not use bright colours, then a landscape the painter paints is dynamic.",
        "If the painter uses bright colours, then a landscape the painter paints does not look gloomy.",
      ],
      answer: 4,
      topic: "Chain of conditionals",
      steps: [
        {
          pic: flow(
            [
              [{ text: "Bright colours (s) and painted a landscape (l)", color: C.blue }],
              [{ text: "The landscape is dynamic (d)", color: C.blue }],
              [{ text: "The landscape is not gloomy (¬m)", color: C.green, mark: "✓" }],
            ],
            { links: [{ color: C.blue, label: "first premise" }, { color: C.green, label: "m → ¬d, i.e. d → ¬m" }] },
          ),
          say: "The chain: bright colours and a landscape → dynamic → not gloomy. Read the second premise turned around: a dynamic landscape cannot be gloomy.",
        },
        {
          pic: spec("argument", "s -> (l -> d); m -> ~d", "s -> (l -> ~m)"),
          say: "The table confirms it: where both premises are true, (E) “s → (l → ¬m)” is always true. (B), (C) and (D) say something about ¬s, but the premises say nothing about ¬s. Answer (E).",
        },
      ],
    },
    {
      n: 8,
      q: "A book on Norse mythology consists of seven sagas, each devoted to one of the following gods: Baldr, Thor, Loki, Odin, Tyr, Freya, Heimdall. It is known that:\n• Odin's saga is either first or last.\n• Heimdall's saga is third.\n• Tyr's saga comes right after Freya's saga.\n• Between the sagas of Loki and Thor there is only Baldr's saga.\nWhose saga is fifth in the book?",
      options: ["Baldr's", "Thor's", "Loki's", "Tyr's", "Freya's"],
      answer: 0,
      topic: "Ordering",
      steps: [
        {
          pic: board({ ...SAGAS, rules: SAGA_RULES.slice(0, 3).join("\n") }),
          say: "Heimdall is third. Loki–Baldr–Thor take three places in a row and cannot cross the third: they stand on 4–6 or 5–7, with Baldr in the middle.",
        },
        {
          pic: board({ ...SAGAS, rules: SAGA_RULES.join("\n"), options: "(A) Baldr@5\n(B) Thor@5\n(C) Loki@5\n(D) Tyr@5\n(E) Freya@5" }),
          say: "Freya–Tyr needs two free places in a row. Trio on 5–7: Odin is on 1, leaving 2 and 4, which are apart. Trio on 4–6 with Odin on 1: that leaves 2 and 7, apart again. So Odin is 7, Freya–Tyr is 1–2, the trio is 4–6 and Baldr is fifth. Answer (A).",
        },
      ],
    },
    {
      n: 9,
      q: "According to a survey, when customers choose a restaurant, tasty food and the quality of ingredients matter more than fast service. Therefore, to increase the number of customers, it is more important for the management of the restaurant “Splendid” to improve food quality than to make service faster.\nWhich of the following most weakens the validity of this conclusion?",
      options: [
        "Many restaurants manage both to improve the quality and taste of their food and to make their service as fast as possible.",
        "The management of “Splendid” also runs another restaurant, where refining ingredient quality and cooking did not bring the expected rise in customers.",
        "Improving food quality often requires different procedures, which hurts the speed of service.",
        "Because of where “Splendid” is located, most of its potential customers are people on a break, who have limited time to eat.",
        "Experience shows that customers choose restaurants like “Splendid” mainly for affordable food prices.",
      ],
      answer: 3,
      topic: "Weakening a conclusion",
      steps: [
        {
          pic: flow(
            [
              [{ head: "Survey (in general)", text: "For customers, taste and quality matter more than speed", color: C.blue }],
              [{ head: "Hidden assumption", text: "The customers of “Splendid” choose the same way", color: C.purple, dashed: true }],
              [{ head: "Conclusion", text: "For “Splendid”, quality matters more than speed", color: C.blue }],
            ],
            { links: [{ color: C.purple, dashed: true }, { color: C.purple, dashed: true }] },
          ),
          say: "The conclusion carries a general survey over to one restaurant. The strongest blow is whatever shows that the customers of “Splendid” are different.",
        },
        {
          pic: flow(
            [
              [{ head: "(D)", text: "Customers of “Splendid” come on a break and have little time", color: C.red }],
              [{ text: "For them speed decides: the hidden assumption breaks", color: C.red, mark: "✗" }],
            ],
            { links: [{ color: C.red }] },
          ),
          say: "(D) does exactly this: this restaurant's customers need speed, so the general survey does not apply to them.",
        },
        {
          pic: sw({
            ask: "weaken",
            pattern: "survey",
            legend: L(`s: by the survey, taste and quality matter more than speed
              t: the customers of “Splendid” choose the same way
              c: for “Splendid”, quality matters more than speed
              a: many restaurants improve both at once
              b: refining quality at another restaurant did not bring more customers
              g: improving quality often slows the service
              d: most customers of “Splendid” have little time
              e: such restaurants are chosen mainly for price`),
            premises: "s",
            links: "(s & t) -> c; b -> ~t; d -> ~c",
            conclusion: "c",
            options: "(A) a\n(B) b\n(C) g\n(D) d\n(E) e",
          }),
          say: "(B) is about another restaurant and weakens only slightly. (A), (C) and (E) do not change the choice between quality and speed. (D) weakens the most: answer (D).",
        },
      ],
    },
    {
      n: 10,
      q: "A report gives the following facts:\n• Every kind of farming that reduces pesticide use improves soil health.\n• Organic farming does not use synthetic chemicals and reduces pesticide use, but it needs more land.\nAdding which of the following facts would make the report logically contradictory?",
      options: [
        "All farming that does not use synthetic chemicals improves soil health.",
        "No farming that needs more land improves soil health.",
        "Some farming that does not reduce pesticide use improves soil health.",
        "No farming that uses synthetic chemicals improves soil health.",
        "All farming that reduces land use makes soil health worse.",
      ],
      answer: 1,
      topic: "Contradiction",
      steps: [
        {
          pic: flow(
            [
              [{ head: "Organic farming", text: "Uses no synthetic chemicals, reduces pesticides, needs more land", color: C.blue }],
              [
                { head: "By the first fact", text: "Reduces pesticides ⇒ improves the soil", color: C.green },
                { head: "By (B)", text: "Needs more land ⇒ does not improve the soil", color: C.red, mark: "✗" },
              ],
            ],
          ),
          say: "Both rules apply to organic farming: one says “improves”, and (B) says “does not improve”. Both cannot hold together.",
        },
        {
          pic: spec("table", "(r -> h) & ~s & r & l & (l -> ~h)"),
          say: "r: reduces pesticides, h: improves the soil, s: synthetic chemicals, l: more land. With (B) the facts are false in all 16 rows. The other options do not contradict organic farming. Answer (B).",
        },
      ],
    },
    {
      n: 11,
      q: "Nona uses only red and green folders. Each folder has one sentence written on it. A green folder always carries a true sentence, and a red one always a false sentence. It is known that the contract is kept in exactly one of these folders.\nFor a folder with which of the following labels can we say for certain that the contract is not in it?\nI. The contract is in a red folder.\nII. The contract is in a green folder.\nIII. The contract is in neither a red folder nor a green one.",
      options: ["Only I.", "Only II.", "Only III.", "Only I and II.", "Only I and III."],
      answer: 0,
      topic: "Truth-tellers and liars",
      steps: [
        {
          pic: cases(
            ["Label", "Folder", "Then the contract…", "In this folder?"],
            [
              ["I", "green (true)", "is in a red folder", "no"],
              ["I", "red (false)", "is not in a red one", "no"],
              ["II", "green (true)", "is in a green folder", "maybe"],
              ["II", "red (false)", "not in green, so in red", "maybe"],
              ["III", "green (true)", "impossible: label is false", "−"],
              ["III", "red (false)", "is somewhere after all", "maybe"],
            ],
            (r) => (r < 2 ? C.green : C.red),
          ),
          say: "Check both colours for each label. For I, in both cases the contract cannot be in this folder. For II and III it may be.",
        },
        {
          pic: spec("knights", "F: r\nh -> (r <-> ~F)"),
          say: "The same with a table, label I: F = the folder is green, r = the contract is in a red one, h = it is here. In every allowed row h is false.",
        },
        {
          pic: spec("knights", "F: ~r\nh -> (r <-> ~F)"),
          say: "Label II (“in a green one”): here h is sometimes true and sometimes false, so we cannot say anything for certain. III is always false: the folder is red, and the contract may be in exactly that folder. Answer (A).",
        },
      ],
    },
    {
      n: 12,
      q: ZOO_TEXT + "Which of the following could be the placement of the animals by section?",
      options: [
        "A: snow leopard, lynx, caracal;   B: lion;   C: jaguar, cheetah, tiger.",
        "A: jaguar, cheetah, tiger;   B: lion;   C: snow leopard, lynx, caracal.",
        "A: snow leopard, jaguar, lynx;   B: tiger;   C: cheetah, caracal, lion.",
        "A: snow leopard, lynx, cheetah;   B: tiger;   C: jaguar, lion, caracal.",
        "A: snow leopard, cheetah, lion;   B: tiger;   C: jaguar, lynx, caracal.",
      ],
      answer: 4,
      topic: "Grouping",
      steps: [
        {
          pic: board({ ...ZOO }),
          say: "The snow leopard is in A. The lynx and the caracal must be together, and B has one place: this pair is in A or in C. The jaguar cannot be in A.",
        },
        {
          pic: board({
            ...ZOO,
            options: L(`(A) A: snowleopard lynx caracal | B: lion | C: jaguar cheetah tiger
              (B) A: jaguar cheetah tiger | B: lion | C: snowleopard lynx caracal
              (C) A: snowleopard jaguar lynx | B: tiger | C: cheetah caracal lion
              (D) A: snowleopard lynx cheetah | B: tiger | C: jaguar lion caracal
              (E) A: snowleopard cheetah lion | B: tiger | C: jaguar lynx caracal`),
          }),
          say: "Sift the options with the rules: in (A) the tiger is in C but the lion is not in A; in (B) the snow leopard is not in A; in (C) the snow leopard and the jaguar are together; in (D) the lynx and the caracal are apart. That leaves (E).",
        },
      ],
    },
    {
      n: 13,
      q: ZOO_TEXT + "If the snow leopard and the tiger are placed in the same section, which of the following must be false?",
      options: [
        "The jaguar is placed in section C.",
        "The lynx is placed in section A.",
        "The cheetah is placed in section C.",
        "The lion is placed in section B.",
        "The lion is placed in section A.",
      ],
      answer: 1,
      topic: "Grouping, if…",
      steps: [
        {
          pic: board({ ...ZOO, ask: "tiger@A" }),
          say: "The snow leopard is in A, so the tiger is in A too. One place is left in A and one in B, but the lynx–caracal pair needs two: it fits only in C.",
        },
        {
          pic: board({ ...ZOO, ask: "tiger@A", options: "(A) jaguar@C\n(B) lynx@A\n(C) cheetah@C\n(D) lion@B\n(E) lion@A" }),
          say: "In the 4 placements left, the lynx is never in A. Each of the other options happens in some of them. Answer (B).",
        },
      ],
    },
    {
      n: 14,
      q: ZOO_TEXT + "Which of the following is sufficient to determine exactly which cat is placed in which section?",
      options: [
        "The snow leopard and the lion are placed in section A.",
        "The jaguar and the caracal are placed in section C.",
        "The cheetah and the lion are placed in section C.",
        "The cheetah and the lion are placed in section A.",
        "The cheetah and the tiger are placed in section A.",
      ],
      answer: 2,
      topic: "Sufficiency",
      steps: [
        {
          pic: board({
            ...ZOO,
            options: L(`(A) snowleopard@A ∧ lion@A
              (B) jaguar@C ∧ caracal@C
              (C) cheetah@C ∧ lion@C
              (D) cheetah@A ∧ lion@A
              (E) cheetah@A ∧ tiger@A`),
          }),
          say: "Exactly 7 placements satisfy the rules. In how many of them does each option hold? The sufficient one holds in exactly one: (C). The others leave 2–4 placements.",
        },
        {
          pic: board({ ...ZOO, ask: "cheetah@C ∧ lion@C" }),
          say: "(C): the lion is in C, so the tiger cannot be in C. Two places are left in C, the pair cannot fit there and goes to A. The tiger goes to B, the jaguar to C. Everything is fixed: answer (C).",
        },
      ],
    },
    {
      n: 15,
      q: STUDY_TEXT + "In which of the following orders can the student take the modules?",
      fig: plans(PLAN15.map((seq, i) => ({ label: `(${"ABCDE"[i]})`, seq }))),
      options: PLAN15.map(planText),
      answer: 1,
      topic: "Ordering, table",
      steps: [
        {
          pic: plans([
            { label: "(A)", seq: PLAN15[0], red: [1, 4, 5], note: "F is earlier than E, so C must be later than E − here it is earlier ✗" },
            { label: "(B)", seq: PLAN15[1], green: [0, 1, 2, 3, 4, 5, 6, 7], note: "Every rule holds ✓", noteColor: C.green },
            { label: "(C)", seq: PLAN15[2], red: [7], note: "C is in spring ✗" },
            { label: "(D)", seq: PLAN15[3], red: [2, 3, 4], note: "B and A are not back to back ✗" },
            { label: "(E)", seq: PLAN15[4], red: [0, 4], note: "G is later than B ✗" },
          ]),
          say: "In each table we look for a broken rule (in red). Only (B) has no broken rule.",
        },
        {
          pic: board({ ...STUDY, options: PLAN15.map((seq, i) => `(${"ABCDE"[i]}) ${seqOpt(seq)}`).join("\n") }),
          say: "Sifting with the logic tool shows the same: each option is killed by the rule marked ✗. (B) survives.",
        },
      ],
    },
    {
      n: 16,
      q: STUDY_TEXT + "If the student takes the work practice in the spring semester of year 2, which of the following must be true?",
      options: [
        "Module F is taken in the spring semester of year 4.",
        "Module G is taken in the spring semester of year 1.",
        "Module D is taken in the autumn semester of year 3.",
        "Module B is taken in the autumn semester of year 2.",
        "Module C is taken in the autumn semester of year 4.",
      ],
      answer: 0,
      topic: "Ordering, if…",
      steps: [
        {
          pic: plans([{ label: "", seq: ["G", "B", "A", "P", "", "E", "", ""], green: [0, 1, 2], note: "BA cannot be in year 4 ⇒ G, B, A are in the first three semesters", noteColor: C.blue }]),
          say: "E and the practice are fixed. BA needs two free semesters in a row with G before them, so BA cannot start in semester 1. If BA is in year 4, F comes before E, and C needs an autumn after E, but B holds it. So G, B, A are in the first three semesters.",
        },
        {
          pic: plans([
            { label: "1", seq: ["G", "B", "A", "P", "C", "E", "D", "F"], green: [7] },
            { label: "2", seq: ["G", "B", "A", "P", "D", "E", "C", "F"], green: [7] },
          ]),
          say: "C and D take the autumns (5, 7), so F is left with only the spring of year 4. F is there in both possible plans.",
        },
        {
          pic: board({
            ...STUDY,
            ask: "practice@II-spr",
            options: L(`(A) F@IV-spr
              (B) G@I-spr
              (C) D@III-aut
              (D) B@II-aut
              (E) C@IV-aut`),
          }),
          say: "The tool confirms it: of the 2 plans, (A) holds in both, (B) and (D) in neither, (C) and (E) in one. Answer (A).",
        },
      ],
    },
    {
      n: 17,
      q: STUDY_TEXT + "If the student takes module F in the autumn semester of year 1, in which semester does the student take the work practice?",
      options: [
        "In the autumn semester of year 2.",
        "In the autumn semester of year 4.",
        "In the spring semester of year 2.",
        "In the spring semester of year 4.",
        "In the spring semester of year 1.",
      ],
      answer: 3,
      topic: "Ordering, if…",
      steps: [
        {
          pic: plans([{ label: "", seq: ["F", "", "", "", "", "E", "C", ""], green: [6], note: "F < E ⇒ C comes after E, in an autumn: year 4", noteColor: C.blue }]),
          say: "F is earlier than E, so C must come after E. The only autumn after E is in year 4: C goes there.",
        },
        {
          pic: plans([
            { label: "1", seq: ["F", "G", "B", "A", "D", "E", "C", "P"], green: [7] },
            { label: "2", seq: ["F", "G", "D", "B", "A", "E", "C", "P"], green: [7] },
          ]),
          say: "None of G, B, A, D can go in the spring of year 4: D is never in spring, B needs a place for A after it, A needs B right before it (but C is there), and G comes before B. So that semester is left for the practice. Answer (D).",
        },
        {
          pic: board({
            ...STUDY,
            ask: "F@I-aut",
            options: L(`(A) practice@II-aut
              (B) practice@IV-aut
              (C) practice@II-spr
              (D) practice@IV-spr
              (E) practice@I-spr`),
          }),
          say: "In both remaining plans the tool sees the practice in the spring of year 4: (D) must be true.",
        },
      ],
    },
  ],
};
