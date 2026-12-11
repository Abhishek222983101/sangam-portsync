// Screenshots of the live-state pages: node tools/shots-live.mjs <outDir> [base] [width]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [out, base = "http://localhost:3111", w = "1440"] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +w > 800 ? 900 : 844 } });
const nav = async (label) => { if (+w > 1000) await p.locator("header nav a", { hasText: label }).click(); else { await p.getByLabel("Open menu").click(); await p.locator("[role=dialog] a", { hasText: label }).first().click(); } await p.waitForTimeout(1200); };
const shot = async (n) => { await p.screenshot({ path: `${out}/${n}-${w}.png`, fullPage: true }); console.log("shot", n); };
await p.goto(base + "/twin", { waitUntil: "networkidle" });
await p.getByRole("button", { name: /Run the day/ }).click(); await p.waitForTimeout(14000);
await p.getByRole("button", { name: /Pause/ }).click(); await shot("twin");
await p.getByRole("button", { name: /Crane fault/ }).click(); await p.waitForTimeout(2500);
await nav("Decisions"); await shot("decisions");
await nav("What-if"); await p.getByRole("button", { name: /Crane fault/ }).first().click(); await p.waitForTimeout(3000); await shot("whatif");
await nav("Ops"); await shot("ops");
await p.getByRole("tab", { name: /Yard and dispatch/ }).click(); await p.waitForTimeout(500); await shot("ops-yard");
await nav("Proof"); await shot("proof");
await b.close();
