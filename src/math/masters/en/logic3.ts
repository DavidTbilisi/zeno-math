// Zeno's own practice paper in the format of the NAEC master's exam, logical reasoning, variant III (17 items, 1 h 10 min).
import type { RenderedSvg } from "../../latex";
import type { LogicSpec } from "../../logic";
import type { SwSpec } from "../../logicArgue";
import type { BoardSpec } from "../../logicPuzzles";
import { bars, C, flow, LH, linesOf, pale, svgOf, tex, txt, verdicts, type Paper, type Pic } from "../kit";

// ---------- local pictures ----------

type Cell = string | { t: string; c: string };
/** A table whose cells are coloured one by one (a row of houses, a festival plan). */
function grid(rows: { label?: string; cells: Cell[]; gap?: boolean }[], o: { head: string[]; cw?: number; lw?: number; size?: number }): RenderedSvg {
  const cw = o.cw ?? 104;
  const lw = o.lw ?? 70;
  const size = o.size ?? 12;
  const rh = 28;
  const w = lw + o.head.length * cw + 8;
  let y = 4;
  let body = "";
  o.head.forEach((h, i) => (body += `<rect x="${4 + lw + i * cw}" y="${y}" width="${cw}" height="${rh}" fill="#f1f3f5" stroke="${C.grey}"/>` + txt(4 + lw + i * cw + cw / 2, y + rh / 2, h, C.ink, size, "middle", 700)));
  y += rh;
  for (const r of rows) {
    if (r.gap) y += 10;
    if (r.label) body += txt(lw - 4, y + rh / 2, r.label, C.ink, size, "end", 700);
    r.cells.forEach((cell, i) => {
      const [t, c] = typeof cell === "string" ? [cell, undefined] : [cell.t, cell.c];
      body += `<rect x="${4 + lw + i * cw}" y="${y}" width="${cw}" height="${rh}" fill="${c ? pale(c) : "#ffffff"}" stroke="${c ?? C.grey}" stroke-width="${c ? 2 : 1}"/>`;
      body += txt(4 + lw + i * cw + cw / 2, y + rh / 2, t, c ?? C.ink, size, "middle", c ? 700 : 500);
    });
    y += rh;
  }
  return svgOf(w, y + 4, body);
}
const g = (t: string): Cell => ({ t, c: C.green });
const r = (t: string): Cell => ({ t, c: C.red });
const b = (t: string): Cell => ({ t, c: C.blue });
const o = (t: string): Cell => ({ t, c: C.orange });

type Circle = { cx: number; cy: number; r: number; color: string; label: string; lx?: number; ly?: number };
type Spot = { x: number; y: number; color: string; label: string; dx?: number };

/** Sets as circles (Euler diagram) with named points: where a thing can or cannot be. */
function euler(circles: Circle[], spots: Spot[], o: { w?: number; h?: number; title?: string; titleColor?: string; extra?: string } = {}): RenderedSvg {
  const w = o.w ?? 460;
  const h = o.h ?? 230;
  let body = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="#ffffff" stroke="${C.grey}"/>`;
  for (const c of circles) body += `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${c.color}" fill-opacity="0.13" stroke="${c.color}" stroke-width="2.5"/>`;
  for (const c of circles) body += txt(c.lx ?? c.cx, c.ly ?? c.cy - c.r + 18, c.label, c.color, 14);
  for (const s of spots) body += `<circle cx="${s.x}" cy="${s.y}" r="6" fill="${s.color}"/>` + txt(s.x + (s.dx ?? 10), s.y, s.label, s.color, 13, (s.dx ?? 10) < 0 ? "end" : "start");
  if (o.title) body += txt(w / 2, h - 16, o.title, o.titleColor ?? C.ink, 14);
  return svgOf(w, h, body + (o.extra ?? ""));
}

/** One truth table comparing several formulas with the given one: equal columns green, the rows where one differs red. */
function compare(vars: string[], given: { tex: string; f: (...v: boolean[]) => boolean }, cols: { head: string; tex: string; f: (...v: boolean[]) => boolean }[]): RenderedSvg {
  const rows = Array.from({ length: 2 ** vars.length }, (_, k) => vars.map((_, j) => ((k >> (vars.length - 1 - j)) & 1) === 0));
  const [vw, cw, hh, rh] = [34, 88, 52, 30];
  const w = vars.length * vw + (cols.length + 1) * cw + 8;
  let body = "";
  const cell = (x: number, y: number, cwid: number, fill: string) => `<rect x="${x}" y="${y}" width="${cwid}" height="${rh}" fill="${fill}" stroke="#dee2e6"/>`;
  vars.forEach((v, k) => (body += `<rect x="${4 + k * vw}" y="4" width="${vw}" height="${hh}" fill="#f1f3f5" stroke="#dee2e6"/>` + tex(v, 4 + k * vw + vw / 2, 4 + hh / 2)));
  const all = [{ head: "given", tex: given.tex, f: given.f }, ...cols];
  const same = all.map((c) => rows.every((row) => c.f(...row) === given.f(...row)));
  all.forEach((c, j) => {
    const x = 4 + vars.length * vw + j * cw;
    const color = j === 0 ? C.blue : same[j] ? C.green : C.red;
    body += `<rect x="${x}" y="4" width="${cw}" height="${hh}" fill="${pale(color)}" stroke="#dee2e6"/>`;
    body += txt(x + cw / 2, 16, c.head, color, 12) + tex(c.tex, x + cw / 2, 38, color, 0.8);
  });
  rows.forEach((row, i) => {
    const y = 4 + hh + i * rh;
    row.forEach((v, k) => (body += cell(4 + k * vw, y, vw, "#ffffff") + txt(4 + k * vw + vw / 2, y + rh / 2, v ? "1" : "0", C.ink, 14)));
    all.forEach((c, j) => {
      const x = 4 + vars.length * vw + j * cw;
      const v = c.f(...row);
      const differs = j > 0 && v !== given.f(...row);
      body += cell(x, y, cw, differs ? pale(C.red) : "#ffffff") + txt(x + cw / 2, y + rh / 2, v ? "1" : "0", differs ? C.red : j === 0 ? C.blue : C.ink, 14);
    });
  });
  return svgOf(w, 8 + hh + rows.length * rh, body);
}

// ---------- Logic tool specs ----------

