// The demo class (#1098): one click from the teacher page, even signed out, to a filled class made in the browser.
import { expect, test } from "@playwright/test";

test("a new teacher opens the demo class: a filled heatmap, the tests and a parent report, and nothing asked of the server", async ({ browser }) => {
  // Signed out, without the teacher header the config gives every page.
  const page = await browser.newPage({ extraHTTPHeaders: {} });
  await page.goto("/#/teacher");
  await page.getByRole("link", { name: "Try a demo class" }).click();
  await expect(page).toHaveURL(/#\/teacher\/demo$/);
  // Listen only from here: the teacher page before it asks for the class list itself.
  const classCalls: string[] = [];
  page.on("request", (r) => {
    if (/\/api\/(classes|research|students|attempts)/.test(r.url())) classCalls.push(r.url());
  });
  await expect(page.getByRole("note")).toContainText("Sample data");

  await expect(page.locator(".heat tbody tr:not(.heat-group)")).toHaveCount(12);
  await expect(page.locator(".heat-cell.heat-none")).toHaveCount(0);
  for (const mark of ["✓", "★", "↺"]) await expect(page.locator(".heat-hold", { hasText: mark }).first()).toBeVisible();
  await expect(page.locator('.tests-card [data-test="pre"]')).toBeVisible();
  await expect(page.locator('.tests-card [data-test="post"]')).toBeVisible();

  await page.getByRole("link", { name: /Parent report for № 3/ }).click();
  await expect(page).toHaveURL(/#\/teacher\/demo\/report\/s3\/print$/);
  await expect(page.getByRole("note")).toContainText("Sample data");
  await expect(page.locator(".report-skills > li")).toHaveCount(3);
  // The fullest a report gets: a repeated mistake on all three skills, one with a drawing, still on one A4 page.
  await expect(page.locator(".report-mistake")).toHaveCount(3);
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4" });
  expect((pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(1);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("link", { name: "← Back to the class" }).click();
  await expect(page).toHaveURL(/#\/teacher\/demo$/);
  expect(classCalls).toEqual([]);
});
