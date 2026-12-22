// NAEC 2025 master's exam, logical reasoning, variant I (17 items, 1 h 10 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import type { LogicSpec } from "../../logic";
import type { BoardSpec } from "../../logicPuzzles";
import { C, flow, LH, linesOf, pale, svgOf, table, txt, verdicts, type Paper } from "../kit";

// ---------- local pictures ----------

type Cell = string | { t: string; c: string };
/** A table whose cells are coloured one by one (a day plan, a row of places). */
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

const circle = (x: number, y: number, r: number, color: string, extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="2.5"${extra}/>`;

/** One Euler panel: a small set inside a big one and "this plant" as a dot; ok says whether the conclusion is forced. */
function nested(x: number, o: { title: string; outer: string; inner: string; at: "inner" | "ring" | "out"; verdict: string; ok: boolean }): string {
  const [cx, cy] = [x + 100, 118];
  let s = txt(cx, 16, o.title, C.ink, 15, "middle", 700);
  s += circle(cx, cy, 78, C.blue) + circle(cx - 18, cy + 20, 36, C.purple);
  s += txt(cx + 22, cy - 56, o.outer, C.blue, 13) + txt(cx - 18, cy + 20, o.inner, C.purple, 13);
  const color = o.ok ? C.green : C.red;
  const [dx, dy] = o.at === "inner" ? [cx - 18, cy + 44] : o.at === "ring" ? [cx + 42, cy - 26] : [cx + 84, cy + 74];
  s += `<circle cx="${dx}" cy="${dy}" r="7" fill="${color}" stroke="#ffffff" stroke-width="2"/>` + txt(dx, dy + 15, "this plant", color, 10, "middle", 700);
  s += txt(cx, 222, o.verdict, color, 13, "middle", 700);
  return s;
}

// ---------- Logic tool specs ----------

const L = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean).join("\n");
const logic = (topic: LogicSpec["topic"], f: string, g = ""): { logic: LogicSpec } => ({ logic: { topic, f, g, vals: "", tf: true } });
const board = (b: Partial<BoardSpec>): { logic: LogicSpec } => ({
  logic: { topic: "board", f: "", g: "", vals: "", tf: true, board: { mode: "bins", places: "", pool: "", rules: "", ask: "", options: "", ...b } },
});
const GROUPS = { places: "Chvelpi(3), Kala(3), Latpari(1)", pool: "A B C D E F G" };
const GROUP_RULES = ["A@Chvelpi", "C=G", "A≠B", "F@Kala → E@Chvelpi"];
const OPT12 = L(`(A) Latpari: E | Chvelpi: A C G | Kala: B D F
  (B) Latpari: E | Chvelpi: B D F | Kala: A C G
  (C) Latpari: F | Chvelpi: A B C | Kala: D G E
  (D) Latpari: F | Chvelpi: A D E | Kala: B C G
  (E) Latpari: F | Chvelpi: A C D | Kala: B E G`);
const SESSIONS = {
  mode: "slots" as const,
  places: "Tue-morning Tue-evening Wed-morning Wed-evening Thu-morning Thu-evening Fri-morning Fri-evening",
  pool: "Abastumani Borjomi Grigoleti Tbilisi Nunisi Sairme Tskaltubo Excursion",
};
const SESSION_RULES = ["[Abastumani·Borjomi]", "Nunisi@Wed-morning", "Grigoleti ∉ morning", "Tbilisi ∉ morning", "Borjomi < Tskaltubo", "Nunisi < Sairme → Grigoleti < Nunisi"];
const rulesOf = (all: string[], keep: number[]) => keep.map((i) => all[i - 1]).join("\n");
// The five plans of item 15, slot by slot (Tuesday morning, Tuesday evening, … Friday evening).
const PLANS15 = [
  "Excursion Tbilisi Nunisi Grigoleti Abastumani Borjomi Sairme Tskaltubo",
  "Excursion Grigoleti Nunisi Tskaltubo Sairme Tbilisi Abastumani Borjomi",
  "Grigoleti Excursion Nunisi Sairme Abastumani Borjomi Tskaltubo Tbilisi",
  "Grigoleti Sairme Nunisi Abastumani Excursion Borjomi Tskaltubo Tbilisi",
  "Sairme Excursion Nunisi Abastumani Borjomi Tbilisi Tskaltubo Grigoleti",
];
const OPT15 = PLANS15.map((p, i) => `(${"ABCDE"[i]}) ${p}`).join("\n");
const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday"];
/** A week plan as the paper draws it: 8 slots in order, shown as a morning row and an evening row. */
const week = (slots: Cell[], label = "") => [
  { label: `${label}Morning`, cells: [0, 2, 4, 6].map((i) => slots[i]) },
  { label: "Evening", cells: [1, 3, 5, 7].map((i) => slots[i]) },
];
const weekPic = (slots: Cell[]) => grid(week(slots), { head: DAYS });
const g = (t: string): Cell => ({ t, c: C.green });
const r = (t: string): Cell => ({ t, c: C.red });
const b = (t: string): Cell => ({ t, c: C.blue });
const o = (t: string): Cell => ({ t, c: C.orange });

const S12 = "Seven volunteers − A, B, C, D, E, F and G − must mark a mountain-pass trail. The trail has three sections. On two of them − Chvelpi and Kala − three volunteers each will work, and on the third − Latpari − one. It is known that: • Each volunteer will work on only one section. • A will work on the Chvelpi section. • C and G will work on the same section. • A and B will work on different sections. • If F works on the Kala section, then E works on the Chvelpi section. ";
const S15 = "The Fund for the Development of Balneological Resorts will hold a working meeting in eight sessions. At each of the seven main sessions one of the resorts − Abastumani, Borjomi, Grigoleti, Tbilisi, Nunisi, Sairme and Tskaltubo − will present, and at one session there will be an excursion. The sessions will be planned by these rules: • The sessions start on Tuesday morning and last four days. Each session is either a morning or an evening session. • Borjomi presents at the session right after Abastumani. • Nunisi presents on Wednesday morning. • Neither Grigoleti nor Tbilisi presents at a morning session. • Tskaltubo presents later than Borjomi. • If Nunisi presents earlier than Sairme, then Grigoleti presents earlier than Nunisi. ";

/** Three sections as boxes with their seats, filled as far as a step has got. */
function sections(fill: { ch: Cell[]; ka: Cell[]; la: Cell[] }, note?: { text: string; color: string }): RenderedSvg {
  const seats = [
    { name: "Chvelpi (3)", n: 3, got: fill.ch },
    { name: "Kala (3)", n: 3, got: fill.ka },
    { name: "Latpari (1)", n: 1, got: fill.la },
  ];
  let x = 6;
  let body = "";
  for (const s of seats) {
    const w = s.n * 54 + 20;
    body += `<rect x="${x}" y="6" width="${w}" height="86" rx="10" fill="#ffffff" stroke="${C.grey}" stroke-width="1.5"/>` + txt(x + w / 2, 24, s.name, C.ink, 13, "middle", 700);
    for (let k = 0; k < s.n; k++) {
      const cell = s.got[k];
      const [t, c] = cell === undefined ? ["", undefined] : typeof cell === "string" ? [cell, C.ink] : [cell.t, cell.c];
      body += `<rect x="${x + 10 + k * 54}" y="40" width="46" height="40" rx="6" fill="${c && c !== C.ink ? pale(c) : "#f8f9fa"}" stroke="${c ?? "#ced4da"}" stroke-width="${c ? 2 : 1.5}"${c ? "" : ` stroke-dasharray="4 3"`}/>`;
      if (t) body += txt(x + 33 + k * 54, 60, t, c ?? C.ink, 17, "middle", 700);
    }
    x += w + 14;
  }
  const ls = note ? linesOf(note.text, x) : [];
  ls.forEach((l, k) => (body += txt(x / 2, 112 + k * LH, l, note!.color, 13, "middle", 700)));
  return svgOf(x, 100 + ls.length * LH + 4, body);
}

