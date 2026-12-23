// The question-type guides of guides.ts in English: the same steps and pictures, every word translated.
import type { Guide, GuideId } from "../guides";
import { bars, C, dtGraph, flow, numberLine, table, venn, verdicts } from "../kit";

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

const LIARS: Guide = {
  id: "liars",
  title: "Truth-tellers and liars",
  lede: "An island, folders, a suspect: it is always the same rule. Suppose who is which, follow what the words force, and a contradiction rules the supposition out.",
  steps: [
    {
      pic: table(
        ["Who says it", "What is said", "Possible?"],
        [
          ["truth-teller", "true", "✓"],
          ["truth-teller", "false", "✗"],
          ["liar", "true", "✗"],
          ["liar", "false", "✓"],
        ],
        { mark: (r) => (r === 1 || r === 2 ? C.red : undefined), colW: 150 },
      ),
      say: "“X says S” means: X is a truth-teller exactly when S is true, $X \\leftrightarrow S$. A green folder is a truth-teller in disguise, a red one a liar.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Suppose", text: "Levan is a liar", color: C.orange }] },
        { label: "follow", boxes: [{ text: "his “Maka is a liar” is false ⇒ Maka is a truth-teller", color: C.blue }] },
        { label: "check", boxes: [{ text: "Maka's “we are both truth-tellers” comes out false, yet Maka tells the truth", color: C.red, mark: "✗" }] },
        { label: "so", boxes: [{ text: "Levan is a truth-teller, Maka a liar: both statements fit", color: C.green, mark: "✓" }] },
      ]),
      say: "Start with one unknown and try both values. Each statement either fits, forces another unknown, or gives a contradiction. A contradiction rules out the supposition and every case under it.",
    },
    {
      pic: table(
        ["Sentence", "From a truth-teller", "From a liar"],
        [
          ["“I am a liar”", "✗", "✗"],
          ["“I am a truth-teller”", "✓", "✓"],
          ["“We are both liars”", "✗", "✓ (the other tells the truth)"],
          ["“Either A or not A”", "✓", "✗"],
        ],
        { colW: 190 },
      ),
      say: "Nobody can say “I am a liar”. Anybody can say “I am a truth-teller”, so it tells you nothing. A sentence that is always true only tells you the speaker is a truth-teller, and nothing else.",
    },
    {
      pic: verdicts([
        { l: "I", text: "“A truth-teller did it”: a truth-teller Bibi could still be guilty", tone: "bad" },
        { l: "II", text: "“A liar did it”: a truth-teller Bibi tells the truth, a liar Bibi lies; either way the culprit is not of Bibi's kind", tone: "ok" },
        { l: "III", text: "“Either a truth-teller or a liar”: always true, says nothing about Bibi's guilt", tone: "bad" },
      ]),
      say: "When the story has a fact too (who did it, where the contract is), write it as an unknown of its own and the condition as a rule: “if Bibi did it, the culprit is of Bibi's kind”. Then check: is there a fitting case where Bibi is guilty? If not, the sentence proves Bibi innocent.",
    },
    {
      pic: table(
        ["Question", "What to look for"],
        [
          ["must be true", "true in every fitting case"],
          ["could be true", "one fitting case where it is true"],
          ["certainly not", "true in no fitting case"],
          ["cannot exist", "no fitting case at all"],
        ],
        { colW: 270 },
      ),
      say: "First find every fitting case (four for two people, eight for three unknowns), then test each claim on them. In the by-hand tool these are the tiles: ✓ fits, ✗ ruled out.",
    },
  ],
};

