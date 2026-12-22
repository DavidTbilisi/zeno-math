// NAEC 2025 master's exam, analytical writing, variants I and II: two tasks each (an argument to analyse, then a
// statement to take a position on), 1 h 10 min. The learner writes; the guide then shows how the prompt comes apart
// and how the text is planned, followed by a model answer and a list to check one's own text against.
import { bars, C, flow, paraMap, type Box, type Essay, type Paper, type Step } from "../kit";

export const MIN = 100;
export const TASK_ARG = "Critically evaluate the {who} conclusion. Drawing on the text, name the essential arguments that support your view.";
export const TASK_ISSUE = "Give your opinion on the issue below. Support your position with arguments and examples.";

export const fact = (text: string): Box => ({ text, color: C.blue });
export const claim = (text: string): Box => ({ title: "Conclusion", text, color: C.orange });
export const gap = (title: string, text: string): Box => ({ title, text, color: C.red, dashed: true, mark: "✗" });
export const need = (text: string): Box => ({ text, color: C.green });

// 70 minutes for two texts: half each, and every half split into reading and planning, writing, checking.
export const timeStep: Step = {
  pic: bars(
    [
      { name: "Task I", parts: [{ size: 7, label: "plan 7'", color: C.orange }, { size: 23, label: "write 23'", color: C.blue }, { size: 5, label: "5'", color: C.green }] },
      { name: "Task II", parts: [{ size: 7, label: "plan 7'", color: C.orange }, { size: 23, label: "write 23'", color: C.blue }, { size: 5, label: "5'", color: C.green }], under: "70 minutes" },
    ],
    { nameW: 100 },
  ),
  say: "Time first: 35 minutes per task. 7 minutes to plan, 23 to write and 5 to check (green). A plan saves time; it does not waste it.",
};

export const ARG_CHECK = [
  "The first paragraph says which conclusion you are evaluating and that it is not well enough supported.",
  "At least two flaws are named, each in its own paragraph.",
  "Every flaw rests on a specific fact from the text (a number, a word, an event).",
  "It says what evidence would test or strengthen the conclusion.",
  "Your own view on the issue (e.g. whether quotas are good) does not replace the analysis of the conclusion.",
  "The text is longer than 100 words and has an introduction, a body and a conclusion.",
];
export const ISSUE_CHECK = [
  "The position is stated in one sentence in the first paragraph.",
  "There are at least two arguments, each with an example.",
  "The opposing view is discussed, and it is shown why it does not change your position.",
  "The conclusion restates the position in new words and does not start a new argument.",
  "The text is longer than 100 words; the sentences are short and clear.",
];

export const plan = (paras: { label: string; gist: string }[]) => paraMap(paras, { mark: paras.map((_, i) => i), color: C.purple });

