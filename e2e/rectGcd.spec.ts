// GCD and LCM with rectangles by hand, on 4 × 6: a 3-square leaves a gap and a 2-square is the biggest; 2 by 2 copies
// are no square and 3 by 2 make the smallest, 12; the strips laid end to end run 12.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers.ts";

const SHOTS = process.env.SHOTS_DIR;

test("rectangles: biggest square, smallest square, strips", async ({ page }) => {
  const piece = await boardWith(page, "GCD and LCM with rectangles: squares, copies, strips", ".live-rectGcd");
  const box = (name: string) => piece.getByRole("slider", { name, exact: true });
  await expect(piece).toContainText("3 × 3 squares leave a gap: 3 does not go into 4.");
  await box("Square side").press("ArrowDown");
  await expect(piece).toContainText("2 × 2 is the biggest square that tiles it: gcd(4, 6) = 2.");
  await piece.getByRole("button", { name: "Smallest square" }).click();
  await expect(piece).toContainText("not a square yet");
  await box("Across").press("ArrowUp");
  await expect(piece).toContainText("12 × 12 is the smallest square the copies make: lcm(4, 6) = 12.");
  await piece.getByRole("button", { name: "Strips" }).click();
  await piece.getByRole("button", { name: "Lay end to end" }).click();
  await expect(piece).toContainText("now 2 high and 24 ÷ 2 = 12 long");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/rectGcd.png` });
});
