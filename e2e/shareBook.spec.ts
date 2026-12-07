// Everyone's notebook: a candy given twice is crossed out; one changed copy is outvoted, three win.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

test("a second gift of one candy is crossed out; one copy is outvoted, three copies win", async ({ page }) => {
  const piece = await boardWith(page, "Everyone's notebook: five copies, one truth", ".live-shareBook");
  const pic = piece.locator("svg.hand-pic");
  const said = piece.locator("[data-said]");
  const compare = pic.getByRole("button", { name: "🔎 Compare notebooks" });
  await pic.locator("[data-give='🐰']").click();
  await expect(pic.locator("[data-candy]")).toHaveAttribute("data-candy", "0");
  await pic.locator("[data-give='🐸']").click();
  await expect(said).toHaveAttribute("data-said", "spentTwice");

  const change = (c: number) => pic.locator(`[data-line='${c}-2'] [role='button']`).click();
  await change(3);
  await compare.click();
  await expect(said).toHaveAttribute("data-said", "outvoted");
  await expect(pic.locator("[data-line='3-2']")).toHaveAttribute("data-gift", "⭐");
  for (const c of [1, 2, 3]) await change(c);
  await compare.click();
  await expect(said).toHaveAttribute("data-said", "cheatWon");
  await expect(pic.locator("[data-line='5-2']")).toHaveAttribute("data-gift", "🍬");
});
