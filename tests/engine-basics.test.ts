import { describe, expect, it } from "vitest";
import { Rng, substream, nextU } from "../engine/rng";
import { createQueue, push, pop } from "../engine/queue";
import { hungarian } from "../engine/assign/hungarian";
import { isValid, makeId, normalise } from "../engine/iso6346";
import { stat, tCrit, summarise } from "../engine/proof";
import type { KpiSummary } from "../engine/types";

describe("rng", () => {
  it("is deterministic for a seed", () => {
    const a = new Rng(42), b = new Rng(42);
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });
  it("substreams differ by name and are stable", () => {
    const x = substream(1, "ships"), y = substream(1, "containers"), z = substream(1, "ships");
    expect(nextU(x)).not.toBe(nextU(y));
    const x2 = substream(1, "ships");
    expect(nextU(z)).toBe(nextU(x2));
  });
  it("lognormal has the requested mean", () => {
    const r = new Rng(7); let s = 0; const n = 20000;
    for (let i = 0; i < n; i++) s += r.lognormal(25, 0.25);
    expect(s / n).toBeGreaterThan(24.5); expect(s / n).toBeLessThan(25.5);
  });
});

describe("queue", () => {
  it("pops 10k items in (t, seq) order", () => {
    const q = createQueue<number>(); const r = new Rng(3);
    for (let i = 0; i < 10000; i++) push(q, Math.floor(r.next() * 500), i);
    let lastT = -1, lastSeq = -1;
    for (let i = 0; i < 10000; i++) { const it = pop(q)!; expect(it.t > lastT || (it.t === lastT && it.seq > lastSeq)).toBe(true); lastT = it.t; lastSeq = it.seq; }
    expect(pop(q)).toBeUndefined();
  });
  it("ties are FIFO", () => {
    const q = createQueue<string>(); ["a", "b", "c"].forEach((s) => push(q, 5, s));
    expect([pop(q)!.ev, pop(q)!.ev, pop(q)!.ev]).toEqual(["a", "b", "c"]);
  });
});

describe("hungarian", () => {
  it("3x3 known optimum", () => {
    const r = hungarian([[4, 1, 3], [2, 0, 5], [3, 2, 2]]);
    expect(r.cost).toBe(5); expect(r.rowToCol).toEqual([1, 0, 2]);
  });
  it("4x4 known optimum", () => {
    const r = hungarian([[82, 83, 69, 92], [77, 37, 49, 92], [11, 69, 5, 86], [8, 9, 98, 23]]);
    expect(r.cost).toBe(140);
  });
  it("3x5 rectangular", () => {
    const r = hungarian([[10, 5, 13, 15, 16], [3, 9, 18, 13, 6], [10, 7, 2, 2, 2]]);
    expect(r.cost).toBe(10); // 5 + 3 + 2
    expect(new Set(r.rowToCol).size).toBe(3);
  });
  it("5x3 (more rows than columns) assigns only 3 rows", () => {
    const r = hungarian([[1, 9, 9], [9, 1, 9], [9, 9, 1], [5, 5, 5], [6, 6, 6]]);
    expect(r.rowToCol.filter((x) => x >= 0).length).toBe(3); expect(r.cost).toBe(3);
  });
  it("infeasible pairs are never chosen and a fully infeasible row stays unassigned", () => {
    const I = Infinity;
    const r = hungarian([[I, 2, I], [I, I, I], [1, I, 4]]);
    expect(r.rowToCol).toEqual([1, -1, 0]); expect(r.cost).toBe(3);
  });
});

describe("iso6346", () => {
  it("CSQU3054383 is valid and a wrong digit is not", () => {
    expect(isValid("CSQU3054383")).toBe(true);
    expect(isValid("CSQU3054384")).toBe(false);
  });
  it("makeId produces valid ids and normalise accepts messy input", () => {
    for (const o of ["TCLU", "MSCU", "CMAU", "HLXU"]) for (let s = 100000; s < 100050; s++) expect(isValid(makeId(o.slice(0, 3), s))).toBe(true);
    expect(normalise("csqu 305438-3")).toBe("CSQU3054383");
    expect(normalise("hello")).toBeNull();
  });
});

describe("proof statistics", () => {
  it("t critical values", () => { expect(tCrit(9)).toBeCloseTo(2.262, 3); expect(tCrit(29)).toBeCloseTo(2.045, 3); });
  it("mean, std and CI on synthetic input", () => {
    const s = stat([1, 2, 3, 4, 5]);
    expect(s.mean).toBe(3); expect(s.std).toBeCloseTo(1.5811, 3);
    const h = (2.776 * 1.5811) / Math.sqrt(5);
    expect(s.ci95[0]).toBeCloseTo(3 - h, 2); expect(s.ci95[1]).toBeCloseTo(3 + h, 2);
  });
  it("paired difference uses per-seed pairs", () => {
    const mk = (v: number): KpiSummary => ({ turnaroundMin: v, anchorageWaitMin: 0, berthOccupancyPct: 0, craneIdlePct: 0, truckIdlePct: 0, yardFillPct: 0, rakeOnTimePct: 0, rakeFillPct: 0, fuelL: 0, co2Kg: 0, movesPerHour: 0, shipsDone: 0, shipsWaiting: 0, health: 0 });
    const r = summarise([mk(100), mk(110), mk(120)], [mk(90), mk(100), mk(110)]);
    const k = r.kpis.find((x) => x.key === "turnaroundMin")!;
    expect(k.diff.mean).toBe(-10); expect(k.diff.std).toBe(0); expect(k.baseline.mean).toBe(110);
  });
});