const L = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
const spec = (topic: LogicSpec["topic"], f: string, gg = ""): Pic => ({ logic: { topic, f, g: gg, vals: "", tf: true } });
const board = (bs: Partial<BoardSpec> & { places: string; pool: string }): Pic => ({ logic: { topic: "board", f: "", g: "", vals: "", tf: true, board: { mode: "bins", rules: "", ask: "", options: "", ...bs } } });
const sw = (s: SwSpec): Pic => ({ logic: { topic: "strengthen", f: "", g: "", vals: "", tf: true, sw: s } });

// Item 8: seven houses in a row.
const HOUSES = {
  mode: "slots" as const,
  places: "7",
  pool: "white yellow purple blue green orange red",
  rules: L(`white@6
    [red·blue]
    {green·orange}
    purple < orange
    orange < red`),
};

// Items 12–14: seven interpreters in three language groups.
const GROUPS = {
  places: "English(3), French(2), German(2)",
  pool: "Ana Beso Giga Dali Ele Vakho Zura",
};
const GROUP_RULES = ["Ana=Beso", "Giga@French", "Dali∉English", "Ele≠Vakho", "Zura@English → Dali@German"];
const rulesOf = (all: string[], keep: number[]) => keep.map((i) => all[i - 1]).join("\n");
const S12 =
  "At an international conference, seven interpreters − Ana, Beso, Giga, Dali, Ele, Vakho and Zura − are to be split into three groups: three interpreters will work in the English group, and two each in the French and the German group. It is known that:\n• Each interpreter will work in exactly one group.\n• Ana and Beso will work in the same group.\n• Giga will work in the French group.\n• Dali will not work in the English group.\n• Ele and Vakho will work in different groups.\n• If Zura works in the English group, then Dali will work in the German group.\n\n";
const OPT12 = L(`(A) English: Ana Beso Zura | French: Giga Vakho | German: Dali Ele
  (B) English: Ana Ele Zura | French: Giga Beso | German: Dali Vakho
  (C) English: Ana Beso Giga | French: Dali Vakho | German: Ele Zura
  (D) English: Ana Beso Dali | French: Giga Ele | German: Vakho Zura
  (E) English: Ana Beso Zura | French: Giga Dali | German: Ele Vakho`);

/** The three groups as boxes with their seats, filled as far as a step has got. */
function groups(fill: { en: Cell[]; fr: Cell[]; de: Cell[] }, note?: { text: string; color: string }): RenderedSvg {
  const seats = [
    { name: "English (3)", n: 3, got: fill.en },
    { name: "French (2)", n: 2, got: fill.fr },
    { name: "German (2)", n: 2, got: fill.de },
  ];
  let x = 6;
  let body = "";
  for (const s of seats) {
    const w = Math.max(s.n * 62 + 20, 140);
    const x0 = x + (w - s.n * 62 + 8) / 2;
    body += `<rect x="${x}" y="6" width="${w}" height="86" rx="10" fill="#ffffff" stroke="${C.grey}" stroke-width="1.5"/>` + txt(x + w / 2, 24, s.name, C.ink, 13, "middle", 700);
    for (let k = 0; k < s.n; k++) {
      const cell = s.got[k];
      const [t, c] = cell === undefined ? ["", undefined] : typeof cell === "string" ? [cell, C.ink] : [cell.t, cell.c];
      body += `<rect x="${x0 + k * 62}" y="40" width="54" height="40" rx="6" fill="${c && c !== C.ink ? pale(c) : "#f8f9fa"}" stroke="${c ?? "#ced4da"}" stroke-width="${c ? 2 : 1.5}"${c ? "" : ` stroke-dasharray="4 3"`}/>`;
      if (t) body += txt(x0 + 27 + k * 62, 60, t, c ?? C.ink, 14, "middle", 700);
    }
    x += w + 14;
  }
  const ls = note ? linesOf(note.text, x) : [];
  ls.forEach((l, k) => (body += txt(x / 2, 112 + k * LH, l, note!.color, 13, "middle", 700)));
  return svgOf(x, 100 + ls.length * LH + 4, body);
}

// Items 15–17: a film festival, eight shows over four days.
const DAYS = ["Thursday", "Friday", "Saturday", "Sunday"];
const FEST = {
  mode: "slots" as const,
  places: "Thu-day Thu-evening Fri-day Fri-evening Sat-day Sat-evening Sun-day Sun-evening",
  pool: "Garden Sea Moon Fog Leaf Wind Bridge awards",
};
const FEST_RULES = ["awards@Sun", "[Sea·Wind]", "Sea@day", "Fog ∉ evening", "Bridge < Fog", "Garden@Sat", "Moon@Fri → Leaf < Bridge"];
const S15 =
  "At a film festival, seven films − “Garden”, “Sea”, “Moon”, “Fog”, “Leaf”, “Wind” and “Bridge” − are to be shown, and the festival awards will be held at one show. The schedule is planned by the following rules:\n• The festival starts on Thursday and lasts four days; each day has two shows: a day show and an evening show.\n• At each show either one film is shown or the awards are held; each film is shown only once.\n• The awards are held on Sunday.\n• “Sea” and “Wind” are shown on the same day: “Sea” at the day show, “Wind” in the evening.\n• “Fog” is not shown at an evening show.\n• “Bridge” is shown earlier than “Fog”.\n• “Garden” is shown on Saturday.\n• If “Moon” is shown on Friday, then “Leaf” is shown earlier than “Bridge”.\n\n";
// The five plans of item 15, show by show (Thursday day, Thursday evening, … Sunday evening).
const PLANS15 = [
  "Sea Wind Fog Bridge Garden Moon awards Leaf",
  "Moon Bridge Sea Wind Garden Leaf Fog awards",
  "Leaf Sea Wind Bridge Fog Garden awards Moon",
  "Bridge Moon Sea Wind Leaf Garden awards Fog",
  "Sea Wind Moon Bridge Garden Leaf Fog awards",
];
const OPT15 = PLANS15.map((p, i) => `(${"ABCDE"[i]}) ${p}`).join("\n");
/** A festival plan as a day row and an evening row, one column per day. */
const week = (slots: Cell[], label = "") => [
  { label: `${label}day`, cells: [0, 2, 4, 6].map((i) => slots[i] ?? "") },
  { label: "evening", cells: [1, 3, 5, 7].map((i) => slots[i] ?? "") },
];
const weekPic = (slots: Cell[]) => grid(week(slots), { head: DAYS });
const weeks = (list: { label: string; slots: Cell[] }[]) =>
  grid(
    list.flatMap((p, i) => week(p.slots, p.label).map((row, k) => ({ ...row, gap: i > 0 && k === 0 }))),
    { head: DAYS, lw: 84 },
  );

