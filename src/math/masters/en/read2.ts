// NAEC 2025 master's exam, reading comprehension, variant II (21 items on 3 texts, 1 h 15 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import { bars, C, LETTERS_EN as LETTERS, LH, linesOf, pale, paraMap, svgOf, table, txt, verdicts, type Paper, type Passage, type Tone } from "../kit";

// ---------- local pictures ----------

/** The options as verdict rows, lettered (A)–(E) in order. */
const V = (rows: [Tone, string][], letters = LETTERS) => verdicts(rows.map(([tone, text], i) => ({ l: letters[i], tone, text })));

/** Boxes side by side with an arrow between them (Vygotsky's three stages); `on` ones in their colour. */
function strip(cells: { title: string; text: string; on?: string }[], w = 570): RenderedSvg {
  const gap = 24;
  const bw = (w - 8 - gap * (cells.length - 1)) / cells.length;
  const h = 40 + Math.max(...cells.map((c) => linesOf(c.text, bw).length)) * LH;
  let body = "";
  cells.forEach((c, i) => {
    const x = 4 + i * (bw + gap);
    const color = c.on ?? C.grey;
    body += `<rect x="${x}" y="4" width="${bw}" height="${h}" rx="8" fill="${c.on ? pale(color) : "#ffffff"}" stroke="${color}" stroke-width="${c.on ? 2.5 : 1.2}"/>`;
    body += txt(x + bw / 2, 20, c.title, color, 13, "middle", 700);
    linesOf(c.text, bw).forEach((l, k) => (body += txt(x + 10, 42 + k * LH, l, c.on ? C.ink : C.grey, 13, "start", c.on ? 600 : 400)));
    if (i > 0) body += arrow(x - gap + 3, 4 + h / 2, x - 3, 4 + h / 2, C.grey, 2);
  });
  return svgOf(w, h + 8, body);
}

/** Vygotsky's picture: language and thought start apart, draw closer with the stages, and cross. */
function converge(): RenderedSvg {
  let body = "";
  body += `<path d="M30,50 C230,50 330,92 470,110 S530,150 548,160" fill="none" stroke="${C.blue}" stroke-width="3"/>`;
  body += `<path d="M30,170 C230,170 330,128 470,110 S530,70 548,60" fill="none" stroke="${C.orange}" stroke-width="3"/>`;
  body += txt(36, 34, "language", C.blue, 14, "start") + txt(36, 190, "thought", C.orange, 14, "start");
  body += `<circle cx="470" cy="110" r="7" fill="${C.green}"/>` + txt(415, 152, "they cross", C.green, 13);
  body += txt(110, 110, "independent", C.grey, 13) + txt(300, 110, "draw closer →", C.purple, 13);
  body += `<line x1="20" y1="214" x2="556" y2="214" stroke="${C.grey}" stroke-width="1.5"/>`;
  body += txt(110, 230, "early stage", C.grey, 12, "middle", 400) + txt(290, 230, "competence grows", C.grey, 12, "middle", 400) + txt(472, 230, "inner speech", C.grey, 12, "middle", 400);
  return svgOf(560, 244, body);
}

// ---------- the passages' maps ----------

const L1 = ["I", "II", "III", "IV", "V", "VI"];
const MAP1 = [
  "objective history; Halbwachs and collective memory",
  "collective memory: social and selective",
  "forgetting is social too → objective history is impossible",
  "individual memory is social too; a person belongs to many groups",
  "the individual is never alone",
  "family memory: 3–4 generations, “communal heroisation”",
].map((gist, i) => ({ label: L1[i], gist }));

const MAP2 = [
  "two methods: word for word (form) and free (essence)",
  "word-for-word translation is practically impossible",
  "Koller's four types of equivalent",
  "structural differences (gender)",
  "conveying feelings",
  "sound and sound links",
  "conclusion: towards the free method",
].map((gist, i) => ({ label: ["I", "II", "III", "IV", "V", "VI", "VII"][i], gist }));

const MAP3 = [
  "Vygotsky: thought develops along with language",
  "approach 1: thought = inner speech; language determines it",
  "approach 2: independent, but influence each other",
  "Vygotsky: independent at first, then draw closer",
  "stage 1 (0–2 y.): social speech",
  "stage 2 (3–7 y.): egocentric speech",
  "stage 3: inner speech",
  "summary: the function of speech changes",
  "learning: actual and proximal zones",
  "the aim of parent and teacher; the scaffolding principle",
].map((gist, i) => ({ label: `¶${i + 1}`, gist }));

const STAGES = (on: number, color: string, first = "social: controls others' behaviour (“Ball!”)") =>
  strip([
    { title: "I · 0–2 y.", text: first },
    { title: "II · 3–7 y.", text: "egocentric: talks to himself, controls his own behaviour" },
    { title: "III", text: "inner: controls behaviour and thought" },
  ].map((c, i) => (i === on ? { ...c, on: color } : c)));

