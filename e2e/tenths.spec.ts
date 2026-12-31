// Tenths and hundredths by hand: dragging across the square or along the line moves the fraction, the decimal and the
// other picture together; the pills cut the square again or set an amount; the arrow keys go a part at a time.
import { expect, test } from "@playwright/test";
import { boardWith } from "./helpers";

const SHOTS = process.env.SHOTS_DIR;

test("tenths by hand: drag the square and the line, cut again, keys", async ({ page }) => {
  const piece = await boardWith(page, "Tenths and hundredths: one amount as a fraction and a decimal", ".live-tenths");
  const pic = piece.locator("svg").first();
  const square = pic.getByRole("slider");
  const decimal = pic.locator("[data-decimal]");
  await expect(decimal).toHaveText("0.1");

  // Across the square to its fourth column.
  const b = (await square.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.05, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.35, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(decimal).toHaveText("0.4");
  await expect(pic.locator("[data-on]")).toHaveCount(4);

  // Hundredths: the same amount, then a try that shows both places, and back to tenths, rounded.
  await pic.getByRole("button", { name: "100 hundredths" }).click();
  await expect(decimal).toHaveText("0.40");
  await expect(pic.locator("[data-say]")).toHaveText("The same amount as 4/10 = 0.4");
  await pic.getByRole("button", { name: "37/100" }).click();
  await expect(decimal).toHaveText("0.37");
  await expect(pic.locator("[data-say]")).toHaveText("Tenths: 3, hundredths: 7");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/tenths.png` });
  await pic.getByRole("button", { name: "10 tenths" }).click();
  await expect(decimal).toHaveText("0.4");
  await expect(pic.locator("[data-note]")).toContainText("37/100");

  // The dot to the line's far end is the whole; the keys come back from it.
  const [dot, line] = [(await pic.locator("[data-dot]").boundingBox())!, (await pic.locator("[data-line]").boundingBox())!];
  await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await page.mouse.down();
  await page.mouse.move(line.x + line.width - 2, dot.y + dot.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(decimal).toHaveText("1.0");
  await expect(pic.locator("[data-note]")).toHaveCount(0);
  await square.focus();
  await square.press("ArrowLeft");
  await expect(decimal).toHaveText("0.9");
});
