// Any live piece on the whole screen: its ⛶ button fills the screen with it, scaled up, and ✕ puts it back on the board.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers.ts";

test("a live piece goes full screen and back", async ({ page }) => {
  const game = await boardWith(page, "Double number line: build marks to the missing amount", ".live-doubleLine");
  const before = (await game.boundingBox())!;
  await game.hover();
  await game.getByRole("button", { name: "Full screen" }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe("live-host");
  // Scaled to the screen: wider than on the board, and still pressable.
  await expect.poll(async () => (await game.boundingBox())!.width).toBeGreaterThan(before.width * 1.2);
  if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/fullscreen.png` });
  await game.getByRole("button", { name: "Leave full screen" }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  await expect.poll(async () => Math.round((await game.boundingBox())!.width)).toBe(Math.round(before.width));
});
