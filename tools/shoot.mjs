// usage: node tools/shoot.mjs <outDir> <baseUrl> <route,route,...> [widths=1440,390]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [out, base, routes, widths = "1440,390"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const w of widths.split(",").map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: w > 800 ? 900 : 844 } });
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  for (const r of routes.split(",")) {
    await p.goto(base + r, { waitUntil: "networkidle" });
    await p.evaluate(async () => { const h = document.body.scrollHeight; for (let y = 0; y < h; y += 500) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo({ top: 0, behavior: "instant" }); });
    await p.waitForTimeout(700);
    const name = (r.replace(/[^a-z0-9]+/gi, "_") || "home") + "-" + w;
    await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    console.log(name, errs.length ? "ERRORS: " + errs.slice(0, 3).join(" | ") : "ok");
    errs.length = 0;
  }
}
await b.close();
