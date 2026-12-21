// Learner records for the class studies: classes, each testing one feature (src/model/arms.ts), students randomised to
// the arm with it or without it, and one row for each practice question a student works on. A student is a code; one who
// joined signed in to an account (accounts.ts, issue #606) belongs to it, and the teacher's page shows the account's name.
// Neither the name nor the email is ever exported: exports name students by a number ("s17"), so a published data set
// says nothing of who they are and can't be used to sign in.
import type { IncomingMessage, ServerResponse } from "node:http";
import type { DatabaseSync } from "node:sqlite";
import { randomInt, randomUUID } from "node:crypto";
import { ALL_SKILLS, AREAS, FIRST_SKILLS, SKILLS, areaOf, type Area, type SkillId } from "../src/math/practiceSkills.ts";
import { CURRICULUM, GRADES, inCurriculumOrder, skillsOfGrade, YEARS, type Grade } from "../src/model/curriculum.ts";
import { ClassModel } from "../src/model/classModel.ts";
import type { Level } from "../src/model/elo.ts";
import { evidence } from "../src/model/evaluate.ts";
import { IDEAS } from "../src/model/conceptGraph.ts";
import { hasIdeas, type IdeaState } from "../src/model/ideaState.ts";
import { learnEma, RECENT, type EmaState } from "../src/model/policy.ts";
import { learnClassSpacing, type Spacing } from "../src/model/spacing.ts";
import type { Fading } from "../src/model/fading.ts";
import { learnStepDown, noStepDown, type StepDown } from "../src/model/stepDown.ts";
import { learnBreaks, noBreaks, type Breaks } from "../src/model/breaks.ts";
import type { BreakAnswer } from "../src/math/whereItBreaks.ts";
import { RATINGS, type Rating } from "../src/model/difficulty.ts";
import { GOALS, isGoal } from "../src/model/roadmap.ts";
import { BLOCK, conditionOf, FEATURES, hasFeature, usualArm, type Arm, type Feature } from "../src/model/arms.ts";
import { dashboard, markSeen } from "./dashboard.ts";
import { initHomework, isHomework, makeHomework, setStudy, studentHomework } from "./homework.ts";
import { classGames, initClassGames, recordStars, setGames } from "./classGames.ts";
import { classPayments, forgetRegister, initPayments, setPayment, setPrice, setRegister, studentPay } from "./payments.ts";
import { initPredictions, recordPrediction } from "./predictions.ts";
import { stmt, transaction } from "./db.ts";
import { HttpError, readJson, send } from "./http.ts";
import { accountOf, initAccounts } from "./accounts.ts";
import { accountStaff, classFor, initRoles, OPEN, ownClasses, seesStudent, setOwner, staff, staffOf, type Staff } from "./roles.ts";
import { CLASS_LEN, normalizeCode, randomCode, STUDENT_LEN } from "./codes.ts";
import { PICK_CODES } from "../src/model/pickCodes.ts";
import { judgeBreak, mark, markCount, stepCount, stepsAfterMiss, trackFading, trackIdeas, type Answered, type SteppedThrough } from "./marking.ts";
import { classProtocol, initProtocol, logPhase, nextTestOrder, onTime, parseTestLength, phaseWindows, PRACTICE_PHASES, recordPaperTest, recordTestAnswer, setPhase, studentTests } from "./protocol.ts";

// An attempt is a few hundred bytes; nothing legitimate comes near this.
const MAX_ATTEMPT_BODY = 64 * 1024;

export const RESEARCH_RESOURCES = new Set(["classes", "students", "attempts", "tests", "research"]);

