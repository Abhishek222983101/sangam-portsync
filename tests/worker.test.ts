import { describe, expect, it } from "vitest";
import { WorkerInSchema, type WorkerOut } from "../worker/protocol";
import { SimRunner } from "../worker/runner";

describe("worker protocol", () => {
  it("rejects out-of-range and unknown messages", () => {
    expect(WorkerInSchema.safeParse({ type: "init", seed: 0, policy: "baseline" }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "init", seed: 1_000_001, policy: "baseline" }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "init", seed: 1.5, policy: "baseline" }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "proof", seeds: 50 }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "proof", seeds: 30 }).success).toBe(true);
    expect(WorkerInSchema.safeParse({ type: "inject", whatIf: { kind: "surge", count: 999 } }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "inject", whatIf: { kind: "weather_stop", durationMin: 9999 } }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "nope" }).success).toBe(false);
    expect(WorkerInSchema.safeParse({ type: "control", action: "play", speed: 1e9 }).success).toBe(false);
  });
  it("runner emits frames <= 10/s, snapshots, whatif, query and handles bad input", () => {
    const out: WorkerOut[] = [];
    const r = new SimRunner((m) => out.push(m), 1, "conductor");
    r.handle({ type: "init", seed: 1, policy: "conductor" }, 0);
    r.handle({ type: "control", action: "play", speed: 300 }, 0);
    for (let t = 50; t <= 2000; t += 50) r.tick(t);
    const frames = out.filter((m) => m.type === "frame");
    expect(frames.length).toBeLessThanOrEqual(2000 / 100 + 6);
    expect(out.some((m) => m.type === "snapshot")).toBe(true);
    r.handle({ type: "inject", whatIf: { kind: "crane_fault" } }, 2050);
    expect(out.some((m) => m.type === "whatif")).toBe(true);
    r.handle({ type: "query", ref: "MAA26" }, 2060);
    expect(out.some((m) => m.type === "query_result")).toBe(true);
    r.handle({ type: "bogus" }, 2070);
    expect(out[out.length - 1].type).toBe("error");
  });
  it("proof runs one seed at a time and can be cancelled", () => {
    const out: WorkerOut[] = [];
    const r = new SimRunner((m) => out.push(m));
    r.handle({ type: "proof", seeds: 10 }, 0);
    let n = 0; while (r.pumpProof() && n < 3) n++;
    r.handle({ type: "proof_cancel" }, 0);
    expect(r.proofActive).toBe(false);
    expect(out.some((m) => m.type === "proof_done")).toBe(false);
    r.handle({ type: "proof", seeds: 10 }, 0);
    while (r.pumpProof());
    const done = out.find((m) => m.type === "proof_done");
    expect(done && done.type === "proof_done" && done.result.seeds).toBe(10);
  });
});
