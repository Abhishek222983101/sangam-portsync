// Records a short product tour as video: node tools/record-demo.mjs <outDir> [base]  (then ffmpeg -> gif)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [out, base = "http://localhost:3111"] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: out, size: { width: 1280, height: 720 } } });
const p = await ctx.newPage();
const nav = async (l) => { await p.locator("header nav a", { hasText: l }).click(); await p.waitForTimeout(1600); };
await p.goto(base + "/", { waitUntil: "networkidle" }); await p.waitForTimeout(4500);
await p.getByRole("link", { name: /Open the live twin/ }).first().click(); await p.waitForTimeout(1200);
await p.getByRole("button", { name: /Run the day/ }).click(); await p.waitForTimeout(10000);
await p.getByRole("button", { name: /Crane fault/ }).click(); await p.waitForTimeout(2200);
await nav("Decisions"); await p.waitForTimeout(2500);
await nav("What-if"); await p.getByRole("button", { name: /Crane fault/ }).first().click(); await p.waitForTimeout(3500);
await nav("Proof"); await p.mouse.wheel(0, 500); await p.waitForTimeout(2500);
await p.goto(base + "/vision", { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
await ctx.close(); await b.close();
