import { test, expect } from "@playwright/test";

// A master's reading item opens as its passage a sentence a row: a paragraph takes a role tag, a wrong sentence and
// the proof are marked, and Check tells the proof from the extra; the answer is the paper's.
test("a reading item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/read1");
  const item = page.locator("#q1");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-passMark");

  await piece.getByRole("button", { name: /^Paragraph 6: tag/ }).click();
  await expect(piece.getByRole("button", { name: /^Paragraph 6: main idea/ })).toBeVisible();
  await piece.getByRole("button", { name: "Paragraph 1, sentence 1: mark as proof" }).click();
  await piece.getByRole("button", { name: "Paragraph 6, sentence 3: mark as proof" }).click();
  await expect(piece).toContainText("2 sentences marked.");
  await piece.getByRole("button", { name: "Check" }).click();
  await expect(piece).toContainText("1 of 1 proof sentences found.");
  await expect(piece).toContainText("1 marked but not the proof");
  await piece.getByRole("button", { name: "Paragraph 1, sentence 1: mark as proof" }).click();
  await expect(piece).toContainText("✓ Exactly the proof");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Answer: (B) To describe learning");
});
