// Payments (#757): the teacher sets the lesson price, ticks who came, records a payment, and sees each student's
// line and the class's; each student's site says whether they have paid.
import { expect, test, type Browser } from "@playwright/test";
import { en } from "../src/locales/en.ts";

const TEACHER = "e2e-teacher";
const w = en.site.teach;

async function studentPage(browser: Browser, student: unknown) {
  const page = await (await browser.newContext({ extraHTTPHeaders: {} })).newPage();
  await page.addInitScript((s) => localStorage.setItem("zeno.student.v1", s), JSON.stringify(student));
  return page;
}

test("the teacher keeps the register and the payments; each student sees whether they have paid", async ({ browser, page, request }) => {
  const name = `Payments ${Date.now()}`;
  const { code } = await (await request.post("/api/classes", { data: { name }, headers: { "X-Teacher-Password": TEACHER } })).json();
  const join = async (number: number) => (await request.post("/api/students", { data: { class: code, number } })).json();
  const [ana, beka] = [await join(1), await join(2)];

  await page.goto("/#/teacher");
  await page.locator(".class-item", { hasText: name }).click();
  await page.getByRole("tab", { name: w.tabs.payments }).click();
  const card = page.locator(".pay-card");
  await expect(card.getByText(w.payPriceFirst)).toBeVisible();
  await expect(card.getByRole("button", { name: w.addLesson })).toBeDisabled();

  await card.getByLabel(w.payPrice).fill("20");
  await card.getByRole("button", { name: w.paySavePrice }).click();
  await expect(card.getByText(w.payPriceNote)).toBeVisible();

  // Two lessons; both students came to the first, only № 1 to the second.
  await card.getByLabel(w.lessonDay).first().fill("2026-11-04");
  await card.getByRole("button", { name: w.addLesson }).click();
  await card.getByLabel(w.lessonDay).first().fill("2026-11-11");
  await card.getByRole("button", { name: w.addLesson }).click();
  await card.getByLabel(w.payMonth).fill("2026-11");
  const boxes = card.locator(".pay-table tbody tr");
  await expect(boxes).toHaveCount(2);
  for (const [row, col] of [[0, 0], [1, 0], [0, 1]] as const) {
    const box = boxes.nth(row).locator("td.pay-tick input").nth(col);
    await box.check();
    await expect(box).toBeChecked();
    await expect(box).toBeEnabled();
  }
  await expect(boxes.nth(0).locator("td.pay-owed")).toHaveText(/40/);
  await expect(boxes.nth(1).locator("td.pay-owed")).toHaveText(/20/);
  await expect(card.locator(".pay-table tfoot td.pay-owed")).toHaveText(/60/);

  // № 1 pays for both lessons.
  await card.getByLabel(w.payStudent).selectOption({ index: 1 });
  await card.getByLabel(w.payAmount).fill("40");
  await card.getByLabel(w.lessonDay).nth(1).fill("2026-11-11");
  await card.getByRole("button", { name: w.payRecord }).click();
  await expect(boxes.nth(0).locator("td.pay-clear")).toBeVisible();
  await expect(card.locator(".pay-table tfoot td.pay-owed")).toHaveText(/20/);
  await expect(card.locator(".pay-list li")).toHaveCount(1);

  // Each student sees their own: № 1 has paid, № 2 still owes for one lesson.
  const a = await studentPage(browser, ana);
  await a.goto("/#/");
  await expect(a.locator(".site-pay .pay-state")).toHaveText(en.site.myPayAllPaid);
  const b = await studentPage(browser, beka);
  await b.goto("/#/");
  await expect(b.locator(".site-pay .pay-state.owed")).toContainText("20");
});

test("a student added by name, before they sign in, can be ticked and owes", async ({ page, request }) => {
  const name = `Private ${Date.now()}`;
  const { code } = await (await request.post("/api/classes", { data: { name }, headers: { "X-Teacher-Password": TEACHER } })).json();
  await page.goto("/#/teacher");
  await page.locator(".class-item", { hasText: name }).click();
  await page.getByRole("tab", { name: w.tabs.payments }).click();
  const card = page.locator(".pay-card");
  await card.getByLabel(w.payPrice).fill("15");
  await card.getByRole("button", { name: w.paySavePrice }).click();
  await expect(card.getByText(w.payPriceNote)).toBeVisible();

  await card.getByLabel(w.addStudentName).fill("Nino");
  await card.getByRole("button", { name: w.addStudent }).click();
  await expect(card.getByRole("status")).toContainText("Nino");
  await card.getByLabel(w.lessonDay).first().fill("2026-11-04");
  await card.getByRole("button", { name: w.addLesson }).click();
  await card.getByLabel(w.payMonth).fill("2026-11");
  const row = card.locator(".pay-table tbody tr");
  await expect(row).toHaveCount(1);
  await expect(row.locator("th")).toContainText("Nino");
  await row.locator("td.pay-tick input").check();
  await expect(row.locator("td.pay-owed")).toHaveText(/15/);

  // A typo is taken out again with its ×.
  await card.getByLabel(w.addStudentName).fill("Ninoo");
  await card.getByRole("button", { name: w.addStudent }).click();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(2);
  await card.getByRole("button", { name: w.removeStudent.replace("{name}", "Ninoo") }).click();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(1);

  // Nino joins on her own instead of through her link: her lesson and what she owes merge into that record.
  await request.post("/api/students", { data: { class: code, number: 7 } });
  await page.getByRole("button", { name: en.teacher.refresh }).click();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(2);
  await card.getByLabel(w.mergeInto.replace("{name}", "Nino")).selectOption({ label: "№ 7" });
  await card.getByRole("button", { name: w.merge, exact: true }).click();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(1);
  await expect(card.locator(".pay-table tbody tr th")).toContainText("№ 7");
  await expect(card.locator(".pay-table tbody tr td.pay-owed")).toHaveText(/15/);
});

test("an admin picks someone who has registered, and they are in the class when they next sign in", async ({ browser, page, request }) => {
  const stamp = Date.now();
  const name = `Picked ${stamp}`;
  const { code } = await (await request.post("/api/classes", { data: { name }, headers: { "X-Teacher-Password": TEACHER } })).json();
  // She registers on her own browser and joins nothing.
  const hers = await browser.newContext({ extraHTTPHeaders: {} });
  const email = `nino-${stamp}@e2e.test`;
  expect((await hers.request.post("/api/account", { data: { email, name: "Nino Picked", password: "long enough" } })).status()).toBe(201);
  expect((await (await hers.request.get("/api/account")).json()).student).toBeNull();

  await page.goto("/#/teacher");
  await page.locator(".class-item", { hasText: name }).click();
  await page.getByRole("tab", { name: w.tabs.payments }).click();
  const card = page.locator(".pay-card");
  const add = card.getByRole("button", { name: w.addAccountButton });
  await expect(add).toBeDisabled();
  await card.getByLabel(w.addAccount).selectOption({ label: `Nino Picked · ${email}` });
  await add.click();
  await expect(card.getByRole("status").filter({ hasText: "Nino Picked" })).toBeVisible();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(1);
  await expect(card.locator(".pay-table tbody tr th")).toContainText("Nino Picked");
  // Picked a second time, she is told to be there already, and stays one row.
  await card.getByLabel(w.addAccount).selectOption({ label: `Nino Picked · ${email}` });
  await add.click();
  await expect(card.getByText(w.accountAlready.replace("{name}", "Nino Picked"))).toBeVisible();
  await expect(card.locator(".pay-table tbody tr")).toHaveCount(1);

  expect((await (await hers.request.get("/api/account")).json()).student.class).toBe(code);
});
