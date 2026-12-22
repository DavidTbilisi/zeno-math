import { test, expect } from "@playwright/test";

// A master's argument item opens as a map by hand: tap an option into the gap and the conclusion's chance moves;
// drag another onto the map and it is tried too; the answer names the option that weakens the plan most.
test("an argument item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/logic3");
  const item = page.locator("#q5");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-argMap");
  await piece.getByRole("button", { name: /^Option \(B\)/ }).click();
  await expect(piece).toContainText("With it, the conclusion holds in 50% of the cases (60% before).");
  // Drag (A) up onto the map: it drops into the gap and turns out not to touch it.
  const card = await piece.getByRole("button", { name: /^Option \(A\)/ }).boundingBox();
  const gap = await piece.getByText("The unstated premise", { exact: false }).boundingBox();
  await page.mouse.move(card!.x + 40, card!.y + card!.height / 2);
  await page.mouse.down();
  await page.mouse.move(gap!.x + 60, gap!.y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(piece).toContainText("Options: 2 of 5 tried");
  await expect(piece).toContainText("irrelevant");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Most weakens: (B).");
});
