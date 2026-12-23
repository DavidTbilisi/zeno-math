import { test, expect } from "@playwright/test";

// The master's "two kinds, more of one, a total" item opens as a bar to fill: pairs before the extras are flagged,
// a block taps back out, the extras and then the pairs fill the bar, and the sum the bar stands for is written out.
test("a two-kinds word problem works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/quant3");
  const item = page.locator("#q10");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-pairBars");

  await piece.getByRole("button", { name: "Lay a pair" }).click();
  await expect(piece).toContainText("Lay the 5 extras (child) first");
  await piece.getByRole("button", { name: "a pair: take it back" }).click();
  await expect(piece).toContainText("0 of 178 GEL laid");
  for (let i = 0; i < 5; i++) await piece.getByRole("button", { name: "Lay an extra child" }).click();
  for (let i = 0; i < 6; i++) await piece.getByRole("button", { name: "Lay a pair" }).click();
  await expect(piece).toContainText("✓ Full: 6 pairs and 5 extras (child), 17 in all.");
  await expect(piece).toContainText("child: 11");
  await piece.getByRole("button", { name: "Work it out" }).click();
  await expect(piece).toContainText("Take out the extras: 178 − 5 × 8 = 138.");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Answer: (B) 11");
});
