// The question-type guides of guides.ts in English: the same steps and pictures, every word translated.
import type { Guide, GuideId } from "../guides";
import { C, flow, numberLine, table, verdicts } from "../kit";

const SUFFICIENCY: Guide = {
  id: "sufficiency",
  title: "Data sufficiency",
  lede: "The “are the conditions enough?” question, in quantitative and logical reasoning: what is asked, the order to check in, and where the traps are.",
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Question", text: "What is to be found? For example, the area of a rectangle." }] },
        { label: "given", boxes: [{ title: "Condition I", text: "one fact", color: C.orange }, { title: "Condition II", text: "another fact", color: C.purple }] },
        { label: "check", boxes: [{ text: "Is there exactly one answer?", color: C.green }] },
      ]),
      say: "You are not asked to work out the answer. You decide whether the conditions are enough to find it with a single value.",
    },
    {
      pic: table(
        ["I alone", "II alone", "I and II together", "Answer"],
        [
          ["✓", "✗", "—", "(A)"],
          ["✗", "✓", "—", "(B)"],
          ["✓", "✓", "—", "(D)"],
          ["✗", "✗", "✓", "(C)"],
          ["✗", "✗", "✗", "(E)"],
        ],
        { colW: 130 },
      ),
      say: "The five options are always the same. The table shows which one is right, depending on which condition is enough.",
    },
    {
      pic: flow([
        { boxes: [{ title: "1", text: "Only condition I. Forget II.", color: C.orange }] },
        { label: "then", boxes: [{ title: "2", text: "Only condition II. Forget I.", color: C.purple }] },
        { label: "only if both are ✗", color: C.red, boxes: [{ title: "3", text: "I and II together.", color: C.green }] },
      ]),
      say: "Check each condition on its own first, without the other. Put them together only when neither is enough alone.",
    },
    {
      pic: numberLine({
        from: -4,
        to: 4,
        spans: [{ a: 0, b: 4, color: C.green, label: "x > 0" }],
        marks: [
          { x: -3, color: C.red, label: "−3" },
          { x: 3, color: C.green, label: "3" },
        ],
      }),
      say: "“Enough” means one value. If $x^2=9$, then $x=3$ or $x=-3$: two answers, so not enough ✗. If we also know $x>0$, only 3 is left ✓.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "2 unknowns, 1 equation", text: "x + y = 10: endless pairs", color: C.red, mark: "✗" },
            { title: "2 unknowns, 2 equations", text: "x + y = 10 and x − y = 2: one pair", color: C.green, mark: "✓" },
          ],
        },
      ]),
      say: "You need not compute to the end: it is enough to see that the answer is unique. To find two unknowns you usually need two different equations.",
    },
    {
      pic: table(
        ["Try", "Why"],
        [
          ["0", "much changes at zero"],
          ["a negative number", "−2 is not positive"],
          ["a fraction", "½ is not a whole number"],
          ["equal amounts", "a = b may happen"],
        ],
        { colW: 230 },
      ),
      say: "A condition often looks enough until you try special values. If even one such value gives a different answer, the condition is not enough.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "I: the perimeter is 20", text: "5 × 5 = 25 or 6 × 4 = 24", color: C.orange, mark: "✗" },
            { title: "II: the length is 6", text: "the width is unknown", color: C.purple, mark: "✗" },
          ],
        },
        { label: "together", boxes: [{ title: "I and II", text: "width = 10 − 6 = 4, area = 6 × 4 = 24", color: C.green, mark: "✓" }] },
      ]),
      say: "Example: what is the area of a rectangle? I: the perimeter is 20. II: the length is 6. Neither is enough alone; together the area is 24. Answer (C).",
    },
    {
      pic: verdicts([
        { l: "A", text: "two arrangements are left after adding it", tone: "bad" },
        { l: "B", text: "only one arrangement is left", tone: "ok" },
        { l: "C", text: "it contradicts the conditions", tone: "bad" },
      ]),
      say: "In the logical reasoning paper the question reads: which is enough to settle everything? Add each option to the conditions and count the arrangements left. The right one leaves exactly one.",
    },
  ],
};

