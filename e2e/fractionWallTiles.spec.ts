// The fraction wall picture is one group of tiles, each tile a group of its own: after an ungroup a tile drags off the
// wall with its fraction on it, and the tiles around it stay put.
import { expect, test } from "@playwright/test";

type El = { id: string; type: string; x: number; y: number; isDeleted?: boolean; groupIds: string[]; text?: string };

test("ungrouped, a fraction wall tile drags away with its label", async ({ page, request }) => {
  await page.goto("/#/boards");
  await page.getByRole("button", { name: /New board/ }).first().click();
  await page.waitForURL(/#\/b\/[0-9a-f-]+$/);
  const id = page.url().split("/").pop()!;
  const canvas = page.locator(".excalidraw");
  await canvas.waitFor();
  await page.getByRole("button", { name: "Shapes" }).click();
  await page.getByRole("button", { name: "Fraction wall", exact: true }).click();

  const elements = async () => ((await (await request.get(`/api/boards/${id}`)).json()).scene?.elements ?? []).filter((e: El) => !e.isDeleted) as El[];
  await expect.poll(async () => (await elements()).length).toBeGreaterThan(0);
  const before = await elements();
  // 1 + 2 + 3 + 4 + 5 + 6 + 8 + 10 + 12 tiles inside one wall.
  expect(new Set(before.map((e) => e.groupIds.at(-1))).size).toBe(1);
  expect(new Set(before.map((e) => e.groupIds[0])).size).toBe(51);

  // The middle of the view is the middle of the wall: a fifth (rows of 40 from the top: 1, ½, ⅓, ¼, ⅕).
  const c = (await canvas.boundingBox())!;
  const at = { x: c.x + (232 + c.width) / 2, y: c.y + c.height / 2 };
  // A click selects the whole wall; ungrouped, each tile is left as its own group.
  await page.mouse.click(at.x, at.y);
  await page.keyboard.press("Control+Shift+g");
  await expect.poll(async () => (await elements()).every((e) => e.groupIds.length === 1)).toBe(true);
  await page.mouse.click(at.x, c.y + 100); // empty board above the wall: nothing selected
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y + 60, { steps: 6 });
  await page.mouse.move(at.x, at.y + 120, { steps: 6 });
  await page.mouse.up();

  const moved = async () => {
    const was = new Map(before.map((e) => [e.id, e]));
    return (await elements()).filter((e) => Math.abs(e.y - was.get(e.id)!.y) > 50);
  };
  await expect.poll(async () => (await moved()).length).toBe(4);
  const tile = await moved();
  expect(new Set(tile.map((e) => e.groupIds[0])).size).toBe(1);
  expect(tile.filter((e) => e.type === "text").map((e) => e.text).sort()).toEqual(["1", "5"]);
});
