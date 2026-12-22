import { test, expect } from "@playwright/test";

// A master's truth-teller item opens by hand: suppose Levan a liar, the first statement says what that forces, set it
// and the second statement turns red; the surviving case fits, and the answer is named with its letter.
test("a truth-tellers and liars item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/logic3");
  const item = page.locator("#q11");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-liars");
  await piece.getByRole("button", { name: "Levan: liar", exact: true }).click();
  await expect(piece).toContainText("Holds only if Maka: truth-teller.");
  await piece.getByRole("button", { name: "Maka: truth-teller", exact: true }).click();
  await expect(piece).toContainText("Cannot hold: this supposition is ruled out.");
  await expect(piece).toContainText("Cases: 1 of 4 reached");
  await piece.getByRole("button", { name: "Levan: truth-teller", exact: true }).click();
  await piece.getByRole("button", { name: "Maka: liar", exact: true }).click();
  await expect(piece).toContainText("This case fits every statement.");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Certain: I, III. Answer (E).");
});
