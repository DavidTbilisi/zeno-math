// The demo class (#1098): a class of twelve sample students and four weeks of their answers, so a tutor or a centre
// shown Zeno sees a filled teacher page before they have a class of their own. It is made in the browser from a fixed
// seed, so it looks the same every time and nothing of it reaches the server.
//
// The students are simulated, but what the page shows of them is worked out by the app's own rules: every answer goes
// through the learner model (classModel.ts), the moving average and the spaced reviews (spacing.ts) as a real student's
// would, and half the class gets its questions from the adaptive policy, half from the fixed sequence (a class testing
// "policy", arms.ts). Behind the answers each student has an ability, each skill a difficulty (the later skills
// harder), and each student one skill they are stuck on, so different students struggle with different things.
import type { ClassSummary, Dashboard } from "../api.ts";
import type { SkillId } from "../math/practiceSkills.ts";
import { BLOCK, conditionOf, type Arm } from "./arms.ts";
import { ClassModel } from "./classModel.ts";
import { cohen, describe } from "./describe.ts";
import type { Level } from "./elo.ts";
import { adaptiveChoice, fixedChoice, isMastered, learnEma, RECENT, type EmaState } from "./policy.ts";
import { rng } from "./random.ts";
import { DAY, holdOf, holds, learnSpacing, nextReview, type Hold, type Spacing } from "./spacing.ts";
import type { Example } from "./stuckList.ts";
import { DEFAULT_TEST_LENGTH, TEST_PHASES, type TestPhase } from "./testForms.ts";

export const DEMO_SEED = 1098;
/** What the demo is known by in addresses (#/teacher/demo): no real class has a code with a lower-case letter. */
export const DEMO_CODE = "demo";
export const DEMO_STUDENTS = 12;
/** Year 4 skills a tutor will recognise, roughly in the order they get harder. */
export const DEMO_SKILLS: readonly SkillId[] = [
  "tables", "columnSums", "money", "time", "divide", "shapeArea", "shadeFraction", "orderFractions", "decimals", "fractionSums",
];
/** Three lessons a week for four weeks, a dozen questions in each. */
const WEEKS = 4;
const LESSON_DAYS = [0, 2, 4];
const QUESTIONS = 12;
/** Monday 7 September 2026, the start of a school term: fixed, so the demo is the same on any day. */
const START = Date.UTC(2026, 8, 7, 9);
const MINUTE = 60_000;

/**
 * The simulated answers are only right or wrong, so the mistake a parent report shows on a skill is picked by hand: a
 * real question and a wrong answer the checker recognises, the same for every student (tests/demoClass.test.ts).
 */
const REPEATS: Partial<Record<SkillId, Example>> = Object.fromEntries(([
  { skill: "money", level: 2, seed: 2, input: "26.27" },
  { skill: "divide", level: 3, seed: 6, input: "30" },
  { skill: "shadeFraction", level: 2, seed: 2, input: "shade:0,1" },
  { skill: "decimals", level: 2, seed: 7, input: "521900" },
  { skill: "fractionSums", level: 2, seed: 7, input: "10/20" },
] satisfies Example[]).map((e) => [e.skill, e]));

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

export type DemoStudent = Dashboard["students"][number];
export type TestStat = ReturnType<typeof describe> & { finished: number };
/** As much of a class's dashboard as the demo shows: mastery by skill, and the tests by arm. */
export type DemoDashboard = Pick<Dashboard, "class" | "students" | "tests"> & { arms: Record<Arm, Record<TestPhase, TestStat>> };
export type DemoClass = { klass: ClassSummary; data: DemoDashboard };

