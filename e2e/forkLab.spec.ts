// Forks: a tie ended by one more block, and a double spend that works with twice the honest network's power.
import { expect, test, type Page } from "@playwright/test";
import { boardWith } from "./helpers";

const NAME = "Forks: the longest chain wins";
const open = async (page: Page, n: number) => {
  await page.addInitScript((k) => localStorage.setItem("zeno.forklab.v1", JSON.stringify({ stars: [3, 3, 3].map((s, i) => (i < k ? s : 0)) })), n - 1);
  const piece = await boardWith(page, NAME, ".live-forkLab");
  if (n > 1) {
    const tab = piece.getByRole("button", { name: new RegExp(`^Puzzle ${n}`) });
    await tab.focus();
    await tab.press("Enter");
  }
  return { piece, pic: piece.locator("svg.hand-pic") };
};

test("a split network agrees again once one tip gets a block on top", async ({ page }) => {
  const { piece, pic } = await open(page, 1);
  await expect(piece).toContainText("Split");
  await pic.locator("[data-fork='1']").click();
  await expect(piece).toContainText("shorter than both tips");
  await pic.locator("[data-fork='4']").click();
  await expect(pic.locator("[data-node='5']")).toHaveAttribute("data-follows", "5");
  await expect(piece).toContainText("Done!");
});

test("a secret branch from before the payment overtakes the honest chain and drops the payment", async ({ page }) => {
  const { piece, pic } = await open(page, 2);
  await pic.locator("[data-fork='3']").click();
  await expect(piece).toContainText("still has your payment");
  await pic.locator("[data-fork='1']").click();
  for (let k = 0; k < 6; k++) await pic.locator("[data-by='you']").last().click();
  await expect(pic.locator("[data-pay-kept]")).toHaveAttribute("data-pay-kept", "0");
  await expect(piece).toContainText("Done!");
});
