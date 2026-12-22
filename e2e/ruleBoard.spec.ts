import { test, expect } from "@playwright/test";

// A master's logic game opens as a board by hand: a tap then a place puts one down, a drag puts another, and a broken
// rule leaves no way to fill the rest.
test("a logic game item works by hand", async ({ page }) => {
  await page.goto("/?lang=ka#/masters/logic1");
  const item = page.locator("#q12");
  await item.getByRole("button", { name: /ამოხსენით ხელით/ }).click();
  const piece = item.locator(".live-ruleBoard");
  const group = piece.getByRole("button", { name: "ჭველფი", exact: true });
  await piece.getByRole("button", { name: /^A:/ }).click();
  await group.click();
  await expect(piece.getByRole("button", { name: "A: ჭველფი" })).toBeVisible();
  const from = (await piece.getByRole("button", { name: /^B:/ }).boundingBox())!;
  const to = (await group.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height - 8, { steps: 8 });
  await page.mouse.up();
  await expect(piece.getByRole("status")).toContainText("გზა აღარ რჩება");
});
