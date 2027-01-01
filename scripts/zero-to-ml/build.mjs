// Builds the slideshow in docs/slides/zero-to-ml: a picture of each slide (1080 × 1350, for a carousel post), one PDF,
// and one self-contained web page. The pieces are photographed from the dev server:
//   npx vite --port 5199 --strictPort &
//   node scripts/zero-to-ml/build.mjs        (BASE, CHROME and OUT can be set in the environment)
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SLIDES, STAGES } from "./slides.mjs";

const BASE = process.env.BASE ?? "http://localhost:5199";
const OUT = process.env.OUT ?? "docs/slides/zero-to-ml";
const b64 = (f) => readFileSync(f).toString("base64");
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });

// 1. The pieces, a few at a time.
const shots = await browser.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 3, colorScheme: "light" });
const jobs = SLIDES.flatMap((s) => s.pics);
const queue = [...jobs];
await Promise.all([0, 1, 2].map(async () => {
  const page = await shots.newPage();
  for (let p; (p = queue.shift()); ) {
    await page.goto(`${BASE}/scripts/zero-to-ml/piece.html?kind=${p.kind}&train=${p.train ?? 0}&state=${encodeURIComponent(JSON.stringify(p.state))}`);
    const piece = page.locator(`.live-${p.kind}`);
    await piece.locator("svg").first().waitFor();
    await page.waitForTimeout(600); // pieces ease into place
    // The piece centres itself once it knows the page's width; before that it sits at the left.
    await piece.evaluate(async (e) => {
      const off = () => { const b = e.getBoundingClientRect(); return Math.abs(b.x + b.width / 2 - innerWidth / 2); };
      for (let i = 0; off() > 12; i++) {
        if (i > 100) throw new Error("The piece never centred");
        await new Promise((r) => setTimeout(r, 50));
      }
    });
    const box = await piece.boundingBox();
    const [x, y, width, height] = p.crop;
    p.src = `data:image/png;base64,${(await page.screenshot({ clip: { x: box.x + x, y: box.y + y, width, height } })).toString("base64")}`;
  }
}));

