import { describe, expect, it } from "vitest";
import { createRun, injectWhatIf, runUntil } from "../engine";

describe("what-if: keep (frozen plan) vs re-plan (full Conductor)", () => {
  for (const T of [3600, 7200]) {
    it(`crane_fault at t=${T / 3600}h: re-plan is no worse than keep on mean turnaround over seeds 1..10, and the card matches`, () => {
      let keepT = 0, replanT = 0, saved = 0, keepI = 0, replanI = 0;
      for (let seed = 1; seed <= 10; seed++) {
        const run = createRun(seed, "conductor"); runUntil(run, T);
        const r = injectWhatIf(run, { kind: "crane_fault" });
        keepT += r.keep.turnaroundMin; replanT += r.replan.turnaroundMin; keepI += r.keep.craneIdlePct; replanI += r.replan.craneIdlePct;
        saved += r.decision.proof.minutesSaved;
        expect(r.decision.choice.reason).toContain("ship-minutes");
      }
      expect(replanT / 10).toBeLessThanOrEqual(keepT / 10);
      expect(replanI / 10).toBeLessThan(keepI / 10);
      expect(saved / 10).toBeGreaterThan(10); // card minutes come from the same compared runs
    });
  }
  it("driver_shortage and rake_delay re-plans help at t=1h (mean over seeds 1..10)", () => {
    let dsKeep = 0, dsRe = 0, rkKeep = 0, rkRe = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const run = createRun(seed, "conductor"); runUntil(run, 3600);
      const a = injectWhatIf(run, { kind: "driver_shortage" }); dsKeep += a.keep.craneIdlePct; dsRe += a.replan.craneIdlePct;
      const b = injectWhatIf(run, { kind: "rake_delay" }); rkKeep += b.keep.rakeFillPct; rkRe += b.replan.rakeFillPct;
    }
    expect(dsRe).toBeLessThan(dsKeep);
    expect(rkRe).toBeGreaterThan(rkKeep);
  });
});
