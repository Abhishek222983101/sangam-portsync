// Records one crisp clip per video beat from the live site (CDP screencast, fake cursor, real speed).
// Usage: node tools/record-clips.mjs [onlyClip...]  → video/public/rec/<clip>.mp4
import { chromium } from "playwright";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE ?? "https://sangam-portsync.vercel.app";
const OUTDIR = new URL("../video/public/rec/", import.meta.url).pathname;
const TMP = "/tmp/claude-1000/s/311700665886/scratchpad/clips";
mkdirSync(OUTDIR, { recursive: true });
const only = new Set(process.argv.slice(2));

const browser = await chromium.launch({ executablePath: process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "no-preference" });
await ctx.addInitScript(() => {
  const mk = () => {
    if (document.getElementById("__cur")) return;
    const st = document.createElement("style");
    st.textContent = "html{scroll-behavior:auto!important} [data-page-guide],[aria-label='How this page works']{display:none!important}";
    document.head.append(st);
    const c = document.createElement("div");
    c.id = "__cur";
    c.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26"><path d="M5 3 L5 21 L9.6 16.8 L12.6 23.4 L15.6 22 L12.7 15.6 L19 15.4 Z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    c.style.cssText = "position:fixed;z-index:2147483647;left:0;top:0;pointer-events:none;transform:translate(var(--x,-60px),var(--y,-60px));filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))";
    const r = document.createElement("div");
    r.id = "__ring";
    r.style.cssText = "position:fixed;z-index:2147483646;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid rgba(29,60,255,.6);pointer-events:none;opacity:0;transform:translate(var(--x),var(--y)) scale(.4)";
    document.documentElement.append(r, c);
    const xy = sessionStorage.getItem("__xy");
    if (xy) { const [x, y] = xy.split(","); for (const el of [c, r]) { el.style.setProperty("--x", x + "px"); el.style.setProperty("--y", y + "px"); } }
    addEventListener("mousemove", (e) => { for (const el of [c, r]) { el.style.setProperty("--x", e.clientX + "px"); el.style.setProperty("--y", e.clientY + "px"); } sessionStorage.setItem("__xy", e.clientX + "," + e.clientY); }, true);
    addEventListener("mousedown", () => { r.animate([{ opacity: 0.9, transform: getComputedStyle(r).transform + " scale(.4)" }, { opacity: 0, transform: getComputedStyle(r).transform + " scale(1.6)" }], { duration: 520, easing: "cubic-bezier(.2,.7,.2,1)" }); }, true);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", mk); else mk();
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const wait = (ms) => page.waitForTimeout(ms);
let mx = 1100, my = 600;

async function glide(loc, ms = 650) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const b = await loc.boundingBox();
  if (!b) return;
  const tx = b.x + b.width / 2, ty = b.y + b.height / 2;
  const n = Math.max(12, Math.round(ms / 16));
  for (let i = 1; i <= n; i++) { const k = i / n, e = 1 - Math.pow(1 - k, 3); await page.mouse.move(mx + (tx - mx) * e, my + (ty - my) * e); await wait(10); }
  mx = tx; my = ty;
}
const click = async (loc, ms) => { await glide(loc, ms); await wait(180); await page.mouse.down(); await wait(70); await page.mouse.up(); };
async function smooth(y, ms = 1400) {
  await page.evaluate(([to, dur]) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, from + (to - from) * e); k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  }), [y, ms]);
}
const scrollToEl = async (loc, offset = 110, ms = 1400) => {
  const y = await loc.evaluate((el, off) => el.getBoundingClientRect().top + scrollY - off, offset).catch(() => null);
  if (y != null) await smooth(Math.max(0, y), ms);
};
const nav = (t) => page.locator("header nav a", { hasText: t }).first();

