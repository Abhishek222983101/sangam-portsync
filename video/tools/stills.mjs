import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const T = JSON.parse(fs.readFileSync("src/timeline.json"));
const at = (id, off=0.6) => Math.round((T.lines.find(l=>l.id===id).start + off) * 30);
const frames = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [
  at("L01",3), at("L01",9), at("L02",7), at("L03",8), at("L04",4), at("L05",8), at("L06",1.4), at("L07",9),
  at("L08",4), at("L08",9.5), at("L09",5), at("L10",3), at("L11",5), at("L13",3), at("L14",7), at("L15",6),
  at("L17",6), at("L18",5), at("L19",8), at("L20",7), at("L21",6), at("L22",12), at("L23",6)];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Main" });
fs.mkdirSync("/tmp/claude-1000/s/311700665886/scratchpad/stills", { recursive: true });
for (const fr of frames) { await renderStill({ composition: comp, serveUrl, frame: fr, output: `/tmp/claude-1000/s/311700665886/scratchpad/stills/${String(fr).padStart(5,"0")}.jpg`, imageFormat: "jpeg", scale: 0.5 }); }
console.log("done", frames.length);
