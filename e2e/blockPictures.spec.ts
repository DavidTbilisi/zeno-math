// Base-ten block pictures on the board, split and joined by hand: a double-click changes a hundred flat for ten rods,
// and a double-click on the ten rods, all selected, joins them back into a hundred. Each is one step to undo.
import { expect, test } from "@playwright/test";

const SHOTS = process.env.SHOTS_DIR;

test("a hundred splits into ten tens with a double-click, and ten selected tens join back", async ({ page, request }) => {
  await page.goto("/#/boards");
  await page.getByRole("button", { name: /New board/ }).first().click();
  await page.waitForURL(/#\/b\/[0-9a-f-]+$/);
  const id = page.url().split("/").pop()!;
  const canvas = page.locator(".excalidraw");
  await canvas.waitFor();
  await page.getByRole("button", { name: "Shapes" }).click();
  await page.getByRole("button", { name: "Hundred (flat)", exact: true }).click();

  // The board saves itself: count the blocks of each place on the server.
  const blocks = async () => {
    const board = await (await request.get(`/api/boards/${id}`)).json();
    const els: { isDeleted?: boolean; groupIds: string[]; customData?: { block?: string } }[] = board.scene?.elements ?? [];
    const groups = new Map<string, string>();
    for (const e of els) if (!e.isDeleted && e.customData?.block) groups.set(e.groupIds[0], e.customData.block);
    return [...groups.values()].sort().join(",");
  };
  await expect.poll(blocks).toBe("h");

  // A new picture lands in the middle of the clear part of the view (ShapesPanel's midX), right of Excalidraw's panel.
  const c = (await canvas.boundingBox())!;
  const at = { x: c.x + (232 + c.width) / 2 - 10, y: c.y + c.height / 2 };
  await page.keyboard.press("Escape");
  await page.mouse.dblclick(at.x, at.y);
  await expect.poll(blocks).toBe(Array(10).fill("t").join(","));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/blockPictures-split.png` });

  await page.keyboard.press("Control+a");
  await page.mouse.dblclick(at.x, at.y);
  await expect.poll(blocks).toBe("h");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/blockPictures-join.png` });

  await page.keyboard.press("Control+z");
  await expect.poll(blocks).toBe(Array(10).fill("t").join(","));
});