// ---------- the paper ----------

export const LOGIC1: Paper = {
  id: "logic1",
  kind: "logic",
  variant: 1,
  minutes: 70,
  items: [
    {
      n: 1,
      q: "Consider the statement: • Athletes who hold a medal from an international competition are not required to give a sample. Which of the following is equivalent to the given statement?",
      options: [
        "An athlete who holds an international competition medal has the right not to give a sample.",
        "If an athlete is not required to give a sample, then the athlete holds an international competition medal.",
        "Athletes who are required to give a sample hold an international competition medal.",
        "If an athlete does not hold an international competition medal, then the athlete is not required to give a sample.",
        "No athlete who is not required to give a sample holds an international competition medal.",
      ],
      answer: 0,
      topic: "Equivalent statements",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "m", text: "The athlete holds a medal", color: C.blue }, { title: "¬o", text: "Giving a sample is not required of them", color: C.purple }] },
            { label: "Statement: if m, then ¬o", color: C.ink, boxes: [{ text: "A medal holder does not have to give a sample", f: "m \\to \\lnot o", color: C.ink }] },
          ]),
          say: "The statement makes one “if … then”: holds a medal ⇒ does not have to give a sample.",
          tex: "m \\to \\lnot o",
        },
        {
          pic: table(
            ["Option", "Formula", "What it is"],
            [
              ["(A)", "m \\to \\lnot o", "The same ✓"],
              ["(B)", "\\lnot o \\to m", "Converse ✗"],
              ["(C)", "o \\to m", "Something else ✗"],
              ["(D)", "\\lnot m \\to \\lnot o", "Inverse ✗"],
              ["(E)", "\\lnot o \\to \\lnot m", "Something else ✗"],
            ],
            { mark: (i) => (i === 0 ? C.green : C.red), colW: 150 },
          ),
          say: "Write each option in letters. (A): “has the right not to give one” = is not required. It is exactly the same.",
        },
        {
          pic: logic("equiv", "m -> ~o", "~o -> ~m"),
          say: "The most tempting is (E). But the table shows it is false on other rows, so it is not equivalent. Answer: (A).",
        },
      ],
    },
    {
      n: 2,
      q: "It is known that: • The plaintiff states that the defendant breached the contract, because it failed to deliver the raw materials in full. Which of the following follows from this, if it is known that, under one of the terms of the contract, the defendant had to deliver the raw materials in full within the agreed time?",
      options: [
        "If the defendant breached any term of the contract, then the plaintiff's statement is true.",
        "If the defendant delivered the raw materials only in part, then the plaintiff's statement cannot be true.",
        "If the plaintiff's statement is false, then the defendant breached the terms of the contract.",
        "If the plaintiff's statement is true, then the defendant did not breach the terms of the contract.",
        "If the plaintiff's statement is false, then the defendant delivered the raw materials in full.",
      ],
      answer: 4,
      topic: "Conditional conclusion",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Term", text: "Did not deliver in full ⇒ breached the contract", f: "\\lnot d \\to b", color: C.blue }, { title: "Statement s", text: "Breached and did not deliver in full", f: "s \\leftrightarrow (b \\land \\lnot d)", color: C.purple }] },
          ]),
          say: "d: delivered in full. b: breached. Because of the term, “did not deliver in full” by itself means a breach.",
        },
        {
          pic: flow([
            { boxes: [{ text: "Suppose the statement is false (¬s)", color: C.ink }] },
            {
              label: "Two possibilities",
              boxes: [
                { title: "Did not deliver in full (¬d)", text: "Then it breached (b), so the statement is true — this contradicts ¬s", color: C.red, mark: "✗" },
                { title: "Delivered in full (d)", text: "No contradiction — the only case left", color: C.green, mark: "✓" },
              ],
            },
          ]),
          say: "If the statement is false, “did not deliver in full” is impossible. Only “delivered in full” is left.",
          tex: "\\lnot s \\to d",
        },
        {
          pic: logic("argument", "~d -> b; s <-> (b & ~d)", "~s -> d"),
          say: "The table checks it: wherever both premises are true, ¬s → d is true too. Answer: (E).",
        },
      ],
    },
    {
      n: 3,
      q: "About the books of a certain author it is known that: • Every book that has an ISBN has an electronic version. • No book with an ISBN has both a print version and an electronic version. Which conclusion about this author's books follows from the given information?",
      options: [
        "If a book has an electronic version, then it has an ISBN.",
        "If a book has a print version, then it does not have an electronic version.",
        "If a book has a print version, then it does not have an ISBN.",
        "If a book has an electronic version, then it also has a print version.",
        "If a book has an electronic version, then it does not have an ISBN.",
      ],
      answer: 2,
      topic: "Sets, conclusion",
      steps: [
        {
          pic: svgOf(
            480,
            270,
            circle(190, 135, 100, C.blue) +
              circle(140, 145, 40, C.purple) +
              circle(330, 135, 85, C.orange) +
              txt(140, 145, "ISBN", C.purple, 15) +
              txt(150, 18, "Electronic", C.blue, 14) +
              txt(360, 30, "Print", C.orange, 14) +
              txt(268, 135, "Both", C.ink, 11, "middle", 500) +
              arrow(212, 236, 212, 160, C.green, 2) +
              txt(212, 254, "The ISBN circle cannot touch print", C.green, 13, "middle", 700),
          ),
          say: "Books with an ISBN sit inside the electronic ones, and “both versions” is ruled out for them. So the ISBN circle does not cross the print circle.",
        },
        {
          pic: logic("argument", "i -> e; i -> ~(p & e)", "p -> ~i"),
          say: "The table: wherever both premises are true, “print ⇒ no ISBN” is always true.",
          tex: "p \\to \\lnot i",
        },
        {
          pic: verdicts([
            { l: "A", text: "Electronic, without an ISBN — possible", tone: "bad" },
            { l: "B", text: "Both print and electronic, without an ISBN — possible", tone: "bad" },
            { l: "C", text: "A print book cannot land in the ISBN circle", tone: "ok" },
            { l: "D", text: "A book with an ISBN is exactly the one without print", tone: "bad" },
            { l: "E", text: "A book with an ISBN always has an electronic version", tone: "bad" },
          ]),
          say: "Each other option has a counterexample in the picture. Answer: (C).",
        },
      ],
    },
    {
      n: 4,
      q: "Given: An old machine should be replaced with a new one only if the new machine is better than the old one by the criteria of usefulness. Also, when the production parts change, the new machine is easier to retool than the old one. However, staff need much more time to learn to use the new machine than to learn to use the old one. According to the given information, which of the following is an argument for replacing the old machine with the new one?",
      options: [
        "If the new machine beats the old one on more criteria than the old one beats the new one, then the old machine should be replaced with the new one.",
        "By the criteria of usefulness, ease of retooling is a sign that a machine is better.",
        "Ease of retooling a machine and speed of learning to use it are criteria of equal weight.",
        "The main criterion of usefulness is how fast staff learn to use the new machine.",
        "One important criterion for replacing a machine is that the old machine's service life has run out.",
      ],
      answer: 1,
      topic: "Bridging an argument",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Rule", text: "Replace only if the new one is better by the usefulness criteria", color: C.ink }] },
            {
              label: "What we know",
              boxes: [
                { title: "Plus of the new one", text: "Retooling is easier", color: C.green },
                { title: "Minus of the new one", text: "Learning takes much more time", color: C.red },
              ],
            },
            { label: "?", color: C.purple, boxes: [{ text: "Missing: is ease of retooling a usefulness criterion?", color: C.purple, dashed: true }] },
          ]),
          say: "We have only one fact in favour of replacing: easier retooling. A bridge is missing to tie it to the rule.",
        },
        {
          pic: flow([
            { boxes: [{ title: "(B)", text: "Ease of retooling is an advantage by the criteria", color: C.green }] },
            { label: "The new machine is easy to retool", color: C.green, boxes: [{ text: "The new one has an advantage by the criteria", color: C.green }] },
            { label: "Rule", color: C.green, boxes: [{ text: "This is an argument for replacing", color: C.green, mark: "✓" }] },
          ]),
          say: "(B) lays exactly this bridge: the fact “easy retooling” becomes an advantage by the criteria.",
        },
        {
          pic: verdicts([
            { l: "A", text: "A rule for counting criteria; it does not say the new one wins on more", tone: "bad" },
            { l: "B", text: "Ties the plus to a criterion — in favour of replacing", tone: "ok" },
            { l: "C", text: "Plus and minus weigh the same — a draw, not an argument", tone: "bad" },
            { l: "D", text: "Learning speed matters most — this favours the old one", tone: "bad" },
            { l: "E", text: "The given says nothing about the old one's service life", tone: "bad" },
          ]),
          say: "The others add nothing or take the old machine's side. Answer: (B).",
        },
        {
          pic: { logic: { topic: "strengthen", f: "", g: "", vals: "", tf: true, sw: {
            ask: "strengthen",
            pattern: "criterion",
            legend: L(`r: the new machine is easier to retool
              l: staff take longer to learn the new machine
              s: the new machine is better by the criteria of usefulness
              a: the machine better on more criteria should be installed
              x: ease of retooling is a sign of being better by the criteria of usefulness
              g: ease of retooling and speed of learning weigh the same
              d: the main criterion of usefulness is how fast staff learn
              e: an important criterion is that the old machine's service life has run out`),
            premises: "r; l",
            links: "(r & x) -> s; (d & l) -> ~s",
            conclusion: "s",
            options: "(A) a\n(B) x\n(C) g\n(D) d\n(E) e",
          } } },
          say: "The Logic tool shows the same: (B) lays the bridge “easy to retool ⇒ better”, while (D) sides with the old machine. Answer (B).",
        },
      ],
    },
    {
      n: 5,
      q: "A common view is that students learn material better if it is presented in their preferred “learning style”, such as visual, auditory, kinesthetic or tactile. It is often held that, when teaching is planned, it should be fitted to the learning style the student chooses subjectively, the one that is optimal for raising the student's academic performance. Which of the following names a reason why, even if the common view is correct, teaching run this way may not give the optimal result?",
      options: [
        "To plan teaching optimally for raising students' academic performance, one must first find out which style suits each student.",
        "In teaching, students are divided into groups by their individual optimal style.",
        "Often the optimal style set by the nature of the specific material and the learning style the student chooses subjectively do not match.",
        "As a rule, a curriculum covers varied material, and different parts of it are best learned with different styles.",
        "There is no single, universal classification of learning styles, and different researchers define it differently.",
      ],
      answer: 2,
      topic: "The weak link in a plan",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "The view (take it as true)", text: "A student learns material better when it is given in the optimal style", color: C.blue }] },
            { label: "Plan", boxes: [{ title: "How the style is chosen", text: "The student chooses it, subjectively", color: C.orange }] },
            { label: "?", color: C.purple, boxes: [{ text: "Weak link: is the chosen style really optimal?", color: C.purple, dashed: true }] },
            { boxes: [{ title: "Expected", text: "The optimal result", color: C.ink }] },
          ]),
          say: "Even if the view is true, the plan relies on the student's own choice. If that choice is wrong, the result will not be optimal.",
        },
        {
          pic: verdicts([
            { l: "A", text: "The style must be found first — a requirement, not a reason for failure", tone: "bad" },
            { l: "B", text: "Dividing into groups — does not touch the weak link", tone: "bad" },
            { l: "C", text: "The subjectively chosen style often differs from the optimal one — exactly the weak link", tone: "ok" },
            { l: "D", text: "Parts of the material need different styles — says nothing about a wrong choice", tone: "bad" },
            { l: "E", text: "A dispute about classification — does not break the plan", tone: "bad" },
          ]),
          say: "Only (C) hits the link that can break even when the view is true.",
        },
        {
          pic: {
            logic: {
              topic: "strengthen",
              f: "",
              g: "",
              vals: "",
              tf: true,
              sw: {
                ask: "weaken",
                pattern: "plan",
                legend: L(`v: a student learns better if the material is given in the student's preferred style
                  m: the style the student chooses subjectively really is optimal for them
                  o: teaching fitted to the student's chosen style gives the optimal result
                  a: first one must find out which style suits each student
                  b: students are divided into groups by optimal style
                  g: the optimal style set by the material and the style the student chooses often do not match
                  d: different parts of the curriculum are best learned with different styles
                  e: there is no universal classification of learning styles`),
                premises: "v",
                links: "(v & m) -> o; g -> ~m",
                conclusion: "o",
                options: "(A) a\n(B) b\n(C) g\n(D) d\n(E) e",
              },
            },
          },
          say: "The Logic tool shows the same: (C) knocks down the link “chosen = optimal”. Answer: (C).",
        },
      ],
    },
    {
      n: 6,
      q: "Which of the following arguments is logically valid? I. Every rose is a flower. This plant is not a rose. Therefore, this plant is not a flower. II. If every flower is a rose and this plant is not a rose, then this plant is not a flower. III. If this plant is a flower and every flower is a rose, then this plant is a rose.",
      options: ["I only", "III only", "I and II only", "II and III only", "All three"],
      answer: 3,
      topic: "Valid arguments",
      steps: [
        {
          pic: svgOf(220, 236, nested(10, { title: "I", outer: "Flower", inner: "Rose", at: "ring", verdict: "Still a flower ✗", ok: false })),
          say: "I: roses are inside flowers. The plant can be outside the roses but still inside the flowers. The conclusion does not follow.",
        },
        {
          pic: svgOf(
            440,
            236,
            nested(10, { title: "II", outer: "Rose", inner: "Flower", at: "out", verdict: "Not a flower ✓", ok: true }) +
              nested(230, { title: "III", outer: "Rose", inner: "Flower", at: "inner", verdict: "A rose ✓", ok: true }),
          ),
          say: "II and III: flowers are inside roses. What is outside the roses is outside the flowers too (II). What is inside the flowers is inside the roses too (III).",
        },
        {
          pic: logic("argument", "v -> y; ~v", "~y"),
          say: "The table for I: there is a row where the premises are true and the conclusion is false (denying the antecedent). Answer: (D).",
        },
      ],
    },
    {
      n: 7,
      q: "Given: • If a photographer uses a fast shutter speed, then, if they photograph an athlete, the motion in that photo will be “frozen”. • If a photo showing motion is blurred, then the motion in that photo cannot be “frozen”. Which of the following follows from the given information?",
      options: [
        "If a photographer uses a fast shutter speed, then, if their photo of an athlete is not blurred, the motion in that photo is not “frozen”.",
        "If a photographer uses a fast shutter speed, then their photo of an athlete is not blurred.",
        "If a photographer does not use a fast shutter speed, then, if they photographed an athlete, that photo is blurred.",
        "If a photographer does not use a fast shutter speed, then the motion in their photo of an athlete is “frozen”.",
        "If a photographer does not use a fast shutter speed, then, if their photo of an athlete is blurred, the motion in that photo is “frozen”.",
      ],
      answer: 1,
      topic: "Chains of conditionals",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "s", text: "Fast shutter", color: C.blue }, { title: "a", text: "Photo of an athlete", color: C.blue }] },
            { label: "Rule 1", color: C.blue, boxes: [{ title: "z", text: "Motion is “frozen”", color: C.purple }] },
            { label: "Rule 2, contrapositive", color: C.purple, boxes: [{ title: "¬b", text: "The photo is not blurred", color: C.green, mark: "✓" }] },
          ]),
          say: "Take the contrapositive of the second rule: “blurred ⇒ not frozen” is the same as “frozen ⇒ not blurred”. The chain closes.",
          tex: "s \\to (a \\to z),\\; z \\to \\lnot b \\;\\Rightarrow\\; s \\to (a \\to \\lnot b)",
        },
        {
          pic: logic("tree", "s -> (a -> z); b -> ~z", "s -> (a -> ~b)"),
          say: "Truth tree: with the conclusion negated, every branch closes. So (B) must follow.",
        },
        {
          pic: verdicts([
            { l: "A", text: "Not blurred ⇒ not frozen — the arrow is turned the wrong way", tone: "bad" },
            { l: "B", text: "Fast shutter ⇒ (athlete ⇒ frozen ⇒ not blurred)", tone: "ok" },
            { l: "C", text: "The rules say nothing about a slow shutter", tone: "bad" },
            { l: "D", text: "The rules say nothing about a slow shutter", tone: "bad" },
            { l: "E", text: "The rules say nothing about a slow shutter", tone: "bad" },
          ]),
          say: "(C), (D) and (E) are about a slow shutter, where the rules are silent. (A) turns the arrow the wrong way. Answer: (B).",
        },
      ],
    },
    {
      n: 8,
      q: "Against a museum wall, statues of seven Roman gods − Apollo, Venus, Jupiter, Cupid, Mercury, Neptune, Saturn − stand in one row. It is known that: • Jupiter is at one end of the row. • Neptune is third from the right. • Saturn is immediately to the left of Venus. • Only Apollo stands between Cupid and Mercury. Whose statue stands third from the left? Note: “right” and “left” are as the viewer sees them.",
      options: ["Saturn's", "Mercury's", "Cupid's", "Venus's", "Apollo's"],
      answer: 4,
      topic: "Ordering in a row",
      steps: [
        {
          pic: grid([{ cells: [o("Jup.?"), "", "", "", b("Neptune"), "", o("Jup.?")] }], { head: ["1", "2", "3", "4", "5", "6", "7"], cw: 80, lw: 4 }),
          say: "Third from the right = fifth from the left: Neptune is at 5. The rest needs the block “Cupid/Mercury – Apollo – Mercury/Cupid” (3 places in a row) and the pair “Saturn – Venus” (2 places in a row).",
        },
        {
          pic: grid(
            [
              { label: "Jup. at 7", cells: ["", "", "", "", b("Neptune"), r("alone"), r("Jupiter")] },
              { label: "Jup. at 1", cells: [g("Jupiter"), "Cup./Mer.", g("Apollo"), "Mer./Cup.", b("Neptune"), "Saturn", "Venus"], gap: true },
            ],
            { head: ["1", "2", "3", "4", "5", "6", "7"], cw: 76, lw: 76, size: 11 },
          ),
          say: "If Jupiter were at 7, place 6 would be left on its own: neither the block nor the pair fits. So Jupiter is at 1, the block at 2–4 and the pair at 6–7.",
        },
        {
          pic: board({
            mode: "slots",
            places: "7",
            pool: "Apollo Venus Jupiter Cupid Mercury Neptune Saturn",
            rules: L(`Jupiter@1 ∨ Jupiter@7
              Neptune@5
              [Saturn·Venus]
              ([Cupid·Apollo] ∧ [Apollo·Mercury]) ∨ ([Mercury·Apollo] ∧ [Apollo·Cupid])`),
            options: "(A) Saturn@3\n(B) Mercury@3\n(C) Cupid@3\n(D) Venus@3\n(E) Apollo@3",
          }),
          say: "In both possible rows Apollo is third (the middle of the block). Answer: (E).",
        },
      ],
    },
    {
      n: 9,
      q: "According to a study, passengers choose transport more for safety and punctuality than for low fares. We should conclude that, to grow passenger numbers, it matters more for transport companies to make their service more reliable than to keep ticket prices low. Which of the following most strengthens this conclusion?",
      options: [
        "Surveys show that passengers see low fares as the most important factor when choosing a transport company.",
        "The lower the prices of public transport, the more passengers use public transport instead of their own car.",
        "A study showed that cutting ticket prices did not bring a significant rise in passenger numbers in cities where transport ran with delays.",
        "According to a study, when the transport network is developed, passengers name wider service areas as the top priority, not shorter travel times.",
        "Based on similar experience, improving service reliability without low fares is not expected to be enough to grow passenger numbers.",
      ],
      answer: 2,
      topic: "Strengthening a conclusion",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Study", text: "Passengers choose by reliability (safety, punctuality), not by low price", color: C.blue }] },
            { label: "?", color: C.purple, boxes: [{ text: "Bridge: do passenger numbers really follow reliability, not price?", color: C.purple, dashed: true }] },
            { boxes: [{ title: "Conclusion", text: "To grow passenger numbers, reliability > low price", color: C.ink }] },
          ]),
          say: "One step is missing between the study and the conclusion: that in practice passenger numbers grow with reliability, not with price.",
        },
        {
          pic: flow([
            { boxes: [{ title: "(C) In a city where transport runs with delays", text: "Prices were cut", color: C.orange }] },
            { label: "Result", color: C.orange, boxes: [{ text: "Passenger numbers did not rise much", color: C.red }] },
            { label: "So", color: C.green, boxes: [{ text: "A cheap ticket cannot save unreliable transport — reliability matters more", color: C.green, mark: "✓" }] },
          ]),
          say: "(C) props up exactly this bridge: where reliability was missing, lower prices did not grow passenger numbers.",
        },
        {
          pic: verdicts([
            { l: "A", text: "Fares matter most — contradicts the study", tone: "bad" },
            { l: "B", text: "Low prices attract more passengers — weakens", tone: "bad" },
            { l: "C", text: "Cutting prices did not help unreliable transport — strengthens", tone: "ok" },
            { l: "D", text: "Wider service areas — a different issue", tone: "mid" },
            { l: "E", text: "Not enough without low fares — weakens", tone: "bad" },
          ]),
          say: "The others either weaken the conclusion or do not touch it. Answer: (C).",
        },
        {
          pic: { logic: { topic: "strengthen", f: "", g: "", vals: "", tf: true, sw: {
            ask: "strengthen",
            pattern: "survey",
            legend: L(`s: passengers choose transport more for safety and punctuality than for low fares
              b: passenger numbers really follow reliability more than price
              c: to grow passenger numbers, reliability matters more than low prices
              a: surveys show passengers see low fares as the most important factor
              p: lower prices bring more passengers onto public transport
              q: cutting prices did not grow passenger numbers where transport ran with delays
              d: passengers name wider service areas, not shorter travel times, as the priority
              e: improving reliability without low fares will not grow passenger numbers`),
            premises: "s",
            links: "b -> c; a -> ~s; p -> ~b; q -> b; e -> ~c",
            conclusion: "c",
            options: "(A) a\n(B) p\n(C) q\n(D) d\n(E) e",
          } } },
          say: "The Logic tool shows the same: (C) shows passenger numbers follow reliability, and strengthens the conclusion. Answer (C).",
        },
      ],
    },
    {
      n: 10,
      q: "A medical extract contains the following sentences: • Every kind of treatment that lowers blood pressure lowers the risk of cardiovascular disease. • Treatment with beta-blockers regulates the heart rate and lowers blood pressure, but increases fatigue. Adding which of the following sentences would make the extract logically contradictory?",
      options: [
        "Every kind of treatment that regulates the heart rate lowers the risk of cardiovascular disease.",
        "Every kind of treatment that lowers fatigue increases the risk of cardiovascular disease.",
        "Some treatment that does not lower blood pressure lowers the risk of cardiovascular disease.",
        "No treatment that does not regulate the heart rate lowers the risk of cardiovascular disease.",
        "No treatment that increases fatigue lowers the risk of cardiovascular disease.",
      ],
      answer: 4,
      topic: "Contradiction",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "Beta-blockers", text: "Regulate the heart rate", color: C.blue }] },
            { label: "Sentence 2", boxes: [{ text: "Lower blood pressure", color: C.blue }, { text: "Increase fatigue", color: C.orange }] },
            { label: "Sentence 1", color: C.green, boxes: [{ text: "Lower the risk", color: C.green }] },
          ]),
          say: "Beta-blockers lower blood pressure, so (by the first sentence) they lower the risk. They also increase fatigue.",
        },
        {
          pic: flow([
            { boxes: [{ title: "From the extract", text: "Beta-blockers: increase fatigue and lower the risk", color: C.green }, { title: "(E)", text: "Nothing that increases fatigue lowers the risk", color: C.red }] },
            { label: "Together", color: C.red, boxes: [{ text: "Beta-blockers both lower and do not lower the risk", color: C.red, mark: "✗" }] },
          ]),
          say: "(E) says such a treatment cannot lower the risk. That clashes head-on with the extract.",
        },
        {
          pic: logic("table", "(l -> r) & (k -> (h & l & t)) & k & (t -> ~r)"),
          say: "By the table: the extract + (E) is false on all 32 rows. With the other options no contradiction appears. Answer: (E).",
        },
      ],
    },
    {
      n: 11,
      q: "On an island, each person is either a truth-teller (everything they say is true) or a liar (everything they say is false). Bibi, who lives on the island, was named as a suspect in a crime committed there. Bibi said one sentence, and it proved Bibi innocent. Which of the following could that sentence have been? (Assume there was only one culprit.) I. The crime was committed by a truth-teller. II. The crime was committed by a liar. III. The crime was committed either by a truth-teller or by a liar.",
      options: ["I only.", "II only.", "III only.", "I and II only.", "I and III only."],
      answer: 1,
      topic: "Truth-tellers and liars",
      steps: [
        {
          pic: flow([
            { boxes: [{ title: "II", text: "Bibi: “The crime was committed by a liar”", color: C.ink }] },
            {
              boxes: [
                { title: "Bibi is a truth-teller", text: "The statement is true ⇒ the culprit is a liar ⇒ not Bibi", color: C.green, mark: "✓" },
                { title: "Bibi is a liar", text: "The statement is false ⇒ the culprit is a truth-teller ⇒ not Bibi", color: C.green, mark: "✓" },
              ],
            },
          ]),
          say: "II: in both cases the culprit is the opposite type to Bibi, so it is not Bibi. Innocence is proved.",
        },
        {
          pic: flow([
            { boxes: [{ title: "I", text: "Bibi: “The crime was committed by a truth-teller”", color: C.ink }] },
            {
              boxes: [
                { title: "Bibi is a truth-teller", text: "The culprit is a truth-teller — it could be Bibi", color: C.red, mark: "✗" },
                { title: "Bibi is a liar", text: "The culprit is a liar — it could be Bibi", color: C.red, mark: "✗" },
              ],
            },
          ]),
          say: "I: the culprit is the same type as Bibi, so it could be Bibi. Innocence is not proved.",
        },
        {
          pic: flow([
            { boxes: [{ title: "III", text: "Bibi: “The crime was committed either by a truth-teller or by a liar”", color: C.ink }] },
            { label: "This is always true", boxes: [{ text: "Bibi is a truth-teller, but nothing is said about the culprit — it could still be Bibi", color: C.red, mark: "✗" }] },
          ]),
          say: "III is always true. It tells us that Bibi is a truth-teller, but not that Bibi is innocent.",
        },
        {
          pic: logic("knights", "Bibi: ~c\ng -> (c <-> Bibi)"),
          say: "The table for II: in both consistent rows g (Bibi is guilty) is false. Answer: (B).",
        },
      ],
    },
    {
      n: 12,
      q: `${S12}Which of the following could be the assignment of volunteers to sections?`,
      options: [
        "Latpari: E;   Chvelpi: A, C, G;   Kala: B, D, F",
        "Latpari: E;   Chvelpi: B, D, F;   Kala: A, C, G",
        "Latpari: F;   Chvelpi: A, B, C;   Kala: D, G, E",
        "Latpari: F;   Chvelpi: A, D, E;   Kala: B, C, G",
        "Latpari: F;   Chvelpi: A, C, D;   Kala: B, E, G",
      ],
      answer: 3,
      topic: "Grouping",
      steps: [
        {
          pic: board({ ...GROUPS, rules: rulesOf(GROUP_RULES, [1, 3]), options: OPT12 }),
          say: "First the two simple rules: A is in Chvelpi, and B is not with A. In (B) A is in Kala; in (C) A and B are together. Both are out.",
        },
        {
          pic: board({ ...GROUPS, rules: rulesOf(GROUP_RULES, [1, 3, 2]), options: OPT12 }),
          say: "C and G must be together. In (E) C is in Chvelpi and G in Kala. It is out.",
        },
        {
          pic: board({ ...GROUPS, rules: GROUP_RULES.join("\n"), options: OPT12 }),
          say: "Last rule: F in Kala ⇒ E in Chvelpi. In (A) F is in Kala, but E is on Latpari. It is out. (D) is left.",
        },
      ],
    },
    {
      n: 13,
      q: `${S12}If A and F work on the same section, which of the following must be false?`,
      options: ["C will work on the Chvelpi section.", "E will work on the Latpari section.", "D will work on the Kala section.", "B will work on the Kala section.", "E will work on the Chvelpi section."],
      answer: 0,
      topic: "Grouping",
      steps: [
        {
          pic: sections({ ch: [b("A"), g("F")], ka: [], la: [] }, { text: "A is in Chvelpi ⇒ F is in Chvelpi too; one seat is left in Chvelpi", color: C.green }),
          say: "A is always in Chvelpi, so F goes there too. Only one free seat is left in Chvelpi.",
        },
        {
          pic: sections({ ch: [b("A"), b("F"), r("C?")], ka: [g("C"), g("G")], la: [] }, { text: "C and G together: Chvelpi has no two seats, Latpari has one ⇒ Kala", color: C.green }),
          say: "C and G are a pair. They cannot fit in Chvelpi's one seat or in Latpari's one seat, only in Kala. So C cannot be in Chvelpi.",
        },
        {
          pic: board({ ...GROUPS, rules: GROUP_RULES.join("\n"), ask: "A=F", options: "(A) C@Chvelpi\n(B) E@Latpari\n(C) D@Kala\n(D) B@Kala\n(E) E@Chvelpi" }),
          say: "The Logic board: after A=F, 4 arrangements are left, and in none of them is C in Chvelpi. Answer: (A).",
        },
      ],
    },
    {
      n: 14,
      q: `${S12}Which of the following is sufficient to determine exactly which volunteer will work on which section?`,
      options: [
        "A and E will work on the Chvelpi section.",
        "D and E will work on the Kala section.",
        "D and F will work on the Chvelpi section.",
        "D and E will work on the Chvelpi section.",
        "B and G will work on the Kala section.",
      ],
      answer: 1,
      topic: "Sufficiency",
      steps: [
        {
          pic: sections({ ch: [b("A"), g("C"), g("G")], ka: [b("D"), b("E")], la: [] }, { text: "(B): one seat is left in Kala ⇒ the pair C, G goes to Chvelpi", color: C.green }),
          say: "With (B), D and E are in Kala. The C–G pair needs two seats, and only Chvelpi has them.",
        },
        {
          pic: sections({ ch: [b("A"), b("C"), b("G")], ka: [b("D"), b("E"), g("B")], la: [g("F")] }, { text: "F in Kala ⇒ E would have to be in Chvelpi ✗  so F on Latpari, B in Kala", color: C.green }),
          say: "B and F are left. If F were in Kala, E would have to be in Chvelpi, but E is in Kala. So F is on Latpari and B in Kala. Everything is fixed.",
        },
        {
          pic: board({
            ...GROUPS,
            rules: GROUP_RULES.join("\n"),
            options: L(`(A) A@Chvelpi ∧ E@Chvelpi
              (B) D@Kala ∧ E@Kala
              (C) D@Chvelpi ∧ F@Chvelpi
              (D) D@Chvelpi ∧ E@Chvelpi
              (E) B@Kala ∧ G@Kala`),
          }),
          say: "The board counts each option: (B) fits only 1 arrangement, the others fit 2 or more. Answer: (B).",
        },
      ],
    },
    {
      n: 15,
      q: `${S15}Which of the following could be a correct schedule for the working meeting?`,
      fig: grid(
        PLANS15.flatMap((p, i) => week(p.split(" "), `(${"ABCDE"[i]}) `).map((row, k) => ({ ...row, gap: i > 0 && k === 0 }))),
        { head: DAYS, lw: 84 },
      ),
      options: PLANS15.map((p) => {
        const s = p.split(" ");
        return `Morning: ${[0, 2, 4, 6].map((i) => s[i]).join(", ")};   Evening: ${[1, 3, 5, 7].map((i) => s[i]).join(", ")}`;
      }),
      answer: 4,
      topic: "Scheduling",
      steps: [
        {
          pic: board({ ...SESSIONS, rules: rulesOf(SESSION_RULES, [2, 3, 4]), options: OPT15 }),
          say: "First: Nunisi on Wednesday morning, and Grigoleti and Tbilisi only in the evening. In both (C) and (D) Grigoleti is on Tuesday morning. Both are out.",
        },
        {
          pic: board({ ...SESSIONS, rules: rulesOf(SESSION_RULES, [2, 3, 4, 1, 5]), options: OPT15 }),
          say: "Borjomi comes right after Abastumani, and Tskaltubo after Borjomi. In (B) Tskaltubo comes before Borjomi. It is out.",
        },
        {
          pic: board({ ...SESSIONS, rules: SESSION_RULES.join("\n"), options: OPT15 }),
          say: "Last rule: Nunisi before Sairme ⇒ Grigoleti before Nunisi. In (A) Grigoleti comes after Nunisi. It is out. (E) is left.",
        },
      ],
    },
    {
      n: 16,
      q: `${S15}If the excursion is held on Thursday morning, which of the following must be true?`,
      options: ["Borjomi presents on Thursday evening.", "Grigoleti presents on Tuesday evening.", "Tbilisi presents on Wednesday evening.", "Sairme presents on Tuesday morning.", "Tskaltubo presents on Friday morning."],
      answer: 3,
      topic: "Scheduling",
      steps: [
        {
          pic: weekPic(["", "", b("Nunisi"), "", b("Excursion"), "", "", ""]),
          say: "Nunisi and the excursion are placed. Abastumani–Borjomi must be back to back, and Tskaltubo comes after Borjomi.",
        },
        {
          pic: weekPic([r("Abastumani"), r("Borjomi"), b("Nunisi"), "", b("Excursion"), "", r("Sairme?"), ""]),
          say: "If the pair were on Tuesday, Sairme would come after Nunisi ⇒ Grigoleti would have to come before Nunisi, but there is no room left there ✗. If the pair were on Friday, there would be no room for Tskaltubo after Borjomi ✗.",
        },
        {
          pic: weekPic([g("Sairme"), o("Grig./Tb."), b("Nunisi"), o("Tb./Grig."), b("Excursion"), g("Abastumani"), g("Borjomi"), g("Tskaltubo")]),
          say: "So the pair takes Thursday evening and Friday morning, with Tskaltubo last. Grigoleti and Tbilisi take the evenings, which leaves Tuesday morning for Sairme.",
        },
        {
          pic: board({
            ...SESSIONS,
            rules: SESSION_RULES.join("\n"),
            ask: "Excursion@Thu-morning",
            options: L(`(A) Borjomi@Thu-evening
              (B) Grigoleti@Tue-evening
              (C) Tbilisi@Wed-evening
              (D) Sairme@Tue-morning
              (E) Tskaltubo@Fri-morning`),
          }),
          say: "The board: in both remaining arrangements Sairme is on Tuesday morning. Answer: (D).",
        },
      ],
    },
    {
      n: 17,
      q: `${S15}If Sairme presents on Friday evening, at which session will the excursion be held?`,
      options: ["On Tuesday morning.", "On Tuesday evening.", "On Thursday morning.", "On Thursday evening.", "On Friday morning."],
      answer: 0,
      topic: "Scheduling",
      steps: [
        {
          pic: weekPic(["", g("Grigoleti"), b("Nunisi"), "", "", "", "", b("Sairme")]),
          say: "Nunisi comes before Sairme ⇒ Grigoleti comes before Nunisi. The only evening before Wednesday morning is Tuesday's, so Grigoleti goes there.",
        },
        {
          pic: weekPic([g("Excursion"), b("Grigoleti"), b("Nunisi"), o("…"), o("…"), o("…"), o("…"), b("Sairme")]),
          say: "Tuesday morning is cut off. The Abastumani–Borjomi pair cannot sit there, Tskaltubo comes after Borjomi, and Tbilisi does not present in the morning. Only the excursion fits there.",
        },
        {
          pic: board({
            ...SESSIONS,
            rules: SESSION_RULES.join("\n"),
            ask: "Sairme@Fri-evening",
            options: "(A) Excursion@Tue-morning\n(B) Excursion@Tue-evening\n(C) Excursion@Thu-morning\n(D) Excursion@Thu-evening\n(E) Excursion@Fri-morning",
          }),
          say: "The board confirms it: in both remaining arrangements the excursion is on Tuesday morning. Answer: (A).",
        },
      ],
    },
  ],
};