/** The policy class practice chooses by: adaptive, or fixed for the arm without it in a class testing the policy. */
export const CONDITIONS = ["adaptive", "fixed"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const OUTCOMES = ["solved", "revealed", "skipped"] as const;
/**
 * Who chose the question: the student's condition (class practice), the student (free practice), the review of misses,
 * the spaced review, a step-down to one idea after an early failure (stepDown.ts), homework, or a worked answer to
 * judge after a run of right answers (breaks.ts).
 */
export const POLICIES = ["adaptive", "fixed", "free", "review", "spaced", "stepdown", "homework", "breaks"] as const;
/** correct; close (nearly); wrong (a named mistake too); form (right idea, wrong form: sent back, not counted). */
export const VERDICTS = ["correct", "close", "wrong", "form"] as const;
const MAX_ANSWERS = 50;
const MAX_INPUT = 200;
const DAY = 24 * 60 * 60 * 1000;

export { normalizeCode };

export function initResearch(db: DatabaseSync) {
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      -- the arms still to hand out from the current randomisation block (JSON array)
      block TEXT NOT NULL DEFAULT '[]',
      created_at INTEGER NOT NULL
      -- skills TEXT (added below): the skills the class practises, in curriculum order (JSON array; stored when the class is made, so skills added later stay out)
    );
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      class_code TEXT NOT NULL REFERENCES classes(code),
      condition TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      -- made by the client, so a retried upload isn't stored twice
      client_id TEXT NOT NULL UNIQUE,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      skill TEXT NOT NULL,
      level INTEGER NOT NULL,
      seed INTEGER NOT NULL,
      review INTEGER NOT NULL,
      outcome TEXT NOT NULL,
      -- the rest is worked out from answers when the row is stored
      first_correct INTEGER NOT NULL,
      wrongs INTEGER NOT NULL,
      retries INTEGER NOT NULL,
      solution_viewed INTEGER NOT NULL,
      ms_first INTEGER,
      ms_total INTEGER NOT NULL,
      answers TEXT NOT NULL,
      shown_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS attempts_student ON attempts(student_id, id);
    -- a stuck student the teacher has seen (dashboard.ts): off the list until ten more questions after attempt "through"
    CREATE TABLE IF NOT EXISTS stuck_seen (
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      skill TEXT NOT NULL,
      through INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (student_id, skill)
    );
    -- a class's students (the dashboard, the exports and counterbalancing all start from them)
    CREATE INDEX IF NOT EXISTS students_class ON students(class_code, condition);
  `);
  // Columns added after the first version; databases made before get them here.
  const add = (table: string, column: string, type: string) => {
    const has = (stmt(db, `PRAGMA table_info(${table})`).all() as { name: string }[]).some((c) => c.name === column);
    if (!has) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  };
  add("classes", "skills", "TEXT");
  // A class made without a skill list used to store none, meaning every skill. Skills added since mustn't join a class
  // that has started (its tests are spread over its skills), so those classes keep the list they had; new ones store it.
  stmt(db, "UPDATE classes SET skills = ? WHERE skills IS NULL").run(JSON.stringify(inCurriculumOrder(AREAS.flatMap((a) => [...FIRST_SKILLS[a]]))));
  add("attempts", "policy", "TEXT NOT NULL DEFAULT 'free'");
  // the learner model's chance of a right first answer when the question was shown
  add("attempts", "predicted", "REAL");
  // How many of the answers the server marked differently from the browser (each keeps the browser's verdict as "client").
  add("attempts", "remarked", "INTEGER NOT NULL DEFAULT 0");
  // 1: class practice that arrived more than GRACE after the class's practice time ended (protocol.ts).
  add("attempts", "late", "INTEGER NOT NULL DEFAULT 0");
  // The ideas the student ticked as hard after a wrong answer (JSON array), or NULL: not asked, or nothing ticked.
  add("attempts", "hard", "TEXT");
  // The steps worked after a wrong answer (JSON array, one {answers, shown} per step), or NULL: not worked in steps.
  add("attempts", "steps", "TEXT");
  // A faded worked example (src/model/fading.ts): how many of its steps were shown done, or NULL: asked whole.
  add("attempts", "faded", "INTEGER");
  // How the question felt to the student once it was over (easy, right or hard: too easy, about right, too hard), or
  // NULL: they didn't say.
  add("attempts", "rated", "TEXT");
  // A word problem marked before it was solved (src/math/wordMarks.ts, #582): {picks, ms} as JSON, or NULL: not marked.
  add("attempts", "marks", "TEXT");
  // A worked answer judged (src/math/whereItBreaks.ts): {variant, said, step?, picked?} as JSON, or NULL: a question
  // answered.
  add("attempts", "breaks", "TEXT");
  // The feature a class tests (arms.ts), chosen when it is made; classes from before arms tested the policy.
  add("classes", "feature", "TEXT NOT NULL DEFAULT 'policy'");
  // The student's arm: on (with the feature) or off. Students from before arms take it from their condition, and the
  // blocks still being handed out turn their conditions into arms.
  add("students", "arm", "TEXT");
  // The student's number in the class list, if they gave one: the teacher finds a lost student code by it. It stays on
  // the teacher's page and is never exported, so the research data still knows students only by their own number.
  add("students", "list_no", "INTEGER");
  // The name the teacher gave a student they added (payments before the student signs in); an account's name wins.
  add("students", "name", "TEXT");
  // 0: the class isn't in the study (issue #299), e.g. a pilot: homework at any time, and the all-classes exports
  // leave it out. A class is in the study unless it is made out of it or the teacher takes it out.
  add("classes", "study", "INTEGER NOT NULL DEFAULT 1");
  // 1: joined while the class was out of the study, so the arm is the usual practice (usualArm), not drawn at random.
  add("students", "undrawn", "INTEGER NOT NULL DEFAULT 0");
  // The roadmap the teacher picked for the class (#461): its students' site opens on it until they choose their own.
  // NULL: no goal.
  add("classes", "goal", "TEXT");
  // Whose record it is, for a student who joined signed in or added their code to their account (#606); NULL: a code
  // alone, as every student was before accounts. An account deleted without its records leaves them as codes.
  initAccounts(db);
  initRoles(db);
  add("students", "account_id", "INTEGER REFERENCES accounts(id) ON DELETE SET NULL");
  db.exec("CREATE INDEX IF NOT EXISTS students_account ON students(account_id)");
  stmt(db, "UPDATE students SET arm = CASE condition WHEN 'fixed' THEN 'off' ELSE 'on' END WHERE arm IS NULL").run();
  stmt(db, `UPDATE classes SET block = replace(replace(block, '"adaptive"', '"on"'), '"fixed"', '"off"') WHERE block LIKE '%"adaptive"%' OR block LIKE '%"fixed"%'`).run();
  initProtocol(db);
  initHomework(db);
  initClassGames(db);
  initPayments(db);
  initPredictions(db);
}

/**
 * A class's skills from what a teacher sent: skill ids, area names (all of that area), grades of the course ("G7":
 * every skill with a level in it; G10 is grades 9–10, G12 grades 11–12, G13 university) and, as before grades, years
 * of the primary syllabus ("P4", the same as "G4"), in curriculum order.
 */
export function parseSkills(value: unknown): SkillId[] | null {
  if (value === undefined || value === null) return null;
  if (!Array.isArray(value) || !value.length) throw new HttpError(400, "skills must be a list of skills, areas or grades");
  const out = new Set<string>();
  for (const v of value) {
    const grade = typeof v === "string" && /^[PG]\d+$/.test(v) ? Number(v.slice(1)) : null;
    if (AREAS.includes(v as Area)) SKILLS[v as Area].forEach((k) => out.add(k));
    else if (grade && (v[0] === "P" ? YEARS : GRADES).includes(grade as Grade)) skillsOfGrade(grade as Grade).forEach((k) => out.add(k));
    else if (ALL_SKILLS.includes(v as SkillId)) out.add(v);
    else throw new HttpError(400, `unknown skill, area or grade: ${String(v).slice(0, 40)}`);
  }
  return inCurriculumOrder([...out]);
}
/** The highest number in a class list a student can give. */
export const MAX_LIST_NO = 99;
/** The student's number in the class list, or null when they gave none. */
export function parseListNo(value: unknown): number | null {
  if (value === undefined || value === null) return null;
  if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > MAX_LIST_NO)
    throw new HttpError(400, `number must be a whole number from 1 to ${MAX_LIST_NO}`);
  return value as number;
}
const classSkills = (json: string | null): SkillId[] => (json ? JSON.parse(json) : [...CURRICULUM]);

// ---------- the learner model and each student's ideas and moving averages, kept up to date with every stored attempt ----------

type Replay = {
  model: ClassModel; ideas: Map<number, IdeaState>; ema: Map<number, EmaState>; spacing: Map<number, Spacing>; fading: Map<number, Fading>;
  stepDown: Map<number, StepDown>; breaks: Map<number, Breaks>; lastId: number;
};
const replays = new WeakMap<DatabaseSync, Replay>();
/**
 * Replays attempts stored since the last call (all of them the first time) into the model and the students' ideas,
 * moving averages, spaced reviews, fading, step-downs and runs to a worked answer to judge.
 */
function replay(db: DatabaseSync): Replay {
  let cache = replays.get(db);
  if (!cache) replays.set(db, (cache = { model: new ClassModel(), ideas: new Map(), ema: new Map(), spacing: new Map(), fading: new Map(), stepDown: new Map(), breaks: new Map(), lastId: 0 }));
  const rows = stmt(db, `
    SELECT a.id, a.student_id, a.skill, a.level, a.seed, a.outcome, a.first_correct, a.answers, a.hard, a.steps, a.faded, a.breaks, a.shown_at, a.policy, s.arm, c.feature,
      json_array_length(a.answers) - a.retries AS counted
    FROM attempts a JOIN students s ON s.id = a.student_id JOIN classes c ON c.code = s.class_code WHERE a.id > ? ORDER BY a.id
  `).all(cache.lastId) as {
    id: number; student_id: number; skill: SkillId; level: Level; seed: number; outcome: string; first_correct: number; answers: string; hard: string | null; steps: string | null;
    faded: number | null; breaks: string | null; shown_at: number; policy: string; arm: Arm; feature: Feature; counted: number;
  }[];
  const json = <T>(v: string | null) => (v ? (JSON.parse(v) as T) : undefined);
  for (const r of rows) {
    // Counted answers are those not sent back for their form, as the export reads them (evaluate.ts, observation).
    const correct = evidence(r.counted, r.outcome, r.first_correct === 1, r.faded !== null || r.breaks !== null);
    const q = { skill: r.skill, level: r.level, seed: r.seed };
    const answers = JSON.parse(r.answers) as Answered[];
    const steps = json<SteppedThrough[]>(r.steps);
    if (correct !== null) {
      cache.model.update({ student: `s${r.student_id}`, skill: r.skill, level: r.level, correct });
      learnEma(cache.ema.get(r.student_id) ?? cache.ema.set(r.student_id, {}).get(r.student_id)!, r.skill, correct);
    }
    // On a skill made of ideas, the question is rebuilt and the student's ideas move as the browser's did (learner.ts).
    // Work on paper has no question to rebuild: it moves the skill, not its ideas, and nothing fades.
    const paper = r.policy === "paper";
    if (hasIdeas(r.skill) && !paper) {
      const ideas = cache.ideas.get(r.student_id) ?? cache.ideas.set(r.student_id, {}).get(r.student_id)!;
      trackIdeas(ideas, q, r.outcome, answers, json<string[]>(r.hard), steps, r.faded ?? undefined, json<BreakAnswer>(r.breaks));
    }
    // Then the spaced reviews, by the same rule as the browser's (learner.ts), with mastery as it stands after this answer.
    if (correct !== null) {
      const spacing = cache.spacing.get(r.student_id) ?? cache.spacing.set(r.student_id, {}).get(r.student_id)!;
      const ema = cache.ema.get(r.student_id)!;
      learnClassSpacing(spacing, cache.model, `s${r.student_id}`, ema, cache.ideas.get(r.student_id) ?? {}, r.skill, correct, r.shown_at);
    }
    // And the fading of worked examples, on the skills worked in steps.
    if (!paper) trackFading(cache.fading.get(r.student_id) ?? cache.fading.set(r.student_id, {}).get(r.student_id)!, q, r.outcome, answers, steps, r.faded ?? undefined);
    // And, for the arm with it, the step-down, with the ideas as they stand after this answer.
    if (hasFeature(r, "stepdown")) {
      const stepDown = cache.stepDown.get(r.student_id) ?? cache.stepDown.set(r.student_id, noStepDown()).get(r.student_id)!;
      learnStepDown(stepDown, { skill: r.skill, policy: r.policy, correct }, cache.ideas.get(r.student_id) ?? {});
    }
    // And, for the arm with it, the run of right answers to a worked answer to judge.
    if (hasFeature(r, "breaks")) learnBreaks(cache.breaks.get(r.student_id) ?? cache.breaks.set(r.student_id, noBreaks()).get(r.student_id)!, { skill: r.skill, policy: r.policy, correct });
    cache.lastId = r.id;
  }
  return cache;
}
export const currentModel = (db: DatabaseSync): ClassModel => replay(db).model;
/** What a student knows of each idea they have met (ideaState.ts), for the adaptive policy to aim at the weakest. */
export const currentIdeas = (db: DatabaseSync, studentId: number): IdeaState => replay(db).ideas.get(studentId) ?? {};
/** A student's moving average on each skill they have answered, for the adaptive policy's mastery rule (policy.ts). */
export const currentEma = (db: DatabaseSync, studentId: number): EmaState => replay(db).ema.get(studentId) ?? {};
/** A student's spaced reviews (spacing.ts): when each skill they have mastered comes back. */
export const currentSpacing = (db: DatabaseSync, studentId: number): Spacing => replay(db).spacing.get(studentId) ?? {};
/** A student's fading worked examples (fading.ts): how many steps they work on each skill being faded. */
export const currentFading = (db: DatabaseSync, studentId: number): Fading => replay(db).fading.get(studentId) ?? {};
/** A student's step-down (stepDown.ts): their early answers on each skill made of ideas, and the step-down under way. */
export const currentStepDown = (db: DatabaseSync, studentId: number): StepDown => replay(db).stepDown.get(studentId) ?? noStepDown();
/** A student's runs of right answers to a worked answer to judge (breaks.ts), and the skill of the one due. */
export const currentBreaks = (db: DatabaseSync, studentId: number): Breaks => replay(db).breaks.get(studentId) ?? noBreaks();
/** Deleted answers can't be taken out of the records and weights one by one: the next request replays what is left. */
export const forgetModel = (db: DatabaseSync) => replays.delete(db);

/**
 * Who a board request comes from. A board belongs to someone only through what the request carries: the teacher
 * password (a script's: the teachers' shared boards of before #687), a student code (that student's own boards), or
 * the session of an account (#608: the boards it made, in a class or not). The teacher password wins when several are
 * sent; a student code or a session each add to the other. An open server (roles.ts OPEN) takes a request carrying
 * none of them as the teachers'; otherwise it gets no boards at all.
 *
 * studentId is the class record boards are made under, so the teacher can open them: the code's, else the account's
 * latest. accountId is who is signed in, and staff whether that account teaches (#687): a teacher reads the boards of
 * their classes' students, an admin everyone's and the teachers' shared boards too.
 */
export type BoardUser = { teacher: true } | { teacher: false; studentId: number | null; accountId: number | null; staff: Staff | null };
export function boardUser(req: IncomingMessage, db: DatabaseSync): BoardUser {
  if (req.headers["x-teacher-password"] !== undefined) {
    staffOf(req, db);
    return { teacher: true };
  }
  const account = accountOf(req, db);
  const who = account && accountStaff(account);
  const code = req.headers["x-student-code"];
  if (code !== undefined) {
    const row = stmt(db, "SELECT id FROM students WHERE code = ?").get(normalizeCode(code)) as { id: number } | undefined;
    if (!row) throw new HttpError(403, "no such student code");
    return { teacher: false, studentId: row.id, accountId: account?.id ?? null, staff: who };
  }
  if (account) {
    const row = stmt(db, "SELECT id FROM students WHERE account_id = ? ORDER BY created_at DESC, id DESC LIMIT 1").get(account.id) as { id: number } | undefined;
    return { teacher: false, studentId: row?.id ?? null, accountId: account.id, staff: who };
  }
  if (OPEN) return { teacher: true };
  throw new HttpError(403, "boards need an account, a student code or the teacher password");
}
/** Whether this board user may read a student's boards: the teachers' (a script or an open server), or staff whose class it is. */
export const readsStudent = (db: DatabaseSync, user: BoardUser, studentId: number) =>
  user.teacher || (user.staff !== null && seesStudent(db, user.staff, studentId));
/** Whether a class record is this account's: its boards are then the account's too, whichever class it practises in now. */
export const studentIsAccounts = (db: DatabaseSync, studentId: number, accountId: number) =>
  !!stmt(db, "SELECT 1 FROM students WHERE id = ? AND account_id = ?").get(studentId, accountId);

/** A class's students' boards, for the teacher to open (read only). */
export const classBoards = (db: DatabaseSync, klass: string) =>
  stmt(db, `
    SELECT b.id, b.title, b.created_at AS createdAt, b.updated_at AS updatedAt, 's' || s.id AS student, s.list_no AS number, a.name
    FROM boards b JOIN students s ON s.id = b.student_id LEFT JOIN accounts a ON a.id = s.account_id WHERE s.class_code = ? ORDER BY b.updated_at DESC
  `).all(normalizeCode(klass));

function shuffled<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const isInt = (v: unknown, lo: number, hi: number): v is number => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;
const oneOf = <T extends string>(items: readonly T[], v: unknown): v is T => items.includes(v as T);

type Verdict = (typeof VERDICTS)[number];
/** An answer as stored: the server's verdict, and the browser's as client where it differed. */
type Answer = { input: string; verdict: Verdict; ms: number; client?: Verdict };
/** A step of a question worked in steps: its answers, and whether its answer was shown. */
type Step = { answers: Answer[]; shown: boolean };
export type AttemptRow = {
  clientId: string;
  skill: SkillId;
  level: number;
  seed: number;
  review: boolean;
  outcome: (typeof OUTCOMES)[number];
  policy: (typeof POLICIES)[number];
  predicted: number | null;
  firstCorrect: boolean;
  wrongs: number;
  retries: number;
  solutionViewed: boolean;
  msFirst: number | null;
  msTotal: number;
  answers: Answer[];
  shownAt: number;
  /** The ideas ticked as hard, each one of the fractions graph's, on a skill with ideas. */
  hard?: string[];
  /** The steps worked after a wrong answer, in order, no more than the question has; on a faded example, all of them. */
  steps?: Step[];
  /** A faded worked example: how many of its steps were shown done (the first ones). */
  faded?: number;
  /** How the question felt to the student once it was over: too easy, about right or too hard. */
  rated?: Rating;
  /** A word problem's sentences marked before it was solved: a mark per sentence, and how long marking took. */
  marks?: { picks: string[]; ms: number };
  /** A worked answer judged: which working was shown, and what the student said of it. */
  breaks?: BreakAnswer;
};

/** Checks an uploaded attempt and works out the summary columns from its answers, so they can't disagree. */
export function parseAttempt(body: Record<string, unknown>): AttemptRow {
  const bad = (what: string) => new HttpError(400, `invalid ${what}`);
  const { clientId, skill, level, seed, review, outcome, solutionViewed, msTotal, shownAt, answers, policy = "free", predicted = null, hard, steps, faded, rated, marks, breaks } = body;
  if (typeof clientId !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(clientId)) throw bad("clientId");
  if (!oneOf(ALL_SKILLS, skill)) throw bad("skill");
  if (!isInt(level, 1, 3)) throw bad("level");
  if (!isInt(seed, 0, 2 ** 31)) throw bad("seed");
  if (typeof review !== "boolean") throw bad("review");
  if (!oneOf(OUTCOMES, outcome)) throw bad("outcome");
  if (!oneOf(POLICIES, policy) || (policy === "review") !== review) throw bad("policy");
  if (predicted !== null && !(typeof predicted === "number" && predicted >= 0 && predicted <= 1)) throw bad("predicted");
  if (typeof solutionViewed !== "boolean") throw bad("solutionViewed");
  if (!isInt(msTotal, 0, DAY)) throw bad("msTotal");
  if (!isInt(shownAt, 0, Number.MAX_SAFE_INTEGER)) throw bad("shownAt");
  const answerList = (value: unknown, what: string): Answer[] => {
    if (!Array.isArray(value) || value.length > MAX_ANSWERS) throw bad(what);
    const list = value.map((a): Answer => {
      if (!a || typeof a !== "object" || typeof a.input !== "string" || !oneOf(VERDICTS, a.verdict) || !isInt(a.ms, 0, DAY)) throw bad("answer");
      return { input: a.input.slice(0, MAX_INPUT), verdict: a.verdict, ms: a.ms };
    });
    // Nothing follows a correct answer.
    const correctAt = list.findIndex((a) => a.verdict === "correct");
    if (correctAt >= 0 && correctAt !== list.length - 1) throw bad(what);
    return list;
  };
  const list = answerList(answers, "answers");
  const correctAt = list.findIndex((a) => a.verdict === "correct");
  // A worked answer judged ("where it breaks"): asked only as such (its own policy), with nothing typed; solved when
  // the student judged it rightly, else revealed (what was right is shown).
  let judged: BreakAnswer | undefined;
  if (breaks !== undefined || policy === "breaks") {
    const b = breaks as Partial<BreakAnswer> | undefined;
    if (policy !== "breaks" || !b || typeof b !== "object" || list.length || faded !== undefined || steps !== undefined || hard !== undefined) throw bad("breaks");
    if (!isInt(b.variant, 0, 100) || (b.said !== "right" && b.said !== "wrong")) throw bad("breaks");
    judged = b.said === "right" ? { variant: b.variant!, said: "right" } : { variant: b.variant!, said: "wrong", step: b.step, picked: b.picked };
    const right = judgeBreak({ skill, level, seed }, judged);
    if (right === null) throw bad("breaks");
    if (outcome !== (right ? "solved" : "revealed")) throw bad("outcome");
  } else if (faded === undefined) {
    // What happened has to match the answers: solved ends on a correct one; a skip had a try.
    if ((outcome === "solved") !== (correctAt >= 0)) throw bad("outcome");
    if (outcome === "skipped" && !list.length) throw bad("outcome");
  }
  // What was ticked as hard: ideas of a graph, each once, and only on a skill made of them.
  const ideas = Object.keys(IDEAS);
  if (hard !== undefined && (!hasIdeas(skill) || !Array.isArray(hard) || !hard.length || new Set(hard).size !== hard.length || !hard.every((h) => ideas.includes(h)))) throw bad("hard");
  // The student's word on the difficulty, asked only once the question is over (solved or its answer shown).
  if (rated !== undefined && (!oneOf(RATINGS, rated) || outcome === "skipped")) throw bad("rated");
  // The marks: one per sentence of the question's marked version, so only on a word problem, each a mark there is.
  if (marks !== undefined) {
    const m = marks as { picks?: unknown; ms?: unknown };
    const n = markCount({ skill, level, seed });
    if (!m || typeof m !== "object" || !Array.isArray(m.picks) || !n || m.picks.length !== n || !m.picks.every((p) => oneOf(PICK_CODES, p)) || !isInt(m.ms, 0, DAY)) throw bad("marks");
  }
  // The steps: after a wrong first answer on a skill worked in steps then, no more than the question has, each
  // answered or shown; or a faded worked example's, below.
  let stepList: Step[] | undefined;
  const n = steps !== undefined || faded !== undefined ? stepCount({ skill, level, seed }) : 0;
  const stepsOf = (from: number) => (steps as unknown[]).map((s, i): Step => {
    if (!s || typeof s !== "object" || typeof (s as Step).shown !== "boolean") throw bad("steps");
    const stepAnswers = answerList((s as Step).answers, "steps");
    if ((!stepAnswers.length && !(s as Step).shown) || (i < from && (stepAnswers.length || !(s as Step).shown))) throw bad("steps");
    return { answers: stepAnswers, shown: (s as Step).shown };
  });
  if (faded !== undefined) {
    // A faded worked example: the first `faded` steps shown done, the student's after them, and no whole answer. It is
    // solved or revealed by its last step once the student gets that far, and skipped before.
    if (!isInt(faded, 1, n - 1) || list.length || !Array.isArray(steps) || steps.length <= faded || steps.length > n) throw bad("faded");
    stepList = stepsOf(faded);
    const last = stepList.length === n ? stepList[n - 1] : null;
    const want = !last ? "skipped" : last.answers.some((a) => a.verdict === "correct") ? "solved" : "revealed";
    if (outcome !== want) throw bad("outcome");
  } else if (steps !== undefined) {
    if (!stepsAfterMiss(skill) || !Array.isArray(steps) || !steps.length || summary(list).firstCorrect || !list.length || steps.length > n) throw bad("steps");
    stepList = stepsOf(0);
  }
  return {
    clientId, skill, level, seed, review, outcome, policy, predicted, ...summary(list), solutionViewed, msFirst: list[0]?.ms ?? null, msTotal, answers: list, shownAt,
    ...(hard ? { hard: hard as string[] } : {}),
    ...(stepList ? { steps: stepList } : {}),
    ...(faded !== undefined ? { faded: faded as number } : {}),
    ...(rated !== undefined ? { rated: rated as Rating } : {}),
    ...(marks !== undefined ? { marks: { picks: [...(marks as { picks: string[] }).picks], ms: (marks as { ms: number }).ms } } : {}),
    ...(judged ? { breaks: judged } : {}),
  };
}

/** The summary columns, from the answers: a form message doesn't count as a try. */
function summary(list: readonly Answer[]) {
  const counted = list.filter((a) => a.verdict !== "form");
  return { firstCorrect: counted[0]?.verdict === "correct", wrongs: counted.filter((a) => a.verdict !== "correct").length, retries: list.length - counted.length };
}

/**
 * The attempt with every answer marked again by the server (marking.ts), and the summary worked out from those
 * verdicts. What the student did (the outcome) is the browser's account and stays as sent; where the verdicts differ,
 * remarked says how many, and the export shows both.
 */
export function markAttempt(a: AttemptRow): AttemptRow & { remarked: number } {
  const remark = (list: Answer[], step?: number) => list.map((x): Answer => {
    const verdict = mark(a, x.input, step);
    return verdict === x.verdict ? x : { ...x, verdict, client: x.verdict };
  });
  const answers = remark(a.answers);
  const steps = a.steps?.map((s, i) => ({ ...s, answers: remark(s.answers, i) }));
  const remarked = [answers, ...(steps ?? []).map((s) => s.answers)].flat().filter((x) => x.client).length;
  return { ...a, ...summary(answers), answers, ...(steps ? { steps } : {}), remarked };
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const CSV_COLUMNS = [
  "attempt", "student", "class", "feature", "arm", "condition", "policy", "predicted", "area", "skill", "level", "seed", "review", "outcome", "first_correct", "wrongs",
  "retries", "solution_viewed", "ms_first", "ms_total", "n_answers", "answers", "hard", "steps", "faded", "rated", "marks", "breaks", "remarked", "late", "shown_at", "created_at",
] as const;

const TEST_CSV_COLUMNS = [
  "response", "student", "class", "feature", "arm", "condition", "test_order", "phase", "form", "test_length", "item", "area", "skill", "level", "seed", "input",
  "verdict", "correct", "client_verdict", "late", "paper", "retries", "ms", "created_at",
] as const;
function sendCsv(res: ServerResponse, name: string, columns: readonly string[], rows: Record<string, unknown>[]) {
  const stamp = new Date().toISOString().slice(0, 10);
  res.writeHead(200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="zeno-${name}-${stamp}.csv"`,
  }).end([columns.join(","), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(","))].join("\n") + "\n");
}

