// Design your coin: the starting rules break three rules; slower, bigger blocks with a halving break none; a big founder
// share under proof of stake hands the chain to the founder.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { boardWith } from "./helpers";

// The piece is 1000 tall: the window must hold its top corner and the notes under it.
test.use({ viewport: { width: 1280, height: 1300 } });

async function up(page: Page, pic: Locator, part: string, times: number) {
  await pic.locator(`[data-box='${part}'] [tabindex]`).focus();
  for (let k = 0; k < times; k++) await page.keyboard.press("ArrowUp");
}

test("bad rules are explained; good rules launch clean; a big founder rules a stake chain", async ({ page }) => {
  const piece = await boardWith(page, "Design your coin: set the rules, launch, see what breaks", ".live-coinLab");
  const pic = piece.locator("svg.hand-pic");
  await piece.getByRole("textbox", { name: "Name your coin:" }).fill("Pebble");
  const launch = pic.getByRole("button", { name: "🚀 Launch Pebble" });
  await launch.click();
  await expect(piece.locator("[data-mistake]")).toHaveCount(3);
  await expect(piece.locator("[data-mistake='tooFast']")).toContainText("Next time:");
  await expect(piece.locator("[data-rulebook]")).toHaveAttribute("data-rulebook", "3");

  await up(page, pic, "time", 2);
  await expect(pic.locator("[data-box='time']")).toHaveAttribute("data-value", "3");
  await up(page, pic, "halving", 2);
  await expect(pic.locator("[data-box='halving']")).toHaveAttribute("data-value", "2");
  await up(page, pic, "size", 3);
  await expect(pic.locator("[data-box='size']")).toHaveAttribute("data-value", "4");
  await launch.click();
  await expect(piece.locator("[data-happened]")).toHaveAttribute("data-happened", "good");
  await expect(pic.locator("[data-stat][data-bad='1']")).toHaveCount(0);

  await pic.getByRole("button", { name: "🪙 Proof of stake" }).click();
  await up(page, pic, "founder", 4);
  await launch.click();
  await expect(piece.locator("[data-mistake='founderStake']")).toBeVisible();
  await expect(pic.locator("[data-stat='founder']")).toHaveAttribute("data-bad", "1");
});
