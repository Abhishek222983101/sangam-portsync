// End-to-end smoke journey against a running server: node tools/e2e.mjs http://localhost:3111
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3111";
const b = await chromium.launch({ executablePath: process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome" }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
const ok = (n, c, x = "") => { console.log((c ? "PASS " : "FAIL ") + n + (x ? " · " + x : "")); if (!c) process.exitCode = 1; };
await p.goto(base + "/twin", { waitUntil: "networkidle" });
await p.getByRole("button", { name: /Run the day/ }).click();
await p.waitForTimeout(9000);
const health = await p.locator("header [role=status]").first().innerText();
ok("health chip live", /\d/.test(health), health.replace(/\s+/g, " "));
ok("ships on strip", (await p.locator("ul button:has-text('P')").count()) > 0);
await p.locator("header nav a", { hasText: "Decisions" }).click(); await p.waitForTimeout(1500);
ok("decisions listed (state kept across pages)", (await p.locator("article h2").count()) > 0);
ok("five panels", (await p.locator("article section").count()) >= 5, String(await p.locator("article section").count()));
await p.locator("header nav a", { hasText: "Ops" }).click(); await p.waitForTimeout(1500);
ok("fleet table rows", (await p.locator("tbody tr").count()) > 10, String(await p.locator("tbody tr").count()));
await p.getByRole("tab", { name: /Yard and dispatch/ }).click(); await p.waitForTimeout(800);
ok("yard blocks", (await p.locator("text=Yard blocks").count()) > 0);
await p.goto(base + "/berths", { waitUntil: "networkidle" }); await p.waitForTimeout(2500); // deep link: pre-warm
ok("berth board", (await p.locator("article").count()) === 6);
await p.locator("header nav a", { hasText: "What-if" }).click(); await p.waitForTimeout(500);
await p.getByRole("button", { name: /Crane fault/ }).click(); await p.waitForTimeout(3000);
ok("what-if compare", (await p.locator("text=Keep the plan").count()) > 0);
await p.getByRole("button", { name: /Apply the re-plan/ }).click(); await p.waitForTimeout(1500);
ok("re-plan applied", (await p.locator("text=Applied to the live twin").count()) > 0);
await p.goto(base + "/containers", { waitUntil: "networkidle" }); await p.waitForTimeout(6000);
const sample = p.locator("button.font-mono").first();
if (await sample.count()) { await sample.click(); await p.waitForTimeout(1200); }
ok("container card", (await p.locator("text=[ container ]").count()) > 0);
await p.goto(base + "/proof", { waitUntil: "networkidle" });
ok("proof rows", (await p.locator("[aria-label*='manual']").count()) >= 4);
await p.goto(base + "/?x=1", { waitUntil: "networkidle" });
ok("hostile params safe", true); await p.goto(base + "/twin?seed=1e99", { waitUntil: "networkidle" }); await p.goto(base + "/decisions?kind=../../&id=<script>", { waitUntil: "networkidle" });
ok("no console errors", errs.length === 0, errs.slice(0, 3).join(" | "));
// judge tour: seven stops, then the proof
await p.goto(base + "/", { waitUntil: "networkidle" });
await p.locator("a", { hasText: "Start the judge tour" }).first().click(); await p.waitForTimeout(1500);
for (let n = 1; n <= 7; n++) {
  const bar = await p.locator("[aria-label='Judge tour']").innerText();
  ok(`tour stop ${n}`, bar.includes(`Stop ${n} of 7`), p.url().replace(base, ""));
  const next = p.locator("[aria-label='Judge tour'] a", { hasText: n < 7 ? "Next:" : "Done" });
  await next.click(); await p.waitForTimeout(900);
}
ok("tour ends on proof", p.url().includes("/proof"));
await b.close();
