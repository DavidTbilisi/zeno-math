// The cake method by hand: 18 and 24 cut by 2 then 3; the left side reads as the gcf, the L as the lcm, and a prime
// that doesn't divide both says so.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers.ts";

const SHOTS = process.env.SHOTS_DIR;

test("cake method: 18 and 24 give gcf 6 and lcm 72", async ({ page }) => {
  const piece = await boardWith(page, "Cake method: gcf and lcm by layers", ".live-cake");
  const tap = (name: string) => piece.getByRole("button", { name, exact: true }).click();
  await tap("Divide both by 5");
  await expect(piece).toContainText("5 doesn't divide both 18 and 24.");
  await tap("Divide both by 2");
  await tap("Divide both by 3");
  await expect(piece).toContainText("gcf = the left side = 2 × 3 = 6");
  await expect(piece).toContainText("lcm = the L, left side and bottom row = 2 × 3 × 3 × 4 = 72");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/cake.png` });
  await tap("Take off the 3 layer and the ones under it");
  await expect(piece).toContainText("Tap a prime that divides both bottom numbers");
});