const TEXTS: Passage[] = [
  {
    title: "Text No. 1",
    paras: [
      "I. Presenting history objectively is recognised by scholars as one of the important problems. Linked to this question is the scientific study of the past settled in society's memory, that is, of collective memory, which goes back to the 1920s and is associated with the name of the French sociologist Maurice Halbwachs.",
      "II. In Halbwachs's view, collective memory is memory shared by a group; it is born in the process of people's socialisation and is mainly social in nature. Our ideas and knowledge about the facts and events in the world, our ethical and aesthetic values, our perception of time and space and our style of thinking are formed through communication with other people. We do not remember everything we perceive. Collective memory is selective and, in Halbwachs's view, is determined by the social frameworks of memory, by our social surroundings. We remember only what is important for our society; accordingly, these frameworks of memory lead us to pick out certain events from the unbroken chain of happenings and to remember them.",
      "III. The social nature of memory determines not only the phenomenon of remembering but also that of forgetting. Everything that is not valuable for our society and does not fit within our group's “social frameworks” is forgotten, or, more often, simply stays outside our attention. From this understanding of remembering and forgetting it follows logically that an objective history cannot exist, because history, too, is remembered stories, some of which, for certain reasons, have stayed in our memories, while others we have forgotten.",
      "IV. Alongside collective memory, Halbwachs discusses individual memory and considers it, too, a social phenomenon. Collective memory contains individual memory but does not merge with it. On the other hand, individual memory often relies on collective memory. Halbwachs sees the domain of individual memory as mainly personal impressions. The contents of individual memory are not random: they depend on processes of communication and on the ideas and values established in society. According to Halbwachs, each of us is at the same time a member of several societies, several groups, whether broad or narrow communities such as a nation, a religious community, a local community, a political party, or even a sports team's group of fans, a family, a circle of friends, a neighbourhood and so on. Membership of any such group means sharing the memories that are specific and relevant to that group. It is precisely the group's social framework that determines what is relevant for that society, and the individual, too, remembers exactly what is important to the members of the group concerned. According to Halbwachs, “the individual is a member of many groups at once, takes part in the ways of thinking of many social groups, and his gaze looks upon many collective times”.",
      "V. The individual is never alone. He is always a member of some collective, and his memory, his recollections, are shaped by exactly the information relevant to that collective. A person who walks home without a companion is, for a while, undoubtedly, as they say, alone; but this solitude is only apparent, since even then his thinking and acting are shaped by his qualities as a social being; he does not stop being a member of some group for a single second.",
      "VI. Within collective memory Halbwachs distinguishes various forms of memory, among them the so-called “family memory”, which in essence is memory shared within one family, that is, among three or four generations. Those who hold this type of memory are members of one family, and it rests on the living exchange of recollections. “Family memory” is formed through communication among family members, for example during shared family dinners or other shared occasions. The upper limit of this type of memory does not go beyond the recollections of the family's oldest member. This form of memory, which rests almost on “eyewitness” testimony, tends towards exaggeration and embellishment, which Halbwachs calls “communal heroisation”.",
    ],
  },
  {
    title: "Text No. 2",
    paras: [
      "I. When working on literary texts, the translator's task is to carry over into the target language, closely and accurately, both the form and the content of the original. As a rule, the translator cannot reach both aims at once and with equal success, so he has to make a choice: to take care to keep the form of the original, that is, to translate the text “word for word”, or to focus on conveying the essence of the work. The first method of translation means that the translator, keeping the form of the original as far as possible, tries to give the reader the information he himself received while reading the text written in the foreign language. In this case much may turn out to be unclear to the reader, and the translator may be forced to explain the “difficult passages”. In the second case the translator moves away from the original and creates a text as if it had been written in the target language from the start; he creates an analogue of the original in the target language. The first is called word-for-word, “formal equivalence” translation. The second is free, adapted or “dynamic equivalence” translation, in which the translator often has to find or create in the target language analogues for elements given in the original (for example, similes, metaphors and so on).",
      "II. From the point of view of linguistics, translating a literary text “word for word” is practically impossible. The point is that in different languages the number of words that can be called unambiguous equivalents is extremely small. These are thought to be mainly proper names, some scientific terms, some pronouns, and also groups of widely used words such as the names of months, days of the week, numbers and so on. But even in this case the absolute meaning of a word does not equal the absolute meaning of the same word in another language.",
      "III. Different languages divide objectively given reality in different ways. The German scholar Koller describes several types of possible equivalence between words of different languages at the level of semantics:\n1. One-to-one correspondence, also called an unambiguous equivalent, whose translation hardly depends on context; 2. One-to-many correspondence: its translation often depends precisely on context (for example, Tante [Germ.] – maternal aunt, paternal aunt, uncle's wife; haben [Germ.] – to have a thing, to have a person, etc.);\n3. Many-to-one correspondence: the reverse of the previous type (for example, spela, leka [Swed.] – play);\n4. One-to-zero correspondence, which has no counterpart in the other language (for example, for Georgian, Schadenfreude [Germ.] – pleasure caused by harm done to someone else).",
      "IV. Translation is also made harder by structural differences between languages. For example, translating the sentence “I hired a servant” into a language that has the category of gender (Russian, for example) requires the translator to specify the gender, although the original does not show whether the person hired is a woman or a man. The translator has to decide how to solve this problem.",
      "V. The translator must also take into account what feelings the original evokes, which is an even harder task, because the feelings raised by a work are individual and there is no objective measure of them. So the translator has to take into account both the content and the emotional aspects at the same time, which is very difficult.",
      "VI. Words are part of a language system. Mentioning one word activates the words linked to it by meaning or by sound. While in translation it is more or less possible to convey the links of meaning, keeping an identical sound is practically impossible; however, the translator may use the sound links between words in his native language so skilfully that he creates an effect similar to the original.",
      "VII. The translator's task is to carry over both the content of the original and its sound and mood into another linguistic fabric. The translation must stir in the reader the same thoughts and feelings that the original stirs. Reaching this aim is hard or even impossible with word-for-word translation. That is exactly why, when translating a literary work, the translator should lean more towards the free method of translation and approach translation creatively.",
    ],
  },
  {
    title: "Text No. 3",
    paras: [
      "The well-known psychologist Vygotsky links human cognitive development mainly to the formation of verbal skills. In his view, logical thinking develops in step with language development.",
      "In discussing this question it is essential to establish what the relation between language and thought is. Two opposing approaches can be singled out in psychology. According to the first, thinking is nothing but internalised – turned inward – speech, as some behaviourists supposed. The linguists Sapir and Whorf also saw an important link between language and thought; they supposed that language fully determines our thinking.",
      "According to the second approach, language and thought are largely independent of each other, because there are certain contents or thoughts that a person finds hard to put into words, but this does not mean that they do not exist. At the same time, it cannot be denied that language and thought influence each other. Moreover, there is an extremely close link between them, although thought is still not fully determined by language.",
      "In Vygotsky's view, at the early stage of a child's development language and thought are independent of each other, but as linguistic competence grows, under the influence of culture and social interaction, they draw closer and closer to each other, until at some moment they even cross.",
      "According to Vygotsky, a child's language development goes through three stages. The first stage is so-called social speech, which covers the first two years of the child's development. The start of this stage is non-verbal: it is the so-called cooing period, during which facial expressions, crying and shouting express simple feelings and states such as hunger, anger and contentment. Only at the late phase of this stage does the child begin to say his first words, which form the basis of “social speech”. The child's speech is aimed at controlling the behaviour of others: for example, the child says “Ball!” and demands that the people around him hand him the ball. At this stage his thinking is mainly non-verbal, although with the appearance of the first words thought and language begin to draw closer.",
      "Between the ages of 3 and 7 the child's speech is egocentric. At this stage he often talks to himself, as if trying to control his own behaviour. As he grows older, the child's thinking becomes more and more systematic. The child may not yet be able to solve the problems put to him, but his behaviour already shows consistent steps taken towards solving them.",
      "The third stage of development is marked by inner speech, which makes it possible for the child to control his own behaviour and thinking. Inner speech is in fact the key to the higher mental functions. Vygotsky's experiments showed that at this stage the child's thinking changes in quality: his subjects could now pick out the essential properties of objects, categorise and abstract.",
      "Thus speech, whose function at first was to involve the child in interaction, gradually became a means of regulating his behaviour and then, in the form of inner speech, a tool for controlling the child's thinking.",
      "Vygotsky pays special attention to the process of learning. In his view, a child's development depends on social interaction, which drives the learning process. In dealing with his surroundings the child constantly faces certain tasks. Some tasks the child can cope with on his own; to solve others he needs help. There is also a whole range of tasks the child cannot solve even with the help of adults. In assessing a child's development Vygotsky focused precisely on the difficulty of these tasks and distinguished between the child's zone of actual development and zone of proximal development. The zone of actual development is the child's “current” level of development, within which the child can solve tasks of a certain difficulty on his own. These tasks can be of various kinds; for example, a three-year-old can catch a ball and name the colours of objects. The zone of proximal development is the range of tasks and assignments that the child can solve with the help of peers or a teacher. The zone of proximal development shows the child's potential for development: what he can master in the near future.",
      "According to Vygotsky, the aim of parents and teachers is to set the child tasks of such difficulty, and to push him towards such activities, as are, on the one hand, not so easy that the child does them quickly and easily and, on the other hand, not so hard that the child cannot master them even with the help of elders or peers. The aim of teaching is that what the pupil can do with the teacher's help, he soon does himself, on his own. The method of choosing tasks for children that helps develop the child's potential is called the scaffolding principle. “Scaffolds” help the child move from the zone of actual development into the zone of proximal development and make it his own.",
    ],
  },
];

