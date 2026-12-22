import { test, expect } from "@playwright/test";

// A master's "if … then" item opens as arrow cards by hand: flip one, link two into the answer's card, and the answer
// tests as following from the rules while a turned-round arrow is named as the trap.
test("a conditional chain item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/logic1");
  const item = page.locator("#q7");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-condChain");
  // Card 2 is b → ¬z; flipped it reads z → ¬b, and its start meets card 1's end.
  await piece.getByRole("button", { name: "Flip round b" }).click();
  await expect(piece.getByRole("status")).toContainText("Card 2 flipped");
  await piece.getByRole("button", { name: /^Card 1:/ }).click();
  await piece.getByRole("button", { name: /^Card 2:/ }).click();
  await expect(piece.getByRole("status")).toContainText("new card 3");
  await expect(piece.getByRole("button", { name: "Card 3: s ∧ a → ¬b" })).toBeVisible();
  await piece.getByRole("button", { name: "(B)" }).click();
  await expect(piece).toContainText("it is card 3");
  await piece.getByRole("button", { name: "(A)" }).click();
  await expect(piece).toContainText("Does not follow");
});