// 2. The page. The bar at the foot is Zeno's own: each stage is a shorter step than the last, and the goal is the line.
const widths = STAGES.map((_, i) => 0.8 ** i);
const bar = (at) => `<div class="bar">${widths.map((w, i) => `<i style="flex:${w}" class="${i < at ? "done" : i === at ? "now" : ""}"></i>`).join("")}<u class="${at >= 7 ? "lit" : ""}"></u></div>`;
const logo = `<svg viewBox="0 0 100 42" aria-hidden="true"><g fill="#fff"><rect width="46" height="42" rx="6"/><rect x="51" width="22" height="42" rx="5"/><rect x="78" width="9" height="42" rx="3"/></g><rect x="92" width="6" height="42" rx="3" fill="#ffc72e"/></svg>`;
const figures = (s) => `<div class="pics n${s.pics.length}">${s.pics.map((p) => `<figure><img src="${p.src}" alt="${p.alt}">${p.label ? `<figcaption>${p.label}</figcaption>` : ""}</figure>`).join("")}</div>`;
const slide = (s, i) => `<section class="slide${s.end ? " end" : ""}" aria-label="Slide ${i + 1} of ${SLIDES.length}"><div class="card">
<header>${logo}<span>Zeno</span></header>
<h${i ? 2 : 1}>${s.title}</h${i ? 2 : 1}>
${s.end ? `<div class="recap"><ol>${STAGES.map((n) => `<li>${n}</li>`).join("")}</ol>${figures(s)}</div>` : figures(s)}
<p>${s.text}</p>
${s.end ? `<a href="https://${s.end}/">${s.end}</a>` : ""}
<footer>${bar(s.stage)}<div class="where">${s.stage < 8 ? STAGES[s.stage] : "From number sense to neural networks"}</div></footer>
</div></section>`;
const font = (w, f) => `@font-face{font-family:FiraGO;font-weight:${w};src:url(data:font/woff2;base64,${b64(`src/brand/FiraGO-${f}.woff2`)}) format("woff2")}`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zeno: from number sense to machine learning</title>
<style>${font(400, "Regular")}${font(600, "SemiBold")}${font(800, "ExtraBold")}
*{box-sizing:border-box;margin:0}
html{background:#0f1738;color:#fff;font-family:FiraGO,sans-serif;scrollbar-width:none}
main:focus{outline:none}
main{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;height:100dvh;scrollbar-width:none}
/* Everything in a card is sized in --u, a thousandth of its width, so a phone and a 1080-pixel picture match. */
.slide{--u:min(.1vw,.08dvh);flex:0 0 100vw;height:100dvh;display:grid;place-items:center;scroll-snap-align:center}
.card{width:calc(1000*var(--u));height:calc(1250*var(--u));background:#172350;padding:calc(70*var(--u));display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:calc(16*var(--u));font-weight:800;font-size:calc(34*var(--u))}
header svg{height:calc(26*var(--u))}
h1,h2{font-weight:800;font-size:calc(84*var(--u));line-height:1.06;letter-spacing:-.015em;margin:calc(48*var(--u)) 0 calc(44*var(--u));text-wrap:balance}
.pics{flex:1;min-height:0;display:flex;gap:calc(20*var(--u))}
figure{flex:1;min-width:0;background:#fff;border-radius:calc(28*var(--u));padding:calc(30*var(--u));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(14*var(--u))}
figure img{max-width:100%;min-height:0;flex:0 1 auto;object-fit:contain;width:100%;height:100%}
.n2 figure{padding:calc(18*var(--u))}.n2 img{height:auto}
figcaption{color:#172350;font-weight:600;font-size:calc(34*var(--u))}
p{font-size:calc(39*var(--u));line-height:1.36;color:#d5def8;margin-top:calc(40*var(--u));text-wrap:pretty}
p b{color:#ffc72e;font-weight:600}
footer{margin-top:calc(44*var(--u))}
.bar{display:flex;align-items:center;gap:calc(9*var(--u));height:calc(44*var(--u))}
.bar i{height:calc(20*var(--u));border-radius:calc(10*var(--u));background:#33427a}.bar .done{background:#fff}.bar .now{background:#ffc72e}
.bar u{width:calc(7*var(--u));height:100%;border-radius:calc(4*var(--u));background:#33427a;margin-left:calc(6*var(--u))}.bar .lit{background:#ffc72e}
.where{font-size:calc(28*var(--u));font-weight:600;margin-top:calc(8*var(--u));color:#a9b9ea}
ol{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;justify-content:center;gap:calc(6*var(--u))}
li{font-weight:600;font-size:calc(38*var(--u));line-height:1.16;color:#fff}
li:last-child{color:#ffc72e}
.end h2{margin:calc(40*var(--u)) 0 calc(28*var(--u))}.end p{margin-top:calc(28*var(--u))}
.recap{flex:1;min-height:0;display:grid;grid-template-columns:1fr calc(400*var(--u))}
.end .pics{flex-direction:column;justify-content:space-between}.end figure{flex:none;height:calc(190*var(--u));padding:calc(20*var(--u))}.end figure:last-child{height:calc(250*var(--u))}.end figure img{height:100%}
.end a{align-self:flex-start;margin-top:calc(28*var(--u));background:#ffc72e;color:#172350;font-weight:800;font-size:calc(40*var(--u));padding:calc(22*var(--u)) calc(34*var(--u));border-radius:calc(20*var(--u));text-decoration:none}
a:focus-visible{outline:3px solid #fff;outline-offset:4px}
@media print{@page{size:1080px 1350px;margin:0}html{background:#172350}main{display:block;height:auto;overflow:visible}.slide{--u:1.08px;width:1080px;height:1350px;break-after:page;break-inside:avoid}.slide:last-child{break-after:auto}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head><body><main tabindex="0">
${SLIDES.map(slide).join("\n")}
</main><script>
// Arrow keys, space, or a click on either half of the window; a phone swipes.
const main = document.querySelector("main");
const go = (d) => main.scrollBy({ left: d * innerWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
addEventListener("keydown", (e) => { const d = { ArrowRight: 1, " ": 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d && !e.target.closest("a")) { e.preventDefault(); go(d); } });
addEventListener("click", (e) => { if (!e.target.closest("a")) go(e.clientX > innerWidth / 2 ? 1 : -1); });
</script></body></html>`;
writeFileSync(`${OUT}/index.html`, html);

// 3. The pictures and the PDF, from that page.
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const spill = await page.evaluate(() => [...document.querySelectorAll(".card")].flatMap((c, i) => (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 ? [i + 1] : [])));
if (spill.length) throw new Error(`Text runs out of slide ${spill.join(", ")}`);
for (const [i, s] of (await page.locator(".slide").all()).entries()) {
  await s.evaluate((e) => e.scrollIntoView({ behavior: "instant", inline: "center" }));
  await page.screenshot({ path: `${OUT}/${String(i + 1).padStart(2, "0")}.png` });
}
await page.pdf({ path: `${OUT}/zero-to-ml.pdf`, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(`${SLIDES.length} slides in ${OUT}`);