const GAMES: Guide = {
  id: "games",
  title: "Schedules, groups, orders",
  lede: "One scenario with three or four questions on it: who is where, who is with whom, who comes after whom. Draw the board and write the rules short first, then answer.",
  steps: [
    {
      pic: table(["Chvelpi (3)", "Kala (3)", "Latpari (1)"], [["", "", ""], ["", "", "—"], ["", "", "—"]], { colW: 150 }),
      say: "Draw the board first: the places along the top with how many fit in each, and below them who has to be placed (A B C D E F G). In an ordering game the places are numbered cells.",
    },
    {
      pic: table(
        ["In the text", "Short"],
        [
          ["A is in the Chvelpi section", "A@Chvelpi"],
          ["C and G are together", "C = G"],
          ["A and B are not together", "A ≠ B"],
          ["Borjomi comes before Tskaltubo", "Borjomi < Tskaltubo"],
          ["Borjomi comes right after Abastumani", "[Abastumani·Borjomi]"],
          ["If F is in Kala, E is in Chvelpi", "F@Kala → E@Chvelpi"],
        ],
        { colW: 250 },
      ),
      say: "Write each rule short. Then every rule can be seen at a glance, and you do not have to read the text again.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Rule", text: "F is in Kala → E is in Chvelpi", color: C.blue }] },
        { label: "turned round, the same rule", color: C.green, boxes: [{ title: "Contrapositive", text: "E is not in Chvelpi → F is not in Kala", color: C.green, mark: "✓" }] },
        { label: "this does not follow", color: C.red, boxes: [{ title: "Converse", text: "E is in Chvelpi → F is in Kala", color: C.red, mark: "✗" }] },
      ]),
      say: "Write the contrapositive beside every “if … then” rule. A question often tells you where someone is not, and then only the turned-round rule fires. The converse does not follow.",
    },
    {
      pic: flow([
        { boxes: [{ title: "A@Chvelpi", text: "A is already in place", color: C.green, mark: "✓" }] },
        { label: "A ≠ B", boxes: [{ title: "B", text: "cannot be in Chvelpi: Kala or Latpari", color: C.orange }] },
        { label: "C = G", boxes: [{ title: "C and G", text: "need two places together: they cannot go to Latpari", color: C.purple }] },
      ]),
      say: "Before the questions, find what is already forced. A is in Chvelpi, so B cannot be with A. C and G need two places together, and Latpari has one. Often only one place is left.",
    },
    {
      pic: table(
        ["Question", "What you do"],
        [
          ["Which could be the grouping?", "Check every option against the rules; cross it out at the first broken one"],
          ["If X, which must be true?", "Put X on the board and see what becomes forced"],
          ["Which could be true?", "Find one arrangement where it holds"],
          ["Which must be false?", "The one no arrangement allows"],
          ["Which is enough?", "The one after which exactly one arrangement is left"],
        ],
        { colW: 300 },
      ),
      say: "The question's words tell you what to do. Watch for “must”, “could” and “except”.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "Case 1", text: "B in Latpari: place the rest", color: C.blue },
            { title: "Case 2", text: "someone else in Latpari: place the rest again", color: C.purple },
          ],
        },
        { label: "for an “if” question", boxes: [{ text: "draw two or three possible boards side by side and compare: what is the same in all of them must be true", color: C.green }] },
      ]),
      say: "When the board is not fixed, split it into cases: who could be in the one-seat Latpari? Some cases break a rule quickly, and you can drop them.",
    },
  ],
};

