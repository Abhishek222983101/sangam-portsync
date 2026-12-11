import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { headline, runProofSync } from "../engine/index";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const t0 = performance.now();
const result = runProofSync(30);
const out = { ...result, generatedAt: new Date().toISOString() };
mkdirSync(join(root, "data/proof"), { recursive: true });
writeFileSync(join(root, "data/proof/latest.json"), JSON.stringify(out, null, 2));
console.log(headline(result));
for (const k of result.kpis) console.log(`${k.label.padEnd(20)} baseline ${k.baseline.mean.toFixed(1).padStart(8)}  conductor ${k.conductor.mean.toFixed(1).padStart(8)}  diff ${k.diff.mean.toFixed(1).padStart(7)} [${k.diff.ci95[0].toFixed(1)}, ${k.diff.ci95[1].toFixed(1)}] ${k.unit}`);
console.log(`wrote data/proof/latest.json in ${Math.round(performance.now() - t0)} ms`);
