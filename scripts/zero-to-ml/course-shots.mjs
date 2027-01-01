// Photographs every picture in the list made by course-shots.ts:  node scripts/zero-to-ml/course-shots.mjs list.json outDir [name …]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";

const [list, out, ...only] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:5199";
const queue = JSON.parse(readFileSync(list, "utf8")).filter(([name]) => !only.length || only.includes(name));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const context = await browser.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 3, colorScheme: "light" });
await Promise.all([0, 1, 2, 3].map(async () => {
  const page = await context.newPage();
  for (let shot; (shot = queue.shift()); ) {
    const [name, kind, [x, y, width, height], state, train = 0] = shot;
    const address = `${base}/scripts/zero-to-ml/piece.html?kind=${kind}&train=${train}&state=${encodeURIComponent(JSON.stringify(state))}`;
    await page.goto(address);
    const piece = page.locator(`.live-${kind}`);
    const drawn = () => piece.locator("svg").first().waitFor({ timeout: 10000 });
    await drawn().catch(() => page.goto(address).then(drawn)); // a busy dev server now and then drops a page
    // The piece centres itself once it knows the page's width; before that it sits at the left.
    await piece.evaluate(async (e) => {
      const off = () => { const b = e.getBoundingClientRect(); return Math.abs(b.x + b.width / 2 - innerWidth / 2); };
      for (let i = 0; off() > 12; i++) {
        if (i > 100) throw new Error("The piece never centred");
        await new Promise((r) => setTimeout(r, 50));
      }
    });
    await page.waitForTimeout(600);
    const box = await piece.boundingBox();
    await page.screenshot({ path: `${out}/${name}.png`, clip: { x: box.x + x, y: box.y + y, width, height } });
  }
}));
await browser.close();
