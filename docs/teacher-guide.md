# Zeno for teachers, in six short videos

Each video shows one job from start to finish, with a caption for every step. Videos with a student in them show
the teacher's laptop on the left and the student's phone on the right. Click a picture to play its video.

## 1. Make a class

Sign in with your teacher's account (an admin makes an account a teacher's), open `#/teacher`, name the class and choose its grades: it
practises the skills taught in them. (Whole areas, such as all of algebra, are under More settings.) Tick **This class is part of a study** only to compare two halves of the class; homework then waits (see below). The class gets a code, a join link and a QR code to show to the room.

[![Making a class: name, grade, code, join link and QR code](media/workflows/class.png)](media/workflows/class.mp4)

## 2. Students join

A student opens the join link or scans the QR code. They make an account (their name, an email and a password), or
sign in to the one they have. The class code is already filled in; they agree to take part and press Join, and their
first question comes straight away. From then on signing in on any device brings their record back. After **Refresh**
the teacher sees them in the class and in the mastery table, by name.

[![A student joins on a phone and answers; the teacher sees them arrive](media/workflows/join.png)](media/workflows/join.mp4)

## 3. Run a lesson

The **Today** tab moves the class through the lesson: open practice, the pre-test, a timed session, the post-test,
the delayed post-test, closed. A test reaches every student's practice within half a minute. Below it, **Who is
stuck** groups the students who keep making the same mistake. Mark one **Seen** once you have helped them.

[![The pre-test and a 20-minute session reaching a student; the stuck list](media/workflows/lesson.png)](media/workflows/lesson.mp4)

## 4. Give homework

On the **Homework** tab, **Make homework for every student** gives each student their own questions, chosen from
their own answers: easier repair questions for a student on the stuck list, reviews that are due, practice aimed at
their weakest idea, and one harder question. The student finds it when they open practice. The table fills in as
they answer, and **Print the homework** gives a sheet for each student without a device at home. Under the
questions, a **Check yourself** box holds that student's answers in mixed order: an answer not in the box means
the question needs doing again, so the child can check the sheet without an adult.

Homework works at any time but during a test. Only in a class made as part of a study does it wait for the delayed
post-test, so it can't change what the study compares; such a class can be taken out of the study on the same tab.

Under the homework, **Games** assigns games from the Games menu, any with a ladder of puzzles. They open when homework
does. Each student's site lists them under "Games from your teacher", and their stars come back to a table with a
column per game: ✓ once every puzzle has two stars or more, else the stars won so far. **Take the games off** clears
the list. A class that has had games assigned can't go back into the study.

[![Homework made for each student, done on a phone, and the results on the teacher's table](media/workflows/homework.png)](media/workflows/homework.mp4)

## 5. Read the class's progress

The **Progress** tab gives the class a goal (a roadmap each student's site opens on), each topic's class average, and
the mastery table: a row per student, a column per skill, each cell the chance of a right first answer. **Find a
student's code** finds the code of a student who lost theirs, by their number in the class list.

[![The class goal, topics, the mastery table with numbers, and finding a student's code](media/workflows/progress.png)](media/workflows/progress.mp4)

## 6. Tests on paper

**Print the tests** gives the three test forms, each with its answer key. After a test written on paper, type each
sheet in on the **Study** tab: Zeno marks it as it marks answers typed online.

[![Printing the test forms, then typing a student's paper answers in to be marked](media/workflows/paper.png)](media/workflows/paper.mp4)

## Recording them again

The videos are recorded by `scripts/workflow-videos.mjs` against a running build, on an empty data folder (each
scene adds its classes and students through the API):

```bash
npm run build
PORT=8797 DATA_DIR=$(mktemp -d) TEACHER_PASSWORD=demo ADMIN_EMAILS=teacher@demo.test APP_PASSWORD= node server/index.ts &
npm run workflow-videos              # or name scenes: class join lesson homework progress paper
```

It needs `ffmpeg` with an H.264 encoder (libx264, or OpenH264 as in Fedora's ffmpeg-free) and the `drawtext`
filter, which writes the captions in a strip under the picture.
