import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, lin, mono, sans, scene, serif, sp, wf } from "../theme";
import { Brackets, Label, Rise } from "../parts";
import { Mark } from "./Middle";

const rel = (k: string) => (id: string, w: number | string) => wf(id, w) - scene(k).from;

/** L20–L21: the proof numbers, including the one that got worse */
export const Stats: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("stats"); const dur = S.to - S.from; const at = rel("stats");
  const out = lin(f, dur - 12, dur, 1, 0);
  const cards = [
    { label: "Ship turnaround", a: 81.5, b: 65.0, u: " min", k: at("L20", "drops"), d: "−16.6 min · 95% range −18.3 to −14.9", good: true },
    { label: "Crane idle", a: 50.6, b: 31.8, u: "%", k: at("L20", "crane"), d: "−18.9 points", good: true },
    { label: "Truck idle", a: 72.9, b: 80.2, u: "%", k: at("L21", "trucks"), d: "+7.3 points · shown, not hidden", good: false },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 150, top: 150 }}>
        <Label style={{ opacity: lin(f, 0, 14) }}>30 paired simulated days · manual rules vs Sangam · sim</Label>
        <div style={{ fontFamily: serif, fontSize: 84, color: C.ink, marginTop: 14 }}><Rise f={f} at={4}>Same days. Two ways of planning.</Rise></div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 420, display: "flex", gap: 36 }}>
        {cards.map((c, i) => {
          const p = sp(f, c.k - 4, { damping: 18, stiffness: 120 });
          const n = lin(f, c.k, c.k + 36);
          const col = c.good ? C.blue : C.risk;
          return (
            <div key={c.label} style={{ position: "relative", width: 520, height: 340, background: C.surface, padding: 36, boxShadow: "0 0 0 1px rgba(9,9,11,0.08)", borderTop: `3px solid ${col}`, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px)` }}>
              <Brackets w={520} h={340} />
              <div style={{ fontFamily: mono, fontSize: 18, color: C.mute, letterSpacing: "0.06em" }}>{c.label.toUpperCase()}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 30 }}>
                <span style={{ fontFamily: sans, fontSize: 48, color: C.faint, textDecoration: "line-through" }}>{c.a.toFixed(1)}</span>
                <span style={{ fontFamily: mono, fontSize: 30, color: C.faint }}>→</span>
                <span style={{ fontFamily: serif, fontSize: 120, color: col, lineHeight: 1 }}>{(c.a + (c.b - c.a) * n).toFixed(1)}</span>
                <span style={{ fontFamily: mono, fontSize: 28, color: C.mute }}>{c.u}</span>
              </div>
              <div style={{ fontFamily: mono, fontSize: 18, color: col, marginTop: 34, opacity: lin(f, c.k + 24, c.k + 36) }}>{c.d}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** L22: roadmap nodes light as spoken */
export const Future: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("future"); const dur = S.to - S.from; const at = rel("future");
  const out = lin(f, dur - 12, dur, 1, 0);
  const nodes = [
    { t: "Real data", d: "ship tracking (AIS) + terminal systems", k: at("L22", "plug") },
    { t: "Shadow pilot", d: "3 months, one terminal", k: at("L22", "three") },
    { t: "Driver app", d: "next job, offline-first", k: at("L22", "driver") },
    { t: "Vadhavan", d: "a new port, on a twin from day one", k: at("L22", "brand") },
  ];
  const W = 1350, x0 = 200;
  const fill = nodes.reduce((a, n, i) => (f >= n.k ? i : a), -1);
  const lineP = fill < 0 ? 0 : lin(f, nodes[fill].k, nodes[fill].k + 14, fill / 3 - 0.33 > 0 ? (fill - 1) / 3 : 0, fill / 3);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: x0, top: 170 }}>
        <Label style={{ opacity: lin(f, 0, 14) }}>Roadmap · planned</Label>
        <div style={{ fontFamily: serif, fontSize: 92, color: C.ink, marginTop: 14 }}><Rise f={f} at={2}>From prototype to a real port.</Rise></div>
      </div>
      <div style={{ position: "absolute", left: x0, top: 560, width: W, height: 3, background: C.line2 }}>
        <div style={{ height: 3, width: `${lineP * 100}%`, background: C.blue }} />
      </div>
      {nodes.map((n, i) => {
        const on = f >= n.k; const p = sp(f, n.k, { damping: 12, stiffness: 170 });
        return (
          <div key={n.t} style={{ position: "absolute", left: x0 + (W / 3) * i - 20, top: 540, width: 330, textAlign: "left" }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: on ? C.blue : C.surface, border: `3px solid ${on ? C.blue : C.line2}`, transform: `scale(${on ? interpolate(p, [0, 1], [1.3, 1]) : 1})`, marginLeft: 0 }} />
            <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 44, color: on ? C.ink : C.faint, marginTop: 28 }}>{n.t}</div>
            <div style={{ fontFamily: mono, fontSize: 20, color: on ? C.mute : C.faint, marginTop: 10, lineHeight: 1.4 }}>{n.d}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** L23: close card */
export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const at = rel("close");
  const p = sp(f, 0, { damping: 18, stiffness: 110 });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)` }}>
        <Mark size={110} p={p} />
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 150, letterSpacing: "-0.045em", color: C.ink }}>Sangam</div>
      </div>
      <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 52, color: C.mute, marginTop: 20 }}>
        <Rise f={f} at={at("L23", "every")}>Every berth, crane and truck. One live plan.</Rise>
      </div>
      <div style={{ marginTop: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: lin(f, at("L23", "try"), at("L23", "try") + 14) }}>
        <div style={{ fontFamily: mono, fontSize: 34, color: "#fff", background: C.blue, padding: "14px 30px", borderRadius: 4 }}>sangam-portsync.vercel.app</div>
        <div style={{ fontFamily: mono, fontSize: 22, color: C.mute }}>github.com/Abhishek222983101/sangam-portsync</div>
        <div style={{ fontFamily: mono, fontSize: 18, color: C.faint, marginTop: 18, letterSpacing: "0.06em" }}>NAVUTKARSH × LEO HACKATHON 2026 · PS-02 PORTSYNC · ALL PORT DATA IN THE DEMO IS SIMULATED</div>
      </div>
    </AbsoluteFill>
  );
};