const QUOTA: Essay = {
  n: 1,
  title: "Task I − Analysis of an argument",
  prompt:
    "To increase women's political participation, country N passed a law reserving quotas for women on party electoral lists. As a result, after the last election women made up 9% of parliament, three times as many as in the previous parliament. A year later it turned out that a law on food safety, submitted for debate as soon as the parliament began its work, had still not been passed.\nExperts who had been critical of quotas judged the work of the parliament as a whole to be ineffective and saw the increase in the number of women in parliament as the reason.",
  task: TASK_ARG.replace("{who}", "experts'"),
  minWords: MIN,
  steps: [
    timeStep,
    {
      pic: flow([
        { boxes: [fact("After the quotas, women are 9% of parliament (3 times more)"), fact("The food safety law was not passed in a year")] },
        { label: "The experts conclude", color: C.orange, boxes: [claim("The whole parliament is ineffective, and the rise in women is the cause")] },
      ]),
      say: "First build a map of the argument: two facts (blue) and the conclusion (orange). You do not judge the facts; you judge the arrow from the facts to the conclusion.",
    },
    {
      pic: flow([
        { boxes: [claim("The whole parliament is ineffective, and the rise in women is the cause")] },
        {
          label: "But",
          color: C.red,
          boxes: [gap("One case", "One delayed law ≠ all of the work"), gap("Cause?", "\"Women came, then it stalled\" ≠ \"women stalled it\"")],
        },
        { boxes: [gap("91%", "91% of parliament is still men: 9% cannot decide the outcome"), gap("Bias", "The experts opposed quotas from the start")] },
      ]),
      say: "There are four leaps on the arrow (red). Each is the topic of one paragraph: name it, point to the fact in the text and show why the conclusion does not follow.",
    },
    {
      pic: flow([
        { boxes: [claim("Parliament is ineffective because of the women")] },
        { label: "To test it we need", color: C.green, boxes: [need("How many laws were passed in total this year?"), need("How long did the previous parliament take over similar laws?")] },
        { boxes: [need("Why was the law delayed: a hard issue, a committee, the government?"), need("How did the women members vote?")] },
      ]),
      say: "A strong analysis says what evidence would test the conclusion (green). One paragraph is enough for this.",
    },
    {
      pic: plan([
        { label: "1", gist: "Introduction: the experts' conclusion is poorly supported (2 sentences)" },
        { label: "2", gist: "Generalising from one law to all of the work" },
        { label: "3", gist: "Coinciding in time ≠ cause; 91% are men" },
        { label: "4", gist: "The experts' prior position" },
        { label: "5", gist: "What evidence would test the conclusion + conclusion" },
      ]),
      say: "The plan: five paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "The experts conclude that the parliament as a whole works ineffectively and that the cause is the increase in the number of women. This conclusion does not follow from the facts given in the text.\nFirst, the experts judge the work of the whole parliament by a single law. The fact that the food safety law was not passed within a year tells us nothing about other laws, which may well have been passed on time.\nSecond, the fact that the number of women rose and a law was then delayed does not mean that one caused the other. Moreover, women are only 9% of parliament, so 91% are still men; such a small minority could not block a law on its own. The delay may have been caused by the complexity of the issue, the work of a committee or the government's position.\nThird, the text says that the experts were critical of quotas from the start. This does not mean they are wrong, but it suggests that the conclusion matches their prior view rather than the evidence.\nTo test the conclusion, we would need to know how many laws the parliament passed in total, how long the previous parliament took over similar laws, and how the women members voted. Without this evidence, the experts' conclusion is unsupported.",
  check: ARG_CHECK,
};

const PHOTO: Essay = {
  n: 2,
  title: "Task II − Essay on a given issue",
  prompt: "In a tense, critical situation, a photojournalist should put the camera aside and help the person in trouble.",
  task: TASK_ISSUE,
  minWords: MIN,
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Statement", text: "In a critical situation the photojournalist puts the camera down and helps", color: C.orange }] },
        {
          label: "Both sides",
          boxes: [
            { title: "For helping", text: "A human life is worth more than a photo; a journalist is a person first", color: C.green },
            { title: "For the camera", text: "A photo shows the world a disaster and brings help; one cannot help everywhere", color: C.blue },
          ],
        },
      ]),
      say: "Before you choose a position, write down the arguments on both sides. You will later use one of them as the opposing view.",
    },
    {
      pic: flow([
        { boxes: [{ title: "My position", text: "I mostly agree, with one condition", color: C.purple }] },
        {
          label: "When to do what",
          color: C.purple,
          boxes: [
            { title: "Helps", text: "A life is in danger and no one else nearby can help", color: C.green, mark: "✓" },
            { title: "Shoots", text: "Help is already there (rescuers, doctors) or the journalist can change nothing", color: C.blue, mark: "✓" },
          ],
        },
      ]),
      say: "A clear but not extreme position is the easiest to support: \"the person first, then the photo\", with a condition for when to do which.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "Nick Ut, 1972", text: "Photographed a girl burned by napalm, then took her to hospital: both the photo and the help", color: C.green },
            { title: "Kevin Carter, 1993", text: "Photo of a child weakened by famine in Sudan: it shook the world, but its author was criticised for not helping", color: C.orange },
          ],
        },
      ]),
      say: "Examples bring an argument to life. A well-known case or your own observation will both do, as long as it shows your point clearly.",
    },
    {
      pic: plan([
        { label: "1", gist: "Position: the person first, then the photo, if a life is in danger" },
        { label: "2", gist: "Argument 1: a life is worth more than a photo + the Nick Ut example" },
        { label: "3", gist: "Opposing view: a photo brings help; why it does not change the position" },
        { label: "4", gist: "Conclusion: the position in new words" },
      ]),
      say: "The plan: four paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "I agree that in a critical situation a photojournalist should first help the person and only then take pictures, if that person's life is in danger and no one else nearby can help.\nFirst, a human life is worth more than any photograph. A journalist is a human being before being a professional, and helping is their first duty. In 1972 the photographer Nick Ut photographed a girl burned by napalm, then put his camera aside and took her to hospital. This example shows that professional duty and humanity do not exclude each other.\nIt could be argued that a photograph helps thousands of people, because it shows the world a disaster and brings help. This is true when the victim is already being helped by rescuers or doctors. But if the journalist is the only one who can save a person, a future benefit cannot justify abandoning someone who is dying here and now. Kevin Carter's photograph showed the whole world the famine in Sudan, yet people still ask its author why he did not help the child.\nThus a journalist's camera matters, but when a life is in danger and no one else can help, it should be put aside.",
  check: ISSUE_CHECK,
};

