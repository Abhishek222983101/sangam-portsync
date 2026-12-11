/** UI-side wrapper around the sim worker. Browser only. */
import type { Policy, WhatIf } from "../engine/types";
import { WorkerInSchema, type WorkerIn, type WorkerOut } from "./protocol";

export class SimClient {
  private worker: Worker;
  constructor(onMsg: (m: WorkerOut) => void) {
    this.worker = new Worker(new URL("./sim.worker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = (e: MessageEvent<WorkerOut>) => onMsg(e.data);
    this.worker.onerror = (e) => onMsg({ type: "error", message: e.message || "worker error" });
  }
  private send(m: WorkerIn) {
    const p = WorkerInSchema.safeParse(m);
    if (!p.success) throw new Error("invalid sim message: " + p.error.issues[0]?.message);
    this.worker.postMessage(p.data);
  }
  init(seed: number, policy: Policy) { this.send({ type: "init", seed, policy }); }
  play() { this.send({ type: "control", action: "play" }); }
  pause() { this.send({ type: "control", action: "pause" }); }
  step() { this.send({ type: "control", action: "step" }); }
  reset() { this.send({ type: "control", action: "reset" }); }
  setSpeed(x: number) { this.send({ type: "speed", speed: x }); }
  setPolicy(p: Policy) { this.send({ type: "policy", policy: p }); }
  inject(w: WhatIf) { this.send({ type: "inject", whatIf: w }); }
  decide(id: string, action: "approve" | "override", reason?: string) { this.send({ type: "decide", id, action, reason }); }
  runProof(seeds: 10 | 30 | 100) { this.send({ type: "proof", seeds }); }
  cancelProof() { this.send({ type: "proof_cancel" }); }
  query(ref: string) { this.send({ type: "query", ref }); }
  terminate() { this.worker.terminate(); }
}
