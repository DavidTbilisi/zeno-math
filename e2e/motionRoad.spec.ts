import { test, expect } from "@playwright/test";

// The master's motion items open as a graph to work by hand: a leg says its speed, a flat leg is a stop that still
// counts in the average, the clock moves the cyclist on the road, and a point is tested against the 80 km/h line.
test("a motion item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/quant3");
  const item = page.locator("#q14");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-motionRoad");

  await piece.getByRole("button", { name: "cyclist, minutes 0 to 20" }).click();
  await expect(piece).toContainText("cyclist, minutes 0–20: 6 km in 20 min. An hour is 3 × 20 min");
  await piece.getByRole("button", { name: "cyclist, minutes 20 to 30" }).click();
  await expect(piece).toContainText("standing still for 10 min");
  const clock = piece.getByRole("slider", { name: "Clock" });
  await clock.focus();
  await clock.press("PageUp");
  await clock.press("PageUp");
  await clock.press("PageUp");
  await expect(piece).toContainText("At minute 30: cyclist 6 km from the start.");
  await piece.getByRole("button", { name: "Average speed" }).click();
  await expect(piece).toContainText("cyclist, whole trip: 10 km in 50 min, stops counted: 12 km/h on average.");
  await expect(piece).toContainText("The trap: leaving out the stop gives 10 km in 40 min = 15 km/h.");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Answer: (B) 12 km/h");

  await page.goto("/?lang=en#/masters/quant2");
  const q = page.locator("#q14");
  await q.getByRole("button", { name: /Work it by hand/ }).click();
  const p2 = q.locator(".live-motionRoad");
  await p2.getByRole("button", { name: "A(10;8)" }).click();
  await expect(p2).toContainText("A(10;8): at minute 10 the line is at 13.33 km, not 8. ✗");
  await p2.getByRole("button", { name: "A(12;16)" }).click();
  await expect(p2).toContainText("A(12;16): at 80 km/h, 12 min is 16 km. On the line ✓");
});