async function clip(name, fn) {
  if (only.size && !only.has(name)) return;
  const dir = `${TMP}/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const frames = [];
  const onFrame = async (f) => {
    frames.push({ t: f.metadata.timestamp, file: `${dir}/${String(frames.length).padStart(5, "0")}.jpg` });
    writeFileSync(frames.at(-1).file, Buffer.from(f.data, "base64"));
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  };
  cdp.on("Page.screencastFrame", onFrame);
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: 2880, maxHeight: 1620, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  try { await fn(); } catch (e) { console.log(name, "step failed:", String(e).slice(0, 160)); }
  const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  cdp.off("Page.screencastFrame", onFrame);
  if (!frames.length) { console.log(name, "NO FRAMES"); return; }
  let list = "";
  if (frames[0].t < t0) frames[0].t = t0;
  frames.forEach((f, i) => { const next = frames[i + 1]?.t ?? t1; list += `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`; });
  list += `file '${frames.at(-1).file}'\n`;
  writeFileSync(`${dir}/list.txt`, list);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-vf", "fps=30,scale=2400:1350:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-movflags", "+faststart", `${OUTDIR}/${name}.mp4`]);
  console.log(name.padEnd(13), `${(t1 - t0).toFixed(1)}s`, `${frames.length} frames`);
}

// landing hero
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.mouse.move(mx, my); await wait(1500);
await clip("landing", async () => {
  await wait(4500);
  await smooth(700, 2600); await wait(2200);
  await smooth(0, 1800); await wait(1500);
});

// twin: run the day
await page.goto(BASE + "/twin", { waitUntil: "networkidle" }); await wait(1500);
await clip("d-twin", async () => {
  await wait(800);
  await click(page.getByRole("button", { name: /Run the day/ }), 700);
  await wait(2500);
  await smooth(330, 1600);
  await wait(5000);
  const fast = page.getByRole("radio", { name: "15 min/s" }).or(page.getByRole("button", { name: "15 min/s" })).first();
  await click(fast, 700).catch(() => {});
  await wait(7000);
  await page.mouse.move(700, 520); mx = 700; my = 520;
  await wait(5000);
});

// what-if: crane fault, keep vs re-plan, apply
await clip("d-fault", async () => {
  await click(nav("What-if"), 700);
  await wait(2200);
  const card = page.getByRole("button", { name: /Crane fault/ }).first();
  await glide(card, 600); await wait(500);
  await click(card, 300);
  await wait(3200);
  const keep = page.locator("text=Keep the plan").first();
  await scrollToEl(keep, 220, 1500);
  await wait(4200);
  const apply = page.getByRole("button", { name: /Apply the re-plan/ });
  await glide(apply, 700); await wait(1200);
  await click(apply, 200);
  await wait(3500);
});

// decisions: anatomy
await clip("d-decision", async () => {
  await click(nav("Decisions"), 700);
  await wait(2500);
  const secs = page.locator("article section");
  await scrollToEl(secs.nth(1), 140, 1600); await wait(2800);
  await scrollToEl(secs.nth(3), 140, 1600); await wait(2800);
  const approve = page.getByRole("button", { name: /Approve plan/ }).first();
  if (await approve.count()) { await glide(approve, 700); await wait(900); await click(approve, 200); }
  await wait(2800);
});

// ops: fleet, then yard and rakes
await clip("d-ops", async () => {
  await click(nav("Ops"), 700);
  await wait(2800);
  await smooth(300, 1400); await wait(1800);
  const yard = page.getByRole("tab", { name: /Yard and dispatch/ });
  await click(yard, 700); await wait(2600);
  const rakes = page.locator("#rakes");
  await scrollToEl(rakes, 160, 1600); await wait(3400);
});

// containers: search a box
await page.goto(BASE + "/containers", { waitUntil: "networkidle" }); await wait(6500);
await clip("d-containers", async () => {
  await wait(600);
  const sample = page.locator("button.font-mono").first();
  const id = ((await sample.innerText().catch(() => "")) || "").trim();
  const input = page.locator("#cref");
  await click(input, 700);
  if (id) await input.pressSequentially(id.toLowerCase().replace(/\s+/g, " "), { delay: 70 });
  await wait(600);
  await page.keyboard.press("Enter");
  await wait(1500);
  const card = page.locator("text=[ container ]").first();
  if (!(await card.count()) && (await sample.count())) { await click(sample, 600); await wait(1200); }
  await scrollToEl(page.locator("text=[ container ]").first(), 160, 1400);
  await wait(4500);
});

// proof
await page.goto(BASE + "/proof", { waitUntil: "networkidle" }); await wait(1500);
await clip("d-proof", async () => {
  await wait(3500);
  await smooth(420, 1800); await wait(4500);
  await smooth(980, 1800); await wait(3000);
  const play = page.getByRole("button", { name: /Play|Replay|Run/ }).first();
  if (await play.count()) { await click(play, 700); }
  await wait(9000);
});

// vision roadmap
await page.goto(BASE + "/vision", { waitUntil: "networkidle" }); await wait(1500);
await clip("d-vision", async () => {
  await wait(2500);
  await smooth(900, 2600); await wait(2600);
  const road = page.locator("text=Roadmap").last();
  await scrollToEl(road, 120, 2600); await wait(5000);
});

await browser.close();
