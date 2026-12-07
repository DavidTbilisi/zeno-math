// Mine a block: the network refuses an unmined block, taps on the nonce find one zero, and a payment put into a mined
// block breaks it until a held nonce mines it again.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { boardWith } from "./helpers";

const SHOTS = process.env.SHOTS_DIR;
const NAME = "Mine a block: find the nonce";
const open = async (page: Page, n: number) => {
  await page.addInitScript((k) => localStorage.setItem("zeno.minelab.v1", JSON.stringify({ stars: [3, 3, 3, 3].map((s, i) => (i < k ? s : 0)) })), n - 1);
  const piece = await boardWith(page, NAME, ".live-mineLab");
  if (n > 1) {
    const tab = piece.getByRole("button", { name: new RegExp(`^Puzzle ${n}`) });
    await tab.focus();
    await tab.press("Enter");
  }
  return { piece, pic: piece.locator("svg.hand-pic") };
};
const mined = (pic: Locator) => pic.locator("[data-mined]");
const send = (pic: Locator) => pic.getByRole("button", { name: "Send to the network" }).click();

test("one zero: refused unmined, then found by tapping the nonce", async ({ page }) => {
  const { piece, pic } = await open(page, 1);
  await send(pic);
  await expect(piece).toContainText("The network refused it");
  const nonce = pic.locator("[data-nonce]");
  for (let k = 0; k < 200 && (await mined(pic).getAttribute("data-mined")) !== "1"; k++) {
    await nonce.focus();
    await nonce.press("Enter");
  }
  await expect(mined(pic)).toHaveAttribute("data-mined", "1");
  await expect(pic.locator("[data-hash]")).toHaveAttribute("data-hash", /^0/);
  await send(pic);
  await expect(piece).toContainText("Done!");
});

test("a payment put in breaks the mined block; a held nonce mines it again", async ({ page }) => {
  const { piece, pic } = await open(page, 3);
  await expect(mined(pic)).toHaveAttribute("data-mined", "1");
  await pic.locator("[data-pay='pool']").first().click();
  await expect(mined(pic)).toHaveAttribute("data-mined", "0");
  await expect(piece).toContainText("the whole hash changed");
  const nonce = pic.locator("[data-nonce]");
  await nonce.dispatchEvent("pointerdown", { button: 0, pointerId: 1 });
  await expect(mined(pic)).toHaveAttribute("data-mined", "1", { timeout: 20_000 });
  await nonce.dispatchEvent("pointerup", { button: 0, pointerId: 1 });
  await expect(pic.locator("[data-hash]")).toHaveAttribute("data-hash", /^00/);
  await send(pic);
  await expect(piece).toContainText("Done!");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/mineLab.png` });
});