// ---------- the paper ----------

export const LOGIC3: Paper = {
  id: "logic3",
  kind: "logic",
  variant: 3,
  own: true,
  minutes: 70,
  items: [
    {
      n: 1,
      q: "Consider the sentence:\n• Only students who have no academic debts receive a scholarship.\nWhich of the following is equivalent to the given sentence?",
      options: [
        "Every student with an academic debt receives a scholarship.",
        "If a student has no academic debt, then they receive a scholarship.",
        "If a student does not receive a scholarship, then they have an academic debt.",
        "No student with an academic debt receives a scholarship.",
        "If a student does not receive a scholarship, then they have no academic debt.",
      ],
      answer: 3,
      topic: "Equivalent sentence",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "s", text: "The student receives a scholarship", color: C.blue }, { title: "¬d", text: "They have no debt at all", color: C.purple }] },
            { label: "“Only those who …” = a necessary condition", color: C.ink, boxes: [{ text: "A scholarship holder has no debt", f: "s \\to \\lnot d", color: C.ink }] },
          ]),
          say: "“Only” marks a necessary condition: whoever receives a scholarship has no debt. The arrow starts at the scholarship.",
          tex: "s \\to \\lnot d",
        },
        {
          pic: compare(["s", "d"], { tex: "s\\to\\lnot d", f: (s, d) => !s || !d }, [
            { head: "(A)", tex: "d\\to s", f: (s, d) => !d || s },
            { head: "(B)", tex: "\\lnot d\\to s", f: (s, d) => d || s },
            { head: "(C)", tex: "\\lnot s\\to d", f: (s, d) => s || d },
            { head: "(D)", tex: "d\\to\\lnot s", f: (s, d) => !d || !s },
            { head: "(E)", tex: "\\lnot s\\to\\lnot d", f: (s, d) => s || !d },
          ]),
          say: "In all four cases only the column of (D) matches the given one. It is the same arrow, read from the other end (the contrapositive).",
        },
        {
          pic: spec("equiv", "s -> ~d", "~d -> s"),
          say: "The most tempting option, (B), turns the arrow around. Having no debt is necessary, but it is not sufficient. The red row shows this. Answer: (D).",
        },
      ],
    },
    {
      n: 2,
      q: "It is known that:\n• According to an expert's conclusion, the bridge is safe, because all of its supports passed the load test.\nWhich of the following follows from the given, if it is also known that, under the building code, a bridge is safe only if all of its supports passed the load test?",
      options: [
        "If all of the bridge's supports passed the load test, then the expert's conclusion is true.",
        "If the expert's conclusion is false, then some support of the bridge failed the load test.",
        "If the expert's conclusion is false, then the bridge is not safe.",
        "If the expert's conclusion is true, then the bridge is not safe.",
        "If some support of the bridge failed the load test, then the expert's conclusion is true.",
      ],
      answer: 2,
      topic: "Conditional conclusion",
      steps: [
        {
          pic: flow([
            {
              boxes: [
                { title: "Code", text: "The bridge is safe only if every support passed the test", f: "s \\to t", color: C.blue },
                { title: "Expert's conclusion e", text: "The bridge is safe and every support passed the test", f: "e \\leftrightarrow (s \\land t)", color: C.purple },
              ],
            },
            { label: "By the code, s already includes t", color: C.ink, boxes: [{ text: "The conclusion is true exactly when the bridge is safe", f: "e \\leftrightarrow s", color: C.ink }] },
          ]),
          say: "s — the bridge is safe, t — every support passed the test. The supports of a safe bridge have passed the test anyway. So only s decides whether the conclusion is true.",
        },
        {
          pic: flow([
            { boxes: [{ text: "The expert's conclusion is false (¬e)", color: C.ink }] },
            {
              label: "e ⇔ s",
              boxes: [
                { title: "The bridge is not safe (¬s)", text: "Must follow — this is (C)", color: C.green, mark: "✓" },
                { title: "Some support failed the test (¬t)?", text: "Not necessarily: the tests were passed, but the bridge is unsafe for another reason — (B)", color: C.red, mark: "✗" },
              ],
            },
          ]),
          say: "If the conclusion is false, the bridge was not safe. But the cause need not be the test: the code names the test only as a necessary condition.",
          tex: "\\lnot e \\to \\lnot s",
        },
        {
          pic: spec("argument", "s -> t; e <-> (s & t)", "~e -> ~s"),
          say: "The table: wherever both premises are true, ¬e → ¬s is always true. (A) and (B) break when t is true and s and e are false; (D) when everything is true; (E) when everything is false. Answer: (C).",
        },
      ],
    },
    {
      n: 3,
      q: "About a library's manuscript collection it is known that:\n• Every manuscript that has been digitised is available online.\n• No manuscript that is available online and is also more than 300 years old is lent out in the reading room.\nWhich conclusion about the manuscripts of this collection follows from the given?",
      options: [
        "If a manuscript more than 300 years old is lent out in the reading room, then it has not been digitised.",
        "If a manuscript is lent out in the reading room, then it has not been digitised.",
        "If a manuscript more than 300 years old is available online, then it has been digitised.",
        "If a manuscript more than 300 years old has not been digitised, then it is lent out in the reading room.",
        "If a manuscript is not lent out in the reading room, then it is more than 300 years old.",
      ],
      answer: 0,
      topic: "Sets, conclusion",
      steps: [
        {
          pic: euler(
            [
              { cx: 190, cy: 122, r: 100, color: C.blue, label: "online", lx: 120, ly: 50 },
              { cx: 228, cy: 134, r: 48, color: C.purple, label: "digital", lx: 214, ly: 150 },
              { cx: 320, cy: 122, r: 88, color: C.orange, label: "300+ years", lx: 365, ly: 60 },
            ],
            [],
            {
              w: 480,
              h: 262,
              title: "In the red part (online and old) nothing is lent out",
              titleColor: C.red,
              // The lens "online and old" shaded red: there nothing goes to the reading room.
              extra: `<clipPath id="logic3-online"><circle cx="190" cy="122" r="100"/></clipPath><circle cx="320" cy="122" r="88" fill="${C.red}" fill-opacity="0.22" clip-path="url(#logic3-online)"/>`,
            },
          ),
          say: "Digital manuscripts lie inside the online circle. Where online and old overlap, lending in the reading room is banned. An old digital manuscript lands exactly there.",
        },
        {
          pic: spec("argument", "g -> o; (o & a) -> ~r", "(a & r) -> ~g"),
          say: "g — digitised, o — online, a — more than 300 years old, r — lent out in the reading room. Wherever the premises are true, (A) is always true.",
          tex: "(a \\land r) \\to \\lnot g",
        },
        {
          pic: verdicts([
            { l: "A", text: "An old manuscript lent out in the reading room cannot be digital", tone: "ok" },
            { l: "B", text: "A digital manuscript under 300 years old may be lent out", tone: "bad" },
            { l: "C", text: "An old online manuscript may not be digital", tone: "bad" },
            { l: "D", text: "The rules say nothing about lending non-digital ones", tone: "bad" },
            { l: "E", text: "A manuscript that is not lent out may also be new", tone: "bad" },
          ]),
          say: "Every other option has a counterexample. Answer: (A).",
        },
      ],
    },
    {
      n: 4,
      q: "Given:\nThe city's old bus route plan should be replaced by a new one only if the new plan reduces the average travel time. Under the new plan, a passenger will on average need fewer transfers than under the old one. However, under the new plan the stops will be farther apart, and passengers will have to walk farther to reach a stop.\nBased on the given, which of the following is an argument against replacing the old plan with the new one?",
      options: [
        "If the new plan beats the old one on more measures than the old one beats the new one, then the old plan should be replaced.",
        "Fewer transfers reduce the average travel time.",
        "The walking distance to a stop and the number of transfers matter equally to a passenger.",
        "Bringing in the new plan will require the city to buy new buses.",
        "A longer walk to the stop increases the average travel time.",
      ],
      answer: 4,
      topic: "Argument, criterion",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Rule", text: "The plan is replaced only if the new one reduces the average travel time", color: C.ink }] },
            {
              label: "What we know",
              boxes: [
                { title: "Plus of the new plan", text: "Fewer transfers", color: C.green },
                { title: "Minus of the new plan", text: "A longer walk to the stop", color: C.red },
              ],
            },
            { label: "?", color: C.purple, boxes: [{ text: "Missing: how does the walk affect the travel time?", color: C.purple, dashed: true }] },
          ]),
          say: "The rule names one criterion only: the average travel time. For the minus to count against the change, it must be linked to that criterion.",
        },
        {
          pic: flow([
            { boxes: [{ title: "(E)", text: "A longer walk increases the travel time", color: C.red }] },
            { label: "The new plan has a longer walk", color: C.red, boxes: [{ text: "The new plan loses on the rule's criterion", color: C.red }] },
            { label: "Rule", color: C.green, boxes: [{ text: "This is an argument against the change", color: C.green, mark: "✓" }] },
          ]),
          say: "(E) builds exactly this bridge. The minus “more walking” becomes a loss on the same measure the rule uses.",
        },
        {
          pic: sw({
            ask: "weaken",
            pattern: "criterion",
            legend: L(`n: the new plan has fewer transfers
              w: the new plan has a longer walk to the stop
              s: the new plan reduces the average travel time
              a: the plan that is better on more measures should be brought in
              b: fewer transfers reduce the travel time
              g: walking distance and transfers matter equally
              d: the new plan requires buying new buses
              x: a longer walk increases the travel time`),
            premises: "n; w",
            links: "(n & b) -> s; (w & x) -> ~s",
            conclusion: "s",
            options: "(A) a\n(B) b\n(C) g\n(D) d\n(E) x",
          }),
          say: "(B) supports the change. (A) and (D) do not touch the rule's criterion. (C) only balances the scales. Only (E) works against the change. Answer: (E).",
        },
      ],
    },
    {
      n: 5,
      q: "Studies have found that in summer the air temperature on streets with trees is on average 2–3 degrees lower than on streets without trees. On this basis, the city hall decided to reduce the heat in the city centre as early as next summer. To this end, in spring it will plant new saplings on every treeless street in the centre.\nWhich of the following gives the most direct reason to expect that, even if the study's results are valid, the city hall's plan will not reach its goal?",
      options: [
        "Trees clean the air of dust and car exhaust, which is good for the health of the city's residents.",
        "Streets are cooled mainly by the shade of a mature tree's wide crown, and a newly planted sapling gives such shade only after 10–15 years.",
        "Watering and caring for street trees costs the municipality a significant amount every year.",
        "Besides trees, the air temperature in a city also depends on the height of the buildings and the colour of the asphalt.",
        "The studies were carried out in several cities with different climates and showed similar results everywhere.",
      ],
      answer: 1,
      topic: "The plan's weak link",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Study (take it as true)", text: "Streets with trees are 2–3 degrees cooler in summer", color: C.blue }] },
            { label: "Plan", boxes: [{ title: "What is planted", text: "New saplings, this spring", color: C.orange }] },
            { label: "?", color: C.purple, boxes: [{ text: "Weak link: will a sapling cool the street by next summer?", color: C.purple, dashed: true }] },
            { boxes: [{ title: "Goal", text: "Less heat in the centre next summer", color: C.ink }] },
          ]),
          say: "The study measures streets with trees. The plan plants new saplings and expects the result by next summer. That is the weak link.",
        },
        {
          pic: bars([
            {
              name: "Sapling",
              parts: [
                { size: 4, label: "summer ✗", color: C.red },
                { size: 7, label: "10–15 years of growth", color: C.grey, hatch: true },
                { size: 4, label: "shade ✓", color: C.green },
              ],
              under: "By next summer the sapling gives no shade yet",
            },
          ]),
          say: "(B) breaks exactly this link. Cool shade comes from a mature crown, and a sapling manages that only after 10–15 years. The heat will not drop next summer.",
        },
        {
          pic: verdicts([
            { l: "A", text: "Clean air is a different benefit; it is not about heat", tone: "bad" },
            { l: "B", text: "A sapling cannot give shade by next summer, so the goal is missed", tone: "ok" },
            { l: "C", text: "The cost makes the plan dearer, but does not defeat its goal", tone: "bad" },
            { l: "D", text: "Heat depends on other things too, but trees still cool", tone: "bad" },
            { l: "E", text: "The result was repeated in many places; this supports the study", tone: "bad" },
          ]),
          say: "The other options do not touch the plan's weak link. Answer: (B).",
        },
        {
          pic: sw({
            ask: "weaken",
            pattern: "plan",
            legend: L(`t: streets with trees are 2–3 degrees cooler in summer
              p: in spring the city hall plants saplings on every treeless street in the centre
              c: next summer the centre is less hot
              m: newly planted saplings cool a street as mature trees do
              h: trees clean the air of dust and exhaust
              b: streets are cooled mainly by a mature crown's shade, which a sapling gives only after 10–15 years
              k: watering and caring for trees costs the city a lot every year
              o: air temperature also depends on building height and asphalt colour
              v: the studies were done in cities with different climates and agreed`),
            premises: "t; p",
            links: "(t & p & m) -> c; b -> ~m",
            conclusion: "c",
            options: "(A) h\n(B) b\n(C) k\n(D) o\n(E) v",
          }),
          say: "The Logic tool shows the same: the plan's hidden link is “a sapling cools like a mature tree”, and (B) breaks exactly that. Answer (B).",
        },
      ],
    },
    {
      n: 6,
      q: "Which of the following arguments is logically valid?\nI. Every dolphin is a mammal. Some mammals live in the sea. Therefore, some dolphins live in the sea.\nII. Every whale lives in the sea. This animal lives in the sea. Therefore, this animal is a whale.\nIII. If some birds cannot fly, and every bird lays eggs, then some egg-laying animals cannot fly.",
      options: ["Only I", "Only III", "Only I and II", "Only I and III", "All three"],
      answer: 1,
      topic: "Valid argument",
      steps: [
        {
          pic: euler(
            [
              { cx: 170, cy: 112, r: 90, color: C.blue, label: "mammal", lx: 150, ly: 40 },
              { cx: 128, cy: 128, r: 36, color: C.purple, label: "dolphin", ly: 128 },
              { cx: 318, cy: 112, r: 80, color: C.orange, label: "in the sea", lx: 350, ly: 70 },
            ],
            [],
            { title: "I ✗: the dolphin circle may not touch the sea circle", titleColor: C.red },
          ),
          say: "I: the mammals that live in the sea may be quite different ones. The conclusion is true in reality, but it does not follow from the premises.",
        },
        {
          pic: euler(
            [
              { cx: 200, cy: 112, r: 90, color: C.orange, label: "in the sea", ly: 36 },
              { cx: 168, cy: 124, r: 40, color: C.blue, label: "whale", ly: 124 },
            ],
            [{ x: 250, y: 96, color: C.red, label: "this animal?", dx: 10 }],
            { title: "II ✗: it lives in the sea, but may not be a whale", titleColor: C.red },
          ),
          say: "II: whales are inside the sea circle, but others live in the sea too. The animal may be outside the whale circle.",
        },
        {
          pic: euler(
            [
              { cx: 180, cy: 112, r: 92, color: C.green, label: "egg-layer", lx: 150, ly: 36 },
              { cx: 185, cy: 126, r: 50, color: C.blue, label: "bird", lx: 160, ly: 126 },
              { cx: 290, cy: 112, r: 80, color: C.orange, label: "cannot fly", lx: 340, ly: 76 },
            ],
            [{ x: 222, y: 130, color: C.green, label: "x", dx: 10 }],
            { title: "III ✓: x is a bird ⇒ it lays eggs and cannot fly", titleColor: C.green },
          ),
          say: "III: bird x cannot fly. It is in the bird circle, so it is also in the egg-layer circle. Only III is valid. Answer: (B).",
        },
      ],
    },
    {
      n: 7,
      q: "Given:\n• If the train is late, then, if the passenger has a transfer, they will miss the second train.\n• If the passenger misses the second train, then the company will reimburse their hotel costs.\nWhich of the following follows from the given?",
      options: [
        "If the train is late, then, if the company does not reimburse the passenger's hotel costs, the passenger had no transfer.",
        "If the train is late, then the company will reimburse the passenger's hotel costs.",
        "If the train is not late, then, if the passenger has a transfer, the company will not reimburse their hotel costs.",
        "If the train is late, then, if the company reimburses the passenger's hotel costs, the passenger had a transfer.",
        "If the company does not reimburse the passenger's hotel costs, then the train was not late.",
      ],
      answer: 0,
      topic: "Chain of conditionals",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "l", text: "The train is late", color: C.blue }, { title: "t", text: "The passenger has a transfer", color: C.blue }] },
            { label: "Rule 1", color: C.blue, boxes: [{ title: "m", text: "Misses the second train", color: C.purple }] },
            { label: "Rule 2", color: C.purple, boxes: [{ title: "h", text: "The company reimburses the hotel costs", color: C.blue }] },
          ]),
          say: "The two rules join into one chain: late and has a transfer ⇒ misses the train ⇒ gets reimbursed.",
          tex: "l \\to (t \\to m),\\; m \\to h",
        },
        {
          pic: flow([
            { boxes: [{ title: "l and ¬h", text: "The train was late, but the costs were not reimbursed", color: C.ink }] },
            { label: "Rule 2 backwards", color: C.purple, boxes: [{ title: "¬m", text: "The passenger caught the second train", color: C.purple }] },
            { label: "Rule 1 backwards (l is true)", color: C.green, boxes: [{ title: "¬t", text: "There was no transfer", color: C.green, mark: "✓" }] },
          ]),
          say: "The chain also works backwards: not reimbursed ⇒ caught the train ⇒ (if the train was late) no transfer. This is (A).",
          tex: "l \\to (\\lnot h \\to \\lnot t)",
        },
        {
          pic: spec("tree", "l -> (t -> m); m -> h", "l -> (~h -> ~t)"),
          say: "The truth tree: with the conclusion negated, every branch closes. So (A) must follow.",
        },
        {
          pic: verdicts([
            { l: "A", text: "The chain read backwards: it follows", tone: "ok" },
            { l: "B", text: "A delay without a transfer does not lead to reimbursement", tone: "bad" },
            { l: "C", text: "The rules say nothing about a train that is on time", tone: "bad" },
            { l: "D", text: "Reimbursement may have another cause: the arrow is turned the wrong way", tone: "bad" },
            { l: "E", text: "Late, but no transfer: no reimbursement", tone: "bad" },
          ]),
          say: "Every other option has a counterexample. Answer: (A).",
        },
      ],
    },
    {
      n: 8,
      q: "On one side of a street, in one row, stand seven houses of different colours: white, yellow, purple, blue, green, orange and red. It is known that:\n• The white house is second from the right.\n• The blue house stands immediately to the right of the red one.\n• The green and orange houses are next to each other.\n• The orange house stands to the right of the purple one and to the left of the red one (not necessarily immediately).\nWhat colour is the house at the far right of the row?\nNote: “right” and “left” are as seen by the observer.",
      options: ["Purple", "Green", "Yellow", "Orange", "Blue"],
      answer: 2,
      topic: "Ordering in a row",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Second from the right = sixth from the left", text: "White is at 6", color: C.blue }] },
            {
              label: "The row from left to right",
              color: C.orange,
              boxes: [
                { title: "1", text: "purple", color: C.orange },
                { title: "2", text: "orange, with green beside it", color: C.orange },
                { title: "3", text: "red, then blue right after it", color: C.orange },
              ],
            },
          ]),
          say: "Second from the right = sixth from the left: white is at 6. The other rules join into one row: purple … orange … red–blue, with green beside orange.",
        },
        {
          pic: grid(
            [
              { label: "R–B 3–4", cells: [o("purple"), o("orange"), r("red"), r("blue"), "", b("white"), ""] },
              { label: "R–B 4–5", cells: [g("purple"), "or./gr.", "gr./or.", b("red"), b("blue"), b("white"), g("yellow")], gap: true },
            ],
            { head: ["1", "2", "3", "4", "5", "6", "7"], cw: 70, lw: 70, size: 11 },
          ),
          say: "Red–blue cannot stand at 6–7, since white is at 6. Two houses must fit before red, so the pair is at 3–4 or 4–5. At 3–4 there is no place left for green beside orange.",
        },
        {
          pic: board({ ...HOUSES, options: "(A) purple@7\n(B) green@7\n(C) yellow@7\n(D) orange@7\n(E) blue@7" }),
          say: "At 4–5: purple, orange and green take places 1–3, and the seventh place is left for yellow. The board also shows yellow in both arrangements. Answer: (C).",
        },
      ],
    },
    {
      n: 9,
      q: "In one city, after breakfast became free for pupils in state schools, pupils' average grades rose noticeably in the following school year. The researchers conclude that free breakfast improves pupils' academic performance.\nWhich of the following most strengthens this conclusion?",
      options: [
        "In the same school year, the grading rules in the city's schools changed, and teachers marked more leniently.",
        "Most of the parents surveyed rated the free breakfast programme positively.",
        "The whole cost of preparing the breakfasts was covered by the city municipality.",
        "In a neighbouring city of similar size and income, where breakfast did not become free in the same period, pupils' average grades did not change.",
        "The free breakfast programme will be brought into other cities next year.",
      ],
      answer: 3,
      topic: "Strengthening a conclusion",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Fact", text: "Breakfast became free → grades rose the next year", color: C.blue }] },
            { label: "?", color: C.purple, boxes: [{ text: "Bridge: did the breakfast cause the rise, and not something else?", color: C.purple, dashed: true }] },
            { boxes: [{ title: "Conclusion", text: "Free breakfast improves performance", color: C.ink }] },
          ]),
          say: "“After” does not yet mean “because of”. What strengthens the conclusion is whatever rules out another explanation of the rise.",
        },
        {
          pic: flow([
            {
              boxes: [
                { title: "Our city", text: "Free breakfast — grades ↑", color: C.green },
                { title: "A similar neighbour (D)", text: "Paid breakfast — grades →", color: C.grey },
              ],
            },
            { label: "The only difference is the breakfast", color: C.green, boxes: [{ text: "A general cause (a hard year, a new exam) would have acted in both — the breakfast explains the rise", color: C.green, mark: "✓" }] },
          ]),
          say: "(D) gives us a control city: without the breakfast, in the same period, grades did not change. This rules out general explanations.",
        },
        {
          pic: sw({
            ask: "strengthen",
            pattern: "causal",
            legend: L(`p: breakfast became free and grades rose
              o: the rise has no other explanation
              c: free breakfast improves performance
              a: the grading rules changed and marks were lenient
              b: parents rated the programme positively
              g: the municipality covered the cost
              d: in a similar city without the breakfast, grades did not change
              e: the programme will be brought into other cities`),
            premises: "p",
            links: "(p & o) -> c; d -> o; a -> ~o",
            conclusion: "c",
            options: "(A) a\n(B) b\n(C) g\n(D) d\n(E) e",
          }),
          say: "(A) offers another explanation, so it weakens. (B), (C) and (E) do not touch the cause. (D) strengthens the most. Answer: (D).",
        },
      ],
    },
    {
      n: 10,
      q: "An agronomy report gives the following facts:\n• Only drought-resistant varieties develop deep roots.\n• The wheat variety “Mtiula” is not drought-resistant, but it is high-yielding and ripens early.\nAdding which of the following facts would make the report logically contradictory?",
      options: [
        "Every drought-resistant variety develops deep roots.",
        "Every high-yielding variety develops deep roots.",
        "No early-ripening variety develops deep roots.",
        "Some high-yielding varieties are drought-resistant.",
        "Every variety that does not develop deep roots ripens early.",
      ],
      answer: 1,
      topic: "Contradiction",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "“Mtiula”", text: "not drought-resistant; high-yielding; ripens early", color: C.blue }] },
            {
              boxes: [
                { title: "By fact 1", text: "Only drought-resistant varieties have deep roots ⇒ Mtiula has none", color: C.green },
                { title: "By (B)", text: "High-yielding ⇒ it has deep roots", color: C.red, mark: "✗" },
              ],
            },
          ]),
          say: "Both rules apply to Mtiula. One says “no deep roots”, and (B) says “deep roots”. Both cannot hold at once.",
        },
        {
          pic: spec("table", "(r -> d) & ~d & y & e & (y -> r)"),
          say: "r — deep roots, d — drought-resistant, y — high-yielding, e — ripens early. The report and (B) together are false in every row.",
        },
        {
          pic: verdicts([
            { l: "A", text: "It is about drought-resistant varieties, and Mtiula is not one — no contradiction", tone: "bad" },
            { l: "B", text: "It gives Mtiula deep roots — this clashes with fact 1", tone: "ok" },
            { l: "C", text: "Early-ripening varieties have no deep roots — Mtiula has none anyway", tone: "bad" },
            { l: "D", text: "Some other variety may be both — no contradiction", tone: "bad" },
            { l: "E", text: "No deep roots ⇒ ripens early — and Mtiula does ripen early", tone: "bad" },
          ]),
          say: "The other four can be true together with the facts about Mtiula and the first fact. Answer: (B).",
        },
      ],
    },
    {
      n: 11,
      q: "On an island, every inhabitant is either a truth-teller (everything they say is true) or a liar (everything they say is false). Two islanders, Levan and Maka, each said one sentence.\nLevan: “Maka is a liar.”\nMaka: “We are both truth-tellers.”\nWhich of the following statements must be true?\nI. Levan is a truth-teller.\nII. Maka is a truth-teller.\nIII. Levan and Maka are of different types.",
      options: ["Only I.", "Only II.", "Only III.", "Only I and II.", "Only I and III."],
      answer: 4,
      topic: "Truth-tellers and liars",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Maka", text: "“We are both truth-tellers”", color: C.ink }] },
            {
              boxes: [
                { title: "Maka is a truth-teller", text: "Then Levan is a truth-teller too, yet he says “Maka is a liar” — a contradiction", color: C.red, mark: "✗" },
                { title: "Maka is a liar", text: "“We are both truth-tellers” is false — this is possible", color: C.green, mark: "✓" },
              ],
            },
          ]),
          say: "Maka cannot be a truth-teller. Then Levan would be one too, and he could not call Maka a liar.",
        },
        {
          pic: flow([
            { boxes: [{ title: "Maka is a liar", text: "Levan's words “Maka is a liar” are true", color: C.blue }] },
            { label: "Only a truth-teller says something true", color: C.green, boxes: [{ title: "Levan is a truth-teller", text: "I ✓   II ✗   III ✓ — they are of different types", color: C.green, mark: "✓" }] },
          ]),
          say: "So Levan is a truth-teller and Maka is a liar. I and III are true, II is false.",
        },
        {
          pic: spec("knights", "L: ~M\nM: L & M"),
          say: "The table (L — Levan, M — Maka): of the four rows, only one is consistent. Answer: (E).",
        },
      ],
    },
    {
      n: 12,
      q: `${S12}Which of the following could be the assignment of the interpreters to the groups?`,
      options: [
        "English: Ana, Beso, Zura;   French: Giga, Vakho;   German: Dali, Ele",
        "English: Ana, Ele, Zura;   French: Giga, Beso;   German: Dali, Vakho",
        "English: Ana, Beso, Giga;   French: Dali, Vakho;   German: Ele, Zura",
        "English: Ana, Beso, Dali;   French: Giga, Ele;   German: Vakho, Zura",
        "English: Ana, Beso, Zura;   French: Giga, Dali;   German: Ele, Vakho",
      ],
      answer: 0,
      topic: "Grouping",
      steps: [
        {
          pic: board({ ...GROUPS, rules: rulesOf(GROUP_RULES, [2, 3]), options: OPT12 }),
          say: "The simple rules first: Giga is in French, and Dali is not in English. In (C) Giga is in English, and in (D) Dali is — both are out.",
        },
        {
          pic: board({ ...GROUPS, rules: GROUP_RULES.join("\n"), options: OPT12 }),
          say: "In (B) Ana and Beso are in different groups. In (E) Ele and Vakho are together (and Zura is in English while Dali is not in German). (A) is left.",
        },
      ],
    },
    {
      n: 13,
      q: `${S12}If Dali and Giga work in the same group, which of the following must be true?`,
      options: [
        "Ele will work in the English group.",
        "Vakho will work in the German group.",
        "Zura will work in the German group.",
        "Zura will work in the English group.",
        "Beso will work in the German group.",
      ],
      answer: 2,
      topic: "Grouping, if…",
      steps: [
        {
          pic: groups({ en: [], fr: [b("Giga"), g("Dali")], de: [] }, { text: "Giga is in French ⇒ Dali is in French too; French is full", color: C.green }),
          say: "Giga is always in French, so Dali goes there too, and the French group is full.",
        },
        {
          pic: groups({ en: [r("Zura?")], fr: [b("Giga"), b("Dali")], de: [g("Zura")] }, { text: "Dali is not in German ⇒ Zura cannot be in English", color: C.green }),
          say: "The last rule backwards: Dali is not in German ⇒ Zura is not in English. French has no room left, so Zura is in German.",
        },
        {
          pic: board({
            ...GROUPS,
            rules: GROUP_RULES.join("\n"),
            ask: "Dali=Giga",
            options: "(A) Ele@English\n(B) Vakho@German\n(C) Zura@German\n(D) Zura@English\n(E) Beso@German",
          }),
          say: "The board: in both arrangements left, Zura is in German. (A) and (B) hold in only one of them. Answer: (C).",
        },
      ],
    },
    {
      n: 14,
      q: `${S12}Which of the following is sufficient to determine uniquely which interpreter works in which group?`,
      options: [
        "Ana and Beso will work in the English group.",
        "Dali and Zura will work in the German group.",
        "Vakho will work in the English group, and Dali in the German group.",
        "Ele and Giga will work in the French group.",
        "Ele and Zura will work in the German group.",
      ],
      answer: 4,
      topic: "Sufficiency",
      steps: [
        {
          pic: groups({ en: [], fr: [b("Giga"), g("Dali")], de: [b("Ele"), b("Zura")] }, { text: "(E): German is full and Dali cannot be in English ⇒ Dali is in French", color: C.green }),
          say: "With (E), Ele and Zura fill German. Dali cannot be in English, and German has no room left, so Dali is in French, with Giga.",
        },
        {
          pic: groups({ en: [g("Ana"), g("Beso"), g("Vakho")], fr: [b("Giga"), b("Dali")], de: [b("Ele"), b("Zura")] }, { text: "The other three are in English — everything is fixed", color: C.green }),
          say: "Ana, Beso and Vakho are left: exactly the three seats in English. Zura is not in English, so the last rule holds too.",
        },
        {
          pic: board({
            ...GROUPS,
            rules: GROUP_RULES.join("\n"),
            options: L(`(A) Ana@English ∧ Beso@English
              (B) Dali@German ∧ Zura@German
              (C) Vakho@English ∧ Dali@German
              (D) Ele@French ∧ Giga@French
              (E) Ele@German ∧ Zura@German`),
          }),
          say: "The board counts each option: (E) leaves only 1 arrangement, the others leave 2 or more. Answer: (E).",
        },
      ],
    },
    {
      n: 15,
      q: `${S15}Which of the following could be a correct festival schedule?`,
      fig: weeks(PLANS15.map((p, i) => ({ label: `(${"ABCDE"[i]}) `, slots: p.split(" ") }))),
      options: PLANS15.map((p) => {
        const s = p.split(" ");
        return `Day: ${[0, 2, 4, 6].map((i) => s[i]).join(", ")};   Evening: ${[1, 3, 5, 7].map((i) => s[i]).join(", ")}`;
      }),
      answer: 1,
      topic: "Schedule",
      steps: [
        {
          pic: board({ ...FEST, rules: rulesOf(FEST_RULES, [4, 5]), options: OPT15 }),
          say: "“Fog” first: it is shown only by day, and after “Bridge”. In (A) “Bridge” comes after “Fog”, and in (D) “Fog” is on Sunday evening — both are out.",
        },
        {
          pic: board({ ...FEST, rules: rulesOf(FEST_RULES, [4, 5, 2, 3]), options: OPT15 }),
          say: "“Sea” is shown by day, and “Wind” in the evening of the same day. In (C) “Sea” is on Thursday evening and “Wind” on Friday — out.",
        },
        {
          pic: board({ ...FEST, rules: FEST_RULES.join("\n"), options: OPT15 }),
          say: "The last rule: “Moon” on Friday ⇒ “Leaf” before “Bridge”. In (E) “Moon” is on Friday, but “Leaf” comes after “Bridge” — out. (B) is left.",
        },
      ],
    },
    {
      n: 16,
      q: `${S15}If “Moon” is shown on Friday evening, which of the following must be true?`,
      options: [
        "“Bridge” is shown at the Saturday day show.",
        "“Fog” is shown at the Saturday day show.",
        "“Garden” is shown on Saturday evening.",
        "“Leaf” is shown at the Friday day show.",
        "The awards are held at the Sunday day show.",
      ],
      answer: 3,
      topic: "Schedule, if…",
      steps: [
        {
          pic: weekPic([g("Sea"), g("Wind"), "", b("Moon"), o("Garden?"), o("Garden?"), o("awards?"), o("awards?")]),
          say: "“Sea”–“Wind” need a whole day. Friday evening is taken, Saturday has “Garden”, and Sunday has the awards. Thursday is left.",
        },
        {
          pic: weekPic([b("Sea"), b("Wind"), g("Leaf"), b("Moon"), "", "", "", ""]),
          say: "“Moon” is on Friday ⇒ “Leaf” before “Bridge”. “Bridge” cannot be shown on Friday by day: there is no room for “Leaf” before it. Neither can “Fog”: “Bridge” must come before it. “Leaf” is left.",
        },
        {
          pic: weekPic([b("Sea"), b("Wind"), g("Leaf"), b("Moon"), o("Bridge/Garden"), o("Garden/Bridge"), b("Fog"), b("awards")]),
          say: "“Fog” cannot be on Saturday by day: no room is left for “Bridge” before it. So it is on Sunday by day, the awards are on Sunday evening, and “Bridge” and “Garden” are on Saturday.",
        },
        {
          pic: board({
            ...FEST,
            rules: FEST_RULES.join("\n"),
            ask: "Moon@Fri-evening",
            options: L(`(A) Bridge@Sat-day
              (B) Fog@Sat-day
              (C) Garden@Sat-evening
              (D) Leaf@Fri-day
              (E) awards@Sun-day`),
          }),
          say: "The board: in both arrangements, “Leaf” is on Friday by day. (A) and (C) hold in only one of them. Answer: (D).",
        },
      ],
    },
    {
      n: 17,
      q: `${S15}If “Leaf” is shown on Sunday evening, at which show is “Sea” shown?`,
      options: ["On Friday, at the day show.", "On Thursday, at the day show.", "On Thursday, at the evening show.", "On Friday, at the evening show.", "On Saturday, at the day show."],
      answer: 0,
      topic: "Schedule, if…",
      steps: [
        {
          pic: weekPic(["", "", "", "", g("Fog"), g("Garden"), g("awards"), b("Leaf")]),
          say: "Sunday evening belongs to “Leaf”, so the awards are on Sunday by day. “Fog” is shown only by day: on Saturday by day. “Garden” gets Saturday evening.",
        },
        {
          pic: weeks([
            { label: "✗ ", slots: [r("Sea"), r("Wind"), o("Bridge"), r("Moon"), "Fog", "Garden", "awards", r("Leaf")] },
            { label: "✓ ", slots: [o("Bridge/Moon"), o("Moon/Bridge"), g("Sea"), g("Wind"), "Fog", "Garden", "awards", "Leaf"] },
          ]),
          say: "Thursday and Friday are left for “Sea”–“Wind”, “Bridge” and “Moon”. If “Sea”–“Wind” were on Thursday, “Moon” would land on Friday, and “Leaf” would have to come before “Bridge”. But “Leaf” is last ✗. So “Sea”–“Wind” are on Friday.",
        },
        {
          pic: board({
            ...FEST,
            rules: FEST_RULES.join("\n"),
            ask: "Leaf@Sun-evening",
            options: L(`(A) Sea@Fri-day
              (B) Sea@Thu-day
              (C) Sea@Thu-evening
              (D) Sea@Fri-evening
              (E) Sea@Sat-day`),
          }),
          say: "The board confirms it: in both arrangements left, “Sea” is shown on Friday by day. Answer: (A).",
        },
      ],
    },
  ],
};
