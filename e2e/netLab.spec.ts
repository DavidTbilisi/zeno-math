// Run the network: an unmined block with a forged payment is refused with both rules explained and written in the
// rulebook; mined without it, the block is accepted.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

// The piece is 1000 tall: the window must hold its top corner and the notes under it.
test.use({ viewport: { width: 1280, height: 1300 } });

test("mistakes are explained and go into the rulebook; a good block is accepted", async ({ page }) => {
  const piece = await boardWith(page, "Run the network: make mistakes, learn the rules", ".live-netLab");
  const pic = piece.locator("svg.hand-pic");
  // The first inbox holds #2 and #3 (good) and #4 (signed with the wrong key).
  for (const id of [2, 3, 4]) await pic.getByRole("button", { name: new RegExp(`^#${id} .*put it in your block`) }).click();
  await pic.getByRole("button", { name: "📡 Send your block to the network" }).click();
  await expect(piece.locator("[data-mistake='unmined']")).toBeVisible();
  await expect(piece.locator("[data-mistake='badSig']")).toContainText("Next time:");
  await expect(piece.locator("[data-rulebook]")).toHaveAttribute("data-rulebook", "2");

  await pic.locator("[data-in-block='4']").click();
  const nonce = pic.locator("[data-nonce]");
  await nonce.focus();
  for (let k = 0; k < 400 && (await nonce.getAttribute("data-mined")) !== "1"; k++) await page.keyboard.press("Enter");
  await pic.getByRole("button", { name: "📡 Send your block to the network" }).click();
  await expect(piece.locator("[data-happened]")).toHaveAttribute("data-happened", "accepted");
});
