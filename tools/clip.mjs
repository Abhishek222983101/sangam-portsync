// usage: node tools/clip.mjs <url> <outPrefix> <width> <step>  -> writes <outPrefix>-N.png slices of a full page
import { chromium } from "playwright";
const [url, pre, w = "1440", step = "1100"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: 900 } });
await p.goto(url, { waitUntil: "networkidle" });
await p.evaluate(async () => { const h = document.body.scrollHeight; for (let y = 0; y < h; y += 500) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo({ top: 0, behavior: "instant" }); });
await p.waitForTimeout(700);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
let n = 0;
for (let y = 0; y < H; y += +step) { await p.screenshot({ path: `${pre}-${n++}.png`, fullPage: true, clip: { x: 0, y, width: +w, height: Math.min(+step, H - y) } }); }
console.log("slices", n, "height", H);
await b.close();
