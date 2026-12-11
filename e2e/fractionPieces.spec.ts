// The fraction wall, circles and strips are one group of pieces, each piece a group of its own: after an ungroup a
// piece drags off with its fraction on it, and the pieces around it stay put.
import { expect, test } from "@playwright/test";

type El = { id: string; type: string; x: number; y: number; isDeleted?: boolean; groupIds: string[]; text?: string };

// grab: where to take hold of one piece, from the middle of the picture (which lands in the middle of the view).
const cases = [
  // The middle of the wall is a fifth (rows of 40 from the top: 1, ½, ⅓, ¼, ⅕); 1 + 2 + 3 + 4 + 5 + 6 + 8 + 10 + 12 tiles.
  { name: "Fraction wall", pieces: 51, grab: [0, 0], label: ["1", "5"] },
  // Up and to the right of the centre is the first quarter.
  { name: "Circle in quarters", pieces: 4, grab: [45, -45], label: ["1", "4"] },
  // The strip is 480 wide in eighths: the fifth eighth starts at the middle.
  { name: "Strip in eighths", pieces: 8, grab: [20, 0], label: ["1", "8"] },
];

for (const { name, pieces, grab, label } of cases) {
  test(`ungrouped, a piece of the ${name} drags away with its label`, async ({ page, request }) => {
    await page.goto("/#/boards");
    await page.getByRole("button", { name: /New board/ }).first().click();
    await page.waitForURL(/#\/b\/[0-9a-f-]+$/);
    const id = page.url().split("/").pop()!;
    const canvas = page.locator(".excalidraw");
    await canvas.waitFor();
    await page.getByRole("button", { name: "Shapes" }).click();
    await page.getByRole("button", { name, exact: true }).click();

    const elements = async () => ((await (await request.get(`/api/boards/${id}`)).json()).scene?.elements ?? []).filter((e: El) => !e.isDeleted) as El[];
    await expect.poll(async () => (await elements()).length).toBeGreaterThan(0);
    const before = await elements();
    expect(new Set(before.map((e) => e.groupIds.at(-1))).size).toBe(1);
    expect(new Set(before.map((e) => e.groupIds[0])).size).toBe(pieces);

    const c = (await canvas.boundingBox())!;
    const mid = { x: c.x + (232 + c.width) / 2, y: c.y + c.height / 2 };
    const at = { x: mid.x + grab[0], y: mid.y + grab[1] };
    // A click selects the whole picture; ungrouped, each piece is left as its own group.
    await page.mouse.click(at.x, at.y);
    await page.keyboard.press("Control+Shift+g");
    await expect.poll(async () => (await elements()).every((e) => e.groupIds.length === 1)).toBe(true);
    await page.mouse.click(mid.x, c.y + 100); // empty board above the picture: nothing selected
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
    const piece = await moved();
    expect(new Set(piece.map((e) => e.groupIds[0])).size).toBe(1);
    expect(piece.filter((e) => e.type === "text").map((e) => e.text).sort()).toEqual(label);
  });
}