const ARGS: Guide = {
  id: "args",
  title: "Arguments: bridge, strengthen, weaken",
  lede: "Bridge, criterion, the plan's weak link, strengthen, weaken: it is always the same map. Premises, a gap, and the conclusion. The right answer always touches the gap.",
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Premise", text: "streets with trees are 2–3 degrees cooler", color: C.ink }, { title: "Premise", text: "the city hall plants new saplings", color: C.ink }] },
        { label: "gap", color: C.purple, boxes: [{ text: "does a new sapling cool like a mature tree?", color: C.purple, dashed: true }] },
        { boxes: [{ title: "Conclusion", text: "next summer the centre will be cooler", color: C.blue }] },
      ]),
      say: "Find the conclusion first (“therefore”, “should”, “so”), then the premises (“a study found”, “because”). The gap is the new part that is in the conclusion but not in the premises: here the study is about mature trees, the plan about new saplings.",
    },
    {
      pic: table(
        ["Question", "What you look for"],
        [
          ["bridge, an argument “for”", "closes the gap"],
          ["criterion", "ties the fact to the criterion"],
          ["strengthens", "supports the gap"],
          ["weakens", "attacks the gap"],
          ["the plan's weak link", "a reason the plan will not work"],
        ],
        { colW: 280 },
      ),
      say: "Every question is about the gap. Strengthening and bridging fill it; weakening and the plan's weak link break it. The premises are given: you do not argue with them.",
    },
    {
      pic: verdicts([
        { l: "✓", text: "closes the gap: the conclusion follows in every case", tone: "ok" },
        { l: "+", text: "strengthens: the conclusion holds more often", tone: "ok" },
        { l: "−", text: "weakens or defeats it: attacks the gap", tone: "bad" },
        { l: "0", text: "misses: true, but does not touch the gap", tone: "mid" },
        { l: "!", text: "denies a premise: changes the question instead of answering it", tone: "mid" },
      ]),
      say: "Drop each option into the gap and ask: does the conclusion now follow more often or less often? The answer is the option that moves the conclusion most the asked way.",
    },
    {
      pic: table(
        ["Kind of argument", "Typical gap"],
        [
          ["what people say → what they do", "what they say matches what they do"],
          ["correlation → cause", "nothing else explains it"],
          ["sample → everyone", "the sample is representative"],
          ["plan → goal", "the means really reach the goal"],
          ["fact → criterion", "the fact counts by the criterion"],
        ],
        { colW: 280 },
      ),
      say: "The gap is often one of these five. Once you know the kind, you know where to look: a strengthener rules out the other cause, a weakener names it.",
    },
    {
      pic: verdicts([
        { l: "A", text: "trees clean the air: true, but not about heat", tone: "mid" },
        { l: "B", text: "a sapling gives shade only after 10–15 years: breaks the gap", tone: "bad" },
        { l: "D", text: "temperature also depends on other things: does not stop the plan", tone: "mid" },
      ]),
      say: "Traps: an outside topic (true, but about something else), “other factors matter too” (does not mean this one fails), and denying a premise. The answer is the option that touches the gap directly: here (B).",
    },
  ],
};

