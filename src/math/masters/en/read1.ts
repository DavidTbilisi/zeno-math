// NAEC 2025 master's exam, reading comprehension, variant I (21 items on 3 texts, 1 h 15 min).
import { arrow } from "../../chart";
import type { RenderedSvg } from "../../latex";
import { C, LETTERS_EN as LETTERS, LH, linesOf, pale, paraMap, svgOf, table, txt, verdicts, type Passage, type Paper } from "../kit";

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
const G1 = [
  "Learning is unavoidable: conscious and unnoticed",
  "Learning can't be seen: observe behaviour twice",
  "Change over time: the “2 + 2” example",
  "Latent knowledge: what is learned doesn't show yet",
  "Tiredness, illness hide the change",
  "A descriptive definition; “how?”: the schools",
  "Behaviourism: stimulus–response, passive learner",
  "Cognitivism: like a computer, passive learner",
  "Constructivism: own picture, active learner",
  "Learner-centred; the teacher is a facilitator",
].map((gist, i) => ({ label: `¶${i + 1}`, gist }));

const G2 = [
  "Fiction and information: attitude to reality",
  "“Everyday” genres let the author simulate “authenticity”",
  "Signs of fictionality: extratextual and intratextual",
  "Extratextual: the title page, an illusion",
  "The author's identity; a pseudonym changes little",
  "Title, subtitle: “A True Story”",
  "Preface: a “contract” or a claim of authenticity",
  "The content says more: intratextual signs",
  "Borges: the fiction shows little by little",
].map((gist, i) => ({ label: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][i], gist }));

const G3 = [
  "Stereotyped thinking; the cause: functional fixedness",
  "The term (Duncker): an object with one function only",
  "Fixedness gets in the way of problem solving",
  "Processes too: buying → mental schemas",
  "Schemas speed things up but also cause errors (cinema)",
  "The cause: a dispositional set",
  "Advice: review the familiar, lateral thinking",
].map((gist, i) => ({ label: ["I", "II", "III", "IV", "V", "VI", "VII"][i], gist }));

const map1 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G1, { mark, ...o });
const map2 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G2, { mark, ...o });
const map3 = (mark: number[], o: Parameters<typeof paraMap>[1] = {}) => paraMap(G3, { mark, ...o });

