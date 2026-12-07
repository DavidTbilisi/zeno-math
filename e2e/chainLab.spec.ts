// Break the chain: the first red block is the changed one, and repairing a changed block means mining it and every
// later block again, left to right; a block mined too early breaks again.
import { expect, test, type Page } from "@playwright/test";
import { boardWith } from "./helpers";

const NAME = "Break the chain: change a block, see it spread";
const open = async (page: Page, n: number) => {
  await page.addInitScript((k) => localStorage.setItem("zeno.chainlab.v1", JSON.stringify({ stars: [3, 3, 3].map((s, i) => (i < k ? s : 0)) })), n - 1);
  const piece = await boardWith(page, NAME, ".live-chainLab");
  if (n > 1) {
    const tab = piece.getByRole("button", { name: new RegExp(`^Puzzle ${n}`) });
    await tab.focus();
    await tab.press("Enter");
  }
  return { piece, pic: piece.locator("svg.hand-pic") };
};

test("find the changed block: the first red one", async ({ page }) => {
  const { piece, pic } = await open(page, 1);
  await pic.getByRole("button", { name: "Block 4, not mined" }).click();
  await expect(piece).toContainText("Look further left");
  await pic.getByRole("button", { name: "Block 3, not mined" }).click();
  await expect(piece).toContainText("Done!");
});

test("change block 2, then mine every red block again from left to right", async ({ page }) => {
  const { piece, pic } = await open(page, 2);
  await pic.locator("[data-pay='2-1']").click();
  await expect(pic.locator("[data-block='2']")).toHaveAttribute("data-mined", "0");
  await expect(pic.locator("[data-block='5']")).toHaveAttribute("data-mined", "0");
  await pic.getByRole("button", { name: "Mine block 4 again" }).click();
  await expect(piece).toContainText("Mine from left to right");
  for (const n of [2, 3, 4, 5]) await pic.getByRole("button", { name: `Mine block ${n} again` }).click();
  await expect(piece).toContainText("it still differs");
  await expect(pic.locator("[data-same='0']").first()).toBeVisible();
});
