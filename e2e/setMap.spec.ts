import { test, expect } from "@playwright/test";

// A master's all/some/no item opens as circles by hand: draw a fact, try an option by tap and by drag, read the answer.
test("a contradiction item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/logic3");
  const item = page.locator("#q10");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-setMap");
  await piece.getByRole("button", { name: /^Fact 1:/ }).click();
  await expect(piece.getByRole("button", { name: /^Fact 1:/ })).toHaveAttribute("aria-pressed", "true");
  await piece.getByRole("button", { name: /^Option \(B\)/ }).click();
  await expect(piece).toContainText("Contradiction: “Mtiula” has no region left to be in.");
  // Drag (D) up onto the circles: "some" adds a place, it takes none away.
  const card = await piece.getByRole("button", { name: /^Option \(D\)/ }).boundingBox();
  const map = await piece.locator("ellipse").first().boundingBox();
  await page.mouse.move(card!.x + 40, card!.y + card!.height / 2);
  await page.mouse.down();
  await page.mouse.move(map!.x + map!.width / 2, map!.y + map!.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(piece).toContainText("No contradiction: everything still has a region to be in.");
  await expect(piece).toContainText("Options: 2 of 5 tried");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Makes it contradictory: (B).");
});
