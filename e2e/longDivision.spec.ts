// Long division, worked by hand: the next digit tapped from the tiles (a wrong one answered with why) and typed, the
// working tapped for the next step, the step track dragged and keyed, and the numbers turned on their digit wheels.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

const SHOTS = process.env.SHOTS_DIR;

test("long division by hand: digit tiles, tap the working, the step track, digit wheels", async ({ page }) => {
  const piece = await boardWith(page, "Long division, step by step", ".live-division");
  const working = piece.getByRole("button", { name: "Next step" });
  const track = piece.getByRole("slider", { name: /^Steps/ });

  // 624 ÷ 12, your turn: 6 is too big, 5 is right; the 2 is typed on the working.
  await expect(piece).toContainText("How many times does 12 go into 62?");
  await piece.getByRole("button", { name: "6", exact: true }).click();
  await expect(piece).toContainText("6 × 12 = 72, more than 62");
  await piece.getByRole("button", { name: "5", exact: true }).click();
  await expect(piece).toContainText("Yes: 5 × 12 = 60.");
  await expect(piece).toContainText("How many times does 12 go into 24?");
  await working.press("2");
  await expect(piece).toContainText("Yes: 2 × 12 = 24.");
  // The step just done is named beside the working; the Labels pill takes the names away and brings them back.
  await expect(piece).toContainText("Each group");
  await expect(piece).toContainText("Taken away");
  await expect(piece).toContainText("Ones left");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/longDivision.png` });
  const labels = piece.getByRole("button", { name: "Name the step just done: what each group gets, what was taken away, what is left" });
  await labels.click();
  await expect(piece).not.toContainText("Taken away");
  await labels.click();
  await expect(piece).toContainText("Taken away");

  // Your turn off: back to the start from the keyboard, a tap on the working is one step, the track dragged to the end.
  await piece.getByRole("button", { name: "Your turn", exact: true }).click();
  await track.press("Home");
  await expect(track).toHaveAttribute("aria-valuenow", "0");
  await working.click();
  await expect(track).toHaveAttribute("aria-valuenow", "1");
  const n = await track.getAttribute("aria-valuemax");
  const t = (await track.boundingBox())!;
  await page.mouse.move(t.x + 40, t.y + t.height / 2);
  await page.mouse.down();
  await page.mouse.move(t.x + t.width + 20, t.y + t.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(track).toHaveAttribute("aria-valuenow", n!);

  // The hundreds wheel up: 724; the faded wheel on the left up: 1724, and another faded one appears.
  const hundreds = piece.getByRole("slider", { name: "Number to divide: the 100s digit" });
  await hundreds.press("ArrowUp");
  await expect(hundreds).toHaveAttribute("aria-valuenow", "7");
  await expect(track).toHaveAttribute("aria-valuenow", "0");
  await piece.getByRole("slider", { name: "Number to divide: the 1000s digit" }).press("ArrowUp");
  await expect(piece.getByRole("slider", { name: "Number to divide: the 10000s digit" })).toBeVisible();
  // 12 turned down to 0: dividing by zero has no working.
  await piece.getByRole("slider", { name: "Divide by: the 10s digit" }).press("ArrowDown");
  for (let i = 0; i < 2; i++) await piece.getByRole("slider", { name: "Divide by: the 1s digit" }).press("ArrowDown");
  await expect(piece).toContainText("1724 ÷ 0 is undefined.");
});

test("long division with blocks: a thousand cube changed for ten hundreds", async ({ page }) => {
  const piece = await boardWith(page, "Long division, step by step", ".live-division");
  // 624 ÷ 12 → 1624 ÷ 4, then blocks on.
  await piece.getByRole("slider", { name: "Number to divide: the 1000s digit" }).press("ArrowUp");
  await piece.getByRole("slider", { name: "Divide by: the 10s digit" }).press("ArrowDown");
  for (let i = 0; i < 2; i++) await piece.getByRole("slider", { name: "Divide by: the 1s digit" }).press("ArrowUp");
  await piece.getByRole("button", { name: "Blocks", exact: true }).click();
  await expect(piece).toContainText("1 of the thousands can't go round 4 groups");
  if (SHOTS) await piece.screenshot({ path: `${SHOTS}/divisionThousands-0.png` });

  const board = piece.locator("svg").filter({ hasText: "1 → 10" });
  const cube = (await board.locator("g[style*='grab']").first().boundingBox())!;
  const change = (await board.getByText("1 → 10").boundingBox())!;
  await page.mouse.move(cube.x + cube.width / 2, cube.y + cube.height / 2);
  await page.mouse.down();
  await page.mouse.move(change.x + change.width / 2, change.y + change.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(piece).toContainText("Every group can have more hundreds");
  if (SHOTS) await piece.screenshot({ path: `${SHOTS}/divisionThousands-1.png` });
});

test("long division with blocks: 624 ÷ 12 grouped into lots of 12", async ({ page }) => {
  const piece = await boardWith(page, "Long division, step by step", ".live-division");
  await piece.getByRole("button", { name: "Blocks", exact: true }).click();
  await expect(piece).toContainText("12 groups are too many to draw, so make lots of 12");
  await expect(piece).toContainText("6 hundreds are too few for a lot of 12");

  const board = piece.locator("svg").filter({ hasText: "1 → 10" });
  // Drags the first block of the pool (its highest place) onto a target.
  const dragTo = async (target: string) => {
    const from = (await board.locator("[style*='grab']").first().boundingBox())!;
    const to = (await board.getByText(target, { exact: true }).boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2 + 20, { steps: 6 });
    await page.mouse.up();
  };
  for (let i = 0; i < 6; i++) await dragTo("1 → 10");
  await expect(piece).toContainText("Make lots of 12 tens");
  for (let i = 0; i < 5; i++) await dragTo("A lot of 12");
  await expect(piece).toContainText("Step 1 of 2");
  for (let i = 0; i < 2; i++) await dragTo("1 → 10");
  for (let i = 0; i < 2; i++) await dragTo("A lot of 12");
  await expect(piece).toContainText("Exactly 52 lots of 12 fit, with nothing left over.");
  await expect(piece).toContainText("Step 2 of 2");
  if (SHOTS) await piece.screenshot({ path: `${SHOTS}/divisionGrouping.png` });
});