const CONDS: Guide = {
  id: "conds",
  title: "“If … then” statements",
  lede: "Equivalent statements, conditional conclusions, chains of conditions: write every rule as an arrow, then flip and link the arrows. The trap is always the same: an arrow does not go backwards.",
  steps: [
    {
      pic: table(
        ["A", "B", "A → B"],
        [
          ["✓", "✓", "✓"],
          ["✓", "✗", "✗"],
          ["✗", "✓", "✓"],
          ["✗", "✗", "✓"],
        ],
        { mark: (r) => (r === 1 ? C.red : undefined), colW: 120 },
      ),
      say: "“If A, then B” is the arrow $A \\to B$. It is false in one case only: A happens and B does not. When A does not happen, the rule says nothing. So to show such a sentence false you need one example: A holds and B fails.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Rule", text: "has a medal → need not give a sample", f: "m \\to \\lnot o", color: C.blue }] },
        {
          label: "four readings",
          boxes: [
            { title: "Contrapositive", text: "the same rule", f: "o \\to \\lnot m", color: C.green, mark: "✓" },
            { title: "Converse", text: "does not follow", f: "\\lnot o \\to m", color: C.red, mark: "✗" },
            { title: "Inverse", text: "does not follow", f: "\\lnot m \\to o", color: C.red, mark: "✗" },
          ],
        },
      ]),
      say: "To flip an arrow, negate both ends and swap them. That is the same rule. Only swapping, or only negating, makes a new sentence that does not follow: this is the test's main trap.",
    },
    {
      pic: table(
        ["In the question", "Arrow"],
        [
          ["if A, then B", "A → B"],
          ["A only if B", "A → B"],
          ["only Bs are A", "A → B"],
          ["no A without B", "A → B"],
          ["A unless B", "¬B → A"],
          ["no A is B", "A → ¬B"],
          ["A is not required for B", "B → ¬(A is required)"],
        ],
        { colW: 270 },
      ),
      say: "“Only” marks the end of the arrow: “only students with no debt get a grant” means $s \\to \\lnot d$, not the other way. “Unless” means “if not”, so it negates one side.",
    },
    {
      pic: flow([
        { boxes: [{ title: "1", text: "fast shutter and sportsman → frozen", f: "s \\land a \\to z", color: C.blue }, { title: "2", text: "blurred → not frozen", f: "b \\to \\lnot z", color: C.purple }] },
        { label: "flip 2", color: C.purple, boxes: [{ title: "2′", text: "frozen → not blurred", f: "z \\to \\lnot b", color: C.purple }] },
        { label: "end of 1 = start of 2′", color: C.green, boxes: [{ title: "Chain", text: "fast shutter and sportsman → not blurred", f: "s \\land a \\to \\lnot b", color: C.green, mark: "✓" }] },
      ]),
      say: "A chain: the end of one arrow must be the start of the next. If they do not match, flip one. “If s, then if a, then z” is the same as $s \\land a \\to z$: both conditions stand before the arrow.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Chain", text: "train late and a change → hotel paid", f: "l \\land t \\to h", color: C.blue }] },
        { label: "flip round t only", color: C.green, boxes: [{ title: "The same rule", text: "train late and hotel not paid → no change", f: "l \\land \\lnot h \\to \\lnot t", color: C.green, mark: "✓" }] },
      ]),
      say: "With two conditions before the arrow, you can flip round one of them: it and the end swap places, both negated, and the other condition stays put. The options often have exactly this form.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Statement", text: "s: broke the contract, because did not supply in full", f: "s \\leftrightarrow (b \\land \\lnot d)", color: C.purple }, { title: "Rule", text: "did not supply in full → broke the contract", f: "\\lnot d \\to b", color: C.blue }] },
        { label: "b adds nothing", boxes: [{ text: "the statement is true exactly when the supply was not full", f: "s \\leftrightarrow \\lnot d", color: C.green }] },
        { label: "flip", color: C.green, boxes: [{ text: "statement false → supplied in full", f: "\\lnot s \\to d", color: C.green, mark: "✓" }] },
      ]),
      say: "“According to X, A happened because B”: the statement is true when both are. If a rule says B brings A by itself, A adds nothing, and the statement says exactly B.",
    },
    {
      pic: table(
        ["Statement", "Its negation"],
        [
          ["all A are B", "some A are not B"],
          ["some A are B", "no A is B"],
          ["if A, then B", "A and not B"],
          ["A and B", "not A or not B"],
        ],
        { colW: 260 },
      ),
      say: "“It is not true that all …” does not mean “none”: one exception is enough. The negation of an arrow is not an arrow: it is one case where A holds and B fails.",
    },
  ],
};

export const GUIDES_EN: Partial<Record<GuideId, Guide>> = { sufficiency: SUFFICIENCY, games: GAMES, conds: CONDS };
