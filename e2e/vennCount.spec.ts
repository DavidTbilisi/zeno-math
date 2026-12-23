import { test, expect } from "@playwright/test";

// The master's Venn item opens as a region fill: each fact checks itself, the overlap counted twice shows ✗, a
// filled picture reaches a total, and adding the circles names what was counted twice.
test("a Venn counting item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/quant1");
  const item = page.locator("#q3");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-vennCount");
  const put = async (region: string, digits: string) => {
    await piece.getByRole("button", { name: new RegExp(`^Region ${region}: `) }).click();
    for (const d of digits) await piece.getByRole("button", { name: d, exact: true }).click();
  };

  await put("English and French", "8");
  await expect(piece).toContainText("English and French: put its number with the tiles.");
  await put("only English", "9");
  await expect(piece).toContainText("✗ “15 study English”: 9 + 8 = 17, but it should be 15.");
  await piece.getByRole("button", { name: "Take the last digit back" }).click();
  for (const d of "7") await piece.getByRole("button", { name: d, exact: true }).click();
  await put("only French", "0");
  await put("neither", "0");
  await piece.getByRole("button", { name: /^Region neither: / }).click();
  await expect(piece).toContainText("✓ Every fact holds: students in the class = 15.");
  await expect(piece).toContainText("Totals to reach: 15 ✓");

  await piece.getByRole("button", { name: "Add the circles" }).click();
  await expect(piece).toContainText("Adding the circles: 15 + 8 = 23.");
  await expect(piece).toContainText("23 − 8 = 15 inside the circles.");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Answer: (E) All three");
});
