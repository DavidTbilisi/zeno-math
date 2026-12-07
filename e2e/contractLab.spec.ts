// Smart contract: the starting fund falls to the fox closing it; deployed code refuses a change; a new version with the
// owner check and the send moved last survives the attack.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

// The piece is 1000 tall: the window must hold its top corner and the notes under it.
test.use({ viewport: { width: 1280, height: 1300 } });

test("the fox drains a careless fund; a fixed new version holds", async ({ page }) => {
  const piece = await boardWith(page, "Smart contract: write it, deploy it, let the fox attack", ".live-contractLab");
  const pic = piece.locator("svg.hand-pic");
  const attack = pic.getByRole("button", { name: "🦊 Let the fox attack" });
  await pic.getByRole("button", { name: "🚀 Deploy to the chain" }).click();
  await attack.click();
  await expect(piece.locator("[data-mistake='noOwner']")).toBeVisible();
  await expect(pic.locator("[data-held]")).toHaveAttribute("data-held", "0");

  await pic.getByRole("button", { name: /need caller = owner/ }).click();
  await expect(piece.locator("[data-mistake='lateFix']")).toBeVisible();

  await pic.getByRole("button", { name: "✏ Write a new version" }).click();
  await pic.getByRole("button", { name: /need caller = owner/ }).click();
  await expect(pic.locator("[data-line='owner']")).toHaveAttribute("data-on", "1");
  await pic.locator("[data-up='lower']").click();
  await pic.getByRole("button", { name: "🚀 Deploy to the chain" }).click();
  await attack.click();
  await expect(piece.locator("[data-happened]")).toHaveAttribute("data-happened", "attack");
  await expect(piece.locator("[data-mistake]")).toHaveCount(0);
  await expect(pic.locator("[data-held]")).toHaveAttribute("data-held", "30");
  await expect(piece.locator("[data-rulebook]")).toHaveAttribute("data-rulebook", "2");
});
