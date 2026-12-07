// Sign a transaction: coins tapped into a payment, signed by dragging the sender's key onto it, a change after signing
// caught by the network's check, and two forged payments sorted into the bin.
import { expect, test, type Page } from "@playwright/test";
import { boardWith } from "./helpers";

const NAME = "Sign a transaction: keys and signatures";
const open = async (page: Page, n: number) => {
  await page.addInitScript((k) => localStorage.setItem("zeno.signlab.v1", JSON.stringify({ stars: [3, 3, 3].map((s, i) => (i < k ? s : 0)) })), n - 1);
  const piece = await boardWith(page, NAME, ".live-signLab");
  if (n > 1) {
    const tab = piece.getByRole("button", { name: new RegExp(`^Puzzle ${n}`) });
    await tab.focus();
    await tab.press("Enter");
  }
  return { piece, pic: piece.locator("svg.hand-pic") };
};

test("pay 3 coins: sign with the key dragged onto the payment; a change after signing fails the check", async ({ page }) => {
  const { piece, pic } = await open(page, 1);
  const coin = pic.getByRole("button", { name: "One of Ana's coins: tap to put it in the payment" }).first();
  for (let k = 0; k < 3; k++) await coin.click();
  await expect(pic.locator("[data-wallet='Ana']")).toHaveAttribute("data-coins", "7");
  await pic.locator("[data-key='Ana']").dragTo(pic.locator("[data-pay]"));
  await expect(pic.locator("[data-check]")).toHaveAttribute("data-check", "1");
  await coin.click();
  await expect(pic.locator("[data-check]")).toHaveAttribute("data-check", "0");
  await expect(piece).toContainText("Changed after signing");
  await pic.getByRole("button", { name: "A coin in the payment: tap to take it back" }).first().click();
  await pic.getByRole("button", { name: "Send to the network" }).click();
  await expect(piece).toContainText("Done!");
});

test("sort four payments: the changed one and the one signed with the wrong key go in the bin", async ({ page }) => {
  const { piece, pic } = await open(page, 2);
  const card = (k: number) => pic.locator(`[data-inbox='${k}']`);
  await card(1).click();
  await expect(card(1)).toContainText("fails");
  await card(1).dragTo(pic.locator("[data-zone='bin']"));
  for (const [k, z] of [[0, "chain"], [2, "bin"], [3, "chain"]] as const) {
    await card(k).click();
    await pic.locator(`[data-zone='${z}']`).click();
  }
  await expect(piece).toContainText("Done!");
});