const TEXTS: Passage[] = [
  {
    title: "Text 1",
    paras: [
      "Learning is an inseparable part of our lives; more than that, a person cannot help learning: from birth we are “doomed” to learn. Learning can be a conscious, purposeful process, when a person is driven by clearly formed goals. At the same time, however, a person takes in a great deal effortlessly, without conscious intervention. In such cases the process goes on almost unnoticed.",
      "When we think about the learning process, we must bear in mind that learning is a mental process that cannot be observed directly. Psychologists agree, however, that it can be studied by observing an individual's behaviour. To do this, behaviour must be observed at least twice, with a certain interval of time in between. If an individual at first responds to the same stimulus in one way and later in another way, then we should assume that in the interval, as a result of more or less effort, he or she has learned something.",
      "Learning shows itself in a change of behaviour or knowledge over a relatively long period of time. Suppose that in the first maths lesson a pupil could not answer the teacher's question: “What is two plus two?” A few lessons later the pupil answered correctly: “Four.” If the child shows this knowledge the next time as well, we can assume that the child has mastered this piece of knowledge.",
      "Also worth noting is the case where what has been learned may not yet show in a change of behaviour. Right after a lesson has been explained, a change of behaviour may not appear: the pupil may fail to answer the teacher's question. This does not necessarily mean, however, that the pupil has not acquired new knowledge. In such cases we speak of “latent knowledge”.",
      "Learning is a change of behaviour that shows itself steadily under normal conditions. A change of behaviour may fail to show because of various factors, for example tiredness or illness. If a pupil is tired and cannot do a task, this does not mean that he or she does not know the topic.",
      "Learning as a change of behaviour shown over a long period of time is a descriptive definition of the process. It says nothing about how an individual learns. Psychologists of different schools of thought have tried to answer this question.",
      "In the 1930s behaviourist theories spread, which explain learning by links between stimulus and response. Behaviourists tried to study the factors that cause associative links between stimulus and response, the laws by which these links are strengthened or, on the contrary, extinguished, and so on. According to this model, the learner responds to a stimulus but is passive. The learner's behaviour and responses are determined by the environment, by information supplied from outside. Accordingly, the school should take care to create suitable environmental conditions, that is, a wide range of correct stimuli, within which the learner has the chance to develop “correct” responses.",
      "From the middle of the 20th century, as computing machines were refined and spread, cognitivist theories of information processing spread in psychology. They present learning mainly as a process similar to the work of a computing machine and describe it in terms typical of cybernetics. This model equates learning with the processes of receiving, storing and “retrieving” information. These theories focused on the study of the cognitive skills of learning; what became important was the study not only of the stimulus but also of the “computer software”, that is, cognition. Under this model too, however, the learner is seen as a passive receiver of information, to whom a certain number of “bits” must be supplied from outside, so that he or she stores this information in memory and retrieves it when needed.",
      "At a later stage constructivist models spread in psychology and pedagogy. Their starting point is that each person's perception is individual and different: perceiving one reality, we perceive different worlds and form different pictures of reality in our minds; and learning is the individual's construction of a picture of the world, which is different from the outset. It is hard to check or assess whether the picture of the world a learner has constructed is correct. The learner is not a passive receiver of information but an active agent who transforms information, gives it a certain meaning that is valuable to him or her, and takes it in in this processed form. How information is interpreted depends on the individual's experience and prior knowledge.",
      "From constructivism comes the principle of learner-centredness in pedagogy, according to which every opinion or hypothesis of the learner deserves discussion and respect, although not every opinion is correct. The teacher is a facilitator of learning who points the right way; he or she is not an all-knowing authority. The teacher's function is to support the process of constructing knowledge as much as possible and to help learners take in correct content and master knowledge.",
    ],
  },
  {
    title: "Text 2",
    paras: [
      "I. Important features of a literary work are poeticness and aesthetic quality, but these may also be found in an informational, so-called everyday text, for example a newspaper report. In the view of some researchers, the difference between fiction and informational or scientific texts lies mainly in their attitude to reality. A non-fiction text reflects factual reality, so it can be checked, whereas a fiction text reflects a world that does not exist, and in principle it cannot be verified. It should also be borne in mind that an informational text, for example a newspaper report or a report of the statistics office, may contain false or deliberately distorted, fake information. Thus a sentence of an informational text can be true or false. A sentence of a fiction text, and the text itself, is a lie in relation to the real world and true in the fictional world.",
      "II. On the axis of the “fictionality” of literature, one extreme pole can be pictured as the fairy tale or the fantasy novel, that is, a lie required by the genre; the other pole is literary works whose genre form matches “everyday”, non-fiction writing more closely, be it biography, diaries, letters, or literary works cast in the form of minutes or official statements. It is with texts of such genres that an author can best simulate “authenticity”. It is precisely with works written in such a genre that an author can mislead the reader and give him or her a sense that the story is “authentic”.",
      "III. If an author intends to present a literary text to the reader as a true, factual story, he or she must take into account the features of a literary text's fictionality and try to disguise them. The features of a literary work's fictionality fall into two groups. These are extratextual and intratextual features.",
      "IV. With the help of extratextual features the reader, as a rule, easily recognises that he or she is holding a work of a fictional kind. The design of the title page already points to a literary work, but authors often try to present extratextual features in such a way as to create for the reader an illusion of “authenticity”.",
      "V. One of the signs by which a text's fictionality is recognised is attaching the author's identity to the text, which is a firm literary tradition. Of course, the author may use a pseudonym and hide his or her identity from the reader, but using a pseudonym changes little, since most readers rarely tell a pseudonym from a real surname.",
      "VI. The next sign of fictionality in literature is the title. Titles, or more often subtitles, often name the genre directly, but authors sometimes try to word titles so as to give the reader a sense that the text is “authentic”. To create the effect of “authenticity”, subtitles such as “A True Story”, “A Real Case” and the like are common.",
      "VII. The author's or publisher's preface also belongs to the category of extratextual features. A preface is a kind of “contract” about fictionality that the author or publisher “signs” with the reader. But the author may also use the preface to create a sense of “authenticity”. Such a preface may contain the claim that the text really describes a real event, or that it is a non-fiction text found by chance, for example a diary, a private letter and so on.",
      "VIII. More than the title or the preface, it is the content of the work itself that speaks of a literary work's fictionality. So if an author wants to mislead the reader, he or she must pay special attention to the intratextual signs of fictionality.",
      "IX. Some of Borges's stories are written in the genre of memoir or in the style of a popular-science essay. The title, the preface, and also the realistic manner of narration and the content give grounds for doubting the text's fictionality. The author seems to do everything to give the work the flavour typical of an informational text. The reader, too, hesitates and finds it hard to accept the text's fictionality without question, because the text's literary nature emerges little by little, as the plot develops, which creates a special, Borgesian effect.",
    ],
  },
  {
    title: "Text 3",
    paras: [
      "I. People often find it hard to find a solution to a problem that seems strange or unexpected at first sight; an original approach, the search for untrodden paths, giving objects atypical functions are quite a difficult business. Most of the time people think in stereotyped ways, and the reason is often the problem of functional fixedness.",
      "II. The term “functional fixedness” is linked to the name of the German psychologist Duncker. In his view, people are often subject to functional fixedness towards well-known objects, which means using these objects only for a certain function. This, in turn, hinders using these objects for different purposes.",
      "III. For problem solving, the effect of functional fixedness is often a serious hindering factor. In this case objects and our ideas about them are given to us not in their fullness but with a certain functional “constraint”, “boxed in by use”. Our concrete, firm idea of an object trails after it like a train, which makes it hard to see the object in a new context.",
      "IV. The effect of fixation also extends to certain processes. Take the process of buying as an example. Of course, in real situations it can go differently each time, but whether we are buying a car or a toothbrush, the process of buying is basically similar. We choose the goods, pay the price and take the purchase home. The similarity of these operations settles in the mind and forms in the imagination a set picture of the buying process. Such fixed ideas are called mental schemas in psychology. Mental schemas are strengthened by frequent repetition and fixation. Accordingly, it can be said that mental schemas are stereotyped ideas of certain actions.",
      "V. In processing information the role of mental schemas is quite large. They are an important support for understanding information correctly. Having schemas speeds up the processing of information, since we often no longer need to spell out “self-evident” events. For example, if someone tells us that they were at the cinema, the matching schema in our memory at once suggests the routine actions at the cinema: buying a ticket, looking for a seat and so on. Notably, neither the speaker nor the listener needs to pay special attention to such details any more, since they are self-evident. But it is exactly this self-evidence that is the cause of many errors brought about by the fixation of actions. So stereotyped ideas can prevent us from perceiving reality objectively and carry us into an illusory world, having a negative effect on the process of perception.",
      "VI. The psychological cause of fixation is to be sought in an unconscious set. As is known, repeating a certain process many times causes this process to become fixed, which then shows itself as a set. When we find ourselves in similar, analogous situations, we act quite unconsciously according to the existing set, which is called a dispositional set. Carried along by a dispositional set, we do not assess reality critically. In such cases, under the influence of the assimilation illusion that comes with a set, we fail to notice small differences that appear in the process and fit them into a schema familiar to us. A dispositional set gives our action a certain direction, a course. It is exactly this that causes the effect of fixation, including functional fixedness, when we see an object only in its routine function and cannot assess all its possibilities.",
      "VII. So, when you start looking for new paths or ideas, begin by reviewing the familiar, do not fall into the trap of functional fixedness, and remember that an object is more than just its traditional use. Remember also that there is so-called lateral, that is, roundabout, sideways thinking, which means alternative methods of solving a problem, different from the traditional ones. Lateral thinking helps us discover new approaches and often create a new, unexpected but possible model on the basis of a familiar idea or ideas.",
    ],
  },
];

