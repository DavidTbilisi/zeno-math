// The class's tests on paper: all three forms and their answer keys, and nothing else when printed. The preview is a
// page of its own (#562): it has an address, and Back closes it.
import { expect, test } from "@playwright/test";
import { en } from "../src/locales/en.ts";
import { check, exercise, trapInputs } from "../src/math/practice.ts";
import { signIn } from "./helpers.ts";

test("a teacher prints the three test forms with answer keys", async ({ browser, request }) => {
  // Without the teacher header the config gives every page, so the teacher signs in with an account (#687).
  const page = await browser.newPage({ extraHTTPHeaders: {} });
  await signIn(page);
  const klass = await (await request.post("/api/classes", { data: { name: "Paper class", skills: ["algebra"], testLength: 6 }, headers: { "X-Teacher-Password": "e2e-teacher" } })).json();
  await page.goto("/#/teacher");
  await page.getByRole("button", { name: new RegExp(klass.code) }).click();
  await page.getByRole("link", { name: "Print the tests" }).click();
  await expect(page).toHaveURL(new RegExp(`#/teacher/${klass.code}/tests/print$`));

  const sheet = page.getByRole("main", { name: "Print the tests" });
  await expect(page.locator(".modal-backdrop, [role=dialog]")).toHaveCount(0);
  await expect(sheet.locator('[data-form="A"] .print-items > li')).toHaveCount(6);
  await expect(sheet.locator('[data-form="B"] .print-items > li')).toHaveCount(6);
  await expect(sheet.locator('[data-form="C"] .print-items > li')).toHaveCount(6);
  // Each form is a timed test: boxes for the minutes taken and the score out of its length.
  await expect(sheet.locator('[data-form="A"] .print-meta')).toContainText("Time (minutes)");
  await expect(sheet.locator('[data-form="A"] .print-meta')).toContainText(/Score: \s*\/ 6/);
  await expect(sheet.locator('[data-key="A"] li')).toHaveCount(6);
  await expect(sheet.getByText("Paper class: test, form B")).toBeVisible();
  // Every question carries its words for a screen reader too.
  for (const text of await sheet.locator('[data-form="A"] .sr-only').allTextContents()) expect(text.trim().length).toBeGreaterThan(5);

  // On paper: the sheet alone, a page per form and per key.
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-actions")).toBeHidden();
  await expect(page.locator(".teacher-main h2").first()).toBeHidden();
  const pdf = await page.pdf({ format: "A4" });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBeGreaterThanOrEqual(6);
  await page.emulateMedia({ media: "screen" });
  // The browser's Back closes it; its address opens it again, and so does a reload.
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Paper class" })).toBeVisible();
  await page.goForward();
  await page.reload();
  await expect(sheet.locator('[data-form="C"] .print-items > li')).toHaveCount(6);
  await sheet.getByRole("link", { name: "← Back to the class" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Paper class" })).toBeVisible();
});

test("printed homework carries an answer bank: the student's own answers, mixed up", async ({ browser, request }) => {
  const headers = { "X-Teacher-Password": "e2e-teacher" };
  const page = await browser.newPage({ extraHTTPHeaders: {} });
  await signIn(page);
  const { code } = await (await request.post("/api/classes", { data: { name: "Bank class", skills: ["fractions"] }, headers })).json();
  await request.post("/api/students", { data: { class: code } });
  await request.post(`/api/classes/${code}/study`, { data: { study: false }, headers });
  expect((await request.post(`/api/classes/${code}/homework`, { data: { length: 4 }, headers })).status()).toBe(201);
  await page.goto(`/#/teacher/${code}/homework/print`);

  const sheet = page.getByRole("main", { name: "Print the homework" });
  const bank = sheet.locator("[data-bank] li img");
  await expect(bank).toHaveCount(4);
  await expect(sheet.getByRole("heading", { name: "Check yourself" })).toBeVisible();
  // The same answers as the teacher's key, in another order or not: a set, not a list.
  const key = await sheet.locator("[data-key] li img").evaluateAll((xs) => xs.map((x) => x.getAttribute("alt")).sort());
  expect(await bank.evaluateAll((xs) => xs.map((x) => x.getAttribute("alt")).sort())).toEqual(key);
});

test("a parent report names the weakest skills answered on, fits one page, and asks for a placement when there are no answers", async ({ browser, request }) => {
  const headers = { "X-Teacher-Password": "e2e-teacher" };
  const page = await browser.newPage({ extraHTTPHeaders: {} });
  await signIn(page);
  const name = `Report class ${Date.now()}`;
  const { code } = await (await request.post("/api/classes", { data: { name, skills: ["fractions", "decimals", "percent", "times"] }, headers })).json();
  const answered = await (await request.post("/api/students", { data: { class: code } })).json();
  const none = await (await request.post("/api/students", { data: { class: code } })).json();
  // Answers on three of the four skills: the report names exactly those three, never the one without answers.
  let n = 0;
  for (const skill of ["fractions", "times", "percent"])
    for (let i = 0; i < 2; i++) {
      const data = {
        clientId: `report-${Date.now()}-${n++}`, student: answered.code, skill, level: 1, seed: i + 1, review: false, outcome: "revealed", solutionViewed: true,
        msTotal: 9000, shownAt: Date.now() - 9000, answers: [{ input: "12345", verdict: "wrong", ms: 9000 }], policy: "free",
      };
      expect((await request.post("/api/attempts", { data })).status()).toBe(201);
    }
  // The same known mistake on two fractions questions.
  const traps = Array.from({ length: 300 }, (_, i) => i + 1).flatMap((seed) => trapInputs(exercise("fractions", 1, seed, en.pracWords)).filter((t) => t.id === "addAcross").slice(0, 1).map((t) => ({ seed, input: t.input }))).slice(0, 2);
  for (const { seed, input } of traps) {
    const data = {
      clientId: `report-${Date.now()}-${n++}`, student: answered.code, skill: "fractions", level: 1, seed, review: false, outcome: "revealed", solutionViewed: true,
      msTotal: 9000, shownAt: Date.now() - 9000, answers: [{ input, verdict: "wrong", ms: 9000 }], policy: "free",
    };
    expect((await request.post("/api/attempts", { data })).status()).toBe(201);
  }
  const students = (await (await request.get(`/api/research/dashboard?class=${code}`, { headers })).json()).students as { id: string; code: string }[];
  const idOf = (c: string) => students.find((s) => s.code === c)!.id;

  // From the student's row on the Progress tab.
  await page.goto("/#/teacher");
  await page.getByRole("button", { name: new RegExp(code) }).click();
  await page.getByRole("tab", { name: "Progress" }).click();
  await page.locator(`a[href="#/teacher/${code}/report/${idOf(answered.code)}/print"]`).click();
  const sheet = page.getByRole("main", { name: "Parent report" });
  await expect(sheet.locator(".report-skills > li")).toHaveCount(3);
  const named = await sheet.locator(".report-skills h2").allTextContents();
  expect(named.sort()).toEqual(["Fractions", "Multiplication", "Percentages"]);
  await expect(sheet).toContainText("No placement yet");
  await expect(sheet.locator(".report-link").first()).toContainText("#/practice/");
  await expect(sheet).not.toContainText("%");
  // Only the repeated mistake is shown: the child's latest answer with it, and the checker's words.
  const mistake = sheet.locator(".report-mistake");
  await expect(mistake).toHaveCount(1);
  await expect(mistake).toContainText(`Your child's answer: ${traps[1].input}`);
  await expect(mistake).toContainText(check(exercise("fractions", 1, traps[1].seed, en.pracWords), traps[1].input, en.pracWords).hint!);

  // On paper: one A4 page.
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4" });
  expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(1);
  await page.emulateMedia({ media: "screen" });

  // No answers: the placement first, no skills.
  await page.goto(`/#/teacher/${code}/report/${idOf(none.code)}/print`);
  await expect(sheet).toContainText("Do a placement first");
  await expect(sheet.locator(".report-skills")).toHaveCount(0);
});
