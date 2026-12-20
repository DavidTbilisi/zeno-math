// Roles (#687): the admin makes an account a teacher's on the people page; that teacher, signed in, sees the classes
// they make and not the others, and a student's account is told it doesn't teach and asks to (#873).
import { expect, test, type Locator } from "@playwright/test";
import { en } from "../src/locales/en.ts";
import { signIn } from "./helpers.ts";

const w = en.teacher;

test("the admin makes a teacher, who sees only their own classes", async ({ browser, request }) => {
  const stamp = Date.now();
  const other = (await (await request.post("/api/classes", { data: { name: `Not hers ${stamp}` } })).json()).code as string;

  // A student's account: the teacher page says it doesn't teach.
  const ana = await browser.newPage({ extraHTTPHeaders: {} });
  const email = `ana-${stamp}@e2e.test`;
  await signIn(ana, email, "Ana");
  await ana.goto("/#/teacher");
  await expect(ana.getByText(w.notTeacher)).toBeVisible();
  // She asks to teach (#873); the page says it's asked.
  await ana.getByRole("button", { name: w.askTeach }).click();
  await expect(ana.getByText(w.askedTeach)).toBeVisible();

  // The admin sees the ask and makes her a teacher with one click.
  const head = await browser.newPage({ extraHTTPHeaders: {} });
  await signIn(head);
  await head.goto("/#/teacher/people");
  await expect(head.getByRole("heading", { name: w.people.title })).toBeVisible();
  const row = head.getByRole("row", { name: new RegExp(email) });
  await expect(row).toContainText(w.people.wantsTeach);
  await row.getByRole("button", { name: w.people.makeTeacher }).click();
  await expect(head.getByRole("combobox", { name: `${w.people.role}: ${email}` })).toHaveValue("teacher");

  // Now she makes a class, sees it, and doesn't see the one she wasn't given.
  await ana.reload();
  await ana.locator(".new-class").getByLabel("Name").fill(`Ana's ${stamp}`);
  // Without a grade the class would practise everything, university included: the form asks for one.
  await ana.getByRole("button", { name: "Create class" }).click();
  await expect(ana.getByRole("alert")).toHaveText(w.needGrade);
  await ana.locator(".new-class").getByRole("button", { name: "Grade 6", exact: true }).click();
  await ana.getByRole("button", { name: "Create class" }).click();
  await expect(ana.locator(".class-head h2")).toHaveText(`Ana's ${stamp}`);
  await expect(ana.locator(".class-item")).toHaveCount(1);
  await expect(ana.getByRole("link", { name: new RegExp(w.people.link) })).toHaveCount(0);

  // The admin gives her the other class; it shows up on her page.
  await head.reload();
  await head.getByRole("combobox", { name: `${w.people.owner}: Not hers ${stamp}` }).selectOption({ label: `Ana · ${email}` });
  await expect(head.getByRole("combobox", { name: `${w.people.owner}: Not hers ${stamp}` })).not.toHaveValue("");
  await ana.reload();
  await expect(ana.locator(".class-item")).toHaveCount(2);
  await expect(ana.locator(".class-item", { hasText: other })).toBeVisible();
});

test("a new teacher makes the account on the teacher's page, and a student who agreed joins as theirs is made", async ({ browser, request }) => {
  const stamp = Date.now();
  const a = en.site.account;
  const fill = async (form: Locator, name: string, email: string) => {
    await form.getByRole("button", { name: a.create }).first().click();
    await form.getByLabel(a.name).fill(name);
    await form.getByLabel(a.email).fill(email);
    await form.getByLabel(a.password, { exact: true }).fill("e2e password");
  };
  const tutor = await browser.newPage({ extraHTTPHeaders: {} });
  await tutor.goto("/#/teacher");
  const login = tutor.locator(".teacher-login");
  await fill(login, "Tamar", `tamar-${stamp}@e2e.test`);
  await expect(login.getByLabel(a.iTeach)).toBeChecked();
  await login.getByRole("button", { name: a.create }).last().click();
  await expect(tutor.getByText(w.askedTeach)).toBeVisible();

  // Once she teaches, her classes are in the bar of every page, and her account in the bar of the classes page.
  const head = await browser.newPage({ extraHTTPHeaders: {} });
  await signIn(head);
  const { accounts } = await (await head.request.get("/api/people")).json();
  const id = accounts.find((p: { email: string }) => p.email === `tamar-${stamp}@e2e.test`).id;
  expect((await head.request.post(`/api/people/${id}`, { data: { role: "teacher" } })).ok()).toBe(true);
  await tutor.goto("/#/account");
  await tutor.reload();
  await tutor.locator(".site-nav").getByRole("link", { name: w.classes, exact: true }).click();
  await expect(tutor.locator(".new-class")).toBeVisible();
  await expect(tutor.locator(".site-nav .site-account")).toHaveText("Tamar");

  const { code } = await (await request.post("/api/classes", { data: { name: `One go ${stamp}`, study: false } })).json();
  const pupil = await browser.newPage({ extraHTTPHeaders: {}, viewport: { width: 390, height: 780 } });
  await pupil.goto(`/#/join/${code}`);
  const panel = pupil.locator(".practice-join");
  // The panel opens from its top, with what joining means in view.
  await expect(panel.locator("summary")).toBeInViewport();
  await expect(panel.locator(".practice-consent")).not.toContainText(en.pracWords.ui.consentGroups);
  await panel.getByLabel(en.pracWords.ui.consentAgree).check();
  await fill(panel, "Gio", `gio-${stamp}@e2e.test`);
  await panel.getByRole("button", { name: a.create }).last().click();
  await expect(pupil.locator(".practice-class strong.mono")).toBeVisible();
});
