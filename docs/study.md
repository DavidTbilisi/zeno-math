# The class study

Everything about Zeno's research side: how a class study runs, the learner model, the simulations, the dry run and
the answer checker. The HTTP routes are in [api.md](api.md), the design in [architecture.md](architecture.md), and a
chapter plan for the thesis in [thesis/outline.md](thesis/outline.md).

## How a study runs

Zeno can record practice for a study that tests one feature of practice in a class. The study it was built for
compares ways of choosing exercises (an adaptive learner model against a fixed sequence). A teacher makes a class and
picks what it tests; students join it in the Practice dialog with the class code, or open the class's join link
(`#/join/<code>`, shown on the teacher page with a QR code for the board), which fills the code in. Joining takes an
account (issue #606): an email, a name and a password. The record belongs to the account, so signing in on any device
brings it back, and joining the same class twice gives the same record rather than a second one that would split the
answers and could land in the other arm. Each student is assigned an arm at random, with the feature or without it, in
blocks of four, so every class is split two-and-two as it fills.

The teacher page shows the account's name beside each student. The name and the email are for the teacher and for
signing in only: no export holds either, and the data knows a student as `s17`. The consent text a student agrees to
says so. Students who joined before accounts have a student code and, for the teacher to find a lost one, their
number in the class list; they keep both, come back with the code as before, and add it to an account once they make
one ("That was me" when signing in on the browser that holds the code, or the code typed into the join panel).

**What a class can test** (`src/model/arms.ts`, issue #268):

- *Choosing the next question* (the default): the adaptive condition against the fixed one, below.
- *Spaced review:* a skill mastered comes back after 1, 3, 7 and 21 days.
- *Steps after a miss:* a fractions operation answered wrong is worked in steps.
- *Asking what was hard:* after a miss on a skill made of ideas, the student ticks the idea that was hard.
- *Worked examples that fade:* after a miss on a skill worked in steps, a worked example, then fewer steps given each
  time, below.
- *Targeted step-down:* after an early failure on a skill made of ideas, a few questions on its weakest idea, then
  back to the skill, below. It is on trial: nobody has it but the arm with it.
- *Marking the word problem first* (issue #582): before a bar-model or proportion word problem is solved, the student
  marks each sentence given, asked, not needed or relation (and on a relation, whose amount is bigger). Every mark
  follows from the problem's structure: a sentence is given when the answer, worked again with its number changed,
  changes. Medium and hard bar-model problems sometimes carry a sentence whose number the answer doesn't use. One
  wrong mark is pointed out, then the problem is solved as before; the marks go with the attempt (`marks`) and move
  nothing. It is on trial too.
- *Where it breaks:* after a run of right answers on a skill made of ideas, a worked answer to judge, below. It is on
  trial too.

In a class testing anything but the choice of question, both arms practise adaptively, and only the feature under
test differs: the arm without it goes without it, and every other feature stays on for both, but for a feature on
trial (targeted step-down, marking the word problem first, where it breaks), which nobody else has. The server refuses an answer that shows a feature the student's
arm hasn't got, so the arms can't mix. A new feature joins the list at the end, with its switch in the browser and
its check on the server.

From then on, every question a student tries is saved: the skill, level and seed (so the exact question can be
rebuilt), each answer typed with its verdict (correct, close, wrong, or sent back for its form) and the time it took,
whether the answer was revealed or the worked solution looked at, and how long the question took in all. Finished
questions wait in the browser until the server has them, so a dropped connection loses nothing, and a retried upload
is stored once. A student can delete everything saved under their code from the dialog.

A signed-in student practises in one of two ways:

- **Class practice:** the study chooses each question from the class's skills, and the student's condition decides
  how (`src/model/policy.ts`):
  - *fixed*: the skills in curriculum order, each at levels 1, 2 and 3 with two questions per level, then round again.
  - *adaptive*: the skill and level where the learner model gives the student about a 75 % chance of a right first
    answer, as in Math Garden. It skips skills the student has mastered and skills whose prerequisites they've shown
    weakness in (under 50 % at level 2). A skill counts as mastered when every gate holds (`isMastered`): the model gives
    a hard question 80 % or more; the moving average of the student's answers on the skill (α 0.15 from a start of
    0.594, fitted on ASSISTments) has reached 0.6962, the threshold that costs there what three right in a row costs
    (thesis Table 3.9), so no skill is left behind without answers on it; and on a skill made of ideas the chance of
    knowing every idea together is at least 0.95, since a question that leaves ideas untested makes a skill look
    mastered too soon (thesis G1). The server replays the moving averages with the ideas and sends them under `ema`. A skill from the last three questions counts as
    further from the target, so practice interleaves. On a skill made of ideas (times, hcf, fractions, integers, order,
    rounding, indices and expand have a concept graph, `src/model/conceptGraph.ts`), the question is then the one bearing most on the idea the student is least
    likely to know: the server replays every stored answer into one probability per idea (`src/model/ideaState.ts`,
    sent with the plan under `ideas`), and of a hundred fresh questions the browser asks the one that needs that idea
    with the fewest others, on fractions the form asking for it alone (`exerciseFor` in `src/learner.ts`). After a
    wrong answer on such a skill that no recognised mistake explains, the student is asked what exactly was hard and
    ticks any of the question's ideas; the ticks go with the attempt (`hard`) and move those probabilities as noisy
    evidence, a ticked idea down and the others up (`tickStep`, at rates not yet fitted: a missing idea ticked half
    the time, a known one one time in ten). An attempt with nothing ticked says nothing more than the wrong answer.
    A fractions operation answered wrong is first worked in steps (`stepsOf` in `src/math/practice.ts`): each mixed
    number as an improper fraction, the lowest common denominator, each fraction over it, the tops added or
    multiplied, the reciprocal for a division, lowest terms; each step is checked as a question of its own, two tries
    and then its answer is shown, and then the student answers the whole question again. The steps go with the
    attempt (`steps`), and each step moves the ideas it needs as a question of its own would, so a wrong step says
    which idea went wrong; a question worked in steps is not asked what was hard.
  - **Worked examples that fade** (issue #266, `src/model/fading.ts`). A novice learns more from studying a worked
    example than from solving the same problem (Sweller and Cooper 1985), and the help should fade as they improve
    (Renkl and Atkinson 2003). Every calculus question comes apart into steps, each a question the checker marks
    (`worked` in `src/math/practice.ts`, from `src/math/calcSteps.ts`): a sum term by term, a product or quotient by u′
    and v′, a function of a function by its inside, then values at a point, Newton's or the iteration's first
    steps, the strip width and ordinates of the trapezium rule, the values on the way back through a network. The last
    step is the question itself. Fractions operations have their steps already. A question asked whole and missed on
    such a skill shows a worked example of the same kind with other numbers, every step done (unless it was just
    worked in steps). The next question of that kind has every step but the last done for the student, then all but
    the last two, and so on, until they solve it whole; a faded step missed moves back one step, and solving it whole
    ends the fading. Reviews and the placement are always asked whole. The server replays the fading from the
    attempts and sends it with the plan; with nobody signed in it is kept with the practice progress. A faded example
    counts in the session but not in the learner model, the moving average or the course: part of it was done for
    the student.
  - **Targeted step-down** (issue #269, `src/model/stepDown.ts`), only in the arm with it of a class testing it.
    Sending students who failed early back through every prerequisite cost about ten problems and ten points of
    completion for no gain on the post-test in an ASSISTments experiment (PSAYN42): they already got 81 % of the
    prerequisite problems right. Here the step-down goes only to the one idea the estimate says is missing. On times,
    hcf or fractions, two wrong of the first three class-practice answers bring three questions on the skill's
    weakest idea (ties to the first in the graph's order), each the question that asks for the idea most nearly
    alone, on the easiest skill and level that can (`stepDownExercise` in `src/learner.ts`); then the next question
    is on the skill again. A skill steps down once at most, and one step-down runs at a time. The questions are
    recorded with policy `stepdown`, count as class practice time, and teach the model and the ideas like any other.
    The server replays the step-down from the attempts and sends it with the plan. The teacher page counts the
    step-down questions of each arm; the outcomes that judge it are the post-test, the delayed post-test and
    completion, not right answers during practice. Until a class has run it, it is not a win.
  - **Where it breaks** (issue #577, `src/model/breaks.ts`, `src/math/whereItBreaks.ts`), only in the arm with it of
    a class testing it. A run of right answers can be habit: a student can add fractions right and still believe that
    adding the tops and the bottoms is sometimes fine. After three right class-practice answers in a row on a skill
    made of ideas, the next question is a worked answer on that skill, at the hardest level the model expects the
    student more likely than not to get right: right a quarter of the time, otherwise with one recognised mistake
    worked in (a trap of the question's own, so the working comes to exactly the answer the checker names as that
    mistake, or on times and hcf, which have no traps, a slip such as a times-table fact one row off). The student
    says whether it is right; if not, taps the line where it goes wrong and picks what went wrong from three named
    mistakes, all by tapping. It is recorded with policy `breaks` and counts as class practice time; it tells the
    learner model nothing, and moves only the idea of the mistake shown, by whether the student named it (a BKT step,
    `learnBreak` in `src/model/ideaState.ts`). The teacher page counts each arm's worked answers and the share judged
    rightly; as with step-down, the outcomes that judge the feature are the tests and completion.

  Everything else is the same for both groups: the feedback, the worked solutions, the steps after a wrong answer on
  a fractions operation, the list of what was hard (asked of both, though only the adaptive policy reads them), the
  question after each question, "How was that?" (too easy, about right, too hard: recorded as `rated` and read by
  nothing, for comparing with the model's prediction), the idea map under the question (closed until the student
  opens it; lit from the same estimates of the student's ideas, which both groups' answers move), and missed
  questions coming back three questions later. The first answer to a question is given before any step, so
  `first_correct` means what it meant before the steps.
- **Free practice:** the student picks the topic and level, as without a class.

Each attempt records who chose it (`adaptive`, `fixed`, `free` or `review`) and the model's chance of a right answer
when the question appeared (`predicted`), so the model can be checked against what happened. The browser gets the
class-wide difficulties and its student's own ratings from the server (`/api/students/:code/plan`). It carries them
forward after every answer, so class practice keeps going if the connection drops mid-lesson. The server refuses a
class-practice attempt that claims the other condition's policy, and marks every answer again with the same checker:
the verdicts stored, and the summaries the model learns from, are the server's, with the browser's kept beside any it
gave differently.

**The protocol.** The teacher runs the study from the dashboard by setting what the class is doing now. Students see
the change within half a minute:

- *Open practice:* class practice whenever students like, untimed.
- *Pre-test* / *post-test:* the test, for students who haven't finished it. Class practice waits.
- *Delayed post-test:* the same, a week or more after the post-test, on a fresh form. A post-test right after
  practice measures what was learnt that day. The delayed one measures what was kept. The page says how many days
  have passed since the post-test.
- *Timed session:* class practice with a countdown, the same window for everyone in the room, so both groups get equal
  practice time. When it ends, class practice stops; free practice stays open.
- *Closed:* no class practice.

The browser waits for the phase, and the server logs every change. An answer that reaches the server more than five
minutes after its phase ended (a test answer after its test, class practice after the practice time) is kept and
marked `late`: a tablet that was offline uploads when it can, and nothing is lost. The analysis says how many there
were.

The tests come in parallel forms, A, B and C. All three ask about the same skills at the same levels in the same
order, but with different questions, built from the class code, so every browser and the server build the same form.
Within each arm, students alternate between taking A first and B first, so a harder form can't pass for learning;
the dashboard compares the forms on the pre-test. Everyone takes C for the delayed post-test, so both arms still meet
the same questions there. A test shows no marks and no solutions. Only a wrong-*form* message
("lowest terms") allows another try, so notation isn't penalised. Passing a question counts as an answer. Each question
is answered once; the server works out which question it was from the form, so a client can't answer a question that
wasn't on its test, and marks the answer itself. A test can't be answered before the teacher starts it. Test answers
never reach the learner model, so the outcome measure stays independent of what the
adaptive condition learns from. The test length is set per class (4–30 questions, default 12).

Teachers follow a class at **`#/teacher`** (linked from the home page), signed in to a teacher's account (an admin
gives the role; see self-hosting.md, *Teachers and admins*). Each teacher sees the classes they made. There they can make classes and hand out the codes, and see for each class:

- **Who is stuck,** at the top: each student who has had ten questions or more on a skill without three right in a
  row, the way Beck and Gong (2013) define wheel-spinning. The stopping-ceiling check on ASSISTments found that more
  hints don't get such a student moving, so the list hands them to the teacher. Each row says why, when the answers
  show it: the mistake the checker named again and again, in its own words for the question; else the idea the student
  ticked as hard; else their weakest idea on a skill made of ideas. Students with the same reason are listed
  together, to be taken as a small group. A student leaves the list after three right in a row, or when the teacher
  marks them seen, until ten more questions go by. Students appear by their number in the class list (`№ 14`), or
  by their number in the study (`s3`) if they gave none, with their code only when "show student codes" is on.
- **The two arms** side by side: students, questions answered, the skills kept and the skills mastered per student,
  right first time, the model's expected chance and how far class practice was from the 75 % target, the median time
  per question, how often the worked solution was opened, and how often a question was left unfinished.
- **Mastery by skill:** one row per student, one column per skill, shaded by the chance of a right first answer at
  medium level. The scale has five bins, validated as an ordinal colour ramp for both light and dark mode, and grey
  means no answers yet. Each arm's average sits on top. Hovering a cell gives all three levels; "show numbers" puts
  the percentages in the cells. A mark says how a mastered skill holds (issue #264): ✓ mastered in practice, ★ kept,
  ↺ practised again. Mastery reached on the day is progress, not yet the result: what a student shows on the day does
  not last to the next assignment (the stopping-ceiling check). A skill is kept only once its first spaced review,
  a day or more later, goes right, and a wrong review takes it back to practice until it is mastered and kept anew.
  The student's own panel lists their skills the same way. In a class testing spaced review, the arm without it is
  asked no reviews and keeps a skill only when practice happens to come back to it a day later, so there the kept
  counts measure the feature itself, not learning: compare the arms on the tests. The thesis's H2 and H3 rules and
  the simulations are unchanged.
- **The tests,** each once the class has reached it, by intention to treat. Every student counts in their arm, and
  a question not answered counts as wrong, so a student who never sat a test scores 0 on it. ASSISTments' published
  outcome credits students for quitting, and its tutoring effect vanishes under the stricter rule. So the page shows
  each arm's mean (SD, n) over all its students, how many finished the test as a result of its own, Cohen's d of each
  test as a first look, and the form check. Each student's scores also appear beside their row in the heatmap, in
  brackets while a test is unfinished. The planned analysis (`npm run analyse`) is unchanged: it is pre-registered on
  the students who finished both the pre- and the post-test.
- **Practice time per student,** from the questions class practice chose: the check that both groups got equal time.
- **Whether the model predicts well:** the chance logged when each question appeared, against what the student then
  did, as a calibration plot (bigger dots rest on more answers), with log-loss, AUC and a table view.

The same data is at `/api/research/dashboard?class=CODE`, and the CSV download is on the page.

```bash
# from a script, with TEACHER_PASSWORD (it counts as an admin); make a class; skills: skill ids and/or areas, default every skill there is when the class is made (kept if skills are added later)
curl -X POST localhost:8787/api/classes -H 'Content-Type: application/json' -H 'X-Teacher-Password: …' \
  -d '{"name":"7B","skills":["algebra","average"]}'
# classes, with how many students are in each arm
curl localhost:8787/api/classes -H 'X-Teacher-Password: …'
# every attempt as CSV, the classes in the study (add ?class=CODE for one class, in the study or not); students appear as s1, s2, … and never by their code
curl -OJ localhost:8787/api/research/attempts.csv -H 'X-Teacher-Password: …'
# every test answer: student, feature, arm, condition, form order, test, form, question, skill, level, seed, what was typed (as JSON), verdict
curl -OJ localhost:8787/api/research/tests.csv -H 'X-Teacher-Password: …'
# move a class on: open | pretest | session (with minutes) | posttest | delayed | closed
curl -X POST localhost:8787/api/classes/CODE/phase -H 'Content-Type: application/json' -H 'X-Teacher-Password: …' \
  -d '{"phase":"session","minutes":20}'
```

**The analysis** is fixed before any data exists (`src/model/analysis.ts`) and runs on the tests export:

```bash
npm run analyse -- zeno-tests.csv
```

- *Primary:* ANCOVA. The post-test score is modelled from the condition and the pre-test score, with the form order
  (A or B first) and the class as factors when they vary. The condition's coefficient is the effect of adaptive over
  fixed practice, reported in percentage points with a 95 % confidence interval and a two-sided p-value. It also gives
  the adjusted means and d in post-test SDs.
- *Secondary:* Welch's t-test on gains.
- *Check:* form A against form B on the pre-test.
- *Descriptive:* which mistakes each group made. `npm run mistakes -- zeno-tests.csv` (or the attempts export)
  checks every wrong answer again against its question and counts the known mistakes it shows, per condition and
  phase (see [Answer checker](#answer-checker)). It works on any export, including ones made before the checker
  named mistakes, because skill, level and seed fix the question.

*Exploratory, not pre-registered:* whether what felt hard is what the model expected. After each practice question
the student may say how it felt (`rated` in the attempts export), and each attempt carries the model's chance of a
right first answer (`predicted`):

```bash
npm run ratings -- zeno-attempts.csv
```

It shows, for each rating, how many answers, the model's mean chance and the share right first time, then Spearman's
ρ between the chance and how easy it felt (too easy 1, about right 0, too hard −1). A positive ρ means questions the
model gave a higher chance felt easier. The student rates after answering, so a rating partly echoes how the answer
went; ρ is therefore also given within answers right first time and within those that were not, where the answer
itself cannot drive it. A student's answers are not independent, so the 95 % intervals come from resampling students
(2,000 resamples, a fixed seed). Every rated attempt with a prediction counts: class practice, reviews and a
signed-in student's free practice.

Only students who finished both tests are analysed; the script says how many in each group did. A test is finished,
and scored, on its own class's length (the export's `test_length`), as the dashboard counts it, so classes given tests
of different lengths are analysed together; an export from before that column takes the longest test anyone answered
for every class. It also counts, per
group, the test answers that came late and those the browser marked differently from the server (the analysis uses
the server's verdicts and keeps every answer). Report these and the practice time per group from the dashboard
alongside it.

**On paper.** **Print the tests** on the teacher page shows the class's three test forms (A, B and C), with a line for each
answer and an answer key per form; print it, or save it as a PDF. These are the questions the students' browsers
build, so a paper test can be a backup when the network fails. **Type in a paper test** on the teacher page then
takes each student's sheet: pick the student, the test and the form on the sheet, type the answers beside the same
questions, and Zeno marks them as it would online. A test not taken counts as zero, so a lesson on paper must not stay
on paper. The answers are flagged `paper` in the export, for the analysis to report. If a student wrote the other form
than theirs before taking any test (a class that wrote the pre-test before it could join), their order is swapped to
fit; after that, the form must be theirs. See *Paper tests* in [api.md](api.md).

**Screen readers.** Each question's words and maths (as MathML) are in the page for screen readers, on the screen
and on paper, so a student who can't see the picture can still take part.

Students see what taking part means before they join a class: what is saved (and that their number in the class
list is shown only to the teacher), that the class is split into two groups at random, that taking part is up to them, and how to delete everything. A class out of the study isn't split, so its students aren't told of groups or study data. **Join** waits until they tick that
they agree. Set `ADMIN_EMAILS` or `TEACHER_PASSWORD` whenever students use the server, or any of them could download the class's data.
Before collecting data from real students, check what consent and ethics approval your school or university
requires; for children, a parent's consent usually comes first.

## Learner model

`src/model/elo.ts` estimates what each student knows with an Elo-style rating (Pelánek 2016; Klinkenberg et al. 2011,
Math Garden). The chance of a right first answer is σ(ability − difficulty). Ability has three layers (overall, area,
skill), so a skill the student hasn't tried starts from what they showed in its area. Difficulty belongs to a skill
(shared by its levels) plus a smaller adjustment for each level. Each answer moves every term by the surprise (result
− prediction), with steps that shrink as evidence builds up. `mastery()` gives the chance of a right answer at each
level of a skill.

`npm run model` judges the model on students it has never seen. A fifth of the students are held out (chosen by a
hash of their id, so the split is the same on every run). Every model fits, or warms up, on the rest, then predicts
the held-out students' answers one by one, learning from each after predicting it. It reports log-loss, RMSE, AUC,
accuracy and calibration for:

- the model, and versions of it without its middle layers (ablations);
- a logistic model (`src/model/logistic.ts`), the best logistic model of Gervet et al. (2020) with three features
  from memory research added: each student's counts on the skill, its area and overall on a log scale, a recency
  record, the answers since the skill was last practised, and a difficulty per question where the data names its
  questions (shown without one too). It is fitted on the training students; see `docs/evaluation/prediction-benchmark.md`;
- two standard student models:
  - *PFA*, Performance Factors Analysis (Pavlik, Cen & Koedinger 2009): a logistic regression on each skill's earlier
    right and wrong answers.
  - *BKT*, Bayesian Knowledge Tracing (Corbett & Anderson 1994): a skill is known or not, with guess and slip. Its
    parameters per skill come from a grid search on the training students.
- three counting baselines.

```bash
npm run model -- zeno-attempts.csv                  # the CSV export
npm run model -- --observations assistments.json    # a public data set (below)
npm run model -- --simulate                         # synthetic learners with a known truth (src/model/simulate.ts)
#   --fit                    also search α, β on the training students and score the best on the held-out ones
#   --test-share 0.2 --seed 1    how many students are held out, and which
#   --calibration bins.csv   every model's calibration bins, for a plot
```

On the built-in simulation (120 students × 150 questions; 18 held out):

| model | log-loss | AUC |
|---|---|---|
| Elo, three layers | 0.550 | 0.789 |
| Elo, no area layer | 0.558 | 0.782 |
| Elo, skill layer only | 0.597 | 0.741 |
| logistic | 0.549 | 0.791 |
| PFA | 0.642 | 0.678 |
| BKT | 0.641 | 0.679 |
| per student & skill rate | 0.654 | 0.653 |
| per skill & level rate | 0.626 | 0.704 |
| overall rate | 0.693 | 0.505 |

The defaults were chosen on simulated classes, which are built with the same structure as the model, so these numbers
only show that it works. PFA and BKT know nothing of levels, which the simulation has; on data without levels that
doesn't hold them back.

**On real answers.** Until a class uses Zeno, the model can be tried on a public data set of real students. The data
set is ASSISTments 2009–2010 "skill builder" (Feng, Heffernan & Koedinger 2009): thousands of middle-school
students' first attempts at maths problems, each tagged with the skills it practises. (The importer prints the exact
numbers it keeps.) Download `skill_builder_data.csv` (the corrected
version) from the ASSISTments data site, then:

```bash
npm run import-assistments -- skill_builder_data.csv      # writes assistments.json
npm run model -- --observations assistments.json --fit --calibration assistments-bins.csv
```

The importer keeps main problems only (not the scaffolding questions a wrong answer opens), with a skill and a 0/1
first-attempt result, in the order they were answered. A problem with two skills counts once for each. Every
question is level 2, since the data has no levels. The model's area layer uses a rough grouping of the skill names
into topics (number, algebra, geometry, data, other); `elo, one area` in the output shows what that grouping adds.
Report this table: it is the evidence on real answers.

On the 853 held-out students (51,452 answers; a file imported before problem ids were kept needs importing again for
the logistic model's question difficulties):

| model | log-loss | AUC |
|---|---|---|
| Elo, three layers | 0.5607 | 0.724 |
| Elo, one area | 0.5581 | 0.728 |
| logistic | 0.5221 | 0.776 |
| logistic, no question difficulty | 0.5457 | 0.744 |
| PFA | 0.5814 | 0.701 |
| BKT | 0.5690 | 0.711 |

## Simulation study

`npm run simulate` runs the two conditions on simulated classes: 60 students, 60 questions each, on the 12 algebra
skills, 10 classes per row. Change these with `--skills`, `--students`, `--questions`, `--runs` and
`--test-length`. Simulated learners have the 38 skills Zeno had when the results in `docs/results/` were made
(`SIM_SKILLS`): the world draws its random numbers skill by skill, so a skill added later would change every number. The result depends on what a simulation has to assume, so it is run across all of these:

- **The world**, meaning how answers come from what a learner knows (`src/model/simulate.ts`):
  - *elo*: σ(ability − difficulty), the learner model's own form.
  - *irt2pl*: the same, with a discrimination per skill.
  - *bkt*: a skill is known or not, with guesses and slips. A world unlike the model's checks that the result isn't
    an artefact of simulating the model's own assumptions.
- **Learning**, meaning how much a question teaches:
  - *flat*: always the same.
  - *zpd*: most at an even chance.
- **Transfer**: how much practising a skill helps the skills built on it.
- **Rate**: how fast students learn.

Cohen's d of adaptive over fixed in true gain (the learner's real chance on every skill and level, before and
after):

| world | learning | rate | transfer 0 | transfer 0.3 | transfer 0.6 |
|---|---|---|---|---|---|
| elo | flat | 0.02 | 0.13 | 0.64 | 0.78 |
| elo | flat | 0.1 | −0.16 | 0.26 | 0.24 |
| elo | zpd | 0.02 | 0.02 | 0.39 | 0.52 |
| elo | zpd | 0.1 | −0.36 | −0.04 | 0.12 |
| irt2pl | flat | 0.02 | 0.21 | 0.72 | 0.86 |
| irt2pl | flat | 0.1 | 0.05 | 0.37 | 0.47 |
| irt2pl | zpd | 0.02 | 0.14 | 0.52 | 0.67 |
| irt2pl | zpd | 0.1 | −0.16 | 0.13 | 0.24 |
| bkt | flat | 0.02 | −0.53 | −0.14 | −0.19 |
| bkt | flat | 0.1 | −0.49 | −0.19 | −0.08 |
| bkt | zpd | 0.02 | −0.07 | −0.00 | −0.03 |
| bkt | zpd | 0.1 | −0.33 | −0.13 | 0.01 |

**Adaptive questions sit nearer the target.** In the elo and irt2pl worlds they are about 0.12 from a 75 % chance on
average, against about 0.27 for the fixed sequence. In the elo and irt2pl worlds, adaptive practice helps when practice transfers to later
skills. In the bkt world it is no better, and often worse. There, a question with a 75 % chance is mostly one on a
skill the student already knows (80–95 % right), so adaptive practice drills what is known rather than what isn't.

`npm run simulate -- --grid` also tries adaptive practice aiming at 60 % and at 85 %, and random questions. The
table gives the mean d over each world's 12 assumption sets. In brackets: how many sets had a 95 % interval above
zero (↑) and how many below (↓):

| world | adaptive (75 %) vs fixed | adaptive 60 % vs fixed | adaptive 85 % vs fixed | adaptive vs random |
|---|---|---|---|---|
| elo | +0.21 (5↑ 1↓) | +0.69 (12↑ 0↓) | −0.15 (2↑ 5↓) | +0.33 (8↑ 2↓) |
| irt2pl | +0.35 (7↑ 0↓) | +0.71 (11↑ 0↓) | +0.03 (3↑ 3↓) | +0.41 (8↑ 0↓) |
| bkt | −0.18 (0↑ 4↓) | +0.18 (7↑ 0↓) | −0.44 (0↑ 10↓) | −0.19 (0↑ 6↓) |

**A 60 % target is the robust choice.** Aiming at a 60 % chance is never worse than the fixed sequence, in any world
under any assumption, and better in 30 of the 36 sets. A simulation can't say what harder questions do to
motivation, which is why Math Garden aims at 75 %. Still, this is the strongest reason to reconsider `TARGET` in
`src/model/policy.ts` before a real study.

**Power.** `npm run simulate -- --power` runs the planned ANCOVA on what a class would actually see: 12-question
tests, answered right or wrong by chance. It counts how often p < 0.05, over 100 studies per row, so each figure is
good to about ±4 points. The table gives the range over each world's 8 assumption sets. In brackets is the highest
share of studies that came out significant for adaptive (A) or for fixed (F):

| design | world | 40 students | 80 students | 160 students |
|---|---|---|---|---|
| 12 skills, 60 questions, 12-question tests | elo | 3–5 % (A 3, F 3) | 3–7 % (A 1, F 6) | 1–4 % (A 3, F 1) |
| | irt2pl | 3–9 % (A 5, F 4) | 4–7 % (A 3, F 5) | 2–4 % (A 3, F 3) |
| | bkt | 6–38 % (A 4, F 38) | 6–68 % (A 2, F 68) | 5–86 % (A 3, F 86) |
| 4 skills, 120 questions, 24-question tests | elo | 4–13 % (A 2, F 12) | 3–23 % (A 5, F 23) | 5–39 % (A 7, F 39) |
| | irt2pl | 3–18 % (A 3, F 17) | 5–22 % (A 6, F 22) | 8–33 % (A 11, F 33) |
| | bkt | 4–19 % (A 3, F 19) | 1–25 % (A 6, F 25) | 2–41 % (A 8, F 41) |

The second design is `--skills linear,expand,factor,quadratic --questions 120 --test-length 24 --sizes 40,80,160`.

**At a 60 % target the focused design detects adaptive practice.** `--target 0.6` sets what adaptive practice aims
at. The focused design at 60 %, with a fourth size of 320 students (`docs/results/power-focused-60.csv`):

| world | 40 students | 80 students | 160 students | 320 students |
|---|---|---|---|---|
| elo | 2–20 % (A 20, F 4) | 5–46 % (A 46, F 14) | 8–76 % (A 76, F 13) | 8–91 % (A 91, F 24) |
| irt2pl | 2–20 % (A 20, F 4) | 6–42 % (A 42, F 7) | 11–71 % (A 71, F 15) | 10–89 % (A 89, F 27) |
| bkt | 2–21 % (A 21, F 3) | 1–45 % (A 45, F 2) | 2–71 % (A 71, F 1) | 3–96 % (A 96, F 2) |

Whether it can be detected depends on how a question teaches. The power output's `t` column is the mean t-statistic;
it grows with the square root of the class size, and 80 % power needs about 2.8, so students × (2.8 / t)² is the size
needed. From the 320-student rows:

- **zpd learning** (a question teaches most at an even chance): 180 to 1,100 students in total in the elo and irt2pl
  worlds, fewer the faster students learn and the more practice transfers; 180 to 310 in the bkt world at the slower
  rate.
- **flat learning** (every question teaches the same): thousands at the least, and at the faster rate the slight
  advantage is sometimes fixed's.

**What the power table means for the thesis.** As designed, the study can't detect the difference the simulation
predicts:

- **The gains are too small for the test.** With 60 questions over 12 skills, each skill gets about five questions,
  and the true gains are a few points. A 12-question test can't see that against how much students differ. Even the
  elo-world gains that look clear in true ability (d up to 0.8) shrink to d ≈ 0.05 on the test.
- **A focused study at 75 % shows fixed more often than adaptive.** Concentrating the practice on fewer skills, with
  more questions and a longer test, raises the power. But what it then detects is mostly the fixed sequence's
  advantage, at the faster learning rate or in the bkt world.
- **A focused study at 60 % could detect adaptive practice,** with a few hundred students, if questions near an even
  chance teach more than others. A null result at that size would be evidence against that as much as against
  adaptive practice.

So the thesis can't rest on a significant class result. It rests on four things:

1. the model's accuracy on real answers;
2. the simulations, with their assumptions stated;
3. the dry run, showing the system and analysis are ready;
4. this power analysis, as the reason a real study needs a focused design, a 60 % target and a few hundred students.

The CSVs behind these tables are in [`docs/results/`](results/).

## Dry run

`npm run dry-run` rehearses the whole study with simulated students against the real server, through its HTTP API:

1. It makes a class testing a feature (`--feature`, the choice of question by default) and joins 40 students, who
   are randomised to its arms in blocks.
2. It runs the pre-test, a practice session, the post-test and the delayed post-test. The simulated students don't
   forget, so the delayed post-test checks the plumbing, not forgetting. Each student answers like a browser would:
   - test questions are rebuilt from the class code;
   - practice is chosen as the browser chooses it (a step-down under way, or a worked answer to judge, for the arm with
     it, else the student's condition) from the plan the server sends, carried forward between refreshes;
   - answers are typed and marked by the real checker.
3. It downloads both exports and runs the analysis on them.

It checks the study's guarantees and fails if one breaks:

- the arms are balanced;
- the forms are counterbalanced within each arm;
- each test is on its form (C for the delayed post-test);
- every test is complete;
- every practice question is stored, and a retried upload is stored once;
- class practice follows each student's condition;
- step-down questions come only from the arm with it, in a class testing it, and so do worked answers to judge;
- the model's prediction is logged with each question;
- the planned analysis runs on the export;
- every wrong test answer could be typed;
- the server marked every answer as the browser did;
- nothing arrived after its phase.
- the dashboard's tests by intention to treat match the export;
- the stuck list matches the export.

```bash
npm run dry-run                                         # 40 students, 30 questions, 12-question tests (~10 s)
npm run dry-run -- --students 60 --world bkt --out dry-run
npm run dry-run -- --feature spaced                      # a class testing spaced review
npm run dry-run -- --feature stepdown                    # targeted step-down, on number (times, hcf, fractions)
npm run dry-run -- --feature breaks                      # where it breaks, on number too
npm run analyse -- dry-run/tests.csv
npm run model -- dry-run/attempts.csv
```

A smaller dry run is part of `npm test`, so CI checks the whole pipeline on every push.

**On the real server, under load.** `--parallel` has every student act at once, as fast as the server answers, which is
far heavier than a class at a human pace (an answer every half minute or so each); every request is timed and the
times are reported by kind. `--base` runs against a server already running, with the passwords in
`ZENO_APP_PASSWORD` and `ZENO_TEACHER_PASSWORD`, and `--clean-up` deletes its students afterwards, which takes their
answers with them and makes the server forget them in its model; the class is left, named "Dry run … (delete me)".

```bash
ZENO_APP_PASSWORD=… ZENO_TEACHER_PASSWORD=… npm run dry-run -- --base https://zeno.example.org --parallel --students 30 --feature spaced --clean-up
```

On 2 November 2026 this ran against the public server (one CPU, shared with another app, reached over the internet
through its Caddy): 30 students, 30 practice questions each and three 12-question tests, 2,290 requests in 13 s, about
170 a second against the 1 or so a class needs. Every guarantee held. Medians: 69 ms a test answer, 101 ms a practice
question (mostly the round trip); the slowest kind was fetching a student's plan, which replays the learner model, at
198 ms median and 1.04 s at the 95th percentile.

## Restore check

`npm run restore-check -- <backup.db>` is a restore drill: it copies a backup into a fresh data folder, starts Zeno on
it, and checks what the file holds against what Zeno serves from it: the file is a whole SQLite database, Zeno opens it
(not one from a newer Zeno), every class with as many students and practice questions, every practice question and
test answer in the exports, and every board opening. The backup itself isn't written to. `tests/restore.test.ts` runs
it on a backup made as the server makes them, and on a damaged one and one from a newer Zeno, which it must catch.

## Answer checker

A test score is only as good as its marking. [`tests/fixtures/answers.json`](../tests/fixtures/answers.json) has 1101 typed answers to questions from
all 106 skills, each marked the way a teacher would:

- correct;
- close (a rounding slip);
- wrong;
- form (the right idea, sent back: not simplified, not factorised, not exact, a root missing, unreadable).

`npm run checker-agreement` compares the checker's verdicts with that marking:

| teacher \ checker | correct | close | wrong | form |
|---|---|---|---|---|
| correct (496) | 492 | 0 | 1 | 3 |
| close (23) | 0 | 3 | 3 | 17 |
| wrong (472) | 0 | 0 | 472 | 0 |
| form (110) | 2 | 0 | 9 | 99 |

The checker agrees 96.8 % of the time. It marks every wrong answer wrong. It credits two answers a teacher wouldn't:

- `13*17` for "work out 13 × 17";
- an integral without `+ C`.

It rejects one right answer: `50%` as a probability.

Its other disagreements are mild:

- **Rounding slips are sent back, not marked close.** The checker gives "close" only to a pin put on a number line
  within 10 % of the line's length, so elsewhere a slip costs a retry rather than a mark.
- **A rounded decimal for an exact answer is marked wrong.** A teacher would ask for the exact value instead.
- **A few forms it can't read come back as unreadable**, such as `76.24 to 82.16`.
- **An equal expression that isn't one of the options is sent back.** `1 + 2x` for "which is equal to x + 1 + x?"
  is asked to be picked from the four offered, since any equal expression, the question itself among them, would do.

**Naming the mistake.** Many wrong answers are predictable: ½ + ⅓ answered as 2/5 (tops and bottoms added),
(2x + 7)² as 4x² + 49, x > −8 where dividing by a negative should have turned the sign round. Each question lists the
answers the known mistakes would give from its own numbers ([`src/math/mistakes.ts`](../src/math/mistakes.ts) has the
152 of them), and "right size, wrong sign" is tried on every question. A wrong answer that matches one is still marked
wrong and counts as a miss; in practice the student also reads what the slip was and a number to test it with. Tests
give no feedback, so the names appear only in the exports' analysis.

213 of the wrong answers in the corpus show a mistake a teacher would name. The checker names the same one in all 213,
and names none in the 259 wrong answers that show no known mistake. The catalogue is the author's list of common slips, not one
found in students' answers, so this says what the checker can recognise, not how often students make each mistake.

Building the corpus found two real faults, now fixed:

- About one question in forty (2.6 % of 22,800 sampled) showed its expression wrong. `-3x^3` came out as
  `x^{3} -3` in functions, calculus and expansion questions.
- Lists of exact answers like `-4 - 2sqrt(3); -4 + 2sqrt(3)` couldn't be read, because the closing bracket of
  `sqrt(3)` was taken for the list's.

Exact roots, "or" between roots and `±` are now accepted. `tests/checker.test.ts` fails if agreement drops or the
checker starts crediting wrong answers.
