// Dice race: a claim without three the same is refused; rolling until someone has three the same writes page 1.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

test("a claim without three the same is refused; three the same writes a page", async ({ page }) => {
  const piece = await boardWith(page, "Dice race: three the same writes the page", ".live-diceRace");
  const pic = piece.locator("svg.hand-pic");
  const said = piece.locator("[data-said]");
  await pic.getByRole("button", { name: "📣 I found it!" }).click();
  await expect(said).toHaveAttribute("data-said", "badClaim");
  const roll = pic.getByRole("button", { name: "🎲 Roll!" });
  // Seeded: the fox rolls three sixes on the sixth roll.
  for (let k = 0; k < 6; k++) await roll.click();
  await expect(pic.locator("[data-page='1']")).toHaveAttribute("data-by", "🦊");
  await expect(said).toHaveAttribute("data-said", "theyWon");
  await expect(pic.locator("[data-player='🦊']")).toHaveAttribute("data-won", "1");
});
