/** Worker-agnostic runner: owns the live Run, paces it by speed x wall time, emits frames <= 10/s. Testable in Node. */
import { createRun, decide, getFrame, getSnapshot, injectWhatIf, runUntil, searchContainers, setPolicy, step, type Run } from "../engine";
import { LIMITS, WorkerInSchema, type WorkerOut } from "./protocol";
import type { Policy } from "../engine/types";

export class SimRunner {
  run: Run;
  private emit: (m: WorkerOut) => void;
  private lastFrame = -1e9;
  private lastSnap = -1e9;
  private sig = "";
  private lastTick = 0;
  private proofJob?: { seeds: number; i: number };
  private proofState?: { seeds: number; cancelled: boolean };
  private doneSent = false;

  constructor(emit: (m: WorkerOut) => void, seed = 1, policy: Policy = "conductor") {
    this.emit = emit;
    this.run = createRun(seed, policy);
    this.run.w.eventCap = LIMITS.maxEventsPerRun;
  }

  /** Validate + dispatch one raw message. Never throws. */
  handle(raw: unknown, nowMs = 0): void {
    const parsed = WorkerInSchema.safeParse(raw);
    if (!parsed.success) { this.emit({ type: "error", message: "bad message: " + parsed.error.issues[0]?.message }); return; }
    const m = parsed.data;
    try {
      switch (m.type) {
        case "init": this.reinit(m.seed, m.policy, nowMs); break;
        case "control":
          if (m.speed) this.run.speed = m.speed;
          if (m.action === "play") this.run.running = true;
          if (m.action === "pause") this.run.running = false;
          if (m.action === "step") { this.run.running = false; step(this.run, 1); }
          if (m.action === "reset") this.reinit(this.run.w.seed, this.run.w.policy, nowMs);
          this.pushFrame(nowMs, true); this.pushSnapshot(nowMs, true);
          break;
        case "speed": this.run.speed = m.speed; break;
        case "policy": setPolicy(this.run, m.policy); this.pushFrame(nowMs, true); break;
        case "inject": { const result = injectWhatIf(this.run, m.whatIf); this.emit({ type: "whatif", result }); this.pushSnapshot(nowMs, true); break; }
        case "decide": decide(this.run, m.id, m.action, m.reason); this.pushFrame(nowMs, true); this.pushSnapshot(nowMs, true); break;
        case "proof": this.proofState = { seeds: m.seeds, cancelled: false }; this.proofJob = { seeds: m.seeds, i: 0 }; this.proofRows = { b: [], c: [] }; break;
        case "proof_cancel": if (this.proofState) { this.proofState.cancelled = true; this.proofJob = undefined; this.proofRows = undefined; } break;
        case "query": this.emit({ type: "query_result", ref: m.ref, matches: searchContainers(this.run, m.ref, 8) }); break;
      }
    } catch (e) { this.emit({ type: "error", message: e instanceof Error ? e.message : "engine error" }); }
  }
  private proofRows?: { b: import("../engine").KpiSummary[]; c: import("../engine").KpiSummary[] };

  private reinit(seed: number, policy: Policy, nowMs: number) {
    this.run = createRun(seed, policy); this.run.w.eventCap = LIMITS.maxEventsPerRun;
    this.doneSent = false; this.sig = ""; this.lastTick = nowMs;
    this.pushFrame(nowMs, true); this.pushSnapshot(nowMs, true);
  }

  /** Call every ~50-100 ms with a wall clock in ms. */
  tick(nowMs: number): void {
    const dtWall = Math.max(0, Math.min(1, (nowMs - this.lastTick) / 1000));
    this.lastTick = nowMs;
    if (this.run.running && !this.run.w.done) {
      const adv = Math.min(LIMITS.maxSimSecondsPerTick, dtWall * this.run.speed);
      runUntil(this.run, this.run.w.t + adv);
      if (this.run.w.done && !this.doneSent) { this.doneSent = true; this.run.running = false; this.emit({ type: "done", t: this.run.w.t }); this.pushFrame(nowMs, true); this.pushSnapshot(nowMs, true); }
    }
    this.pushFrame(nowMs, false);
    const s = this.run.w.decisions.length + ":" + this.run.w.alerts.length + ":" + this.run.w.decisions.reduce((a, d) => a + d.status.length, 0);
    this.pushSnapshot(nowMs, s !== this.sig);
    this.sig = s;
  }

  /** Runs one seed of the proof; returns true while more work remains. Proof runs one seed at a time and is cancellable between seeds. */
  pumpProof(): boolean {
    const job = this.proofJob;
    if (!job || !this.proofRows) return false;
    return this.stepProof(job.i + 1);
  }
  private stepProof(s: number): boolean {
    const job = this.proofJob!;
    const rows = this.proofRows!;
    // run exactly one seed pair
    const pair = pairFor(s);
    rows.b.push(pair.baseline); rows.c.push(pair.conductor);
    job.i = s;
    if (s % 5 === 0 || s === job.seeds) this.emit({ type: "proof", progress: s / job.seeds });
    if (s >= job.seeds) {
      this.emit({ type: "proof_done", result: summariseRows(rows.b, rows.c) });
      this.proofJob = undefined; this.proofRows = undefined; return false;
    }
    return true;
  }
  get proofActive() { return !!this.proofJob; }

  private pushFrame(nowMs: number, force: boolean) {
    if (!force && nowMs - this.lastFrame < 1000 / LIMITS.maxFramesPerSecond) return;
    this.lastFrame = nowMs; this.emit({ type: "frame", frame: getFrame(this.run) });
  }
  private pushSnapshot(nowMs: number, force: boolean) {
    if (!force && nowMs - this.lastSnap < 1000 / LIMITS.maxSnapshotPerSecond) return;
    this.lastSnap = nowMs; this.emit({ type: "snapshot", snapshot: getSnapshot(this.run) });
  }
}
import { runSeedPair as pairFor, summarise as summariseRows } from "../engine/proof";