const SURVEY: Essay = {
  n: 1,
  title: "Task I − Analysis of an argument",
  prompt:
    "An experienced research organisation studied the forms that discrimination takes in one of the cities of country N. In a survey, most of the participants said they had experienced discrimination at least once in their lives. Some of the participants also said they had experienced discrimination at work: of these, 19% on grounds of sex, 35% on grounds of age, 26% on grounds of appearance and 23% on grounds of religion.\nFive years later a student used the results of this study in a bachelor's thesis and concluded that in country N, in every sphere of social life, age discrimination is the biggest problem among the forms of discrimination.",
  task: TASK_ARG.replace("{who}", "student's"),
  minWords: MIN,
  steps: [
    timeStep,
    {
      pic: flow([
        { boxes: [fact("A survey in one city"), fact("At work: age 35%, appearance 26%, religion 23%, sex 19%")] },
        { label: "5 years later the student concludes", color: C.orange, boxes: [claim("In the whole country, in every sphere, the biggest problem is age discrimination")] },
      ]),
      say: "The map of the argument: the data are narrow (one city, work only), while the conclusion is broad (the whole country, every sphere).",
    },
    {
      pic: flow([
        { boxes: [claim("In the whole country, in every sphere, the biggest problem is age discrimination")] },
        { label: "But", color: C.red, boxes: [gap("City ≠ country", "Data from one city are extended to the whole country"), gap("Work ≠ every sphere", "The figures concern the workplace only")] },
        { boxes: [gap("5 years", "The data are old; things may have changed"), gap("Frequent ≠ big", "35% is the most frequent, but not necessarily the most serious")] },
      ]),
      say: "Four leaps (red), one for each paragraph. The fourth is the strongest: \"the most frequent\" and \"the biggest problem\" are different things.",
    },
    {
      pic: bars(
        [
          { name: "Age", parts: [{ size: 35, label: "35%", color: C.orange }] },
          { name: "Appearance", parts: [{ size: 26, label: "26%", color: C.blue }] },
          { name: "Religion", parts: [{ size: 23, label: "23%", color: C.blue }] },
          { name: "Sex", parts: [{ size: 19, label: "19%", color: C.blue }], under: "Total 103%: one person, several answers" },
        ],
        { nameW: 100 },
      ),
      say: "Look at the numbers too: the total is 103%, so some people named several grounds, and these percentages concern only \"some\" of the participants. That is one more argument.",
    },
    {
      pic: plan([
        { label: "1", gist: "Introduction: the conclusion is far broader than the data" },
        { label: "2", gist: "One city and work only → the whole country, every sphere" },
        { label: "3", gist: "Data from 5 years ago" },
        { label: "4", gist: "Most frequent ≠ biggest problem; 103% and \"some\"" },
        { label: "5", gist: "What study would support the conclusion + conclusion" },
      ]),
      say: "The plan: five paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "The student concludes that in country N, in every sphere of social life, the biggest problem is age discrimination. This conclusion is far broader than the data it rests on.\nFirst, the study was carried out in only one city, while the conclusion is drawn about the whole country. In other cities and in villages the situation may be quite different. Moreover, the percentages concern only discrimination experienced at work, while the student speaks of \"every sphere\": the study says nothing about schools, health care or the family.\nSecond, the student used the data five years later. In that time laws and public attitudes may have changed, so the old figures cannot describe today's situation accurately.\nThird, the fact that age discrimination was named most often (35%) does not mean that it is the biggest problem. The size of a problem also depends on its consequences: rare but severe discrimination may be more dangerous. In addition, the percentages add up to 103% and concern only some of the participants, so the differences between the forms should be judged with care.\nTo support the conclusion, a new study would be needed across the whole country and in different spheres of life, one that measured the consequences of discrimination as well as how often it occurs. Until then, the student's conclusion is unsupported.",
  check: ARG_CHECK.map((s) => s.replace("(e.g. whether quotas are good)", "(e.g. how severe discrimination is)")),
};

const PETS: Essay = {
  n: 2,
  title: "Task II − Essay on a given issue",
  prompt: "Keeping a pet in a flat, an enclosed space, is not advisable, because it poses a risk to human health.",
  task: TASK_ISSUE,
  minWords: MIN,
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Statement", text: "You should not keep a pet in a flat, because it poses a risk to health", color: C.orange }] },
        {
          label: "Both sides",
          boxes: [
            { title: "Risk", text: "Allergies, diseases passed on by animals, hygiene", color: C.red },
            { title: "Benefit", text: "Less stress, walks with a dog, less loneliness", color: C.green },
          ],
        },
      ]),
      say: "The statement has two parts: advice (\"not advisable\") and a reason (\"a risk to health\"). You will test the reason with arguments from both sides.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Risk", text: "Allergies, diseases, hygiene", color: C.red }] },
        {
          label: "Manageable",
          color: C.green,
          boxes: [
            { text: "Vaccination and visits to the vet", color: C.green, mark: "✓" },
            { text: "Cleanliness, the animal's hygiene", color: C.green, mark: "✓" },
            { text: "With allergies: choose the breed or decide against", color: C.green, mark: "✓" },
          ],
        },
        { label: "My position", color: C.purple, boxes: [{ text: "I disagree: the risk depends on care, not on the flat", color: C.purple }] },
      ]),
      say: "Do not deny the opposing view (the risk): show that it is managed by proper care. That makes the position more convincing.",
    },
    {
      pic: plan([
        { label: "1", gist: "Position: I disagree; the risk depends on care" },
        { label: "2", gist: "Argument: a pet also supports health (walks, stress) + example" },
        { label: "3", gist: "Opposing view: allergies, diseases → vaccination, cleanliness" },
        { label: "4", gist: "Conclusion: responsibility decides, not the size of the flat" },
      ]),
      say: "The plan: four paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "I disagree with the view that keeping a pet in a flat is not advisable. There is a risk to health, but it depends on how the animal is cared for, not on whether it lives in a flat.\nFirst, a pet often improves health. A dog owner goes for a walk several times a day, which is good for the heart and for physical condition in general. A pet eases stress and loneliness for people who live alone and for the elderly. An elderly neighbour I know sleeps more peacefully and worries less since she took in a cat.\nOf course, an animal can cause an allergy or pass a disease on to a person. However, these risks can be managed: vaccination, regular visits to the vet and cleanliness greatly reduce the risk of disease. A person with an allergy can choose a suitable breed or, if necessary, decide against having a pet. This is a decision for that particular person, not a rule for everyone.\nThus keeping a pet in a flat is not a danger in itself. What matters is the owner's responsibility: a well-cared-for animal helps human health more often than it harms it.",
  check: ISSUE_CHECK,
};

export const WRITE1: Paper = { id: "write1", kind: "write", variant: 1, minutes: 70, items: [], essays: [QUOTA, PHOTO] };
export const WRITE2: Paper = { id: "write2", kind: "write", variant: 2, minutes: 70, items: [], essays: [SURVEY, PETS] };
