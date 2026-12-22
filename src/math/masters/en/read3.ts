// Zeno's own practice paper in the format of the NAEC master's exam, reading comprehension, variant III (21 items on 3 texts, 1 h 15 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import { C, LETTERS_EN as LETTERS, LH, linesOf, pale, paraMap, svgOf, table, txt, verdicts, type Paper, type Passage } from "../kit";

// ---------- local pictures ----------

type Link = { text: string; color?: string };
/** Rows of boxes read left to right, an arrow between neighbours: a chain of events or causes. */
function chain(rows: Link[][], w = 580): RenderedSvg {
  const gap = 28;
  let y = 4;
  let body = "";
  for (const row of rows) {
    const bw = (w - 8 - gap * (row.length - 1)) / row.length;
    const ls = row.map((b) => linesOf(b.text, bw));
    const h = 16 + Math.max(...ls.map((l) => l.length)) * LH;
    row.forEach((b, k) => {
      const x = 4 + k * (bw + gap);
      const color = b.color ?? C.blue;
      body += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="8" fill="${pale(color)}" stroke="${color}" stroke-width="2"/>`;
      ls[k].forEach((l, j) => (body += txt(x + bw / 2, y + (h - ls[k].length * LH) / 2 + LH / 2 + j * LH, l, C.ink, 13, "middle", 500)));
      if (k) body += arrow(x - gap + 3, y + h / 2, x - 3, y + h / 2, C.grey, 2);
    });
    y += h + 12;
  }
  return svgOf(w, y - 8, body);
}

/** The options as verdict rows, the key green and the rest red. */
const pick = (key: number, why: string[]) => verdicts(why.map((text, i) => ({ l: LETTERS[i], text, tone: i === key ? "ok" : "bad" })));

// What each paragraph does, a few words each, for the passage maps.
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const G1 = [
  "Silent reading is the norm today, but a late development",
  "Antiquity: continuous script, reading aloud",
  "Augustine is surprised that Ambrose reads silently",
  "“Almost unknown” is exaggerated: possible, but not the norm",
  "Middle Ages: spaces between words → reading gets easier",
  "Reader face to face with the text: independent thought",
  "Reading aloud did not vanish: two forms, two purposes",
].map((gist, i) => ({ label: ROMAN[i], gist }));

const G2 = [
  "Ebbinghaus: nonsense syllables, experiments on himself",
  "Forgetting curve; repetition spread out over time",
  "The effect is solid but rarely used in practice",
  "What is learned “in one night” fades fast; effort helps",
  "Testing effect: recall beats rereading (after days)",
  "Why we pick the weaker method: illusion of familiarity",
  "Our own feeling is an unreliable guide",
  "Tips: spread out, recall; mistakes are part of learning",
].map((gist, i) => ({ label: ROMAN[i], gist }));

const G3 = [
  "Hardin: open pasture, “tragedy of the commons”",
  "Two recipes: the state or private property",
  "Ostrom: field studies, communities manage the resource",
  "Hardin's hidden assumption: herders do not talk",
  "A community can fail too; the question is: under what conditions",
  "Signs of success: boundaries, rules, monitors, penalties, disputes",
  "Increasing penalties: why not harsh from the start",
  "Conclusion: the danger is real, but not fate",
].map((gist, i) => ({ label: `¶${i + 1}`, gist }));

const map1 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G1, { mark, ...o });
const map2 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G2, { mark, ...o });
const map3 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G3, { mark, ...o });

const TEXTS: Passage[] = [
  {
    title: "Text No. 1",
    paras: [
      "I. Today, reading a book is, as a rule, a silent and solitary activity: the reader's eyes follow the lines, the lips do not move, and the people nearby are not disturbed. This habit seems so natural to us that we rarely ask whether it was always so. Yet historians of reading remind us that silent reading, as a universal norm, is a relatively late development and has come a long way.",
      "II. In the ancient world a text was often made to be read aloud. Greek and Latin manuscripts were, as a rule, written in so-called continuous script: there were no spaces between words, and punctuation marks were rarely used. In such a text the reader had to separate the words from one another on their own, and pronouncing them aloud and slowly made this much easier. Besides, a text was often read by one person and listened to by many: books were expensive and rare, and few people could read and write.",
      "III. To illustrate this, scholars often cite a well-known episode from St Augustine's Confessions. Augustine describes how Ambrose, the bishop of Milan, read: his eyes ran over the pages and his mind grasped the sense, but his voice and tongue were silent. This seemed so unusual to Augustine that he even began to look for an explanation: perhaps the bishop was sparing his voice, or did not want his listeners to ask questions about the obscure passages of the text.",
      "IV. From this episode some scholars concluded that in antiquity silent reading was almost unknown. Today this conclusion is considered exaggerated. Surviving sources show that educated people also read silently when they needed to, for example, letters. In the view of some scholars, what surprised Augustine was not silent reading itself but the fact that Ambrose always read this way, even when listeners were sitting around him. Thus, in the ancient world silent reading was possible, but it was not considered the norm.",
      "V. The situation changed in the Middle Ages, and this change is largely tied to a transformation of writing itself. In the early Middle Ages, Irish and English scribes, for whom Latin was not their native language, began to leave spaces between words. They found it especially hard to make out continuous text written in a foreign language, while a space set each word apart for the eye by itself. This innovation, which in later centuries spread to other parts of Europe as well, made reading much easier and faster: the reader no longer needed to “try out” the words aloud.",
      "VI. Silent reading changed not only the technique of reading but also the reader's attitude to the text. Reading aloud was a public activity: the text was heard in front of a group, and in a way the group also controlled how it was understood. The silent reader, by contrast, was left face to face with the text. They could pause over what they had read, read it again, make their own notes, and even read books they could not have read in public. In this way, silent reading made more room for individual, independent thinking.",
      "VII. Yet reading aloud did not disappear from history. In monasteries, texts were still read aloud at common meals; in families, people read books to each other in the evenings; and poetry, which is built on sound and rhythm, in many people's view still reveals its full richness only when it is read aloud. These two forms of reading do not replace each other but serve different purposes: silent reading serves solitary reflection, and reading aloud serves sharing.",
    ],
  },
  {
    title: "Text No. 2",
    paras: [
      "I. In the 1880s the German psychologist Hermann Ebbinghaus studied memory by experimenting on himself. He memorised lists of nonsense syllables, that is, combinations of sounds that had no meaning at all, so that prior knowledge would not influence memorisation. Then, after various intervals of time, he checked how much was left in his memory.",
      "II. Ebbinghaus's experiments showed that forgetting does not proceed evenly: a large part of what has been learned is lost in the very first hours and days, and after that the rate of forgetting gradually slows down. This regularity is called the “forgetting curve”. Ebbinghaus also noticed that if he repeated the same material several times, spread out over time, it stayed in memory longer than when he did the same number of repetitions in one sitting, one after another.",
      "III. This second observation, known today as the “spacing effect”, is one of the most firmly established findings in psychology: since then it has been replicated in many studies, with people of different ages and with different kinds of material. Even so, this knowledge is rarely used in everyday learning. Many students still “cram” the material the night before an exam and are even pleased with the result, because the next day, at the exam, they really do remember it.",
      "IV. The difference between these two ways of learning shows when we need the knowledge a long time later. Material “crammed” in one night is quickly wiped from memory, while what is learned spread out over time stays much longer. It seems that each new repetition gives the most benefit when the material is already a little forgotten and recalling it takes some effort.",
      "V. The importance of the effort of recall is confirmed by one more phenomenon, called the “testing effect”. In studies, one group was asked to reread the material several times, and the other, after reading it once, to close the book and recall what they had remembered. When tested soon afterwards, the first group sometimes did better, but a few days later the second group, as a rule, had the better result. So a test is a means not only of measuring knowledge but also of strengthening it.",
      "VI. Why, then, do people choose less effective ways of learning? One explanation is the “illusion of familiarity”. When material is reread many times, the text becomes more and more familiar, and the reader feels that they already know it. But familiarity is not knowledge: recognising a text when it lies in front of us is quite different from recalling it when the book is closed. Recall, on the other hand, is hard and comes with mistakes, so the learner feels that this kind of learning gives less.",
      "VII. Thus, when we learn, our own sense of how well we are learning is often an unreliable guide. The methods that feel easy and productive while we learn often leave us with knowledge that soon fades, while what demands effort and causes mistakes gives a more lasting result.",
      "VIII. A few simple tips for learning follow from these findings. Instead of sitting down to one topic all at once for a long time, it is better to split study into several short sessions and return to old material from time to time. Instead of rereading, it is better to close the book and try to explain what we have read in our own words or to answer questions. And a mistake we make while recalling in this way is not a sign of failure but part of learning.",
    ],
  },
  {
    title: "Text No. 3",
    paras: [
      "In 1968 the American ecologist Garrett Hardin published an article, “The Tragedy of the Commons”, which soon became one of the most often cited works. Hardin asks us to picture a pasture that is open to everyone. For each herder it pays to put one more cow on the pasture: he gets the whole benefit himself, while the harm, the worn-out grass, is shared by all the herders together. Because every herder thinks this way, the number of cows grows until the pasture is finally destroyed.",
      "Hardin's conclusion was pessimistic: a common resource that everyone uses and no one looks after is doomed. Followers of this argument named mainly two ways out: either the state must take over the management of the resource and impose strict limits, or the resource must be divided into parts and turned into private property, so that each owner sees it as in their own interest to protect their share. For decades these two recipes were seen as almost the only options in debates on managing natural resources.",
      "The American political scientist Elinor Ostrom looked at this argument with doubt. Her argument was empirical, not theoretical: she and her colleagues studied communities in different parts of the world that for centuries had used common pastures, forests, fishing grounds and irrigation systems without exhausting these resources. The Alpine pastures of mountain villages in Switzerland, the irrigation canals of Spain and the common forests of Japanese villages were neither run by the state nor held as private property: they were managed by their users themselves. In 2009 Ostrom was awarded the Nobel Prize in Economics for this research.",
      "In Ostrom's view, the weakness of Hardin's model lay in one hidden assumption: the herders do not talk to each other. On Hardin's pasture each herder makes decisions alone, and reaching an agreement with the others is beyond his reach. In real communities, however, people know each other, meet, argue and set shared rules. Where such communication is possible, the “tragedy” is no longer inevitable.",
      "Ostrom did not claim, however, that a community always manages a common resource successfully. She also described cases where self-government failed and the resource was exhausted. The question, in her view, is not who should manage the resource (the state, a private owner or the community) but under what conditions people manage to cooperate.",
      "By comparing the successful cases, Ostrom picked out several common features. It is clearly defined who has the right to use the resource and where the resource's boundaries lie. The rules are set by the users themselves and changed as needed, so they fit local conditions. Compliance with the rules is checked by monitors who are themselves among the users or are accountable to them. Penalties for a rule-breaker increase gradually: the first time, he may get a small fine or simply a reprimand, and if he does it again, a harsher measure. And there are cheap and accessible ways to settle disputes.",
      "Of these features, gradually increasing penalties deserve special attention. At first sight it would seem more effective to punish every breach harshly from the start. But in a community where people live together for years, a first breach is often the result of chance or hardship. A small penalty warns the rule-breaker and at the same time does not destroy the relationship, while it assures the other members of the community that the rules really work and that they are not the only ones keeping them.",
      "Ostrom's research did not deny that the danger of a common resource being exhausted is real. She denied only that this danger is fate. The tragedy that Hardin considered inevitable happens, in Ostrom's view, when people have no means of reaching agreement with each other, or when the rules they have made are replaced from outside by other rules that ignore local conditions. That is why the best way to manage a common resource is sometimes not to find a new, outside manager but to recognise and support the order its users have already created.",
    ],
  },
];

export const READ3: Paper = {
  id: "read3",
  kind: "read",
  variant: 3,
  own: true,
  minutes: 75,
  texts: TEXTS,
  items: [
    // ---------- Text No. 1 ----------
    {
      n: 1,
      text: 0,
      q: "What is the author's main purpose?",
      options: [
        "To prove that silent reading was completely unknown in the ancient world.",
        "To show that silent reading is a more perfect form than reading aloud.",
        "To review how silent reading became the norm and what this change altered in the relationship between reader and text.",
        "To describe the meeting of Augustine and Ambrose and what it meant to Augustine.",
        "To analyse the working methods of medieval Irish and English scribes.",
      ],
      answer: 2,
      topic: "Main purpose",
      steps: [
        {
          pic: map1([0, 1, 2, 3, 4, 5, 6], { links: [{ from: 1, to: 4, word: "change" }, { from: 4, to: 5, word: "result" }] }),
          say: "I states the topic; II–V tell how silent reading became the norm; VI–VII, what that changed.",
        },
        {
          say: "The very first paragraph says what the text is about: the “long way” of silent reading.",
          quote: { para: 0, mark: "silent reading, as a universal norm, is a relatively late development and has come a long way" },
        },
        {
          pic: pick(2, [
            "The opposite: IV says “was possible”",
            "VII: two forms, two purposes; neither is “better”",
            "The way to the norm (II–V) + the result (VI–VII)",
            "Only paragraph III",
            "Only paragraph V",
          ]),
          say: "The purpose must cover the whole text. Answer: (C).",
        },
      ],
    },
    {
      n: 2,
      text: 0,
      q: "In the context of the last sentence of paragraph V, what does it mean that the reader no longer needed to “try out” the words aloud?",
      options: [
        "The reader no longer needed to judge whether a word was worth reading.",
        "The reader no longer needed to learn the words by heart.",
        "The reader no longer needed to correct the scribe's mistakes.",
        "The reader no longer needed to read the text aloud to a group of listeners.",
        "The reader no longer needed to pronounce the words to work out where each word began and ended.",
      ],
      answer: 4,
      topic: "Meaning of a word",
      steps: [
        {
          pic: chain([
            [
              { text: "Continuous text: no visible boundary", color: C.red },
              { text: "Saying it aloud, slowly: we “try out” where a word ends", color: C.orange },
              { text: "A space: the eye sees the boundary", color: C.green },
            ],
          ]),
          say: "Here “try out” means testing by saying aloud: where is the word's boundary?",
        },
        {
          pic: map1([1, 4]),
          say: "Paragraph II says what the reader needed to say words aloud for.",
          quote: { para: 1, mark: "the reader had to separate the words from one another on their own, and pronouncing them aloud and slowly made this much easier" },
        },
        {
          say: "In paragraph V the space took over exactly this job, so “trying out” was no longer needed.",
          quote: { para: 4, mark: "a space set each word apart for the eye by itself" },
        },
        {
          pic: pick(4, [
            "The text says nothing about a word's “worth”",
            "Learning by heart is not in the text",
            "Scribes' mistakes are not in the text",
            "Listeners are in II, but V is about spaces",
            "A space shows the boundary: no need to say it aloud",
          ]),
          say: "Answer: (E).",
        },
      ],
    },
    {
      n: 3,
      text: 0,
      q: "How does the author judge the view that silent reading was almost unknown in antiquity?",
      options: [
        "Fully shares it and supports it with the Augustine episode.",
        "Believes that in antiquity silent reading was more widespread than reading aloud.",
        "Does not judge it and only reports other scholars' opinions.",
        "Considers it exaggerated: silent reading was possible, but it was not considered the norm.",
        "Thinks that Augustine spread this view on purpose.",
      ],
      answer: 3,
      topic: "Author's attitude",
      steps: [
        {
          pic: map1([2, 3], { links: [{ from: 2, to: 3, word: "conclusion?" }] }),
          say: "From the episode in paragraph III some scholars draw a conclusion; IV judges that conclusion.",
        },
        {
          say: "The author calls the conclusion exaggerated and brings evidence against it: letters were also read silently.",
          quote: { para: 3, mark: "Today this conclusion is considered exaggerated" },
        },
        {
          pic: chain([
            [
              { text: "“Was almost unknown”", color: C.red },
              { text: "Sources: letters were also read silently", color: C.grey },
              { text: "Possible, but not the norm", color: C.green },
            ],
          ]),
          say: "“Thus” brings the author's own conclusion: a moderate one, in the middle.",
          quote: { para: 3, mark: "Thus, in the ancient world silent reading was possible, but it was not considered the norm" },
        },
        {
          pic: pick(3, [
            "The opposite: “considered exaggerated”",
            "Goes too far: “not considered the norm”",
            "The author draws the conclusion: “Thus…”",
            "The last sentence of paragraph IV",
            "The text says nothing about Augustine's intentions",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 4,
      text: 0,
      q: "Which paragraph of the text would the following example fit?\nChildren who are just learning to read often move their lips or read in a whisper, especially when they come across a long, unfamiliar word: saying it aloud helps them recognise the word.",
      options: ["I", "II", "IV", "VI", "VII"],
      answer: 1,
      topic: "Fitting an example",
      steps: [
        {
          pic: chain([
            [
              { text: "The text is hard to make out", color: C.red },
              { text: "Saying it aloud, slowly", color: C.orange },
              { text: "The word is recognised", color: C.green },
            ],
          ]),
          say: "The point of the example: when a word is hard to make out, saying it aloud helps.",
        },
        {
          pic: map1([0, 1, 3, 5, 6], { color: C.orange }),
          say: "Of the candidates, only II describes this mechanism.",
          quote: { para: 1, mark: "pronouncing them aloud and slowly made this much easier" },
        },
        {
          pic: pick(1, [
            "I is about silent reading today",
            "Saying words aloud makes separating them easier",
            "IV is about whether silent reading was possible",
            "VI is about what silent reading led to",
            "VII mentions reading aloud for sharing",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 5,
      text: 0,
      q: "Which of the following follows from the text?",
      options: [
        "A change in the outward form of writing can change the way people read.",
        "Irish scribes left spaces between words for the sake of beauty.",
        "After silent reading spread, reading aloud survived only in monasteries.",
        "In antiquity people read aloud because silent reading was forbidden.",
        "Ambrose read silently because he was sparing his voice.",
      ],
      answer: 0,
      topic: "Inference from the text",
      steps: [
        {
          pic: map1([4], { color: C.green }),
          say: "Paragraph V ties the change in reading to a change in writing: spaces made reading easy.",
          quote: { para: 4, mark: "this change is largely tied to a transformation of writing itself" },
        },
        {
          pic: map1([2], { color: C.red }),
          say: "(E) is Augustine's guess (“perhaps”), not an established cause.",
          quote: { para: 2, mark: "perhaps the bishop was sparing his voice" },
        },
        {
          pic: pick(0, [
            "V: spaces → reading easy and fast",
            "The reason is different: foreign-language text was hard for them",
            "“Only”: in families and in poetry too (VII)",
            "The text says nothing about a ban",
            "This is only Augustine's guess",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 6,
      text: 0,
      q: "In what order are the following topics discussed in the text?\n\nA. The effect of silent reading on independent thinking.\nB. Continuous script.\nC. The arrival of spaces between words.\nD. Ambrose's manner of reading.\nE. The different purposes of the two forms of reading.",
      options: ["D, B, C, A, E.", "B, C, D, A, E.", "B, D, C, A, E.", "B, D, A, C, E.", "D, B, A, E, C."],
      answer: 2,
      topic: "Order",
      steps: [
        {
          pic: paraMap(
            [
              { label: "I", gist: "— (introduction)" },
              { label: "II", gist: "B: continuous script" },
              { label: "III", gist: "D: Ambrose reads silently" },
              { label: "IV", gist: "— (silent reading in antiquity)" },
              { label: "V", gist: "C: spaces between words" },
              { label: "VI", gist: "A: independent thinking" },
              { label: "VII", gist: "E: two forms, two purposes" },
            ],
            { mark: [1, 2, 4, 5, 6] },
          ),
          say: "We wrote a letter beside each paragraph and read them top to bottom: B, D, C, A, E.",
        },
        {
          say: "Continuous script (B) is in paragraph II, before Ambrose (D, III): so B comes first.",
          quote: { para: 1, mark: "written in so-called continuous script" },
        },
        {
          pic: pick(2, [
            "D is not first: B (II) comes earlier",
            "C (V) does not come before D (III)",
            "B (II) → D (III) → C (V) → A (VI) → E (VII)",
            "A (VI) does not come before C (V)",
            "D is not first, C is not last",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 7,
      text: 0,
      q: "In the last paragraph of the text:",
      options: [
        "the importance of the Augustine episode for the history of reading is summed up.",
        "the view on the importance of silent reading stated in the previous paragraph is rejected.",
        "a new argument in favour of the superiority of silent reading is given.",
        "it is made clear that the spread of silent reading did not make reading aloud disappear and that each form of reading has its own purpose.",
        "it is described how silent reading replaced reading aloud in every area of life.",
      ],
      answer: 3,
      topic: "Role of the last paragraph",
      steps: [
        {
          pic: map1([5, 6], { links: [{ from: 5, to: 6, word: "“Yet”" }] }),
          say: "VI is about what silent reading led to; VII opens with “Yet” and refines the story: reading aloud stayed too.",
          quote: { para: 6, mark: "Yet reading aloud did not disappear from history" },
        },
        {
          say: "The last sentence gives each form its own place: neither replaces the other.",
          quote: { para: 6, mark: "These two forms of reading do not replace each other but serve different purposes" },
        },
        {
          pic: pick(3, [
            "Augustine is in III–IV, not in VII",
            "It does not reject VI: it does not dispute its result",
            "No superiority: two purposes",
            "“Did not disappear” + “serve different purposes”",
            "The opposite: “do not replace each other”",
          ]),
          say: "Answer: (D).",
        },
      ],
    },

    // ---------- Text No. 2 ----------
    {
      n: 8,
      text: 1,
      q: "What is the author's main purpose?",
      options: [
        "To describe the life and scientific work of Hermann Ebbinghaus.",
        "To show, on the basis of memory research, that effortful learning spread out over time gives more lasting knowledge than what feels easy.",
        "To argue that preparing for an exam is completely useless.",
        "To prove that a test is the only reliable means of measuring knowledge.",
        "To compare the views of different schools of psychology on forgetting.",
      ],
      answer: 1,
      topic: "Main purpose",
      steps: [
        {
          pic: map2([0, 1, 2, 3, 4, 5, 6, 7], { links: [{ from: 1, to: 3, word: "spacing" }, { from: 4, to: 6, word: "effort" }] }),
          say: "I–IV: spaced repetition; V–VI: recall and the illusion; VII sums up, VIII gives tips.",
        },
        {
          say: "Paragraph VII puts the point of the text in one sentence.",
          quote: { para: 6, mark: "what demands effort and causes mistakes gives a more lasting result" },
        },
        {
          pic: pick(1, [
            "Ebbinghaus is only in I–II, and not his life",
            "The whole text: research → conclusion (VII) → tips (VIII)",
            "Too strong: “completely useless”",
            "Not “the only” one; V: a test strengthens",
            "No comparison of schools in the text",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 9,
      text: 1,
      q: "Which paragraph of the text would the following example fit?\nA student learns foreign words with flashcards: the word is written on one side of the card and its translation on the other. She first reads the word, tries to recall the translation herself, and only then turns the card over. A week later she recalls the words better than her friend, who spent the same time rereading the list of words several times.",
      options: ["I", "II", "III", "V", "VII"],
      answer: 3,
      topic: "Fitting an example",
      steps: [
        {
          pic: table(
            ["", "Student", "Friend"],
            [
              ["What they do", "Recalls, then checks", "Rereads"],
              ["A week later", "Remembers better", "Remembers worse"],
            ],
            { colW: 180, mark: (r) => (r === 1 ? C.green : undefined) },
          ),
          say: "The example has two methods: recall and rereading. Recall wins a few days later.",
        },
        {
          pic: map2([0, 1, 2, 4, 6], { color: C.orange }),
          say: "Paragraph V describes exactly this comparison: the testing effect.",
          quote: { para: 4, mark: "a few days later the second group, as a rule, had the better result" },
        },
        {
          pic: pick(3, [
            "I is about Ebbinghaus's method",
            "II is about the forgetting curve and spacing",
            "III is about the effect being rarely used in practice",
            "Recall vs rereading, after some days",
            "VII is a general conclusion about our own feeling",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 10,
      text: 1,
      q: "According to the text, the phrase “familiarity is not knowledge” means that:",
      options: [
        "recognising a text when it lies in front of us does not yet mean that we can recall it on our own.",
        "repeating familiar material is unnecessary when learning.",
        "the content of a text read many times is, as a rule, remembered wrongly.",
        "knowledge is created only when learning completely unfamiliar material.",
        "rereading many times makes the material less familiar.",
      ],
      answer: 0,
      topic: "Meaning of a phrase",
      steps: [
        {
          pic: chain([
            [
              { text: "Book open: we recognise the text", color: C.orange },
              { text: "≠", color: C.grey },
              { text: "Book closed: we recall the text", color: C.green },
            ],
          ]),
          say: "Two different things: recognising it in front of us and recalling it from memory.",
        },
        {
          pic: map2([5]),
          say: "Paragraph VI explains the phrase right away, after the colon.",
          quote: { para: 5, mark: "recognising a text when it lies in front of us is quite different from recalling it when the book is closed" },
        },
        {
          pic: pick(0, [
            "Recognising ≠ recalling (VI)",
            "VIII: return to old material from time to time",
            "The text says nothing about remembering wrongly",
            "“Only”: the text says nothing like this",
            "The opposite: “becomes more and more familiar”",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 11,
      text: 1,
      q: "According to the text, a student who “crams” the material the night before an exam:",
      options: [
        "is sure to do badly in the exam.",
        "will remember the material longer than someone who spreads learning out over time.",
        "spends less effort, so their knowledge is more lasting.",
        "is unhappy with the result, knowing that this method does not work well.",
        "may pass the exam well but soon forget what they learned.",
      ],
      answer: 4,
      topic: "Inference from the text",
      steps: [
        {
          pic: chain([
            [
              { text: "The night before: “crams”", color: C.orange },
              { text: "Next day: remembers it at the exam", color: C.green },
              { text: "Long after: the material is wiped", color: C.red },
            ],
          ]),
          say: "In the short run this method works; in the long run it does not.",
        },
        {
          pic: map2([2, 3]),
          say: "III: the next day they really do remember it and are even pleased.",
          quote: { para: 2, mark: "are even pleased with the result, because the next day, at the exam, they really do remember it" },
        },
        {
          say: "IV: but what is learned this way fades fast.",
          quote: { para: 3, mark: "Material “crammed” in one night is quickly wiped from memory" },
        },
        {
          pic: pick(4, [
            "“Sure to do badly”: III says they really do remember",
            "The opposite: spaced learning stays longer",
            "The opposite: effort gives lasting results",
            "The opposite: “are even pleased”",
            "III (the exam) + IV (soon wiped)",
          ]),
          say: "Answer: (E).",
        },
      ],
    },
    {
      n: 12,
      text: 1,
      q: "Which of the following statements about the testing effect is correct?",
      options: [
        "Rereading the material always gives a worse result than recalling it.",
        "A test only measures what the learner already knows.",
        "The advantage of recall over rereading shows mostly after a longer time.",
        "Ebbinghaus discovered the testing effect in his experiments.",
        "The less effort recall takes, the more effective it is.",
      ],
      answer: 2,
      topic: "Inference from the text",
      steps: [
        {
          pic: table(
            ["Tested", "Rereading", "Recall"],
            [
              ["Soon after", "Sometimes better", "—"],
              ["After days", "—", "Better, as a rule"],
            ],
            { colW: 170, mark: (r) => (r === 1 ? C.green : undefined) },
          ),
          say: "The study in paragraph V at two moments: recall wins over time.",
        },
        {
          pic: map2([4]),
          say: "Soon after, rereading sometimes wins, so “always” is wrong.",
          quote: { para: 4, mark: "When tested soon afterwards, the first group sometimes did better" },
        },
        {
          pic: pick(2, [
            "“Always”: soon after, rereading sometimes wins",
            "The opposite: “not only … but also of strengthening”",
            "V: after a few days, the second group",
            "Ebbinghaus studied forgetting and spacing",
            "The opposite: effort helps (IV, VII)",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 13,
      text: 1,
      q: "Which of the following does NOT follow from the text?",
      options: [
        "A learner's feeling that they are learning well is always a reliable sign of their knowledge.",
        "Forgetting is fastest in the very first hours and days after learning.",
        "A mistake made while recalling is part of learning.",
        "The spacing effect has been confirmed in people of different ages.",
        "Ebbinghaus used nonsense syllables so that prior knowledge would not influence the result.",
      ],
      answer: 0,
      topic: "What does not follow",
      steps: [
        {
          pic: map2([0, 1, 2, 7]),
          say: "Four options are each backed by a paragraph (I, II, III, VIII). We look for the one the text contradicts.",
        },
        {
          pic: map2([6], { color: C.red }),
          say: "VII says this feeling is often unreliable; (A) says the opposite.",
          quote: { para: 6, mark: "is often an unreliable guide" },
        },
        {
          pic: pick(0, [
            "Does not follow: VII, “an unreliable guide”",
            "Follows: II, the forgetting curve",
            "Follows: VIII, “part of learning”",
            "Follows: III, “people of different ages”",
            "Follows: I, “prior knowledge”",
          ]),
          say: "Here green marks what does not follow from the text. Answer: (A).",
        },
      ],
    },
    {
      n: 14,
      text: 1,
      q: "The purpose of paragraph VI is to:",
      options: [
        "present a new study confirming the testing effect.",
        "reject the results of the study described in paragraph V.",
        "describe how Ebbinghaus measured the rate of forgetting.",
        "set out practical tips for learning.",
        "explain why people choose less effective ways of learning.",
      ],
      answer: 4,
      topic: "Purpose of a paragraph",
      steps: [
        {
          pic: map2([4, 5, 7], { links: [{ from: 4, to: 5, word: "why?" }] }),
          say: "V says recall is better; VI asks: then why do we choose rereading?",
        },
        {
          say: "Paragraph VI opens with a question and answers it itself: the illusion of familiarity.",
          quote: { para: 5, mark: "Why, then, do people choose less effective ways of learning? One explanation is the “illusion of familiarity”" },
        },
        {
          pic: pick(4, [
            "There is no new study in VI",
            "It does not reject V; it explains its result",
            "Ebbinghaus is in I–II",
            "The tips are in VIII",
            "The question “why?” + the answer: an illusion",
          ]),
          say: "Answer: (E).",
        },
      ],
    },

    // ---------- Text No. 3 ----------
    {
      n: 15,
      text: 2,
      q: "What is the author's main purpose?",
      options: [
        "To argue that managing a common resource should always be left to the community alone.",
        "To present Hardin's model and Ostrom's empirical criticism of it, according to which the exhaustion of a common resource is not inevitable.",
        "To describe life in the villages of Switzerland, Spain and Japan.",
        "To prove that state management of a resource is better than private property.",
        "To explain why Elinor Ostrom was awarded the Nobel Prize.",
      ],
      answer: 1,
      topic: "Main purpose",
      steps: [
        {
          pic: map3([0, 1], { links: [{ from: 1, to: 2, word: "doubt" }] }),
          say: "The first two paragraphs present Hardin's model and its two recipes.",
        },
        {
          pic: map3([2, 3, 4, 5, 6, 7], { color: C.orange }),
          say: "The other six are Ostrom's answer: studies, the hidden assumption, conditions, features, conclusion.",
          quote: { para: 3, mark: "Where such communication is possible, the “tragedy” is no longer inevitable" },
        },
        {
          pic: pick(1, [
            "Too strong: the fifth paragraph says communities have failed too",
            "Hardin (¶1–2) + Ostrom's answer (¶3–8)",
            "The villages are only examples, in ¶3",
            "Ostrom questions both recipes",
            "The prize is a single sentence",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 16,
      text: 2,
      q: "According to the text, Ostrom's main dispute with Hardin concerns:",
      options: [
        "whether there is a danger of a common resource being exhausted.",
        "whether a community always manages a common resource better than the state.",
        "whether the exhaustion of a common resource is inevitable when many people use it.",
        "how many cows a common pasture can hold.",
        "whether someone who breaks the common rules should be punished.",
      ],
      answer: 2,
      topic: "Heart of the dispute",
      steps: [
        {
          pic: table(
            ["", "Hardin", "Ostrom"],
            [
              ["Is the danger real?", "Yes", "Yes"],
              ["Is exhaustion inevitable?", "Yes", "No"],
            ],
            { colW: 190, mark: (r) => (r === 1 ? C.green : undefined) },
          ),
          say: "They agree on one thing and not on the other. The dispute is where the answers differ.",
        },
        {
          pic: map3([7]),
          say: "The last paragraph says it directly: she did not deny the danger, only that it is fate.",
          quote: { para: 7, mark: "She denied only that this danger is fate" },
        },
        {
          pic: pick(2, [
            "The danger is real for both (¶8)",
            "“Always”: Ostrom did not claim this (¶5)",
            "“Fate” ≈ inevitable: this is the dispute",
            "There is no dispute about the number of cows",
            "Hardin does not discuss penalties",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 17,
      text: 2,
      q: "According to the text, the “hidden assumption” of Hardin's model is:",
      options: [
        "a premise that the model does not state openly but on which the argument rests.",
        "a piece of data that Hardin deliberately hid from the reader.",
        "the model's final conclusion that the pasture will be destroyed.",
        "Ostrom's hypothesis, which field studies failed to confirm.",
        "an empirically confirmed fact about how herders behave.",
      ],
      answer: 0,
      topic: "Meaning of a term",
      steps: [
        {
          pic: chain([
            [
              { text: "Assumption (unstated): herders do not talk", color: C.purple },
              { text: "Each decides alone", color: C.grey },
              { text: "Conclusion: the pasture is destroyed", color: C.red },
            ],
          ]),
          say: "“Hidden” here means: not said, yet the whole argument stands on it.",
        },
        {
          pic: map3([3]),
          say: "Ostrom brings this assumption to light and shows the conclusion depends on it.",
          quote: { para: 3, mark: "On Hardin's pasture each herder makes decisions alone, and reaching an agreement with the others is beyond his reach" },
        },
        {
          pic: pick(0, [
            "An unstated premise the argument stands on",
            "The text says nothing about “deliberately hiding”",
            "The conclusion is not the assumption: it follows from it",
            "The assumption is Hardin's model's, not Ostrom's",
            "The opposite: in real communities people do talk",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 18,
      text: 2,
      q: "Which of the features Ostrom picked out does the following example show?\nIn a mountain village, cutting firewood in the common forest is limited by a rule. A neighbour who broke the rule for the first time got only a warning; the second time he was given a small fine, and when he broke it a third time, the village meeting banned him from using the forest for a year.",
      options: [
        "Clearly defined boundaries of the resource.",
        "Cheap and accessible ways to settle disputes.",
        "Limits imposed by the state.",
        "Gradually increasing penalties.",
        "Dividing the resource into private property.",
      ],
      answer: 3,
      topic: "Fitting an example",
      steps: [
        {
          pic: chain([
            [
              { text: "1st breach: a warning", color: C.green },
              { text: "2nd: a small fine", color: C.orange },
              { text: "3rd: banned for a year", color: C.red },
            ],
          ]),
          say: "In the example the penalty gets heavier each time.",
        },
        {
          pic: map3([5, 6]),
          say: "This is exactly the feature the text even gives a paragraph of its own.",
          quote: { para: 5, mark: "Penalties for a rule-breaker increase gradually" },
        },
        {
          pic: pick(3, [
            "The example says nothing about boundaries",
            "There is no dispute: a breach and a penalty",
            "The rule is the village's; no state in sight",
            "Warning → fine → ban",
            "The forest is common, not private",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 19,
      text: 2,
      q: "According to the text, which of the following is NOT true?",
      options: [
        "Ostrom's conclusions were based on studies carried out in different countries.",
        "In Hardin's model the herders cannot reach an agreement with each other.",
        "According to Ostrom, in successful communities the rules are set by the users themselves.",
        "According to Hardin, a herder gets the benefit of an extra cow alone but shares the harm with the others.",
        "Ostrom believed that a community's self-government always rules out the exhaustion of a common resource.",
      ],
      answer: 4,
      topic: "What is not true",
      steps: [
        {
          pic: map3([0, 2, 3, 5]),
          say: "Four options are each backed by a paragraph (¶1, ¶3, ¶4, ¶6). We look for the one the text contradicts.",
        },
        {
          pic: map3([4], { color: C.red }),
          say: "The fifth paragraph says Ostrom also described self-government failing.",
          quote: { para: 4, mark: "She also described cases where self-government failed and the resource was exhausted" },
        },
        {
          pic: pick(4, [
            "True: ¶3, Switzerland, Spain, Japan",
            "True: ¶4, “agreement … beyond his reach”",
            "True: ¶6, “rules are set by the users themselves”",
            "True: ¶1, the benefit to him, the harm to all",
            "Not true: ¶5, not “always”",
          ]),
          say: "Here green marks what is not true. Answer: (E).",
        },
      ],
    },
    {
      n: 20,
      text: 2,
      q: "According to the text, why are gradually increasing penalties more sensible than harsh ones from the start?",
      options: [
        "Because a community has no right to impose harsh penalties.",
        "Because a first breach is often accidental, and a small penalty warns the rule-breaker without destroying the relationship.",
        "Because members of the community, as a rule, do not notice breaches.",
        "Because money from fines is the community's main source of income.",
        "Because monitors cannot carry out harsh penalties.",
      ],
      answer: 1,
      topic: "Inference from the text",
      steps: [
        {
          pic: map3([6], { color: C.green }),
          say: "The answer to “why” is in the seventh paragraph.",
          quote: { para: 6, mark: "a first breach is often the result of chance or hardship" },
        },
        {
          pic: chain([
            [
              { text: "A small penalty", color: C.orange },
              { text: "Warns the rule-breaker", color: C.green },
              { text: "The relationship survives", color: C.green },
              { text: "Others trust that the rule works", color: C.green },
            ],
          ]),
          say: "A small penalty does three jobs at once.",
          quote: { para: 6, mark: "A small penalty warns the rule-breaker and at the same time does not destroy the relationship" },
        },
        {
          pic: pick(1, [
            "The text says nothing about rights; a repeat gets “a harsher measure”",
            "Chance + a warning + the relationship",
            "The opposite: monitors check compliance (¶6)",
            "The text says nothing about income",
            "A harsher measure is used for a repeat (¶6)",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 21,
      text: 2,
      q: "In the last paragraph of the text:",
      options: [
        "the features Ostrom picked out are criticised.",
        "a new example of successful community self-government is given.",
        "Ostrom's position in relation to Hardin is summed up and a conclusion is drawn about managing common resources.",
        "Hardin's pessimistic conclusion is justified.",
        "the question of penalties discussed in the previous paragraph is expanded.",
      ],
      answer: 2,
      topic: "Role of the last paragraph",
      steps: [
        {
          pic: map3([0, 7], { color: C.green, links: [{ from: 0, to: 7, word: "answer" }] }),
          say: "The last paragraph goes back to the start of the text, Hardin's “tragedy”, and sums up Ostrom's answer.",
          quote: { para: 7, mark: "The tragedy that Hardin considered inevitable happens, in Ostrom's view, when" },
        },
        {
          say: "“That is why” announces the conclusion: how to manage a common resource.",
          quote: { para: 7, mark: "That is why the best way to manage a common resource" },
        },
        {
          pic: pick(2, [
            "No criticism: it agrees with the features",
            "There is no new example in the last paragraph",
            "Hardin vs Ostrom + the “That is why…” conclusion",
            "The opposite: “fate” is denied",
            "The last paragraph does not mention penalties",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
  ],
};