export async function handleResearch(
  req: IncomingMessage, res: ServerResponse, resource: string, id: string | undefined, sub: string | undefined, query: URLSearchParams, db: DatabaseSync,
) {
  const findStudent = (code: unknown) =>
    stmt(db, `
      SELECT s.id, s.code, s.class_code AS class, s.condition, s.arm, c.feature, s.test_order FROM students s JOIN classes c ON c.code = s.class_code WHERE s.code = ?
    `).get(normalizeCode(code)) as { id: number; code: string; class: string; condition: Condition; arm: Arm; feature: Feature; test_order: string | null } | undefined;
  // An export of one class or of all of them: two statements, so the one for a class goes by the students_class index
  // (a "? IS NULL OR class_code = ?" condition would make SQLite scan every row either way). The export of all of them
  // is the study's data, so it leaves out the classes not in the study (issue #299); asked for by name, one still comes.
  // A teacher gets only their own classes (#687): one asked for by name must be theirs, and all of them are theirs.
  const forClass = (who: Staff, klass: string | null, sql: string) => {
    if (klass) return stmt(db, sql.replace("{where}", "WHERE s.class_code = ?")).all(classFor(db, who, normalizeCode(klass))) as Record<string, unknown>[];
    const [mine, value] = ownClasses(who);
    return stmt(db, sql.replace("{where}", `WHERE c.study = 1 AND ${mine}`)).all(value) as Record<string, unknown>[];
  };

  if (resource === "classes" && id && sub === "phase" && req.method === "POST") {
    return setPhase(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }

  // Homework for every student in the class, each made from their own records (issue #297).
  if (resource === "classes" && id && sub === "homework" && req.method === "POST") {
    return makeHomework(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }

  // Whether a class is in the study: anyone with its code may ask, as anyone with it may join, so the join page can say
  // what joining means. Nothing else about the class is told.
  if (resource === "classes" && id && !sub && req.method === "GET") {
    const row = stmt(db, "SELECT study = 1 AS study FROM classes WHERE code = ?").get(normalizeCode(decodeURIComponent(id))) as { study: number } | undefined;
    return row ? send(res, 200, { study: row.study === 1 }) : send(res, 404, { error: "no such class" });
  }

  // In the study or not ({ study: boolean }, issue #299).
  if (resource === "classes" && id && sub === "study" && req.method === "POST") {
    return setStudy(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }

  // The class's games ({ games: GameId[] }): its students' sites list them and send their stars.
  if (resource === "classes" && id && sub === "games" && req.method === "POST") {
    return setGames(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }

  // Payments for lessons (#757): the price, the register of lessons and who came, the payments recorded.
  if (resource === "classes" && id && sub === "payments" && req.method === "GET") {
    return classPayments(res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }
  if (resource === "classes" && id && sub === "payments" && req.method === "POST") {
    return setPayment(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }
  if (resource === "classes" && id && sub === "price" && req.method === "POST") {
    return setPrice(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }
  if (resource === "classes" && id && sub === "register" && req.method === "POST") {
    return setRegister(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))));
  }

  // The class's roadmap goal ({ goal: GoalId | null }, #461).
  if (resource === "classes" && id && sub === "goal" && req.method === "POST") {
    const code = classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id)));
    const body = await readJson(req, 4096);
    if (body.goal !== null && !isGoal(body.goal)) throw new HttpError(400, `goal must be null or one of ${GOALS.join(", ")}`);
    const done = stmt(db, "UPDATE classes SET goal = ? WHERE code = ?").run(body.goal, code);
    return done.changes ? send(res, 200, { goal: body.goal }) : send(res, 404, { error: "no such class" });
  }

  // A test written on paper, typed in by the teacher.
  if (resource === "classes" && id && sub === "paper" && req.method === "POST") {
    return recordPaperTest(req, res, db, classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id))), findStudent);
  }

  // Work done on paper (a homework sheet, a test from the book), marked by the teacher: { student: code, skill, level,
  // marks: [true, false, …] } in the order on the sheet. Each mark is stored as an answer of its own so the learner
  // model counts it as it counts one typed online; policy "paper" tells them apart in the exports.
  if (resource === "classes" && id && sub === "paperwork" && req.method === "POST") {
    const code = classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id)));
    const body = (await readJson(req, 4096)) as Record<string, unknown>;
    const student = findStudent(body.student);
    if (!student || student.class !== code) return send(res, 404, { error: "no such student in this class" });
    if (!oneOf(ALL_SKILLS, body.skill)) throw new HttpError(400, "invalid skill");
    if (!isInt(body.level, 1, 3)) throw new HttpError(400, "invalid level");
    const marks = body.marks;
    if (!Array.isArray(marks) || !marks.length || marks.length > 50 || marks.some((m) => typeof m !== "boolean")) throw new HttpError(400, "invalid marks");
    const now = Date.now();
    const batch = randomUUID();
    const insert = stmt(db, `
      INSERT INTO attempts (client_id, student_id, skill, level, seed, review, outcome, policy, predicted, first_correct, wrongs, retries,
        solution_viewed, ms_first, ms_total, answers, shown_at, remarked, late, created_at)
      VALUES (?, ?, ?, ?, 0, 0, ?, 'paper', NULL, ?, ?, 0, 0, 0, 0, ?, ?, 0, 0, ?)
    `);
    transaction(db, () => marks.forEach((right, i) => insert.run(
      `paper-${batch}-${i}`, student.id, body.skill as SkillId, body.level as number, right ? "solved" : "skipped", Number(right), Number(!right),
      JSON.stringify([{ input: "", verdict: right ? "correct" : "wrong", ms: 0 }]), now, now,
    )));
    return send(res, 201, { stored: marks.length });
  }

  // The teacher has seen a stuck student ({ student: "s3", skill, through: attempt id }).
  if (resource === "classes" && id && sub === "seen" && req.method === "POST") {
    const code = classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id)));
    const body = (await readJson(req)) as Record<string, unknown>;
    return markSeen(db, code, body.student, body.skill, body.through)
      ? send(res, 204) : send(res, 404, { error: "no such stuck student" });
  }

  // A class deleted: only one nobody has joined, so no student's records or study data can go with it (404 for no
  // such class, 409 once someone has joined; close it instead).
  // Given to a teacher by an admin (#687).
  if (resource === "classes" && id && sub === "owner" && req.method === "POST") return setOwner(req, res, db, decodeURIComponent(id));

  if (resource === "classes" && id && !sub && req.method === "DELETE") {
    const code = classFor(db, staff(req, db), normalizeCode(decodeURIComponent(id)));
    const gone = transaction(db, () => {
      if (!stmt(db, "SELECT 1 FROM classes WHERE code = ?").get(code)) return 404;
      if (stmt(db, "SELECT 1 FROM students WHERE class_code = ? LIMIT 1").get(code)) return 409;
      stmt(db, "DELETE FROM class_phases WHERE class_code = ?").run(code);
      forgetRegister(db, code);
      stmt(db, "DELETE FROM classes WHERE code = ?").run(code);
      return 204;
    });
    return gone === 204 ? send(res, 204) : send(res, gone, { error: gone === 404 ? "no such class" : "the class has students" });
  }

  if (resource === "classes" && !id) {
    const who = staff(req, db);
    if (req.method === "GET") {
      // A teacher's own classes; every class for an admin (owner: the teacher's account id, null for none).
      const [mine, value] = ownClasses(who);
      // Each count goes by the students_class index (and from there attempts_student), so no table is scanned.
      const rows = stmt(db, `
        SELECT c.code, c.name, c.skills, c.feature, c.study = 1 AS study, c.goal, c.created_at AS createdAt, c.phase, c.session_ends AS sessionEnds, c.test_length AS testLength, c.owner_id AS owner,
          (SELECT COUNT(*) FROM students s WHERE s.class_code = c.code) AS students,
          (SELECT COUNT(*) FROM students s WHERE s.class_code = c.code AND s.arm = 'on') AS "on",
          (SELECT COUNT(*) FROM students s WHERE s.class_code = c.code AND s.arm = 'off') AS "off",
          (SELECT COUNT(*) FROM attempts a JOIN students s ON s.id = a.student_id WHERE s.class_code = c.code) AS attempts
        FROM classes c WHERE ${mine} ORDER BY c.created_at
      `).all(value) as { skills: string | null; study: number }[];
      return send(res, 200, rows.map((r) => ({ ...r, skills: classSkills(r.skills), study: r.study === 1 })));
    }
    if (req.method === "POST") {
      const body = await readJson(req, MAX_ATTEMPT_BODY);
      const name = String(body.name ?? "").trim().slice(0, 100) || "Class";
      const skills = parseSkills(body.skills);
      const testLength = parseTestLength(body.testLength);
      const feature = body.feature ?? "policy";
      if (!oneOf(FEATURES, feature)) throw new HttpError(400, `feature must be one of ${FEATURES.join(", ")}`);
      const inStudy = body.study ?? true;
      if (typeof inStudy !== "boolean") throw new HttpError(400, "study must be true or false");
      const now = Date.now();
      let code = randomCode(CLASS_LEN);
      while (stmt(db, "SELECT 1 FROM classes WHERE code = ?").get(code)) code = randomCode(CLASS_LEN);
      const stored = skills ?? [...CURRICULUM];
      // The class is the teacher's who made it (a script's, with the teacher password, is nobody's: the admins').
      stmt(db, "INSERT INTO classes (code, name, skills, feature, test_length, study, created_at, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(code, name, JSON.stringify(stored), feature, testLength, inStudy ? 1 : 0, now, who.accountId);
      logPhase(db, code, "open", null, now);
      return send(res, 201, { code, name, skills: stored, feature, study: inStudy, goal: null, createdAt: now, phase: "open", sessionEnds: null, testLength, owner: who.accountId });
    }
    return send(res, 405, { error: "method not allowed" });
  }

  // A new record in the class: the next arm of its block (the usual practice in a class out of the study), a fresh code.
  // name: the teacher's, for a student added before they signed in (payments); the student takes the record over by
  // entering its code.
  const newStudent = (klass: { code: string; block: string; feature: Feature; study: number }, listNo: number | null, accountId: number | null, name: string | null) => {
    let block = JSON.parse(klass.block) as Arm[];
    if (klass.study && !block.length) block = shuffled(BLOCK);
    const arm = klass.study ? block.shift()! : usualArm(klass.feature);
    const condition = conditionOf(klass.feature, arm);
    let code = randomCode(STUDENT_LEN);
    while (findStudent(code)) code = randomCode(STUDENT_LEN);
    code = normalizeCode(code);
    stmt(db, "UPDATE classes SET block = ? WHERE code = ?").run(JSON.stringify(block), klass.code);
    const id = Number(stmt(db, "INSERT INTO students (code, class_code, condition, arm, undrawn, test_order, list_no, account_id, name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(code, klass.code, condition, arm, klass.study ? 0 : 1, nextTestOrder(db, klass.code, arm), listNo, accountId, name, Date.now()).lastInsertRowid);
    return { id, code, class: klass.code, condition, feature: klass.feature, arm };
  };

  // A student the teacher adds by name ({ name }), to keep their payments before they sign in; or takes out again. An
  // admin also puts a registered account in the class ({ account }).
  if (resource === "classes" && id && sub === "students" && req.method === "POST") {
    const who = staff(req, db);
    const classCode = classFor(db, who, normalizeCode(decodeURIComponent(id)));
    const body = await readJson(req, 4096);
    // { account: 12 }: someone who has registered goes into the class without joining it themselves; signing in brings
    // them the record (accounts.ts, studentOf). An admin's only: the class's teacher reads its students' boards and
    // answers, and an admin already reaches every account's, where a teacher could otherwise take anyone's by adding them.
    if (body.account !== undefined) {
      if (!who.admin) throw new HttpError(403, "an admin's account is needed to add a registered account");
      if (!Number.isSafeInteger(body.account)) throw new HttpError(400, "account must be an account id");
      const made = transaction(db, () => {
        const account = stmt(db, "SELECT id, name FROM accounts WHERE id = ?").get(body.account as number) as { id: number; name: string } | undefined;
        if (!account) return null;
        // In the class already (they joined, or were added before): the record they have, never a second one in the other arm.
        const mine = stmt(db, "SELECT id, code FROM students WHERE class_code = ? AND account_id = ? ORDER BY id LIMIT 1").get(classCode, account.id) as
          { id: number; code: string } | undefined;
        if (mine) return { ...mine, name: account.name, already: true };
        const klass = stmt(db, "SELECT code, block, feature, study FROM classes WHERE code = ?").get(classCode) as { code: string; block: string; feature: Feature; study: number };
        const s = newStudent(klass, null, account.id, null);
        return { id: s.id, code: s.code, name: account.name, already: false };
      });
      if (!made) return send(res, 404, { error: "no such account" });
      return send(res, made.already ? 200 : 201, { id: `s${made.id}`, code: made.code, name: made.name, already: made.already });
    }
    // { id: "s12", remove: true }: a student the teacher added and nobody has used yet (no account, no answers) goes.
    // { id: "s12", into: "s14" }: the same, but its lessons and payments move to s14 first (the student joined on
    // their own instead of through their link).
    const sid = (v: unknown) => (typeof v === "string" && /^s\d+$/.test(v) ? Number(v.slice(1)) : NaN);
    if (body.remove === true || body.into !== undefined) {
      const from = sid(body.id);
      const into = sid(body.into);
      const done = transaction(db, () => {
        const unused = stmt(db, `SELECT 1 FROM students WHERE id = ? AND class_code = ? AND name IS NOT NULL AND account_id IS NULL
          AND NOT EXISTS (SELECT 1 FROM attempts WHERE student_id = students.id)`).get(from, classCode);
        if (!unused) return false;
        if (body.into !== undefined) {
          if (into === from || !stmt(db, "SELECT 1 FROM students WHERE id = ? AND class_code = ?").get(into, classCode)) return false;
          stmt(db, "INSERT OR IGNORE INTO register_present (lesson_id, student_id) SELECT lesson_id, ? FROM register_present WHERE student_id = ?").run(into, from);
          stmt(db, "UPDATE payments SET student_id = ? WHERE student_id = ?").run(into, from);
        }
        stmt(db, "DELETE FROM students WHERE id = ?").run(from);
        return true;
      });
      return done ? send(res, 204) : send(res, 404, { error: "no student the teacher added and nobody has used yet, or no such student to merge into" });
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 80) throw new HttpError(400, "name must be 1 to 80 characters");
    const made = transaction(db, () => {
      const klass = stmt(db, "SELECT code, block, feature, study FROM classes WHERE code = ?").get(classCode) as { code: string; block: string; feature: Feature; study: number } | undefined;
      return klass ? newStudent(klass, null, null, name) : null;
    });
    if (!made) return send(res, 404, { error: "no such class" });
    return send(res, 201, { id: `s${made.id}`, code: made.code, name });
  }

  if (resource === "students") {
    if (!id && req.method === "POST") {
      const body = await readJson(req, MAX_ATTEMPT_BODY);
      const classCode = normalizeCode(body.class);
      const listNo = parseListNo(body.number);
      // Signed in, the record is the account's: the name tells the student apart, and joining the same class again
      // (another device, a second click) gives the record they have, never a second one in the other arm.
      const account = accountOf(req, db);
      // One transaction: the arm leaves the block and the student is stored together, or neither is. (node:sqlite is
      // synchronous, so nothing else runs in between anyway.)
      const joined = transaction(db, () => {
        const klass = stmt(db, "SELECT code, block, feature, study FROM classes WHERE code = ?").get(classCode) as { code: string; block: string; feature: Feature; study: number } | undefined;
        if (!klass) return null;
        if (account) {
          const mine = stmt(db, "SELECT code, condition, arm FROM students WHERE class_code = ? AND account_id = ? ORDER BY id LIMIT 1").get(klass.code, account.id) as
            { code: string; condition: Condition; arm: Arm } | undefined;
          if (mine) return { again: true as const, code: mine.code, class: klass.code, condition: mine.condition, feature: klass.feature, arm: mine.arm };
        }
        // Someone in the class already gave this number: most likely the same student on another device, who would
        // split their record (and could land in the other arm). Joined again only when they say it isn't them.
        if (listNo !== null && body.again !== true && stmt(db, "SELECT 1 FROM students WHERE class_code = ? AND list_no = ?").get(klass.code, listNo))
          return "taken" as const;
        const { id: _id, ...student } = newStudent(klass, listNo, account?.id ?? null, null);
        return student;
      });
      if (joined === "taken") return send(res, 409, { error: "a student in this class already gave that number" });
      if (!joined) return send(res, 404, { error: "no such class" });
      if ("again" in joined) {
        const { again: _again, ...student } = joined;
        return send(res, 200, student);
      }
      return send(res, 201, joined);
    }
    if (!id) return send(res, 405, { error: "method not allowed" });
    const student = findStudent(decodeURIComponent(id));
    if (!student) return send(res, 404, { error: "no such student" });
    // What the student's browser needs to choose questions: their condition and skills, where they are in the fixed
    // sequence, their last skills, the model (the class-wide weights and their own records, under "me"), their ideas and
    // their moving average on each skill.
    if (sub === "plan" && req.method === "GET") {
      const { skills } = stmt(db, "SELECT skills FROM classes WHERE code = ?").get(student.class) as { skills: string | null };
      const { position } = stmt(db, "SELECT COUNT(*) AS position FROM attempts WHERE student_id = ? AND policy = 'fixed'").get(student.id) as { position: number };
      const recent = (stmt(db, "SELECT skill FROM attempts WHERE student_id = ? ORDER BY id DESC LIMIT ?").all(student.id, RECENT) as { skill: SkillId }[])
        .map((r) => r.skill).reverse();
      const state = currentModel(db).state([`s${student.id}`]);
      const me = state.students[`s${student.id}`];
      return send(res, 200, {
        class: student.class,
        condition: student.condition,
        feature: student.feature,
        arm: student.arm,
        skills: classSkills(skills),
        position,
        recent,
        state: { ...state, students: me ? { me } : {} },
        ideas: currentIdeas(db, student.id),
        ema: currentEma(db, student.id),
        spacing: currentSpacing(db, student.id),
        fading: currentFading(db, student.id),
        stepDown: currentStepDown(db, student.id),
        breaks: currentBreaks(db, student.id),
        ...classProtocol(db, student.class),
        tests: studentTests(db, student),
        homework: studentHomework(db, student),
      });
    }
    // The stars of an assigned game, from the student's browser ({ game, stars }).
    if (sub === "games" && req.method === "POST") return recordStars(req, res, db, student);
    // The first guess on a topic page's "predict, then reveal" ({ kind, pick }): kept for the teacher, no mastery.
    if (sub === "predictions" && req.method === "POST") return recordPrediction(req, res, db, student);
    if (sub) return send(res, 404, { error: "not found" });
    if (req.method === "GET") {
      const { n } = stmt(db, "SELECT COUNT(*) AS n FROM attempts WHERE student_id = ?").get(student.id) as { n: number };
      const { goal } = stmt(db, "SELECT goal FROM classes WHERE code = ?").get(student.class) as { goal: string | null };
      // Homework still to do, for the student's home page to say so (null: none open, none made, or all done).
      const hw = studentHomework(db, student);
      const homework = hw && hw.done.length < hw.items.length ? { left: hw.items.length - hw.done.length, of: hw.items.length } : null;
      return send(res, 200, { code: student.code, class: student.class, condition: student.condition, feature: student.feature, arm: student.arm, answered: n, goal, games: classGames(db, student.class), pay: studentPay(db, student), homework });
    }
    // Knowing the code is enough to wipe the record: it is all that ties the answers to the student.
    if (req.method === "DELETE") {
      stmt(db, "DELETE FROM students WHERE id = ?").run(student.id);
      forgetModel(db);
      return send(res, 204);
    }
    return send(res, 405, { error: "method not allowed" });
  }

  if (resource === "tests" && !id && req.method === "POST") return recordTestAnswer(req, res, db, findStudent);

  if (resource === "attempts" && !id) {
    if (req.method !== "POST") return send(res, 405, { error: "method not allowed" });
    const body = await readJson(req, MAX_ATTEMPT_BODY);
    const student = findStudent(body.student);
    if (!student) return send(res, 404, { error: "no such student" });
    const a = markAttempt(parseAttempt(body));
    // Class practice is chosen by the student's own condition, and a feature the student's arm hasn't got doesn't show
    // in their answers: anything else would mix the arms up.
    const classPractice = a.policy === "adaptive" || a.policy === "fixed";
    if (classPractice && a.policy !== student.condition) throw new HttpError(400, "invalid policy");
    if (a.policy === "spaced" && !hasFeature(student, "spaced")) throw new HttpError(400, "invalid policy");
    if (a.policy === "stepdown" && !hasFeature(student, "stepdown")) throw new HttpError(400, "invalid policy");
    if (a.steps && !hasFeature(student, "steps")) throw new HttpError(400, "invalid steps");
    if (a.hard && !hasFeature(student, "hard")) throw new HttpError(400, "invalid hard");
    if (a.faded && !hasFeature(student, "faded")) throw new HttpError(400, "invalid faded");
    if (a.marks && !hasFeature(student, "marking")) throw new HttpError(400, "invalid marks");
    if (a.breaks && !hasFeature(student, "breaks")) throw new HttpError(400, "invalid breaks");
    // Homework is the student's own questions: an answer to anything else isn't homework.
    if (a.policy === "homework" && !isHomework(db, student.id, a)) throw new HttpError(400, "invalid policy");
    const now = Date.now();
    // Class practice belongs in practice time; arriving long after it ended, it is kept and marked late.
    const late = (classPractice || a.policy === "stepdown" || a.policy === "breaks") && !onTime(phaseWindows(db, student.class), PRACTICE_PHASES, now);
    const result = stmt(db, `
      INSERT OR IGNORE INTO attempts (client_id, student_id, skill, level, seed, review, outcome, policy, predicted, first_correct, wrongs,
        retries, solution_viewed, ms_first, ms_total, answers, shown_at, remarked, late, hard, steps, faded, rated, marks, breaks, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      a.clientId, student.id, a.skill, a.level, a.seed, Number(a.review), a.outcome, a.policy, a.predicted, Number(a.firstCorrect), a.wrongs, a.retries,
      Number(a.solutionViewed), a.msFirst, a.msTotal, JSON.stringify(a.answers), a.shownAt, a.remarked, Number(late), a.hard ? JSON.stringify(a.hard) : null,
      a.steps ? JSON.stringify(a.steps) : null, a.faded ?? null, a.rated ?? null, a.marks ? JSON.stringify(a.marks) : null, a.breaks ? JSON.stringify(a.breaks) : null, now,
    );
    // 200 for a repeat of one already stored: the client can drop it from its outbox either way.
    return send(res, result.changes ? 201 : 200, { stored: result.changes === 1 });
  }

  // The teacher's dashboard for one class (?class=CODE).
  if (resource === "research" && id === "dashboard" && req.method === "GET") {
    const data = dashboard(db, classFor(db, staff(req, db), normalizeCode(query.get("class"))));
    return data ? send(res, 200, data) : send(res, 404, { error: "no such class" });
  }

  // Every attempt as CSV, for R / pandas; ?class=CODE for one class.
  if (resource === "research" && id === "attempts.csv" && req.method === "GET") {
    const rows = forClass(staff(req, db), query.get("class"), `
      SELECT a.id AS attempt, 's' || s.id AS student, s.class_code AS class, c.feature, s.arm, s.condition, a.policy, a.predicted, a.skill, a.level, a.seed, a.review,
        a.outcome, a.first_correct, a.wrongs, a.retries, a.solution_viewed, a.ms_first, a.ms_total, a.answers, a.hard, a.steps, a.faded, a.rated, a.marks, a.breaks, a.remarked, a.late, a.shown_at, a.created_at,
        json_array_length(a.answers) AS n_answers
      FROM attempts a JOIN students s ON s.id = a.student_id JOIN classes c ON c.code = s.class_code
      {where}
      ORDER BY a.id
    `);
    return sendCsv(res, "attempts", CSV_COLUMNS, rows.map((r) => ({
      ...r,
      area: areaOf(r.skill as SkillId),
      shown_at: new Date(r.shown_at as number).toISOString(),
      created_at: new Date(r.created_at as number).toISOString(),
    })));
  }

  // Every test answer as CSV, one row per student, test and question; ?class=CODE for one class. What was typed is a
  // JSON string, so a spreadsheet never reads an answer like "=1+2" as a formula.
  if (resource === "research" && id === "tests.csv" && req.method === "GET") {
    const rows = forClass(staff(req, db), query.get("class"), `
      SELECT t.id AS response, 's' || s.id AS student, s.class_code AS class, c.feature, s.arm, s.condition, COALESCE(s.test_order, '') AS test_order,
        t.phase, t.form, c.test_length, t.item, t.skill, t.level, t.seed, t.input, t.verdict, t.verdict = 'correct' AS correct,
        t.client_verdict, t.late, t.paper, t.retries, t.ms, t.created_at
      FROM test_responses t JOIN students s ON s.id = t.student_id JOIN classes c ON c.code = s.class_code
      {where}
      ORDER BY s.id, t.phase DESC, t.item
    `);
    return sendCsv(res, "tests", TEST_CSV_COLUMNS, rows.map((r) => ({
      ...r,
      area: areaOf(r.skill as SkillId),
      input: JSON.stringify(r.input),
      created_at: new Date(r.created_at as number).toISOString(),
    })));
  }

  return send(res, 404, { error: "not found" });
}
