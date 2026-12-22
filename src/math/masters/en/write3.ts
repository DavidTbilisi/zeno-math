// Zeno's own practice paper in the format of the NAEC master's exam, analytical writing, variant III: two tasks, 1 h 10 min.
import { C, flow, type Essay, type Paper } from "../kit";
import { ARG_CHECK, claim, fact, gap, ISSUE_CHECK, MIN, need, plan, TASK_ARG, TASK_ISSUE, timeStep } from "./write";

const LIGHTS: Essay = {
  n: 1,
  title: "Task I − Analysis of an argument",
  prompt:
    "Last year the city hall of city N installed 120 new lights in the central park. Over the following six months, thefts recorded in the park fell by 40% compared with the same period of the previous year. In the same period the city police took on 30 new patrol officers. In a survey the city hall ran among evening visitors to the park, 80% of the participants said they now feel safer in the park.\nOn the basis of these results the mayor concluded that street lighting is the most effective means of fighting crime, and proposed that next year's budget pay for lights in every district of the city.",
  task: TASK_ARG.replace("{who}", "mayor's"),
  minWords: MIN,
  steps: [
    timeStep,
    {
      pic: flow([
        { boxes: [fact("120 new lights in the park"), fact("40% fewer thefts in 6 months"), fact("80% of visitors feel safer")] },
        { label: "The mayor concludes", color: C.orange, boxes: [claim("Lighting is the most effective means against crime: lights in every district")] },
      ]),
      say: "The map of the argument: the three facts (blue) concern one park, while the conclusion (orange) concerns the whole city. Judge the arrow between them.",
    },
    {
      pic: flow([
        { boxes: [claim("Lighting is the most effective means: lights in every district")] },
        { label: "But", color: C.red, boxes: [gap("Cause?", "\"After the lights\" ≠ \"because of the lights\": 30 new officers at the same time"), gap("Who was asked?", "Evening visitors only; \"I feel\" ≠ less crime")] },
        { boxes: [gap("Park ≠ city", "6 months in one park are extended to every district"), gap("\"Most\"?", "No one compared lighting with other means")] },
      ]),
      say: "Four leaps (red). The first is the strongest: the text itself names another possible cause, the new police officers.",
    },
    {
      pic: flow([
        { boxes: [claim("The lights reduced theft")] },
        { label: "To test it we need", color: C.green, boxes: [need("How did theft change in districts without the lights?"), need("Where did the new officers work?")] },
        { boxes: [need("What is the result over a year or longer, not just 6 months?"), need("What do other means (patrols, cameras) cost and achieve?")] },
      ]),
      say: "What evidence would test the conclusion (green)? A comparison is best: districts with lights and without them.",
    },
    {
      pic: plan([
        { label: "1", gist: "Introduction: the facts do not support the mayor's conclusion well enough (2 sentences)" },
        { label: "2", gist: "Coinciding in time ≠ cause; new officers; 6 months is short" },
        { label: "3", gist: "The survey: visitors only; a feeling ≠ a fact" },
        { label: "4", gist: "One park → the whole city; \"most effective\" with no comparison" },
        { label: "5", gist: "What evidence would test the conclusion + conclusion" },
      ]),
      say: "The plan: five paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "The mayor concludes that street lighting is the most effective means of fighting crime and that lights should therefore be installed in every district of the city. The facts given in the text do not support this conclusion well enough.\nFirst, the fact that theft fell after the lights were installed does not mean that the lights are what reduced it. The text itself says that in the same period the police took on 30 new patrol officers; the result may have come from more patrols, or from both together. Moreover, six months is a short period, and the fall may be due to chance.\nSecond, the survey covered only evening visitors to the park, that is, people who go to the park anyway. Those who are afraid to enter the park in the evening were not included. Besides, the fact that people feel safe does not prove that crime has really fallen.\nThird, the mayor extends the result from one park to the whole city. In streets and residential districts the kinds and causes of crime may be quite different. Also, to say that lighting is \"the most effective\", it would have to be compared with other means, and the text contains no such comparison.\nTo test the conclusion, we would need to know how theft changed in districts where no lights were installed, where the new officers worked, and what result the lighting showed over a longer period. Without this evidence, the mayor's conclusion is unsupported.",
  check: ARG_CHECK.map((s) => s.replace("(e.g. whether quotas are good)", "(e.g. whether the city needs more lighting)")),
};

const PHONES: Essay = {
  n: 2,
  title: "Task II − Essay on a given issue",
  prompt: "Pupils should be banned from using mobile phones at school for the whole school day, because phones get in the way of learning.",
  task: TASK_ISSUE,
  minWords: MIN,
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "Statement", text: "Phones are banned for the whole school day, because they get in the way of learning", color: C.orange }] },
        {
          label: "Both sides",
          boxes: [
            { title: "For the ban", text: "Notifications distract; at break children look at screens, not at each other", color: C.red },
            { title: "For the phone", text: "A learning tool in lessons; contact with parents; we should teach sensible use", color: C.green },
          ],
        },
      ]),
      say: "The statement has two parts: a rule (\"the whole day\") and a reason (\"gets in the way of learning\"). Write down the arguments on both sides.",
    },
    {
      pic: flow([
        { boxes: [{ title: "My position", text: "I partly agree: in lessons yes, the whole day no", color: C.purple }] },
        {
          label: "Argument + example",
          color: C.purple,
          boxes: [
            { title: "Off in lessons", text: "Even one notification breaks attention; France 2018, the Netherlands 2024", color: C.green, mark: "✓" },
            { title: "But not a total ban", text: "A phone is also a learning tool: a stopwatch experiment in physics; UNESCO 2023", color: C.green, mark: "✓" },
          ],
        },
      ]),
      say: "A moderate position uses the best argument from each side. Every argument comes with an example: a country's law or your own experience.",
    },
    {
      pic: flow([
        { boxes: [{ title: "Opposing view", text: "Pupils will break a partial rule; a total ban is simpler", color: C.red }] },
        {
          label: "Reply",
          color: C.green,
          boxes: [
            { text: "A clear rule: in lessons the phone stays in the bag unless the teacher asks otherwise", color: C.green, mark: "✓" },
            { text: "A ban does not teach how to use technology sensibly", color: C.green, mark: "✓" },
          ],
        },
      ]),
      say: "Acknowledge the opposing view (it really is simpler) and show why it does not change your position.",
    },
    {
      pic: plan([
        { label: "1", gist: "Position: phones off in lessons, but a whole-day ban goes too far" },
        { label: "2", gist: "Argument 1: attention is broken + the examples of France and the Netherlands" },
        { label: "3", gist: "Argument 2: a phone is also a learning tool + the physics experiment, UNESCO" },
        { label: "4", gist: "Opposing view: a total ban is simpler; why it does not change the position" },
        { label: "5", gist: "Conclusion: the position in new words" },
      ]),
      say: "The plan: five paragraphs, about 180–220 words. A model answer follows below.",
    },
  ],
  model:
    "I partly agree with this view. During lessons a phone really does get in the way of learning and should be switched off, but a total ban for the whole school day is too strict a rule.\nFirst, a phone breaks attention. A single notification is enough to make a pupil lose the thread of the teacher's explanation. This is exactly why France restricted phone use in primary and lower secondary schools by law in 2018, and why the Netherlands removed phones from secondary school classrooms from 2024.\nSecond, a phone can also be a tool for learning. In a physics lesson at our school we used a phone's stopwatch to measure how long a ball takes to fall, and I remembered that experiment better than any explanation in the textbook. A 2023 UNESCO report also says that technology should be used in school when it helps learning. Besides, at break a phone is also needed to contact parents.\nIt could be argued that a partial rule is harder to keep and that pupils will break it. This is partly true, but a clear rule that the phone stays in the bag during lessons unless the teacher asks otherwise is easy to enforce. A total ban, on the other hand, does not teach pupils how to use technology sensibly.\nThus phones should be silent during lessons, but rather than banning them completely, a school should teach pupils how to use them well.",
  check: ISSUE_CHECK,
};

export const WRITE3: Paper = { id: "write3", kind: "write", variant: 3, own: true, minutes: 70, items: [], essays: [LIGHTS, PHONES] };