export const READ2: Paper = {
  id: "read2",
  kind: "read",
  variant: 2,
  minutes: 75,
  texts: TEXTS,
  items: [
    {
      n: 1,
      text: 0,
      q: "According to the text, what is Halbwachs's main point?",
      options: [
        "The main feature of collective memory is an impartial and orderly presentation of past events.",
        "A person is a social being, and any action of theirs is determined by the social group they belong to.",
        "Both collective and individual memory are selective and shaped by social frameworks.",
        "Collective and individual memory are closely linked to each other.",
        "Social surroundings determine whether a person remembers or forgets a given event or fact.",
      ],
      answer: 2,
      topic: "main point",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [1, 2, 3, 4], links: [{ from: 1, to: 3, word: "it too" }] }),
          say: "Halbwachs's view is in paragraphs II–V: first collective memory, then individual memory, both by one rule.",
        },
        {
          quote: { para: 1, mark: "Collective memory is selective and, in Halbwachs's view, is determined by the social frameworks of memory" },
          say: "Collective: selective and set by social frameworks.",
        },
        {
          quote: { para: 3, mark: "the individual, too, remembers exactly what is important to the members of the group concerned" },
          say: "Individual memory selects too: it keeps what matters to the group.",
        },
        {
          pic: V([
            ["bad", "the opposite: objective history is impossible (III)"],
            ["bad", "only paragraph V's point; “any action” goes too far"],
            ["ok", "both memories: selective, set by social frameworks"],
            ["bad", "true, but only a detail of paragraph IV"],
            ["bad", "true, but narrow: it does not join the two memories"],
          ]),
          say: "(E) is part of paragraphs II–III; (C) covers both memories. Answer: (C).",
        },
      ],
    },
    {
      n: 2,
      text: 0,
      q: "An individual can at the same time be a Georgian, a Tbilisi resident, someone from Sololaki, a fan of Dinamo Tbilisi and so on. Combining such groups seems easy, since these groups seem to complement each other.\n\nWhich paragraph would this example add to?",
      options: ["I", "II", "III", "IV", "V"],
      answer: 3,
      topic: "fitting an example",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [3] }),
          say: "The example: one person belongs to many groups at once. That is paragraph IV's topic.",
        },
        {
          quote: { para: 3, mark: "each of us is at the same time a member of several societies, several groups" },
          say: "Paragraph IV says exactly this and lists groups too: a nation, a community, fans…",
        },
        {
          pic: V([
            ["bad", "the introduction: history and Halbwachs"],
            ["bad", "the nature of collective memory, no list of groups"],
            ["bad", "forgetting and objective history"],
            ["ok", "membership of many groups at once + a list"],
            ["bad", "another point: a person is never alone"],
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 3,
      text: 0,
      q: "Robinson Crusoe has not broken his link with his social framework: even on a desert island he stays an Englishman, a man from York, a Christian and so on.\n\nAccording to the text, which of the ideas below does this example echo?\n\nI. In solitude, keeping the link with one's social framework may become a hard challenge.\nII. A person stays a member of some social group in any conditions.\nIII. Even complete solitude does not mean that a person is not a member of some social group.\nIV. Keeping individual memory in solitude is very hard for a person.",
      options: ["Only I.", "Only I and II.", "Only II and III.", "Only I, II and IV.", "Only III and IV."],
      answer: 2,
      topic: "fitting an example",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [4] }),
          say: "Alone on an island, yet still a group member: that is paragraph V's point.",
        },
        {
          quote: { para: 4, mark: "he does not stop being a member of some group for a single second" },
          say: "Even solitude does not take him out of a group: exactly what the example says.",
        },
        {
          pic: V(
            [
              ["bad", "a “hard challenge” is not in the example"],
              ["ok", "he stays English, Christian everywhere"],
              ["ok", "a group member even in complete solitude"],
              ["bad", "the example says nothing about memory"],
            ],
            ["I", "II", "III", "IV"],
          ),
          say: "II and III ✓, I and IV ✗.",
        },
        {
          pic: V([
            ["bad", "I is not in the example"],
            ["bad", "I is not in the example"],
            ["ok", "II and III, both ✓"],
            ["bad", "I and IV ✗"],
            ["bad", "IV ✗"],
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 4,
      text: 0,
      q: "Which of the following follows from the text?",
      options: [
        "The study of collective memory has an important place in the study of history, because it presents historical reality with special objectivity.",
        "Of the forms of memory, family memory is relatively objective, because it rests on the living exchange of recollections of several generations within one family.",
        "Collective memory is determined by social frameworks, while individual memory has no link with the memory of social groups.",
        "A person's thinking and their ethical and aesthetic values are formed mainly against the background of universal human values.",
        "A person's individual memory rests on the memory of the social group or groups they belong to.",
      ],
      answer: 4,
      topic: "inference from the text",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [3] }),
          say: "Individual memory is in paragraph IV.",
        },
        {
          quote: { para: 3, mark: "individual memory often relies on collective memory" },
          say: "Individual memory relies on the group's memory: that is (E).",
        },
        {
          quote: { para: 5, mark: "tends towards exaggeration and embellishment" },
          say: "Family memory embellishes: it is not objective, so (B) is wrong.",
        },
        {
          pic: V([
            ["bad", "the opposite: objective history is impossible (III)"],
            ["bad", "the opposite: exaggeration, embellishment (VI)"],
            ["bad", "the opposite: individual memory is social too (IV)"],
            ["bad", "formed by communication with others (II), not universally"],
            ["ok", "“relies on collective memory” (IV)"],
          ]),
          say: "Answer: (E).",
        },
      ],
    },
    {
      n: 5,
      text: 0,
      q: "Which of the following is confirmed in the text?",
      options: [
        "So-called family memory is formed by sharing recollections between families within one and the same social group.",
        "A social framework sets a certain role for each member of a social group.",
        "In collective memory facts and events are shown from a certain perspective, so it is not fully objective.",
        "On the basis of collective memory an objective reconstruction of many historical events and facts is possible.",
        "Sometimes what is valuable for a society stays outside the attention of that society's members.",
      ],
      answer: 2,
      topic: "what is confirmed",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [1, 2], links: [{ from: 1, to: 2, word: "so" }] }),
          say: "Memory selects (II), so objective history is impossible (III).",
        },
        {
          quote: { para: 1, mark: "We remember only what is important for our society" },
          say: "Memory selects through the group's eyes, that is, from a certain perspective.",
        },
        {
          quote: { para: 2, mark: "an objective history cannot exist" },
          say: "Hence: not fully objective. That is (C); (D) contradicts it.",
        },
        {
          pic: V([
            ["bad", "within one family, not between families (VI)"],
            ["bad", "the text says nothing about a “role”"],
            ["ok", "selective → objective history is impossible (III)"],
            ["bad", "the opposite: objective history is impossible"],
            ["bad", "reversed: what is not valuable stays outside attention"],
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 6,
      text: 0,
      q: "In what order does the text discuss these topics:\n\nA. The selectiveness of memory.\nB. Individual memory.\nC. The exchange of recollections between generations of a family.\nD. Collective memory and its social nature.\nE. The individual as a member of a social group (or groups).",
      options: ["A, D, E, B, C.", "E, A, D, C, B.", "D, B, E, A, C.", "D, A, B, E, C.", "B, A, E, C, D."],
      answer: 3,
      topic: "order",
      steps: [
        {
          pic: paraMap(
            [
              { label: "I", gist: "— (introduction)" },
              { label: "II", gist: "D: collective memory, social nature → A: selectiveness" },
              { label: "III", gist: "forgetting, objective history" },
              { label: "IV", gist: "B: individual memory → E: member of many groups" },
              { label: "V", gist: "E: the individual is never alone" },
              { label: "VI", gist: "C: family memory, 3–4 generations" },
            ],
            { mark: [1, 3, 4, 5] },
          ),
          say: "Tag each paragraph with its letter and read top to bottom: D, A, B, E, C.",
        },
        {
          quote: { para: 1, mark: "collective memory is memory shared by a group" },
          say: "D comes first: paragraph II opens with the nature of collective memory; selectiveness (A) comes after.",
        },
        {
          pic: V([
            ["bad", "A is not first: D comes first"],
            ["bad", "E is not first"],
            ["bad", "A is in paragraph II, before B and E"],
            ["ok", "D, A (II) → B, E (IV–V) → C (VI)"],
            ["bad", "B is not first, D is not last"],
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 7,
      text: 0,
      q: "In the last paragraph of the text:",
      options: [
        "one more question linked to the main theme of the text is discussed.",
        "the argument given in the previous paragraph is expanded.",
        "the argument presented in the previous paragraph is summed up.",
        "a conclusion is presented that rests on the examples discussed in the text.",
        "the main question discussed in the text is assessed critically.",
      ],
      answer: 0,
      topic: "role of the last paragraph",
      steps: [
        {
          pic: paraMap(MAP1, { mark: [5], color: C.green, links: [{ from: 1, to: 5, word: "form" }] }),
          say: "Paragraph VI brings in a new question: one form of collective memory.",
        },
        {
          quote: { para: 5, mark: "Within collective memory Halbwachs distinguishes various forms of memory" },
          say: "Same theme (collective memory), new question: family memory.",
        },
        {
          pic: V([
            ["ok", "a new question within the same theme"],
            ["bad", "V is “never alone”; VI does not continue it"],
            ["bad", "not a summary, a new idea"],
            ["bad", "not a conclusion, a description of a new form"],
            ["bad", "not a critique: it only describes"],
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 8,
      text: 1,
      q: "What is the author's main aim?",
      options: [
        "To introduce the translator's aims and tasks when making a literary translation.",
        "Against a review of the difficulties of literary translation, to show the advantage of the free method over the word-for-word method.",
        "To argue that because of linguistic difficulties it is very hard to produce a literary translation.",
        "To argue that in literary translation it is impossible to keep the sound of the original language.",
        "To introduce the formal equivalence and dynamic equivalence types of literary translation.",
      ],
      answer: 1,
      topic: "main aim",
      steps: [
        {
          pic: paraMap(MAP2, { mark: [0, 1, 2, 3, 4, 5, 6], links: [{ from: 0, to: 6, word: "choice" }, { from: 3, to: 6, word: "difficulties" }] }),
          say: "I: two methods; II–VI: difficulties; VII: conclusion, the free method.",
        },
        {
          quote: { para: 6, mark: "the translator should lean more towards the free method of translation" },
          say: "The text heads here: given the difficulties, the free method is better.",
        },
        {
          pic: V([
            ["bad", "too general: the conclusion (choosing a method) is missing"],
            ["ok", "difficulties + the advantage of the free method"],
            ["bad", "the difficulty is the means, not the aim"],
            ["bad", "only paragraph VI"],
            ["bad", "only paragraph I"],
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 9,
      text: 1,
      q: "Cicero wrote of his own Latin translations of Greek speeches:\n“I translated not as a translator but as an orator. I kept the thought and the order of thoughts... In choosing words I was guided by the demands of our language. I tried to bring back the whole thought and the force of the words.”\n\nAccording to the text, we can say that Cicero:",
      options: [
        "focused in his translations on the structural features of the Greek language.",
        "preferred the word-for-word method to the free method of translation.",
        "used the dynamic equivalence type of translation when translating the Greek speeches.",
        "took into account the advantage of Greek over his native Latin when translating.",
        "as an orator, failed to cope with the tasks set before a translator.",
      ],
      answer: 2,
      topic: "fitting an example",
      steps: [
        {
          pic: table(
            ["", "word for word", "free"],
            [
              ["name", "formal", "dynamic"],
              ["what it keeps", "the original's form", "the thought, essence"],
              ["whose words", "the original's", "the target language's"],
              ["Cicero", "✗", "✓ thought + our language"],
            ],
            { mark: (r) => (r === 3 ? C.green : undefined), colW: 180 },
          ),
          say: "Cicero keeps the thought and picks words by his own language: that is free, dynamic translation.",
        },
        {
          quote: { para: 0, mark: "The second is free, adapted or “dynamic equivalence” translation" },
          say: "The text calls free translation the “dynamic equivalence” type.",
        },
        {
          pic: V([
            ["bad", "the reverse: “the demands of our language”"],
            ["bad", "the opposite: the thought, not the words"],
            ["ok", "thought + target-language words = dynamic"],
            ["bad", "the quote does not compare the languages"],
            ["bad", "not an assessment: he describes his method"],
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 10,
      text: 1,
      q: "Of the types of potential equivalent Koller distinguishes, which one is the Georgian word “mravalzhamieri” (a wish for many long years), which has no equivalent in English, an example of?",
      options: ["one-to-one correspondence", "one-to-many correspondence", "many-to-one correspondence", "one-to-zero correspondence", "an unambiguous equivalent"],
      answer: 3,
      topic: "fitting a concept",
      steps: [
        {
          pic: table(
            ["Koller's type", "example"],
            [
              ["1. one-to-one", "proper name, number"],
              ["2. one-to-many", "Tante → maternal, paternal aunt…"],
              ["3. many-to-one", "spela, leka → play"],
              ["4. one-to-zero", "mravalzhamieri → ?"],
            ],
            { mark: (r) => (r === 3 ? C.green : undefined), colW: 250 },
          ),
          say: "“Mravalzhamieri” has no counterpart in English: one word, zero.",
        },
        {
          quote: { para: 2, mark: "One-to-zero correspondence, which has no counterpart in the other language" },
          say: "That is exactly type 4.",
        },
        {
          pic: V([
            ["bad", "one-to-one: a counterpart exists"],
            ["bad", "one-to-many: several counterparts"],
            ["bad", "many-to-one: several words → one"],
            ["ok", "no counterpart exists"],
            ["bad", "unambiguous = one-to-one"],
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 11,
      text: 1,
      q: "According to the text, which idea would the following example illustrate?\n\nThe proper names Iamze and Vepkhia stir different associations in Georgian-speaking and foreign readers.",
      options: [
        "Even with “unambiguous equivalents” the absolute meaning of a word does not equal the absolute meaning of the same word in another language.",
        "With “unambiguous equivalents” the absolute meaning of a word fully matches the meaning of the same word in another language.",
        "Both proper names are examples of “one-to-many correspondence”, whose translation depends on context.",
        "Both proper names are examples of “one-to-one correspondence”, whose translation does not depend on context.",
        "In literary translation proper names should not be translated into the target language.",
      ],
      answer: 0,
      topic: "fitting an example",
      steps: [
        {
          pic: paraMap(MAP2, { mark: [1] }),
          say: "Proper names are in paragraph II, among the unambiguous equivalents.",
        },
        {
          quote: { para: 1, mark: "These are thought to be mainly proper names" },
          say: "A proper name is an unambiguous equivalent…",
        },
        {
          quote: { para: 1, mark: "But even in this case the absolute meaning of a word does not equal the absolute meaning of the same word in another language" },
          say: "…and still stirs different associations: the meaning does not fully match.",
        },
        {
          pic: V([
            ["ok", "unambiguous, yet the absolute meaning differs"],
            ["bad", "the opposite: “does not equal”"],
            ["bad", "a proper name is unambiguous, not one-to-many"],
            ["bad", "the type is right, but the example is about associations"],
            ["bad", "the text says nothing about such a rule"],
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 12,
      text: 1,
      q: "Which of the following follows from the text?",
      options: [
        "In free translation the sound of the original language can be kept, but the links of meaning between words cannot be conveyed.",
        "To reflect the mood created in the original, it is better to use the free method in literary translation.",
        "The main obstacle to literary translation is the lack of “unambiguous equivalents”.",
        "The advantage of word-for-word translation is that the translator explains unclear passages to the reader in comments.",
        "Even for the best translator it is impossible to reach an effect similar to the original in a translation.",
      ],
      answer: 1,
      topic: "inference from the text",
      steps: [
        {
          pic: paraMap(MAP2, { mark: [5, 6] }),
          say: "Sound is in paragraph VI; mood and the choice of method are in VII.",
        },
        {
          quote: { para: 6, mark: "Reaching this aim is hard or even impossible with word-for-word translation" },
          say: "The same mood does not come out word for word → the free method is better. That is (B).",
        },
        {
          quote: { para: 5, mark: "the translator may use the sound links between words in his native language so skilfully that he creates an effect similar to the original" },
          say: "A skilled translator can reach a similar effect: (E) is wrong.",
        },
        {
          pic: V([
            ["bad", "reversed: meaning is possible, sound is not"],
            ["ok", "VII: for the mood, the free method"],
            ["bad", "“main obstacle”: the text names many difficulties"],
            ["bad", "explaining is forced on him, not an advantage"],
            ["bad", "the opposite: a similar effect is possible (VI)"],
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 13,
      text: 1,
      q: "Which of the following is NOT correct?",
      options: [
        "When translating, the translator has to take into account the context given in the original.",
        "Translation is affected by structural differences between languages.",
        "Different languages divide objectively given reality in different ways.",
        "Some words are hard to translate from one language into another because there is no matching word in the target language.",
        "When translating a literary text, linguists prefer the word-for-word method of translation.",
      ],
      answer: 4,
      topic: "what is not correct",
      steps: [
        {
          pic: paraMap(MAP2, { mark: [1], color: C.red }),
          say: "The linguistic point of view is in paragraph II.",
        },
        {
          quote: { para: 1, mark: "From the point of view of linguistics, translating a literary text “word for word” is practically impossible" },
          say: "For linguistics word-for-word translation is impossible, so they cannot prefer it.",
        },
        {
          pic: V([
            ["bad", "correct: translation depends on context (III)"],
            ["bad", "correct: structural differences (IV)"],
            ["bad", "correct: word for word in III"],
            ["bad", "correct: one-to-zero (III)"],
            ["ok", "not correct: II says the opposite"],
          ]),
          say: "Four are correct, (E) is not. Answer: (E).",
        },
      ],
    },
    {
      n: 14,
      text: 1,
      q: "In the last paragraph of the text:",
      options: [
        "arguments are given to support the reasoning in the previous paragraph.",
        "the main question of the text is discussed critically.",
        "examples are given to illustrate the question raised in the previous paragraph.",
        "a conclusion is presented about the main question of the text.",
        "one more new question linked to the main theme of the text is discussed.",
      ],
      answer: 3,
      topic: "role of the last paragraph",
      steps: [
        {
          pic: paraMap(MAP2, { mark: [6], color: C.green, links: [{ from: 0, to: 6, word: "which?" }] }),
          say: "Paragraph I asks a question (which method?), and VII answers it.",
        },
        {
          quote: { para: 6, mark: "That is exactly why, when translating a literary work" },
          say: "“That is exactly why” marks a conclusion.",
        },
        {
          pic: V([
            ["bad", "it does not support VI, it concludes the whole text"],
            ["bad", "not a critique"],
            ["bad", "not examples"],
            ["ok", "“That is exactly why” → choosing a method"],
            ["bad", "not a new question: it returns to I's choice"],
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 15,
      text: 2,
      q: "What is the author's main aim?",
      options: [
        "Against a review of Vygotsky's theory of cognitive development, to bring out the question of the relation between language and thought in psychology.",
        "To introduce the different approaches in psychology to the relation between language and thought.",
        "To bring out the role of culture and social interaction in Vygotsky's theory of cognitive development.",
        "To analyse the stages of a child's language development according to Vygotsky's theory of cognitive development.",
        "To introduce Vygotsky's views on a child's cognitive development and the process of learning.",
      ],
      answer: 4,
      topic: "main aim",
      steps: [
        {
          pic: paraMap(MAP3, { mark: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], links: [{ from: 0, to: 7, word: "development" }, { from: 8, to: 9, word: "learning" }] }),
          say: "¶1–¶8: the child's cognitive development; ¶9–¶10: learning. Both are Vygotsky's views.",
        },
        {
          quote: { para: 8, mark: "Vygotsky pays special attention to the process of learning" },
          say: "The second part of the text is about learning: the aim must cover both parts.",
        },
        {
          pic: V([
            ["bad", "language–thought is only a part; learning is missing"],
            ["bad", "only ¶2–¶3"],
            ["bad", "culture is only mentioned"],
            ["bad", "only ¶5–¶8; learning is missing"],
            ["ok", "development + learning: the whole text"],
          ]),
          say: "Answer: (E).",
        },
      ],
    },
    {
      n: 16,
      text: 2,
      q: "Of the views on language and thought, which does Vygotsky share?\n\nI. Thought is the same as internalised speech.\nII. Language fully determines thought.\nIII. Language and thought are independent of each other, yet influence each other closely.\nIV. Language and thought are largely independent processes.",
      options: ["Only I.", "Only I and II.", "Only II.", "Only III.", "Only IV."],
      answer: 3,
      topic: "whose view",
      steps: [
        {
          pic: converge(),
          say: "Vygotsky's picture: apart at first, then they draw closer and cross.",
        },
        {
          quote: {
            para: 3,
            mark: "at the early stage of a child's development language and thought are independent of each other, but as linguistic competence grows, under the influence of culture and social interaction, they draw closer and closer to each other",
          },
          say: "Independent + drawing closer through influence: that is statement III.",
        },
        {
          pic: V(
            [
              ["bad", "the behaviourists' view (¶2)"],
              ["bad", "Sapir and Whorf's view (¶2)"],
              ["ok", "independent, but they draw closer"],
              ["bad", "only half: drawing closer is missing"],
            ],
            ["I", "II", "III", "IV"],
          ),
          say: "Only III. Answer: (D).",
        },
      ],
    },
    {
      n: 17,
      text: 2,
      q: "Two 7-year-old pupils of average progress and ability can solve, on their own, tasks of about the same difficulty. With the teacher's help, one of them can master tasks meant for nine-year-olds, and the other tasks meant for eight-year-olds.\n\nThis example suggests that:",
      options: [
        "these pupils have different zones of actual and proximal development.",
        "the first pupil's zone of proximal development is wider than the second pupil's.",
        "the second pupil's potential for development is greater than the first pupil's.",
        "these pupils have the same zones of actual and proximal development.",
        "these pupils have the same zone of proximal development but different zones of actual development.",
      ],
      answer: 1,
      topic: "fitting an example",
      steps: [
        {
          pic: bars([
            { name: "first", parts: [{ size: 7, label: "alone: age-7 level", color: C.blue }, { size: 2, label: "9 y.", color: C.green }] },
            { name: "second", parts: [{ size: 7, label: "alone: age-7 level", color: C.blue }, { size: 1, label: "8 y.", color: C.orange }] },
          ]),
          say: "Blue = zone of actual development (the same). Coloured = proximal zone: the first one's is wider.",
        },
        {
          quote: { para: 8, mark: "The zone of proximal development is the range of tasks and assignments that the child can solve with the help of peers or a teacher" },
          say: "The level reached with help is the proximal zone: up to age 9 for the first, age 8 for the second.",
        },
        {
          pic: V([
            ["bad", "the actual zone is the same"],
            ["ok", "9 y. > 8 y.: it is wider"],
            ["bad", "reversed: the first has more potential"],
            ["bad", "the proximal zone differs"],
            ["bad", "reversed: the proximal differs, the actual is the same"],
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 18,
      text: 2,
      q: "According to the text, which of the following is NOT correct?",
      options: [
        "At the early stage of a child's development thought and language are independent of each other.",
        "The aim of egocentric speech is to control both one's own and other people's behaviour.",
        "At the first stage of a child's development language is a means of socialising with the surroundings, and later it also becomes a means of thinking.",
        "An infant's interaction with the surroundings is non-verbal, and with development thought and language draw closer.",
        "The change in the quality of thought (picking out essential properties, categorising, abstracting) is linked to the stage of inner speech.",
      ],
      answer: 1,
      topic: "what is not correct",
      steps: [
        {
          pic: STAGES(1, C.green),
          say: "Others' behaviour is controlled by stage I speech; one's own by stage II, egocentric speech.",
        },
        {
          quote: { para: 5, mark: "he often talks to himself, as if trying to control his own behaviour" },
          say: "Egocentric speech controls only one's own behaviour; (B) adds other people's.",
        },
        {
          pic: V([
            ["bad", "correct (¶4)"],
            ["ok", "not correct: others' behaviour is stage I"],
            ["bad", "correct: “Thus” (¶8)"],
            ["bad", "correct: cooing, then drawing closer (¶5)"],
            ["bad", "correct (¶7)"],
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 19,
      text: 2,
      q: "What is the essence of the scaffolding principle?",
      options: [
        "The scaffolding principle means the child solving tasks with others' help so that he can soon do the same on his own.",
        "The scaffolding principle is a teaching method in which teachers agree on what a pupil must learn to succeed.",
        "Under the scaffolding principle, the teacher's task is to offer the child only age-appropriate tasks he can master on his own.",
        "The scaffolding principle is an interactive teaching method in which both teachers and parents take part.",
        "Under the scaffolding principle, the child solves tasks in both the actual and the proximal zone only with the help of competent people.",
      ],
      answer: 0,
      topic: "essence of a concept",
      steps: [
        {
          pic: bars([
            {
              parts: [
                { size: 4, label: "alone: actual", color: C.blue },
                { size: 3, label: "with help", color: C.green },
                { size: 3, label: "cannot do", color: C.grey, hatch: true },
              ],
            },
          ]),
          say: "Scaffolding sets tasks from the green zone: with help first, soon on his own.",
        },
        {
          quote: { para: 9, mark: "The aim of teaching is that what the pupil can do with the teacher's help, he soon does himself, on his own" },
          say: "That is almost word for word (A).",
        },
        {
          pic: V([
            ["ok", "with help → soon on his own"],
            ["bad", "the text says nothing about teachers agreeing"],
            ["bad", "the opposite: not too easy either"],
            ["bad", "“interactive method” is not in the text"],
            ["bad", "in the actual zone he solves tasks on his own"],
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 20,
      text: 2,
      q: "Which of the following does NOT follow from the text?",
      options: [
        "According to Vygotsky, social interaction drives language learning and cognitive development.",
        "Vygotsky backed his views with data from experimental research.",
        "According to Vygotsky, the stages of language development are linked to different stages of the development of thought.",
        "According to Vygotsky, the function of speech changes with the stages of cognitive development.",
        "According to Vygotsky, thought and language begin to draw closer after the second stage of the child's language development sets in.",
      ],
      answer: 4,
      topic: "what does not follow",
      steps: [
        {
          pic: STAGES(0, C.green, "social; at the end the first words → drawing closer begins"),
          say: "Drawing closer already begins at stage I, with the first words.",
        },
        {
          quote: { para: 4, mark: "with the appearance of the first words thought and language begin to draw closer" },
          say: "That is stage I (0–2 y.), not after the second: (E) is wrong.",
        },
        {
          pic: V([
            ["bad", "follows: social interaction (¶4, ¶9)"],
            ["bad", "follows: “experiments showed” (¶7)"],
            ["bad", "follows: stages ↔ thought (¶5–¶7)"],
            ["bad", "follows: “Thus” (¶8)"],
            ["ok", "does not follow: drawing closer begins at stage I"],
          ]),
          say: "Answer: (E).",
        },
      ],
    },
    {
      n: 21,
      text: 2,
      q: "In the last paragraph of the text:",
      options: [
        "a new topic linked to the question raised in the previous paragraph is discussed.",
        "the main question discussed in the text is summed up.",
        "an assessment of the main question discussed in the text is given.",
        "examples are given on the question raised in the previous paragraph.",
        "arguments are given to prove the point raised in the previous paragraph.",
      ],
      answer: 0,
      topic: "role of the last paragraph",
      steps: [
        {
          pic: paraMap(MAP3, { mark: [8, 9], color: C.green, links: [{ from: 8, to: 9, word: "zones → scaffold" }] }),
          say: "¶9 describes the zones; ¶10 builds a new topic on them: the scaffolding principle.",
        },
        {
          quote: { para: 9, mark: "The method of choosing tasks for children that helps develop the child's potential is called the scaffolding principle" },
          say: "A new concept, scaffolding, linked to the zones.",
        },
        {
          pic: V([
            ["ok", "a new topic (scaffolding), linked to the zones"],
            ["bad", "the summary is in ¶8, not here"],
            ["bad", "not an assessment"],
            ["bad", "the example (a three-year-old) is in ¶9"],
            ["bad", "not a proof, a new concept"],
          ]),
          say: "Answer: (A).",
        },
      ],
    },
  ],
};
