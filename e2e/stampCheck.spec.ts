// Secret stamps: a fake stamp let through is explained; a fake caught and a real stamp accepted count as right.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

test("a fake let through is explained; catching fakes and accepting real stamps scores", async ({ page }) => {
  const piece = await boardWith(page, "Secret stamps: catch the fox's fakes", ".live-stampCheck");
  const pic = piece.locator("svg.hand-pic");
  const said = piece.locator("[data-said]");
  const real = pic.getByRole("button", { name: "✓ Real" });
  const fake = pic.getByRole("button", { name: "✗ Fake" });
  // Note 1: the lion's note with a red circle, not the lion's red star.
  await expect(pic.locator("[data-note='1']")).toHaveAttribute("data-fake", "1");
  await real.click();
  await expect(said).toHaveAttribute("data-said", "fakeMissed");
  await expect(said).toContainText("The shape is wrong.");
  await real.click();
  await expect(said).toHaveAttribute("data-said", "realOk");
  await fake.click();
  await expect(said).toHaveAttribute("data-said", "fakeCaught");
  await expect(pic.locator("[data-right]")).toHaveAttribute("data-right", "2");
});
