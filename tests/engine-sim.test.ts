import { describe, expect, it } from "vitest";
import { createRun, runToCompletion, step, getFrame, getFleet, getContainers, searchContainers, injectWhatIf, decide, getDecisions, getKpi, getSnapshot } from "../engine";
import { createWorld } from "../engine/world";
import { runToEnd } from "../engine/sim";
import { computeKpi } from "../engine/kpi";
import { isValid } from "../engine/iso6346";
import type { Policy } from "../engine/types";

const POLICIES: Policy[] = ["baseline", "conductor"];

describe("simulation", () => {
  for (const p of POLICIES) {
    it(`${p}: completes and conserves containers`, () => {
      const w = createWorld(1, p); runToEnd(w);
      expect(w.done).toBe(true);
      expect(w.ships.every((s) => s.state === "departed")).toBe(true);
      const disch = w.containers.filter((c) => c.state !== "on_ship").length;
      const inYard = w.containers.filter((c) => c.state === "in_yard").length;
      const rake = w.containers.filter((c) => c.state === "on_rake").length;
      const gated = w.containers.filter((c) => c.state === "gated_out").length;
      expect(w.containers.filter((c) => c.state === "discharged").length).toBe(0);
      expect(disch).toBe(inYard + rake + gated);
      expect(disch).toBe(w.containers.length);
      const blockSum = w.yard.reduce((a, b) => a + b.used, 0);
      expect(blockSum).toBe(inYard);
      expect(w.containers.every((c) => isValid(c.id))).toBe(true);
    });
    it(`${p}: deterministic (same seed, deep-equal result)`, () => {
      const a = createWorld(5, p), b = createWorld(5, p); runToEnd(a); runToEnd(b);
      expect(computeKpi(a)).toEqual(computeKpi(b));
      expect(a.containers.map((c) => c.history)).toEqual(b.containers.map((c) => c.history));
      expect(a).toEqual(b);
    });
    it(`${p}: guardrails hold (maintenance, draft, length, crane crossing)`, () => {
      const w = createWorld(2, p);
      let events = 0;
      while (!w.done && events < 200000) {
        runToEndStep(w); events++;
        if (events % 3 === 0) {
          const order = w.cranes.map((c) => w.berths.findIndex((b) => b.id === c.berthId));
          for (let i = 1; i < order.length; i++) expect(order[i]).toBeGreaterThanOrEqual(order[i - 1]);
        }
      }
      for (const s of w.ships) if (s.berthId) {
        const b = w.berthMap[s.berthId];
        expect(b.status === "maintenance").toBe(false);
        expect(s.draftM).toBeLessThanOrEqual(b.maxDraftM); expect(s.lengthM).toBeLessThanOrEqual(b.lengthM);
      }
      expect(w.berthMap["B6"].shipId).toBeUndefined();
      expect(w.ships.filter((s) => s.berthId === "B6")).toHaveLength(0);
    });
  }
  it("conductor: no infeasible pair is ever dispatched, zones respected", () => {
    for (const seed of [1, 2, 3]) {
      const w = createWorld(seed, "conductor"); runToEnd(w);
      expect(w.stats.audit.dispatches).toBeGreaterThan(500);
      expect(w.stats.audit.lowFuel).toBe(0); expect(w.stats.audit.dutyHours).toBe(0); expect(w.stats.audit.hazmat).toBe(0); expect(w.stats.audit.zone).toBe(0);
    }
  });
  it("conductor beats baseline on turnaround and crane idle over seeds 1-10", () => {
    let tb = 0, tc = 0, ib = 0, ic = 0, wins = 0;
    for (let s = 1; s <= 10; s++) {
      const a = createWorld(s, "baseline"); runToEnd(a); const b = createWorld(s, "conductor"); runToEnd(b);
      const ka = computeKpi(a), kb = computeKpi(b);
      tb += ka.turnaroundMin; tc += kb.turnaroundMin; ib += ka.craneIdlePct; ic += kb.craneIdlePct;
      if (kb.turnaroundMin < ka.turnaroundMin && kb.craneIdlePct < ka.craneIdlePct) wins++;
    }
    console.log(`seeds 1-10 mean turnaround ${(tb / 10).toFixed(1)} -> ${(tc / 10).toFixed(1)} min; crane idle ${(ib / 10).toFixed(1)} -> ${(ic / 10).toFixed(1)} %`);
    expect(tc).toBeLessThan(tb); expect(ic).toBeLessThan(ib); expect(wins).toBeGreaterThanOrEqual(9);
  });
  it("one headless seed runs in <= 150 ms (best of 5, after warm-up)", () => {
    runToEnd(createWorld(9, "conductor"));
    const times: number[] = [];
    for (const p of POLICIES) for (let i = 0; i < 5; i++) { const t0 = performance.now(); runToEnd(createWorld(1 + i, p)); times.push(performance.now() - t0); }
    const med = [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)];
    console.log(`runtime median ${med.toFixed(0)} ms, max ${Math.max(...times).toFixed(0)} ms`);
    expect(med).toBeLessThanOrEqual(150);
  });
  it("scenario shape: 36-40 ships, 6 berths with B6 in maintenance, 18 cranes, 60 trucks, 72 drivers, 8 yard blocks", () => {
    const w = createWorld(3, "baseline");
    expect(w.ships.length).toBeGreaterThanOrEqual(36); expect(w.ships.length).toBeLessThanOrEqual(40);
    expect(w.berths).toHaveLength(6); expect(w.berthMap.B6.status).toBe("maintenance");
    expect([w.cranes.length, w.trucks.length, w.drivers.length, w.yard.length]).toEqual([18, 60, 72, 8]);
    expect(w.ships.some((s) => s.draftM > 9.5)).toBe(true);
  });
});