export const READ1: Paper = {
  id: "read1",
  kind: "read",
  variant: 1,
  minutes: 75,
  texts: TEXTS,
  items: [
    // ---------- Text 1 ----------
    {
      n: 1,
      text: 0,
      q: "What is the author's main purpose?",
      options: [
        "To review and compare different psychological models of learning.",
        "To describe learning as a process of behaviour change and to review it from the standpoint of different psychological models.",
        "On the basis of comparing different psychological models of learning, to stress the advantage of the constructivist approach.",
        "To bring out the importance of different psychological models of learning for modern pedagogy.",
        "To analyse the essence of learning and to show the teacher's role and function in the process of acquiring knowledge.",
      ],
      answer: 1,
      topic: "Main purpose",
      steps: [
        {
          pic: map1([0, 1, 2, 3, 4, 5], { links: [{ from: 5, to: 6, word: "“how?”" }] }),
          say: "The first half (¶1–¶6) explains what learning is: a change of behaviour that shows over time.",
        },
        {
          pic: map1([6, 7, 8, 9], { color: C.orange }),
          say: "The second half (¶7–¶10) looks at the same learning through the eyes of three models.",
          quote: { para: 5, mark: "Psychologists of different schools of thought have tried to answer this question" },
        },
        {
          pic: pick(1, [
            "Only the second half; comparing is not the aim",
            "Both halves: change (¶1–¶6) + models (¶7–¶10)",
            "The text never speaks of an “advantage”",
            "Modern pedagogy is only in ¶10",
            "The teacher is only in the last paragraph",
          ]),
          say: "The purpose must cover both halves. Answer: (B).",
        },
      ],
    },
    {
      n: 2,
      text: 0,
      q: "If, while learning to play with a ball, a small child at the first moment of observation cannot throw the ball back, but at the second and later moments of observation already manages to do it, then, according to the text:",
      options: [
        "we can firmly claim that the child learned to throw the ball back in this interval of time.",
        "we can firmly claim that the child learned nothing new in this interval of time.",
        "we can assume that the child learned to throw the ball back in this interval of time.",
        "we can assume that the child threw the ball back by chance.",
        "based on this episode, we can say nothing about the child's behaviour.",
      ],
      answer: 2,
      topic: "Matching an example",
      steps: [
        {
          pic: chain([
            [
              { text: "Observation 1: cannot throw the ball", color: C.red },
              { text: "Interval of time", color: C.grey },
              { text: "Observations 2, 3: throws the ball", color: C.green },
              { text: "Conclusion: assume it was learned", color: C.purple },
            ],
          ]),
          say: "One stimulus, two observations, different behaviour: this is the scheme of ¶2.",
        },
        {
          pic: map1([1]),
          say: "¶2 gives the conclusion for exactly this case, and it is an assumption, not a claim.",
          quote: { para: 1, mark: "then we should assume that in the interval, as a result of more or less effort, he or she has learned something" },
        },
        {
          pic: pick(2, [
            "Too strong: “firmly”; the text says “assume”",
            "Opposite: the behaviour changed",
            "Exactly the conclusion of ¶2",
            "Chance is not in the text; the behaviour repeats",
            "The text gives a conclusion for just such an episode",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 3,
      text: 0,
      q: "According to the text, to find out whether a pupil has really learned a topic:",
      options: [
        "it is better for the teacher to question the pupil not right after the lesson ends but after some time has passed.",
        "it is better for the teacher to question the pupil right after the lesson, and not later.",
        "it does not matter when the teacher questions the pupil, right after the lesson or later.",
        "when questioning, the teacher need not take into account factors such as the pupil's tiredness, stress or noise.",
        "it is enough for the pupil to give the right answer to the teacher's question at least once.",
      ],
      answer: 0,
      topic: "Inference from the text",
      steps: [
        {
          pic: map1([2, 3, 4]),
          say: "“When should we check?” Three paragraphs speak to this: ¶3, ¶4, ¶5.",
        },
        {
          pic: chain([
            [
              { text: "Lesson", color: C.blue },
              { text: "Right away: what was learned may not show yet", color: C.orange },
              { text: "After a while, and again: the right answer", color: C.green },
            ],
          ]),
          say: "Questioning right away may miss the knowledge: it may still be latent.",
          quote: { para: 3, mark: "Right after a lesson has been explained, a change of behaviour may not appear" },
        },
        {
          say: "Learning is a change that lasts over time, so we check later and a second time too.",
          quote: { para: 2, mark: "a change of behaviour or knowledge over a relatively long period of time" },
        },
        {
          pic: pick(0, [
            "Latent knowledge (¶4) + a lasting change (¶3)",
            "Opposite: right away the knowledge may not show",
            "Time matters (¶3, ¶4)",
            "Opposite: ¶5 takes tiredness into account",
            "Once is not enough: “the next time as well” (¶3)",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 4,
      text: 0,
      q: "Which of the following correctly shows the relation between the psychological models of learning?",
      options: [
        "In the behaviourist and cognitivist models, learning as a link between stimulus and response is presented identically.",
        "According to the behaviourist model, the learner is a passive receiver of knowledge, while cognitivists and constructivists focus on the learner's active role in acquiring knowledge.",
        "In both the constructivist and the cognitivist model, the individual is the creator of his or her own knowledge.",
        "Both the behaviourist and the cognitivist model focus on the importance of information supplied from outside in acquiring knowledge.",
        "Both the cognitivist and the behaviourist model focus on the role of subjective experience in the learning process.",
      ],
      answer: 3,
      topic: "Comparing models",
      steps: [
        {
          pic: table(
            ["", "¶7 Behaviourism", "¶8 Cognitivism", "¶9 Constructiv."],
            [
              ["Learning", "stimulus–response", "like a computer", "building a picture"],
              ["Learner", "passive", "passive", "active"],
              ["Information", "from outside", "from outside", "transforms it"],
            ],
            { colW: 140, mark: (r) => (r === 2 ? C.green : undefined) },
          ),
          say: "Three models in one table. The first two share one thing: information comes from outside.",
        },
        {
          say: "Behaviourism: behaviour is determined by information supplied from outside.",
          quote: { para: 6, mark: "The learner's behaviour and responses are determined by the environment, by information supplied from outside" },
        },
        {
          say: "Cognitivism: the “bits” are also supplied from outside; “under this model too” the learner is passive.",
          quote: { para: 7, mark: "a certain number of “bits” must be supplied from outside" },
        },
        {
          pic: pick(3, [
            "Stimulus–response is only in behaviourism",
            "For cognitivists, too, the learner is passive",
            "The creator of knowledge is only in constructivism",
            "In both, information comes from outside",
            "Subjective experience is constructivism (¶9)",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 5,
      text: 0,
      q: "Which of the following does not follow from the text?",
      options: [
        "Both short-term and long-term changes of behaviour should be taken as indicators of learning.",
        "Different schools of psychology view the learning process differently.",
        "Learning and acquiring knowledge can result from a conscious, purposeful process as well as from an unconscious one.",
        "Constructivists hold that the human mind reflects the given reality subjectively.",
        "A change of behaviour, as a result of learning, does not always show right after the learning process ends.",
      ],
      answer: 0,
      topic: "What does not follow",
      steps: [
        {
          pic: map1([0, 3, 6, 7, 8]),
          say: "Four options each have their own paragraph (¶1, ¶4, ¶7–¶9). We look for the one the text contradicts.",
        },
        {
          pic: map1([2], { color: C.red }),
          say: "¶3 sees learning as a lasting change, so a short-term change is not a sign of it.",
          quote: { para: 2, mark: "over a relatively long period of time" },
        },
        {
          pic: pick(0, [
            "Does not follow: ¶3, “a relatively long period”",
            "Follows: ¶6–¶9, three schools",
            "Follows: ¶1, conscious and unnoticed",
            "Follows: ¶9, “we perceive different worlds”",
            "Follows: ¶4, latent knowledge",
          ]),
          say: "Here green marks what does not follow from the text. Answer: (A).",
        },
      ],
    },
    {
      n: 6,
      text: 0,
      q: "Which of the following follows from the text?",
      options: [
        "The teacher's role and function are presented identically in the cognitivist and constructivist models.",
        "In the behaviourist model, learning is seen as a process of information processing.",
        "What has been learned may not show as a change of behaviour because of the influence of certain factors.",
        "The definition of learning shows how a person learns, what mechanism underlies the learning process.",
        "Knowledge is latent when learning happens effortlessly, without conscious intervention.",
      ],
      answer: 2,
      topic: "Inference from the text",
      steps: [
        {
          pic: map1([4], { color: C.green }),
          say: "(C) is the idea of ¶5: tiredness or illness hides the change.",
          quote: { para: 4, mark: "A change of behaviour may fail to show because of various factors" },
        },
        {
          pic: map1([5], { color: C.red }),
          say: "(D) is the opposite: the definition says nothing about “how”.",
          quote: { para: 5, mark: "It says nothing about how an individual learns" },
        },
        {
          pic: map1([0, 3], { color: C.red }),
          say: "(E) mixes two ideas: “effortlessly” is in ¶1, “latent” is in ¶4, and they are different things.",
        },
        {
          pic: pick(2, [
            "The teacher's role is only in constructivism",
            "Information processing is cognitivism (¶8)",
            "¶5: tiredness, illness",
            "Opposite: “says nothing”",
            "Mixes two ideas: ¶1 and ¶4",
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
        "the view presented in the previous paragraph is criticised.",
        "the main issue discussed in the text is summed up.",
        "arguments against the issue discussed in the previous paragraph are given.",
        "the examples given in the previous paragraph are analysed.",
        "the issue discussed in the previous paragraph is developed further.",
      ],
      answer: 4,
      topic: "Role of a paragraph",
      steps: [
        {
          pic: map1([8, 9], { links: [{ from: 8, to: 9, word: "develops" }] }),
          say: "¶9 presents constructivism; ¶10 carries the same model on into pedagogy.",
        },
        {
          say: "“From constructivism comes”: the last paragraph extends the topic of the previous one.",
          quote: { para: 9, mark: "From constructivism comes the principle of learner-centredness in pedagogy" },
        },
        {
          pic: pick(4, [
            "Not criticism: it continues the same idea",
            "Does not sum up the whole text, only ¶9",
            "No counter-arguments",
            "There are no examples in ¶9",
            "The constructivism of ¶9 → into pedagogy",
          ]),
          say: "Answer: (E).",
        },
      ],
    },

    // ---------- Text 2 ----------
    {
      n: 8,
      text: 1,
      q: "What is the author's main purpose?",
      options: [
        "To review the features of a literary work with which an author can create the effect of “authenticity” in a fiction text.",
        "To show the difference between fiction and informational texts.",
        "Against the background of a review of the features that define a text's fictionality, to stress the advantage of intratextual features.",
        "To discuss in detail the extratextual features that define a text's fictionality.",
        "To prove that, because a literary work is fictional, simulating its “authenticity” is impossible.",
      ],
      answer: 0,
      topic: "Main purpose",
      steps: [
        {
          pic: map2([1, 2, 3, 4, 5, 6, 7, 8], { links: [{ from: 2, to: 3, word: "extra" }, { from: 2, to: 7, word: "intra" }] }),
          say: "I is the introduction; II–IX answer one question: how does the author create the effect of “authenticity”?",
        },
        {
          say: "Paragraph III states the theme: the author tries to disguise the signs of fictionality.",
          quote: { para: 2, mark: "If an author intends to present a literary text to the reader as a true, factual story" },
        },
        {
          pic: pick(0, [
            "II–IX: genre, identity, title, preface, content",
            "Only paragraph I",
            "The “advantage” of intratextual signs is only in VIII",
            "Partial: intratextual signs are discussed too",
            "Opposite: simulation is possible (II)",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 9,
      text: 1,
      q: "Which paragraph of the text would the following example complete?\nIn 1938 in the USA, a radio play of H. G. Wells's science-fiction novel “The War of the Worlds” was broadcast. The director gave the play the form of a live report from the scene of events. Many listeners took the radio play for real news, which caused serious panic.",
      options: ["I", "II", "V", "VIII", "IX"],
      answer: 1,
      topic: "Matching an example",
      steps: [
        {
          pic: chain([
            [
              { text: "Science-fiction novel (fiction)", color: C.purple },
              { text: "Form of a report: an “everyday” genre", color: C.orange },
              { text: "Listeners misled: “a true story”", color: C.red },
            ],
          ]),
          say: "The example's device is form: an invented story in the shape of a non-fiction genre.",
        },
        {
          pic: map2([0, 1, 4, 7, 8], { color: C.orange }),
          say: "Candidates: I, II, V, VIII, IX. Only II talks about the form of the genre.",
        },
        {
          say: "II: with the form of an “everyday” genre, the author can mislead the reader.",
          quote: { para: 1, mark: "It is precisely with works written in such a genre that an author can mislead the reader" },
        },
        {
          pic: pick(1, [
            "I mentions a report only as an informational text",
            "“Everyday” form → the reader is misled",
            "V is about the author's identity",
            "VIII is about content, not form",
            "IX is only about Borges",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 10,
      text: 1,
      q: "A well-known writer gives one of his stories the following title: “A Manuscript Found in the Street”.\nBased on the text, by choosing this title he:",
      options: [
        "adds aesthetic and poetic value to his work.",
        "uses intratextual features to give the text a documentary character.",
        "uses an extratextual feature to stress the text's fictionality.",
        "uses an extratextual feature to “convince” the reader of the text's “authenticity”.",
        "gives up his authorship and appears only as the finder of this text.",
      ],
      answer: 3,
      topic: "Matching an example",
      steps: [
        {
          pic: map2([3, 4, 5, 6], { links: [{ from: 3, to: 5, word: "title" }] }),
          say: "The extratextual signs are in IV–VII; VI talks about the title.",
        },
        {
          say: "“A Manuscript Found in the Street” says: this is a real text that was found, not an invented one.",
          quote: { para: 5, mark: "authors sometimes try to word titles so as to give the reader a sense that the text is “authentic”" },
        },
        {
          say: "The same trick in VII: the text is declared “found by chance”.",
          quote: { para: 6, mark: "it is a non-fiction text found by chance" },
        },
        {
          pic: pick(3, [
            "Aesthetics is not the aim of the title",
            "A title is extratextual, not intratextual",
            "Opposite: it hides the fictionality",
            "Title (extratextual) → a sense of “authenticity”",
            "The famous writer's name stays on the book (V)",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 11,
      text: 1,
      q: "Which view could the following example illustrate?\nIn 1995, under the pseudonym Wilkomirski, an author published a novel in the autobiographical genre, “Fragments: Memories of a Childhood, 1939–1948”, which describes realistically and in detail the life of a Jewish child in German-occupied Latvia and then his life in concentration camps. Three years after the book came out, it turned out that the author had never been either in Latvia or in concentration camps.\nTo mislead the reader and simulate “authenticity”, the writer used:",
      options: [
        "only extratextual features.",
        "only intratextual features.",
        "both extratextual and intratextual features.",
        "only a pseudonym.",
        "only a title and a subtitle.",
      ],
      answer: 2,
      topic: "Matching an example",
      steps: [
        {
          pic: table(
            ["In the example", "Group of sign"],
            [
              ["pseudonym", "extratextual (V)"],
              ["genre and title", "extratextual (II, VI)"],
              ["realistic, detailed description", "intratextual (VIII)"],
            ],
            { colW: 250, mark: (r) => (r === 2 ? C.purple : C.blue) },
          ),
          say: "The example has both groups: pseudonym and title from outside, detailed content from inside.",
        },
        {
          say: "The content is an intratextual sign, and here it is built “realistically and in detail”.",
          quote: { para: 7, mark: "More than the title or the preface, it is the content of the work itself that speaks of a literary work's fictionality" },
        },
        {
          pic: pick(2, [
            "“Only”: the content is realistic too",
            "“Only”: the pseudonym and the title too",
            "Extratextual (pseudonym, title) + intratextual (content)",
            "“Only”: the title and the content too",
            "“Only”: the content is left out",
          ]),
          say: "“Only” spoils all four wrong options. Answer: (C).",
        },
      ],
    },
    {
      n: 12,
      text: 1,
      q: "According to the text, which of the views given is correct?",
      options: [
        "An informational text always gives correct factual information, while a fiction text is a lie in relation to the real world.",
        "A fiction text is always true in the fictional world.",
        "Reality is reflected in the same way in fiction and informational texts.",
        "The difference between fiction and informational texts should be sought only in the categories of poeticness and aesthetic quality.",
        "For both fiction and informational texts, their relation to reality can always be checked.",
      ],
      answer: 1,
      topic: "Inference from the text",
      steps: [
        {
          pic: map2([0]),
          say: "Every option is about paragraph I: how fiction and informational texts differ.",
        },
        {
          pic: table(
            ["", "Informational", "Fiction"],
            [
              ["Reflects", "factual reality", "a world that does not exist"],
              ["Checking", "possible", "impossible"],
              ["Truth", "true or false", "true in the fiction"],
            ],
            { colW: 186, mark: (r) => (r === 2 ? C.green : undefined) },
          ),
          say: "A fiction text is a lie in the real world and true in the fictional one. This is a general rule: (B).",
          quote: { para: 0, mark: "is a lie in relation to the real world and true in the fictional world" },
        },
        {
          say: "The “always correct” of (A) is ruled out by this sentence.",
          quote: { para: 0, mark: "may contain false or deliberately distorted, fake information" },
        },
        {
          pic: pick(1, [
            "“Always correct”: it may be false too",
            "I: “true in the fictional world”",
            "Opposite: they reflect reality differently",
            "“Only”: the difference is in the attitude to reality",
            "Fiction cannot be verified",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 13,
      text: 1,
      q: "Which of the following follows from the text?",
      options: [
        "Authors most often create the illusion of “authenticity” of a fiction text by using a pseudonym.",
        "With a preface, the author can “convince” the reader both of the text's fictionality and of its “authenticity”.",
        "With a title or subtitle, the author cannot create grounds for doubting the text's fictionality.",
        "It is easier to recognise a text's fictionality by extratextual features than by intratextual features.",
        "A literary work that has the form of minutes or a statement always contains reliable information.",
      ],
      answer: 1,
      topic: "Inference from the text",
      steps: [
        {
          pic: map2([6], { color: C.green }),
          say: "Paragraph VII is about the preface, and it shows two directions.",
        },
        {
          pic: chain([
            [{ text: "Preface", color: C.blue }, { text: "a “contract” about fictionality", color: C.purple }],
            [{ text: "Preface", color: C.blue }, { text: "“a true story”, “a found diary”", color: C.orange }],
          ]),
          say: "One device, two results: fictionality, and “authenticity” too.",
          quote: { para: 6, mark: "But the author may also use the preface to create a sense of “authenticity”" },
        },
        {
          say: "(D) contradicts VIII: the content (an intratextual sign) says more about fictionality.",
          quote: { para: 7, mark: "More than the title or the preface, it is the content of the work itself that speaks of a literary work's fictionality" },
        },
        {
          pic: pick(1, [
            "A pseudonym “changes little” (V)",
            "VII: a “contract”, and “authenticity” too",
            "IX: the title gives grounds for doubt",
            "VIII: the content says more",
            "“Always reliable”: this is fiction (II)",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 14,
      text: 1,
      q: "According to the text, what does the “Borgesian effect” mean?",
      options: [
        "Borges, as an experienced writer, could simulate “authenticity” equally well with texts of every genre.",
        "Borges mainly uses extratextual features to make the reader doubt the text's fictionality.",
        "Borges manages to create the illusion of a work's “authenticity” mainly through intratextual features.",
        "Because of its high literary value, Borges's reader accepts the text's fictionality without question.",
        "In Borges's works, the text's fictionality emerges through extratextual and intratextual features as the plot develops.",
      ],
      answer: 4,
      topic: "Meaning of a term",
      steps: [
        {
          pic: map2([8]),
          say: "Only paragraph IX is about Borges.",
          quote: { para: 8, mark: "The title, the preface, and also the realistic manner of narration and the content" },
        },
        {
          pic: chain([
            [
              { text: "Title, preface (extratextual)", color: C.blue },
              { text: "Realistic manner, content (intratextual)", color: C.purple },
              { text: "The plot develops", color: C.grey },
              { text: "The literary nature shows little by little", color: C.green },
            ],
          ]),
          say: "Signs of both groups are at work, and the fictionality appears gradually with the plot: that is the effect.",
          quote: { para: 8, mark: "the text's literary nature emerges little by little, as the plot develops, which creates a special, Borgesian effect" },
        },
        {
          pic: pick(4, [
            "“Every genre”: only memoir, essay",
            "“Mainly extratextual”: he uses intratextual too",
            "“Mainly intratextual”: he uses extratextual too",
            "Opposite: the reader hesitates",
            "Both groups + “as the plot develops”",
          ]),
          say: "Answer: (E).",
        },
      ],
    },

    // ---------- Text 3 ----------
    {
      n: 15,
      text: 2,
      q: "What is the author's main purpose?",
      options: [
        "To introduce the meaning of the term “functional fixedness” and the history of how it came about.",
        "To introduce the essence of functional fixedness and of thinking in mental schemas.",
        "To stress the negative effect of fixation in the process of making decisions.",
        "To explain the psychological basis of functional fixedness.",
        "To introduce the essence of mental schemas and how they work.",
      ],
      answer: 1,
      topic: "Main purpose",
      steps: [
        {
          pic: map3([0, 1, 2, 5], { links: [{ from: 2, to: 3, word: "processes too" }, { from: 5, to: 6, word: "advice" }] }),
          say: "Functional fixedness: I–III, and its cause in VI.",
        },
        {
          pic: map3([3, 4], { color: C.orange }),
          say: "Mental schemas: IV–V. The text explains both ideas, and VII ends with advice.",
        },
        {
          pic: pick(1, [
            "The history is only in II, in one sentence",
            "Fixedness (I–III, VI) + schemas (IV–V)",
            "Only the negative side; schemas also help (V)",
            "Only paragraph VI",
            "Only paragraphs IV–V",
          ]),
          say: "Answer: (B).",
        },
      ],
    },
    {
      n: 16,
      text: 2,
      q: "In an experiment, one group of participants was asked to fix small paper squares onto a large sheet of cardboard with glue, and the other group to do the same but with metal paper clips. Then the participants were asked to use the same objects to hang the cardboard on a string hanging from the ceiling. It turned out that members of the first group realised more easily that a paper clip could be unbent, the cardboard pierced and then hung on the string, unlike members of the group who had used the clips in the traditional way.\nBased on the text, the result of the experiment is due to the fact that:\nI. In the first group the clip's function did not become fixed, which increased the chance of using this object in a non-traditional way.\nII. The second group had less clever and less sensible participants than the first group.\nIII. Functional fixedness helped the participants of the first group make the right decision.\nIV. The second group was hindered by a dispositional set activated by the task they had been given.\nOf these, the correct ones are:",
      options: ["I and II.", "II and III.", "I and III.", "I and IV.", "II and IV."],
      answer: 3,
      topic: "Explaining an example",
      steps: [
        {
          pic: chain([
            [
              { text: "Group I: paper with glue", color: C.blue },
              { text: "The clip's function did not become fixed", color: C.blue },
              { text: "Unbent the clip, hung it on the string", color: C.green },
            ],
            [
              { text: "Group II: paper with clips", color: C.orange },
              { text: "Fixedness: “clip = fastening”", color: C.orange },
              { text: "Did not see it", color: C.red },
            ],
          ]),
          say: "The difference is not in cleverness: the second group had just used the clip in its usual function.",
        },
        {
          pic: map3([2, 5]),
          say: "VI: repetition creates fixation and a set; III: fixedness hinders, it does not help.",
          quote: { para: 5, mark: "repeating a certain process many times causes this process to become fixed, which then shows itself as a set" },
        },
        {
          pic: verdicts([
            { l: "I", text: "The function did not become fixed → non-traditional use", tone: "ok" },
            { l: "II", text: "The text says nothing about intelligence", tone: "bad" },
            { l: "III", text: "Opposite: fixedness hinders (III)", tone: "bad" },
            { l: "IV", text: "Task → set → fixation (VI)", tone: "ok" },
          ]),
          say: "I and IV are correct.",
        },
        {
          pic: pick(3, ["II is wrong", "II and III are wrong", "III is wrong", "I and IV, both correct", "II is wrong"]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 17,
      text: 2,
      q: "In an experiment, participants were read a story about tourists visiting a restaurant, in which the actions were told in a non-standard order: the tourists paid the bill at the very start and saw the menu only on leaving the restaurant. When the participants were asked to recall the story, there was a clear tendency to tell the actions in the standard order. Almost 50% of the participants put the “mixed-up episodes” back into the standard order.\nWhich paragraph of the text could this example best complete?",
      options: ["I", "II", "III", "V", "VII"],
      answer: 3,
      topic: "Matching an example",
      steps: [
        {
          pic: chain([
            [
              { text: "Story: bill first, menu last", color: C.blue },
              { text: "“Restaurant” schema: menu → meal → bill", color: C.orange },
              { text: "Recall: the standard order", color: C.red },
            ],
          ]),
          say: "A familiar schema “corrected” the story: the order of actions changed in memory.",
        },
        {
          pic: map3([0, 1, 2, 4, 6], { color: C.orange }),
          say: "Candidates: I, II, III, V, VII. Only V talks about the schema of actions and its errors.",
        },
        {
          say: "V: the “self-evidence” of a schema causes errors, and that is exactly what happened in the experiment.",
          quote: { para: 4, mark: "it is exactly this self-evidence that is the cause of many errors" },
        },
        {
          pic: pick(3, [
            "I is about stereotyped thinking in general",
            "II is about an object's function",
            "III is about objects and problem solving",
            "V: schema → routine order → error",
            "VII is advice, not explanation",
          ]),
          say: "Answer: (D).",
        },
      ],
    },
    {
      n: 18,
      text: 2,
      q: "Which of the views about mental schemas is false?",
      options: [
        "Mental schemas strongly influence how objects and events are perceived.",
        "Mental schemas have both positive and negative sides.",
        "Having mental schemas often speeds up the processing of information.",
        "Mental schemas mean an accepted and often repeated sequence of actions.",
        "Mental schemas are always an important support for perceiving reality correctly.",
      ],
      answer: 4,
      topic: "What is false",
      steps: [
        {
          pic: map3([3, 4]),
          say: "Paragraphs IV and V are about mental schemas.",
        },
        {
          pic: chain([
            [{ text: "Mental schema", color: C.blue }, { text: "+ a support, speed", color: C.green }],
            [{ text: "Mental schema", color: C.blue }, { text: "− errors, gets in the way of perception", color: C.red }],
          ]),
          say: "V shows both sides. “Always a support” forgets the second side.",
          quote: { para: 4, mark: "stereotyped ideas can prevent us from perceiving reality objectively" },
        },
        {
          pic: pick(4, [
            "Correct: V, an effect on perception",
            "Correct: V, a support and errors",
            "Correct: V, “speeds up”",
            "Correct: IV, frequent repetition",
            "False: “always”; it also gets in the way",
          ]),
          say: "Here green marks the false view. Answer: (E).",
        },
      ],
    },
    {
      n: 19,
      text: 2,
      q: "Which of the views about the dispositional set is correct?",
      options: [
        "A dispositional set helps fit processes into a familiar schema, which always leads to an objective assessment of reality.",
        "A dispositional set gives a person a certain course, and so helps him or her not to see an object only in its routine function.",
        "A dispositional set forms in analogous situations when certain processes are repeated many times.",
        "A dispositional set helps a person see an idea or an object from different angles.",
        "A dispositional set protects a person from stereotyped thinking.",
      ],
      answer: 2,
      topic: "Inference from the text",
      steps: [
        {
          pic: chain([
            [
              { text: "Repeated many times", color: C.blue },
              { text: "Fixation", color: C.blue },
              { text: "Set", color: C.purple },
              { text: "In analogous situations: dispositional", color: C.green },
            ],
          ]),
          say: "The chain of paragraph VI: this is exactly how a dispositional set forms, so (C).",
          quote: { para: 5, mark: "When we find ourselves in similar, analogous situations, we act quite unconsciously according to the existing set, which is called a dispositional set" },
        },
        {
          pic: map3([5], { color: C.red }),
          say: "The other options give the set a good role; the text says the opposite.",
          quote: { para: 5, mark: "Carried along by a dispositional set, we do not assess reality critically" },
        },
        {
          pic: pick(2, [
            "Opposite: we do not assess critically",
            "Opposite: we see the object only in its routine function",
            "VI: repetition → fixation → set",
            "Opposite: it gives one course",
            "Opposite: it is what causes stereotypes",
          ]),
          say: "Answer: (C).",
        },
      ],
    },
    {
      n: 20,
      text: 2,
      q: "Which of the views about functional fixedness and lateral thinking is correct?",
      options: [
        "Lateral thinking helps a person break free of functional fixedness.",
        "Functional fixedness helps problem solving, while lateral thinking hinders it.",
        "Functional fixedness helps a person analyse familiar ideas, while lateral thinking helps new ideas arise.",
        "Functional fixedness influences the forming of mental schemas, while lateral thinking influences the processing of new ideas by traditional methods.",
        "A dispositional set causes functional fixedness, while lateral thinking causes stereotyped judgement.",
      ],
      answer: 0,
      topic: "Inference from the text",
      steps: [
        {
          pic: map3([6], { color: C.green }),
          say: "Only VII talks about lateral thinking, next to the “trap” of fixedness.",
          quote: { para: 6, mark: "do not fall into the trap of functional fixedness" },
        },
        {
          pic: chain([
            [
              { text: "Functional fixedness: a trap", color: C.red },
              { text: "Lateral thinking: a roundabout way", color: C.purple },
              { text: "A new approach", color: C.green },
            ],
          ]),
          say: "Lateral thinking is the way out of the trap to a new approach.",
          quote: { para: 6, mark: "Lateral thinking helps us discover new approaches" },
        },
        {
          pic: pick(0, [
            "VII: lateral thinking, a way out of the trap",
            "Opposite in both parts",
            "Fixedness helps with nothing (III)",
            "Lateral means non-traditional methods",
            "The first part is right, the second is not",
          ]),
          say: "Answer: (A).",
        },
      ],
    },
    {
      n: 21,
      text: 2,
      q: "In the last paragraph of the text:",
      options: [
        "a different position on the main issue is put forward.",
        "the causes of the problem raised in the text are set out.",
        "the issue raised in the previous paragraph is developed further.",
        "an example is given to illustrate the main problem.",
        "a recommendation is given for solving the problem raised in the text.",
      ],
      answer: 4,
      topic: "Role of a paragraph",
      steps: [
        {
          pic: map3([6], { color: C.green, links: [{ from: 5, to: 6, word: "So" }] }),
          say: "I–VI describe the problem and its cause; VII begins with “So” and offers a way out.",
        },
        {
          say: "“Begin”, “do not fall”, “remember”: commands. This is a recommendation.",
          quote: { para: 6, mark: "So, when you start looking for new paths or ideas, begin by reviewing the familiar" },
        },
        {
          pic: pick(4, [
            "Not a different position",
            "The cause is in VI, not in VII",
            "It does not extend VI; it offers a way out",
            "Not an example",
            "“Begin”, “remember”: advice",
          ]),
          say: "Answer: (E).",
        },
      ],
    },
  ],
};
