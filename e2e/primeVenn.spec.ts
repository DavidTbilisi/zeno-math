// Prime Venn by hand: 18 and 24, pair a 2 and a 3 into the middle; the middle reads as the gcd, the whole as the lcm,
// and a prime one side has run out of will not pair.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers.ts";

const SHOTS = process.env.SHOTS_DIR;

test("prime venn: 18 and 24 give gcd 6 and lcm 72", async ({ page }) => {
  const piece = await boardWith(page, "Prime Venn: gcd and lcm from prime factors", ".live-primeVenn");
  const tap = (name: string) => piece.getByRole("button", { name, exact: true }).click();
  await expect(piece).toContainText("18 = 2 × 3²");
  await tap("Pair a 2 from 18 into the middle");
  await tap("Pair a 3 from 24 into the middle");
  await expect(piece).toContainText("gcd = 2 × 3 = 6");
  await expect(piece).toContainText("lcm = 2³ × 3² = 72");
  await expect(piece).toContainText("18/24 = 3/4 (both ÷ 6); common denominator 72 = 18 × 4 = 24 × 3.");
  await expect(piece).toContainText("18 × 24 = lcm × gcd = 72 × 6 = 432");
  await expect(piece).toContainText("18 ÷ 6 = 3");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/primeVenn.png` });
  // 18's other 3 has no partner left in 24.
  await tap("Pair a 3 from 18 into the middle");
  await expect(piece).toContainText("24 has no 3 left to pair with");
  await tap("Take a 2 back out of the middle");
  await expect(piece).toContainText("Tap a prime that is in both circles");
});
