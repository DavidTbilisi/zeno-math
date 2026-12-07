// Proof of stake: a vote with no stake is refused as "not a validator"; with stake, a vote helps a block onto the
// chain; a block proposed out of turn is refused and explained.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

// The piece is 1000 tall: the window must hold its top corner and the notes under it.
test.use({ viewport: { width: 1280, height: 1300 } });

test("a vote needs stake; a good vote is paid; a block out of turn is refused", async ({ page }) => {
  const piece = await boardWith(page, "Proof of stake: vote, propose, get slashed", ".live-stakeLab");
  const pic = piece.locator("svg.hand-pic");
  const end = pic.getByRole("button", { name: "⏭ End the slot" });
  // Slot 3: Beka's block, and the player has no stake yet.
  await pic.locator("[data-block='A'] [role='button']").first().click();
  await end.click();
  await expect(piece.locator("[data-mistake='tooSmall']")).toContainText("Next time:");
  await expect(piece.locator("[data-rulebook]")).toHaveAttribute("data-rulebook", "1");

  const box = pic.locator("[data-stake] [tabindex]");
  await box.focus();
  for (let k = 0; k < 20; k++) await page.keyboard.press("ArrowUp");
  await expect(pic.locator("[data-stake]")).toHaveAttribute("data-stake", "20");
  await end.click();
  // Slot 5 (seeded): Ana's block; the player's vote is paid a coin when it goes on the chain.
  await expect(pic.locator("[data-picked]")).toHaveAttribute("data-picked", "Ana");
  await pic.locator("[data-block='A'] [role='button']").first().click();
  await end.click();
  await expect(piece.locator("[data-happened]")).toHaveAttribute("data-happened", "added");
  await expect(pic.locator("[data-coins]")).toHaveAttribute("data-coins", "31");
  // Slot 6: the lottery picked Nino, so a block proposed by the player is out of turn.
  await pic.getByRole("button", { name: "🧱 Propose a block as you" }).click();
  await end.click();
  await expect(piece.locator("[data-mistake='notPicked']")).toContainText("Next time:");
  await expect(piece.locator("[data-rulebook]")).toHaveAttribute("data-rulebook", "2");
});
