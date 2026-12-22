import { test, expect } from "@playwright/test";

// A master's sufficiency item opens as a case hunt: two clashing cases make a row ✗, a case that breaks the row
// bounces, together waits for I and II, and a right ✓ says why.
test("a sufficiency item works by hand", async ({ page }) => {
  await page.goto("/?lang=en#/masters/quant3");
  const item = page.locator("#q16");
  await item.getByRole("button", { name: /Work it by hand/ }).click();
  const piece = item.locator(".live-suffHunt");
  const row = (r: string) => piece.getByRole("button", { name: `Row ${r}: drop the picked case here` });
  const caseN = (n: number) => piece.getByRole("button", { name: new RegExp(`^Case ${n}: `) });

  // Case 1 by drag, case 2 by tap then row.
  const from = await caseN(1).boundingBox();
  const to = await row("I alone").boundingBox();
  await page.mouse.move(from!.x + 60, from!.y + from!.height / 2);
  await page.mouse.down();
  await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(piece).toContainText("Case 1 fits “I alone”");
  await caseN(2).click();
  await row("I alone").click();
  await expect(piece).toContainText("✗ I alone: cases 1 and 2 both fit but give 25√3/2 and 25. Not sufficient.");

  await caseN(3).click();
  await row("I alone").click();
  await expect(piece).toContainText("Case 3 does not fit “I alone”: it breaks “I. AB = 10 cm”.");

  await piece.getByRole("button", { name: "Row I and II together: it gives one answer" }).click();
  await expect(piece).toContainText("First check I alone and II alone.");

  for (const n of [1, 3]) {
    await caseN(n).click();
    await row("II alone").click();
  }
  await expect(piece).toContainText("✗ II alone: cases 1 and 3");
  await piece.getByRole("button", { name: "Row I and II together: it gives one answer" }).click();
  await expect(piece).toContainText("✓ I and II together: The leg opposite 30° is half of 10");
  await piece.getByRole("button", { name: "Answer", exact: true }).click();
  await expect(piece).toContainText("Answer: (C).");
});
