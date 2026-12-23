import { test, expect } from "@playwright/test";

// A master's argument task opens as a plan: the sentences are tagged, the flaws picked and checked against the model
// answer, the outline grows a paragraph a flaw, and the clock starts. A position task picks a stance instead.
test("a writing task is planned by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/write3");
  const task = page.locator("#q1");
  await task.getByRole("button", { name: /Plan it by hand/ }).click();
  const piece = task.locator(".live-essayPlan");

  await piece.getByRole("button", { name: "Paragraph 1, sentence 1: tag it" }).click();
  const claim = piece.getByRole("button", { name: "Paragraph 2, sentence 1: tag it" });
  await claim.click();
  await claim.click();
  await piece.getByRole("button", { name: "One case made a rule" }).click();
  await piece.getByRole("button", { name: "I disagree with the idea itself" }).click();
  await expect(piece).toContainText("One case made a rule: point to the fact");
  await piece.getByRole("button", { name: "Check" }).click();
  await expect(piece).toContainText("✓ The claim is the last paragraph");
  await expect(piece).toContainText("1 of 4 flaws the model answer names.");
  await expect(piece).toContainText("Not a flaw in the reasoning");
  await expect(piece).toContainText("Missed: After is not because, Who was asked?, Compared with what?.");
  await piece.getByRole("button", { name: "Start the clock" }).click();
  await expect(piece).toContainText("plan: 7' left");

  const issue = page.locator("#q2");
  await issue.getByRole("button", { name: /Plan it by hand/ }).click();
  const plan = issue.locator(".live-essayPlan");
  await plan.getByRole("button", { name: "I agree, with a condition" }).click();
  await expect(plan).toContainText("Your position in one sentence: I agree, with a condition");
  await expect(plan).toContainText("Reason 2, with an example");
});