const SETS: Guide = {
  id: "sets",
  title: "All, some, no: sets as circles",
  lede: "“Every”, “no”, “some”, “only”: one circle per property. “All” and “no” shade a region (nothing is there); “some” and a named thing need a place to be.",
  steps: [
    {
      pic: table(
        ["Sentence", "On the picture"],
        [
          ["all A are B", "the part of A outside B is shaded"],
          ["no A is B", "the overlap of A and B is shaded"],
          ["some A are B", "× in the overlap"],
          ["only As are B", "= all B are A"],
          ["X is A and not B", "X stands in A, outside B"],
        ],
        { colW: 280 },
      ),
      say: "Every property gets its circle. “All” and “no” say where nothing is: shade that region. “Some” and a named thing (beta-blockers, “Mtiula”) say where something is.",
    },
    {
      pic: venn({ a: "ISBN", b: "electronic", onlyA: "▨", both: "", onlyB: "" }),
      say: "“Every book with an ISBN has an electronic version”: the part of the ISBN circle outside the electronic one is empty. Shade it.",
    },
    {
      pic: verdicts([
        { l: "1", text: "“if X, then Y” = all X are Y: the part of X outside Y must be empty", tone: "mid" },
        { l: "✓", text: "that region is already shaded: the conclusion follows", tone: "ok" },
        { l: "✗", text: "some part is still open: a book could be there, the conclusion does not follow", tone: "bad" },
      ]),
      say: "“Which conclusion follows”: draw every fact first. Then for each option ask: is the region it needs empty already shaded? One open part is a counterexample.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Fact", text: "“Mtiula”: not drought-resistant, high-yielding", color: C.ink }, { title: "Option", text: "every high-yielding variety has deep roots", color: C.orange }] },
        { label: "together", color: C.red, boxes: [{ text: "deep roots → drought-resistant, but “Mtiula” is not: it has no place left", color: C.red, mark: "✗" }] },
      ]),
      say: "“Adding which makes it contradictory”: draw the option too. It is a contradiction when a named thing, or a “some”, has no open region left.",
    },
    {
      pic: table(
        ["Trap", "In fact"],
        [
          ["all A are B ⇒ all B are A", "no: B can hold other things"],
          ["“only A”", "all B are A, not the other way"],
          ["all A are B ⇒ an A exists", "no: “all” does not say anything exists"],
          ["not all A are B", "= some A are not B"],
          ["no A is B", "= no B is A"],
        ],
        { colW: 280 },
      ),
      say: "Five common mistakes. When in doubt, trust the picture: if the region an option needs is open, it does not follow, however natural it sounds.",
    },
  ],
};

const VENN: Guide = {
  id: "venn",
  title: "Counting with a Venn diagram",
  lede: "“How many take both”, “how many take neither”, “how many can there be in all”: one circle per group, one number per region. Every person stands in exactly one region.",
  steps: [
    {
      pic: venn({ a: "A", b: "B", onlyA: "?", both: "?", onlyB: "?", outside: "neither ?" }),
      say: "Two circles make four regions: only A, both, only B, and outside, neither. Each region is counted once. The numbers a question gives are often sums of several regions.",
    },
    {
      pic: venn({ a: "football 18", b: "basketball 15", onlyA: "11", both: "7", onlyB: "8", outside: "neither 4" }),
      say: "30 children: 18 play football, 15 basketball, 7 both. Start in the middle: 7. Only football 18 − 7 = 11, only basketball 15 − 7 = 8. That is 26 inside the circles, so 30 − 26 = 4 play neither.",
    },
    {
      pic: table(
        ["Trap", "In fact"],
        [
          ["18 + 15 = 33 children", "the 7 who play both are counted twice: 33 − 7 = 26"],
          ["“18 play football” = only football", "no: the 18 include those who play both"],
          ["those outside are forgotten", "total = inside the circles + neither"],
          ["“5 take two subjects”", "the 5 include those who take all three: middle first"],
        ],
        { colW: 280 },
      ),
      say: "Four common mistakes, all the same one: a region counted twice or not at all. When unsure, write the numbers in the regions and check each fact.",
    },
    {
      pic: flow([
        { boxes: [{ title: "1. Middle", text: "all three together", color: C.purple }] },
        { label: "then", boxes: [{ title: "2. Pairs", text: "pair − middle", color: C.blue }] },
        { label: "then", boxes: [{ title: "3. Each circle", text: "circle − its three inner regions", color: C.orange }] },
        { label: "last", boxes: [{ title: "4. Outside", text: "total − inside the circles", color: C.green }] },
      ]),
      say: "Three circles make eight regions. Fill them from the inside out. The same as a formula: |A∪B∪C| = |A| + |B| + |C| − |A∩B| − |B∩C| − |A∩C| + |A∩B∩C|.",
    },
    {
      pic: numberLine({ from: 14, to: 24, spans: [{ a: 15, b: 23, color: C.green, label: "possible totals" }], marks: [15, 23].map((x) => ({ x, color: C.green, label: String(x) })) }),
      say: "When the overlap is unknown: the biggest overlap gives the smallest total (15 and 8: 15 in all), an overlap of 0 the biggest (15 + 8 = 23). Every number in between can be made.",
    },
  ],
};

