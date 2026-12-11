"use client";
/* The port twin: Canvas 2D in the dark corner-framed panel (same panel as Bunker's /live map).
   Reads the latest Frame from a ref, draws at display rate, and eases truck positions between 10 Hz frames. */
import { useEffect, useRef } from "react";
import { layout } from "@/engine/layout";
import type { Frame } from "@/engine/types";

const C = {
  bg: "#0b0d10", water: "#0f1a24", land: "#14171b", line: "rgba(255,255,255,.14)", grid: "rgba(255,255,255,.05)",
  ink: "#e7e9ee", muted: "#8a8f98", brand: "#5b78ff", good: "#3fb68b", warn: "#e0a43a", risk: "#f0675b", rail: "#b39b78",
};
export type Pulse = { id: string; at: number };
export type Pick = { kind: "ship" | "berth" | "crane" | "truck" | "yard" | "rake"; id: string };

export function TwinCanvas({ frame, pulses = [], onPick, selected, className, compact = false, label }: { frame: Frame | null; pulses?: Pulse[]; onPick?: (p: Pick | null) => void; selected?: Pick | null; className?: string; compact?: boolean; label?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const live = useRef({ frame, pulses, selected });
  useEffect(() => { live.current = { frame, pulses, selected }; });
  const pos = useRef(new Map<string, { x: number; y: number }>());
  const hits = useRef<{ x: number; y: number; r: number; p: Pick }[]>([]);

  useEffect(() => {
    const canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const W = layout.width, H = layout.height;
    const fit = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(canvas);

    const draw = (now: number) => {
      const { frame: f, pulses: pl, selected: sel } = live.current;
      const s = canvas.width / W;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      // grid
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
      for (let x = 0; x <= W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 0; y <= H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      // water + anchorage + approach lane
      const w = layout.water; ctx.fillStyle = C.water; ctx.fillRect(w.x, w.y, w.w, w.h);
      const a = layout.anchorage; ctx.setLineDash([6, 6]); ctx.strokeStyle = C.line; ctx.strokeRect(a.x, a.y, a.w, a.h); ctx.setLineDash([]);
      ctx.fillStyle = C.muted; ctx.font = "11px ui-monospace, monospace"; ctx.fillText("anchorage", a.x + 8, a.y + 16);
      const l = layout.approachLane; ctx.setLineDash([2, 8]); ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); ctx.setLineDash([]);
      // land + quay
      ctx.fillStyle = C.land; ctx.fillRect(0, 170, W, H - 170);
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(layout.quay.x1, layout.quay.y); ctx.lineTo(layout.quay.x2, layout.quay.y); ctx.stroke(); ctx.lineWidth = 1;
      hits.current = [];
      const ships = new Map((f?.ships ?? []).map((x) => [x.id, x]));
      // lanes
      ctx.strokeStyle = "rgba(255,255,255,.07)"; for (const y of layout.lanes.rows) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(1150, y); ctx.stroke(); }
      // yard
      for (const y of layout.yard) {
        const b = f?.yard.find((q) => q.id === y.id); const fill = b ? b.used / b.capacity : 0;
        const col = fill >= 0.9 ? C.risk : fill >= 0.8 ? C.warn : C.good;
        ctx.fillStyle = "rgba(255,255,255,.035)"; ctx.fillRect(y.x, y.y, y.w, y.h);
        ctx.fillStyle = col; ctx.globalAlpha = 0.28; ctx.fillRect(y.x, y.y + y.h * (1 - fill), y.w, y.h * fill); ctx.globalAlpha = 1;
        ctx.strokeStyle = sel?.id === y.id ? C.brand : C.line; ctx.strokeRect(y.x, y.y, y.w, y.h);
        ctx.fillStyle = C.ink; ctx.font = "600 12px ui-monospace, monospace"; ctx.fillText(y.id + (y.kind === "reefer" ? " reefer" : y.kind === "imdg" ? " IMDG" : ""), y.x + 8, y.y + 18);
        ctx.fillStyle = C.muted; ctx.font = "11px ui-monospace, monospace"; ctx.fillText(`${Math.round(fill * 100)}%`, y.x + 8, y.y + 33);
        hits.current.push({ x: y.x + y.w / 2, y: y.y + y.h / 2, r: Math.max(y.w, y.h) / 2, p: { kind: "yard", id: y.id } });
      }
      // rail + rakes
      const r = layout.rail; ctx.fillStyle = "rgba(179,155,120,.12)"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = C.rail; ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = C.muted; ctx.font = "11px ui-monospace, monospace"; ctx.fillText("rail siding", r.x + 6, r.y - 6);
      (f?.rakes ?? []).filter((k) => k.state !== "scheduled" || k.loaded > 0).slice(0, 2).forEach((k, i) => {
        const w2 = r.w * 0.45 * (k.loaded / k.capacity), x0 = r.x + i * (r.w * 0.5) + 4;
        ctx.fillStyle = k.atRisk ? C.risk : C.rail; ctx.globalAlpha = 0.8; ctx.fillRect(x0, r.y + 4, Math.max(2, w2), r.h - 8); ctx.globalAlpha = 1;
        ctx.fillStyle = C.ink; ctx.fillText(k.id, x0 + 4, r.y + 15);
        hits.current.push({ x: x0 + 20, y: r.y + 10, r: 18, p: { kind: "rake", id: k.id } });
      });
      ctx.strokeStyle = C.line; ctx.strokeRect(layout.cfs.x, layout.cfs.y, layout.cfs.w, layout.cfs.h); ctx.fillStyle = C.muted; ctx.fillText("warehouse / CFS", layout.cfs.x + 8, layout.cfs.y + 18);
      ctx.fillStyle = C.ink; ctx.fillRect(layout.gate.x - 4, layout.gate.y - 24, 8, 48); ctx.fillStyle = C.muted; ctx.fillText("gate", layout.gate.x - 30, layout.gate.y - 30);
      // berths
      for (const lb of layout.berths) {
        const b = f?.berths.find((q) => q.id === lb.id); const st = b?.status ?? lb.status;
        ctx.fillStyle = st === "maintenance" ? "rgba(240,103,91,.14)" : st === "occupied" ? "rgba(91,120,255,.10)" : "rgba(255,255,255,.03)";
        ctx.fillRect(lb.x - 70, lb.y - 30, 140, 30);
        ctx.strokeStyle = sel?.id === lb.id ? C.brand : C.line; ctx.strokeRect(lb.x - 70, lb.y - 30, 140, 30);
        ctx.fillStyle = st === "maintenance" ? C.risk : C.ink; ctx.font = "600 12px ui-monospace, monospace"; ctx.fillText(lb.id + (st === "maintenance" ? " maint." : ""), lb.x - 64, lb.y - 11);
        hits.current.push({ x: lb.x, y: lb.y - 15, r: 24, p: { kind: "berth", id: lb.id } });
      }
      // ships
      let anch = 0;
      for (const sh of f?.ships ?? []) {
        if (sh.state === "departed") continue;
        let x = 0, y = 0, len = sh.lengthM * 0.42;
        if (sh.state === "approach") { const p = Math.max(0, Math.min(1, 1 - (sh.eta - (f?.t ?? 0)) / 900)); x = layout.approachLane.x1 + (layout.approachLane.x2 - layout.approachLane.x1) * p * 0.45; y = layout.approachLane.y1; if (p <= 0) continue; }
        else if (sh.state === "anchorage") { x = layout.anchorage.x + 40 + (anch % 5) * 100; y = layout.anchorage.y + 38 + Math.floor(anch / 5) * 24; anch++; len = Math.min(len, 80); }
        else { const b = layout.berths.find((q) => q.id === sh.berthId); if (!b) continue; x = b.x; y = b.y - 52; }
        const col = sh.priority === 1 ? C.warn : C.ink;
        ctx.fillStyle = "rgba(231,233,238,.12)"; ctx.strokeStyle = sel?.id === sh.id ? C.brand : col; ctx.lineWidth = sel?.id === sh.id ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(x - len / 2, y - 9); ctx.lineTo(x + len / 2 - 8, y - 9); ctx.lineTo(x + len / 2, y); ctx.lineTo(x + len / 2 - 8, y + 9); ctx.lineTo(x - len / 2, y + 9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
        if (sh.state === "working") { ctx.fillStyle = C.good; ctx.fillRect(x - len / 2, y + 11, len * (sh.movesDone / Math.max(1, sh.movesTotal)), 2); }
        ctx.fillStyle = C.muted; ctx.font = "10px ui-monospace, monospace"; ctx.fillText(sh.name, x - len / 2, y - 14);
        hits.current.push({ x, y, r: Math.max(18, len / 2), p: { kind: "ship", id: sh.id } });
      }
      // cranes
      for (const cr of f?.cranes ?? []) {
        const col = cr.state === "fault" ? C.risk : cr.state === "working" ? C.good : cr.state === "waiting_truck" ? C.warn : C.muted;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cr.x, 200); ctx.lineTo(cr.x, 182); ctx.lineTo(cr.x + 10, 176); ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillRect(cr.x - 3, 198, 6, 4);
        hits.current.push({ x: cr.x, y: 190, r: 10, p: { kind: "crane", id: cr.id } });
      }
      // trucks (eased)
      for (const t of f?.trucks ?? []) {
        let p = pos.current.get(t.id);
        if (!p || reduce) { p = { x: t.x, y: t.y }; pos.current.set(t.id, p); } else { p.x += (t.x - p.x) * 0.25; p.y += (t.y - p.y) * 0.25; }
        ctx.fillStyle = t.state === "idle" || t.state === "prestaged" ? C.muted : t.loaded ? C.good : t.state === "refuel" ? C.warn : C.ink;
        ctx.fillRect(p.x - 3, p.y - 2, 6, 4);
      }
      // decision pulses (blue ring)
      if (!reduce) for (const pu of pl) {
        const age = now - pu.at; if (age > 900) continue;
        const e = findXY(pu.id, f); if (!e) continue;
        ctx.strokeStyle = C.brand; ctx.globalAlpha = 1 - age / 900; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, 10 + age / 14, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1;
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = cv.current!.getBoundingClientRect(), sc = layout.width / r.width;
    const x = (e.clientX - r.left) * sc, y = (e.clientY - r.top) * sc;
    let best: { d: number; p: Pick } | null = null;
    for (const h of hits.current) { const d = Math.hypot(h.x - x, h.y - y); if (d <= h.r && (!best || d < best.d)) best = { d, p: h.p }; }
    onPick?.(best?.p ?? null);
  };
  const ratio = layout.height / layout.width;
  return (
    <div className={(className ?? "") + " overflow-x-auto"}>
      <canvas ref={cv} onClick={pick} role="img" aria-label={label ?? "Live port twin. A text summary follows in the stat strip and ship strip."} className="block w-full min-w-[720px] cursor-pointer" style={{ aspectRatio: `${layout.width} / ${compact ? layout.height * 0.7 : layout.height}`, height: "auto" }} data-ratio={ratio} />
    </div>
  );
}

function findXY(id: string, f: Frame | null): { x: number; y: number } | null {
  if (!f) return null;
  const b = layout.berths.find((q) => q.id === id); if (b) return { x: b.x, y: b.y - 15 };
  const sh = f.ships.find((q) => q.id === id); if (sh) { const bb = layout.berths.find((q) => q.id === sh.berthId); if (bb) return { x: bb.x, y: bb.y - 52 }; return { x: layout.anchorage.x + 100, y: layout.anchorage.y + 40 }; }
  const c = f.cranes.find((q) => q.id === id); if (c) return { x: c.x, y: 190 };
  const t = f.trucks.find((q) => q.id === id); if (t) return { x: t.x, y: t.y };
  const y = layout.yard.find((q) => q.id === id); if (y) return { x: y.x + y.w / 2, y: y.y + y.h / 2 };
  return null;
}