import { stepOne } from "../engine/sim";
function runToEndStep(w: ReturnType<typeof createWorld>) { stepOne(w); }

describe("run API, what-if and decisions", () => {
  it("what-if fork never mutates the live run", () => {
    for (const p of POLICIES) {
      const live = createRun(4, p); step(live, 1500);
      const before = structuredClone({ ...live.w, decisions: [], nextDecision: 0 });
      const res = injectWhatIf(live, { kind: "crane_fault", durationMin: 30 });
      const after = structuredClone({ ...live.w, decisions: [], nextDecision: 0 });
      expect(after).toEqual(before);
      expect(res.decision.status).toBe("pending"); expect(res.decision.kind).toBe("replan");
      expect(res.decision.options.length).toBeGreaterThanOrEqual(2); expect(res.decision.guardrails.length).toBeGreaterThan(0);
      // live continues exactly like an untouched control
      const ctl = createRun(4, p); step(ctl, 1500);
      step(live, 3000); step(ctl, 3000);
      expect(getKpi(live)).toEqual(getKpi(ctl));
    }
  });
  it("both fork branches are deterministic", () => {
    const live = createRun(6, "conductor"); step(live, 1200);
    for (const kind of ["crane_fault", "ship_delay", "weather_stop", "rake_delay", "driver_shortage", "surge"] as const) {
      const a = injectWhatIf(live, { kind }), b = injectWhatIf(live, { kind });
      expect(a.keep).toEqual(b.keep); expect(a.replan).toEqual(b.replan);
      expect(a.horizonMin).toBe(60);
    }
  });
  it("approving a replan applies it to the live run; override does not", () => {
    const live = createRun(6, "baseline"); step(live, 1200);
    const res = injectWhatIf(live, { kind: "crane_fault" });
    const d = decide(live, res.decision.id, "approve")!;
    expect(d.status).toBe("approved"); expect(live.w.policy).toBe("conductor");
    expect(getDecisions(live).find((x) => x.id === d.id)!.status).toBe("approved");
    const live2 = createRun(6, "conductor"); step(live2, 1200);
    const r2 = injectWhatIf(live2, { kind: "ship_delay" });
    const o = decide(live2, r2.decision.id, "override", "not now")!;
    expect(o.status).toBe("overridden"); expect(o.overrideReason).toBe("not now");
  });
  it("entity lookups and container search", () => {
    const run = createRun(1, "conductor"); step(run, 4000);
    const f = getFrame(run);
    expect(f.ships.length).toBeGreaterThan(30); expect(f.trucks).toHaveLength(60); expect(f.cranes).toHaveLength(18);
    const fleet = getFleet(run);
    expect(fleet.drivers).toHaveLength(72); expect(fleet.trucks[0]).toHaveProperty("fuelPct");
    const boxes = getContainers(run, { state: "in_yard" });
    expect(boxes.length).toBeGreaterThan(0);
    const b = boxes[0];
    expect(searchContainers(run, b.id.toLowerCase().replace(/^(.{4})/, "$1 "))[0].id).toBe(b.id);
    expect(searchContainers(run, b.bl).some((c) => c.id === b.id)).toBe(true);
    expect(searchContainers(run, b.booking).some((c) => c.id === b.id)).toBe(true);
    expect(b.history.length).toBeGreaterThan(1);
    const snap = getSnapshot(run);
    expect(snap.decisions.length).toBeLessThanOrEqual(200); expect(JSON.stringify(snap).length).toBeGreaterThan(1000);
    expect(snap.containerCounts.in_yard).toBe(boxes.length);
  });
});
