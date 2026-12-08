// Toy boxes: a swapped toy breaks the next box's sticker; a new sticker moves the break on until the last box.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

test("a swapped toy breaks the next sticker, and new stickers fix the boxes left to right", async ({ page }) => {
  const piece = await boardWith(page, "Toy boxes: a fingerprint for every box", ".live-toyChain");
  const pic = piece.locator("svg.hand-pic");
  const chain = pic.locator("[data-chain]");
  await expect(chain).toHaveAttribute("data-chain", "ok");
  await pic.locator("[data-shelf='🥁']").click();
  await pic.locator("[data-toy='2-1']").click();
  await expect(chain).toHaveAttribute("data-chain", "3");
  await expect(piece.locator("[data-said]")).toHaveAttribute("data-said", "changed");
  await pic.locator("[data-stamp='3'] [role='button']").click();
  await expect(chain).toHaveAttribute("data-chain", "4");
  await pic.locator("[data-stamp='4'] [role='button']").click();
  await expect(chain).toHaveAttribute("data-chain", "ok");
  await expect(piece.locator("[data-said]")).toHaveAttribute("data-said", "fixed");
  // The friends kept the old boxes: boxes 2 to 4 now differ from theirs.
  await expect(pic.locator("[data-same='0']")).toHaveCount(3);
});