/** The demo class from a seed: the same seed gives the same class. Students have numbers, not names; the page names them. */
export function demoClass(seed = DEMO_SEED): DemoClass {
  const r = rng(seed);
  const skills = DEMO_SKILLS;
  const difficulty = new Map(skills.map((k, i) => [k, -1.2 + (1.6 * i) / (skills.length - 1) + r.normal(0.2)]));
  const model = new ClassModel();
  const testLength = DEFAULT_TEST_LENGTH;
  const end = START + WEEKS * 7 * DAY;

  // Each student is stuck on one skill of the first eight (the last two are hard for everyone already), dealt out so
  // that no two students in a row share one.
  const stuckOn = skills.slice(0, 8).map((k) => ({ k, at: r.next() })).sort((a, b) => a.at - b.at).map((x) => x.k);
  const people = Array.from({ length: DEMO_STUDENTS }, (_, i) => {
    const general = 0.2 + r.normal(0.9);
    const stuck = stuckOn[i % stuckOn.length];
    const ability = new Map(skills.map((k) => [k, general + r.normal(0.4) - (k === stuck ? 2.2 : 0)]));
    const arm: Arm = BLOCK[i % BLOCK.length];
    return { id: `s${i + 1}`, number: i + 1, arm, stuck, ability, ema: {} as EmaState, spacing: {} as Spacing, position: 0, recent: [] as SkillId[], answered: 0, right: 0, ms: 0, lastAt: 0 };
  });
  type Person = (typeof people)[number];
  const chance = (p: Person, skill: SkillId, level: Level) => sigmoid(p.ability.get(skill)! - difficulty.get(skill)! - (level - 2));
  /**
   * A test of `testLength` questions across the class's skills at the middle level, as the student stands now: the
   * questions they would be expected to get right, give or take one, so a score doesn't swing more than a real one would.
   */
  const sit = (p: Person) => {
    const expected = skills.reduce((sum, k) => sum + chance(p, k, 2), 0) / skills.length;
    return Math.min(testLength, Math.max(0, Math.round(expected * testLength + r.normal(1)))) / testLength;
  };

  const pre = people.map(sit);
  for (let week = 0; week < WEEKS; week++)
    for (const day of LESSON_DAYS)
      for (const p of people) {
        let at = START + (week * 7 + day) * DAY + r.next() * 30 * MINUTE;
        for (let q = 0; q < QUESTIONS; q++) {
          // A spaced review due comes first, as in class practice; then the student's arm chooses.
          const due = nextReview(p.spacing, at, () => true, (k) => k, p.recent.at(-1)) as SkillId | null;
          const again = Object.keys(p.spacing).filter((k) => p.spacing[k].again) as SkillId[];
          const { skill, level } = due ? { skill: due, level: 3 as Level }
            : p.arm === "on" ? adaptiveChoice(model, p.id, skills, { ema: p.ema, again, recent: p.recent, random: r.next })
            : fixedChoice(skills, p.position++);
          const correct = r.next() < chance(p, skill, level);
          model.update({ student: p.id, skill, level, correct });
          learnEma(p.ema, skill, correct);
          // The demo has no ideas to track, so mastery is the model's and the moving average's (policy.ts, isMastered).
          learnSpacing(p.spacing, skill, correct, isMastered(skill, model.predictAt(p.id, skill, 3), { ema: p.ema }), at);
          // Practice teaches a little, and less on the skill the student is stuck on.
          p.ability.set(skill, p.ability.get(skill)! + (skill === p.stuck ? 0.01 : 0.05));
          p.recent = [...p.recent, skill].slice(-RECENT);
          const ms = (35 + r.next() * 70) * 1000;
          p.answered++;
          p.right += correct ? 1 : 0;
          p.ms += ms;
          p.lastAt = at;
          at += ms + 10_000;
        }
      }
  const post = people.map(sit);

  const score = (s: number, form: "A" | "B") => ({ form, answered: testLength, score: s, complete: true });
  const students: DemoStudent[] = people.map((p, i) => ({
    id: p.id,
    code: `DEMO${String(p.number).padStart(2, "0")}`,
    number: p.number,
    name: null,
    added: false,
    // The weaker students placed a year below.
    placed: pre[i] < 0.4 ? 3 : 4,
    arm: p.arm,
    condition: conditionOf("policy", p.arm),
    answered: p.answered,
    practiceMinutes: p.ms / MINUTE,
    // The forms alternate, so each student sits the other one after practice.
    pre: score(pre[i], i % 2 ? "B" : "A"),
    post: score(post[i], i % 2 ? "A" : "B"),
    delayed: null,
    rightFirst: p.right / p.answered,
    lastAt: p.lastAt,
    mastery: Object.fromEntries(skills.map((k) => {
      const m = model.mastery(p.id, k);
      return [k, { p: [m.p[1], m.p[2], m.p[3]], n: m.n }];
    })),
    repeats: REPEATS,
    holds: Object.fromEntries(skills.flatMap((k) => {
      const h = holdOf(p.spacing[k]);
      return h ? [[k, h]] : [];
    })) as Partial<Record<SkillId, Hold>>,
    held: Object.fromEntries(Object.entries(holds(p.spacing, skills)).map(([h, ks]) => [h, ks.length])) as Record<Hold, number>,
  }));

  // The tests by arm as the dashboard counts them (server/dashboard.ts): every student sat both, so nobody scores 0.
  const scores = (arm: Arm, t: TestPhase) => students.filter((s) => s.arm === arm).map((s) => s[t]?.score ?? 0);
  const armTests = (arm: Arm) =>
    Object.fromEntries(TEST_PHASES.map((t) => [t, { ...describe(t === "delayed" ? [] : scores(arm, t)), finished: students.filter((s) => s.arm === arm && s[t]).length }])) as Record<TestPhase, TestStat>;
  const preOf = (form: string) => describe(students.filter((s) => s.pre?.form === form).map((s) => s.pre!.score));
  const on = students.filter((s) => s.arm === "on").length;

  return {
    klass: {
      code: DEMO_CODE, name: "", owner: null, skills: [...skills], feature: "policy", study: false, createdAt: START - DAY,
      students: students.length, on, off: students.length - on, attempts: students.reduce((n, s) => n + s.answered, 0),
      phase: "posttest", sessionEnds: null, testLength, goal: null,
    },
    data: {
      class: { code: DEMO_CODE, name: "", skills: [...skills], feature: "policy", createdAt: START - DAY, phase: "posttest", sessionEnds: null, testLength },
      students,
      arms: { on: armTests("on"), off: armTests("off") },
      tests: {
        started: { pre: START - DAY, post: end, delayed: null },
        effect: { pre: cohen(scores("on", "pre"), scores("off", "pre")), post: cohen(scores("on", "post"), scores("off", "post")), delayed: null },
        forms: { A: preOf("A"), B: preOf("B") },
      },
    },
  };
}