const MOTION: Guide = {
  id: "motion",
  title: "Motion and speed",
  lede: "“Find the speed”, “the average speed”, “when do they meet”, “which point can be A”: one formula, a check of the units, and reading a graph.",
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Distance", text: "speed · time", color: C.blue }] },
        { label: "or", boxes: [{ title: "Speed", text: "distance : time", color: C.green }, { title: "Time", text: "distance : speed", color: C.orange }] },
      ]),
      say: "One formula in three forms: s = v · t. Check the units first: if the time is in minutes and the speed in km/h, turn the minutes into hours.",
    },
    {
      pic: bars([
        { name: "10 min", parts: [{ size: 1, label: "12 km", color: C.blue }], under: "12 km in 10 min" },
        { name: "60 min", parts: Array.from({ length: 6 }, () => ({ size: 1, label: "12 km", color: C.green })), under: "6 · 12 = 72 km in an hour" },
      ]),
      say: "From minutes to km/h: how many times do these minutes fit in an hour? 10 minutes fit 6 times, so 12 km in 10 minutes = 72 km/h. Or: distance : minutes · 60.",
      tex: "\\frac{12}{10}\\cdot 60=72",
    },
    {
      pic: dtGraph({ tMax: 60, dMax: 10, tStep: 10, dStep: 2, time: "time (min)", dist: "distance (km)", lines: [{ pts: [[0, 0], [20, 4], [30, 4], [60, 10]], color: C.blue }], marks: [{ t: 25, d: 4, color: C.red, label: "stop" }] }),
      say: "On a distance–time graph the slope is the speed: steeper is faster, a flat stretch is a stop, going down is coming back. Each leg's speed: its rise : its run.",
    },
    {
      pic: table(
        ["Trap", "In fact"],
        [
          ["The stop left out", "all the way : all the time"],
          ["The mean of the speeds", "the slow leg takes longer"],
          ["Minutes read as hours", "12 km in 10 min = 72 km/h"],
        ],
        { colW: 280 },
      ),
      say: "Three common mistakes. On the graph above: 10 km in 60 minutes = 10 km/h. Leave out the 10-minute stop and you get 12 km/h, which is wrong.",
    },
    {
      pic: dtGraph({ tMax: 150, dMax: 100, tStep: 30, dStep: 20, time: "time (min)", dist: "from A (km)", lines: [{ pts: [[0, 0], [100, 100]], color: C.blue, label: "60 km/h" }, { pts: [[0, 100], [150, 0]], color: C.orange, label: "40 km/h" }], marks: [{ t: 60, d: 60, color: C.green, label: "60 min, 60 km" }] }),
      say: "Towards each other: the speeds add. The 100 km gap closes at 60 + 40 = 100 km/h, in 1 hour. They meet where the graphs cross.",
      tex: "t=\\frac{100}{60+40}=1\\text{ h}",
    },
    {
      pic: dtGraph({ tMax: 120, dMax: 50, tStep: 20, dStep: 10, time: "time (min)", dist: "from the start (km)", lines: [{ pts: [[0, 0], [120, 30]], color: C.blue, label: "15 km/h" }, { pts: [[40, 0], [100, 45]], color: C.orange, label: "45 km/h" }], marks: [{ t: 60, d: 15, color: C.green, label: "60 min, 15 km" }] }),
      say: "The same way, one catching the other: the speeds take away. In 40 minutes the cyclist rides 10 km; that lead closes at 45 − 15 = 30 km/h, in 20 minutes.",
      tex: "t=\\frac{10}{45-15}=\\frac13\\text{ h}=20\\text{ min}",
    },
  ],
};

export const GUIDES_EN: Partial<Record<GuideId, Guide>> = { sufficiency: SUFFICIENCY, games: GAMES, conds: CONDS, liars: LIARS, args: ARGS, sets: SETS, venn: VENN, motion: MOTION };
