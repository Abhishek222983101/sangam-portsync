"use client";
/* Main-thread handle on the simulation worker. One client for the whole site. */
import { SimClient } from "@/worker/client";
import type { Policy, WhatIf } from "@/engine/types";
import { useSim } from "@/lib/store";

let client: SimClient | null = null;
let warming = false;
const set = useSim.setState;

export function startSim() {
  if (client) return;
  set({ status: "starting" });
  try {
    client = new SimClient((m) => {
      switch (m.type) {
        case "frame":
          if (warming) { if (!useSim.getState().running && m.frame.t < 1) { client?.setSpeed(1200); client?.play(); } else if (m.frame.t >= 3600) { warming = false; client?.pause(); client?.setSpeed(300); } }
          set({ frame: m.frame, status: "ready", running: m.frame.running, speed: m.frame.speed, policy: m.frame.policy, seed: m.frame.seed }); break;
        case "snapshot": {
          const prev = useSim.getState().decisions;
          const known = new Set(prev.map((d) => d.id));
          const fresh = m.snapshot.decisions.filter((d) => !known.has(d.id));
          const now = performance.now();
          const pulses = [...useSim.getState().pulses.filter((p) => now - p.at < 1000), ...fresh.slice(0, 4).flatMap((d) => d.entityIds.slice(0, 2).map((id) => ({ id, at: now })))];
          set({ snap: m.snapshot, decisions: m.snapshot.decisions, alerts: m.snapshot.alerts, pulses });
          break;
        }
        case "whatif": set({ whatif: m.result, whatifBusy: false }); break;
        case "proof": set({ proofProgress: m.progress }); break;
        case "proof_done": set({ proof: m.result, proofProgress: null }); break;
        case "query_result": set({ query: { ref: m.ref, matches: m.matches } }); break;
        case "error": set({ error: m.message, whatifBusy: false, proofProgress: null }); break;
      }
    });
    client.init(useSim.getState().seed, useSim.getState().policy);
    // A judge can land straight on /decisions or /ops: pre-run the first hour so those pages have content. The twin and the landing start at 06:00.
    const path = typeof location !== "undefined" ? location.pathname : "/";
    client.setSpeed(useSim.getState().speed);
    warming = path !== "/" && path !== "/twin";
  } catch (e) {
    set({ status: "error", error: String(e) });
  }
}
export const sim = {
  play: () => client?.play(), pause: () => client?.pause(), step: () => client?.step(),
  reset: () => { set({ decisions: [], alerts: [], whatif: null, snap: null, pulses: [] }); client?.reset(); },
  speed: (x: number) => client?.setSpeed(x),
  policy: (p: Policy) => { set({ policy: p }); client?.setPolicy(p); },
  newDay: (seed: number, policy?: Policy) => { set({ decisions: [], alerts: [], whatif: null, snap: null, pulses: [], seed }); client?.init(seed, policy ?? useSim.getState().policy); },
  inject: (w: WhatIf) => { set({ whatifBusy: true, whatif: null }); client?.inject(w); },
  decide: (id: string, action: "approve" | "override", reason?: string) => client?.decide(id, action, reason),
  proof: (n: 10 | 30 | 100) => { set({ proofProgress: 0 }); client?.runProof(n); },
  cancelProof: () => { client?.cancelProof(); set({ proofProgress: null }); },
  query: (ref: string) => client?.query(ref),
};
