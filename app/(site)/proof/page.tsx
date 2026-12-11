import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ProofResult } from "@/engine/types";
import { ProofPage } from "@/components/proof/ProofPage";
export const metadata: Metadata = { title: "Proof" };
async function load(): Promise<ProofResult | null> { try { return JSON.parse(await readFile(path.join(process.cwd(), "data/proof/latest.json"), "utf8")); } catch { return null; } }
export default async function Page() { return <ProofPage initial={await load()} />; }
