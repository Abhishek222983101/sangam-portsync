import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, lin, mono, sans, scene, serif, sp, wf } from "../theme";
import { Brackets, Label, Rise } from "../parts";

const rel = (k: string) => (id: string, w: number | string) => wf(id, w) - scene(k).from;

/** L01–L02: a ship waits at anchor while cranes stand idle; then four separate plans */
export const Story: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("story"); const at = rel("story"); const dur = S.to - S.from;
  const tB = at("L02", "why");
  const leave = lin(f, tB - 4, tB + 12);
  const out = lin(f, dur - 12, dur, 1, 0);
  const hours = Math.floor(lin(f, at("L01", "sit"), at("L01", "even"), 0, 6, (x) => x));
  const idle = sp(f, at("L01", "half"), { damping: 16 });
  const sheets = [
    { t: "Berth", how: "on one sheet", k: at("L02", "berth"), x: 250, y: 470, r: -4 },
    { t: "Cranes", how: "on another", k: at("L02", "cranes"), x: 640, y: 560, r: 3 },
    { t: "Trucks", how: "over the radio", k: at("L02", "trucks"), x: 1040, y: 470, r: -2 },
    { t: "Train", how: "by phone", k: at("L02", "train"), x: 1430, y: 560, r: 4 },
  ];
  const nobody = sp(f, at("L02", "nobody"), { damping: 18 });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* phase A: the waiting ship */}
      <AbsoluteFill style={{ opacity: 1 - leave, transform: `translateY(${-30 * leave}px)`, filter: `blur(${leave * 5}px)` }}>
        <div style={{ position: "absolute", left: 140, top: 170 }}>
          <Label style={{ opacity: lin(f, 4, 20) }}>06:00 · a busy Indian container port</Label>
          <div style={{ fontFamily: serif, fontSize: 112, lineHeight: 1.02, color: C.ink, marginTop: 18 }}>
            <Rise f={f} at={at("L01", "a")}>A ship drops anchor.</Rise><br />
            <Rise f={f} at={at("L01", "sit")} style={{ color: C.risk }}>And waits.</Rise>
          </div>
        </div>
        {/* quay diagram */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={760} width={1920} height={320} fill="rgba(29,60,255,0.06)" />
          <line x1={0} y1={760} x2={1920} y2={760} stroke={C.line2} strokeWidth={2} />
          {/* anchorage ship */}
          <g transform={`translate(${interpolate(sp(f, 6, { damping: 26, stiffness: 60 }), [0, 1], [1950, 1480])} 880)`}>
            <rect x={0} y={0} width={300} height={56} rx={10} fill={C.ink} />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={24 + i * 42} y={-26} width={36} height={26} fill={["#1D3CFF", "#B45309", "#0F7B4B"][i % 3]} opacity={0.85} />)}
          </g>
          {/* cranes on the quay */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const isIdle = i % 2 === 1;
            const col = isIdle ? interpolate(idle, [0, 1], [0, 1]) : 0;
            return (
              <g key={i} transform={`translate(${200 + i * 190} 560)`}>
                <rect x={0} y={0} width={10} height={200} fill={col > 0.5 ? C.faint : C.ink} />
                <rect x={60} y={0} width={10} height={200} fill={col > 0.5 ? C.faint : C.ink} />
                <rect x={-30} y={0} width={150} height={12} fill={col > 0.5 ? C.faint : C.ink} />
                {isIdle && <text x={35} y={-18} textAnchor="middle" fontFamily={mono} fontSize={18} fill={C.risk} opacity={idle}>idle</text>}
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 1480, top: 790, fontFamily: mono, fontSize: 22, color: C.risk, opacity: lin(f, at("L01", "sit"), at("L01", "sit") + 8) }}>at anchor · {hours} h</div>
      </AbsoluteFill>
      {/* phase B: four plans that never meet */}
      <AbsoluteFill style={{ opacity: leave }}>
        <div style={{ position: "absolute", left: 140, top: 170, fontFamily: serif, fontSize: 96, color: C.ink, lineHeight: 1.05 }}>
          <Rise f={f} at={tB}>Four plans.</Rise> <Rise f={f} at={at("L02", "nobody")} style={{ color: C.blue }}>No shared picture.</Rise>
        </div>
        {sheets.map((s, i) => {
          const p = sp(f, s.k - 2, { damping: 15, stiffness: 140 });
          const blur = nobody * (i % 2 ? 2 : 1.4);
          return (
            <div key={s.t} style={{ position: "absolute", left: s.x, top: s.y, width: 300, height: 220, background: C.surface, borderRadius: 10, boxShadow: "0 20px 50px -24px rgba(9,9,11,0.35), 0 0 0 1px rgba(9,9,11,0.1)", transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) rotate(${s.r * p}deg)`, opacity: p, padding: 26, filter: `blur(${blur}px)` }}>
              <div style={{ fontFamily: mono, fontSize: 16, color: C.mute, letterSpacing: "0.06em" }}>PLAN {i + 1}</div>
              <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 44, color: C.ink, marginTop: 14 }}>{s.t}</div>
              <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 32, color: C.mute, marginTop: 8 }}>{s.how}</div>
            </div>
          );
        })}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: lin(f, at("L02", "train") + 6, at("L02", "nobody")) }}>
          {[[550, 580, 640, 660], [940, 660, 1040, 580], [1340, 580, 1430, 660]].map(([a, b, c, d], i) => (
            <g key={i}>
              <line x1={a} y1={b} x2={c} y2={d} stroke={C.risk} strokeWidth={2.5} strokeDasharray="6 8" />
              <text x={(a + c) / 2} y={(b + d) / 2 - 14} textAnchor="middle" fontFamily={mono} fontSize={26} fill={C.risk}>✕</text>
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** L03–L04: 48.84 h vs 27.43 h, then "it's the handoffs" */
export const Numbers: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("numbers"); const at = rel("numbers"); const dur = S.to - S.from;
  const a = sp(f, at("L03", "forty"), { damping: 24, stiffness: 70 });
  const b = sp(f, at("L03", "twenty"), { damping: 24, stiffness: 70 });
  const t4 = at("L04", 0);
  const shift = lin(f, t4 - 4, t4 + 14);
  const out = lin(f, dur - 12, dur, 1, 0);
  const W = 1100;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 160, top: 180, transform: `translateY(${-90 * shift}px) scale(${1 - 0.12 * shift})`, transformOrigin: "0 0", opacity: 1 - 0.55 * shift }}>
        <Label>Average ship turnaround, India's major ports</Label>
        {[{ n: "All major ports", v: 48.84, p: a, c: C.ink }, { n: "JNPA, the best", v: 27.43, p: b, c: C.blue }].map((r, i) => (
          <div key={i} style={{ marginTop: i ? 34 : 40 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span style={{ fontFamily: serif, fontSize: 120, color: r.c, lineHeight: 1 }}>{(r.v * r.p).toFixed(2)}</span>
              <span style={{ fontFamily: mono, fontSize: 30, color: C.mute }}>hours · {r.n}</span>
            </div>
            <div style={{ marginTop: 14, height: 22, width: W * (r.v / 48.84) * r.p, background: r.c, borderRadius: 3 }} />
          </div>
        ))}
        <div style={{ marginTop: 30, fontFamily: mono, fontSize: 17, color: C.blue, opacity: lin(f, at("L03", "twenty") + 10, at("L03", "twenty") + 24) }}>● Lok Sabha Unstarred Q.3331 · 7 Aug 2026 · pib.gov.in</div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 720, fontFamily: serif, fontSize: 92, color: C.ink, lineHeight: 1.05 }}>
        <Rise f={f} at={at("L04", "isn")} style={{ color: C.mute }}>Not cranes. Not concrete.</Rise><br />
        <Rise f={f} at={at("L04", "handoffs")}>The <span style={{ color: C.blue, backgroundImage: `linear-gradient(${C.blue},${C.blue})`, backgroundRepeat: "no-repeat", backgroundPosition: "0 92%", backgroundSize: `${100 * lin(f, at("L04", "handoffs") + 4, at("L04", "handoffs") + 20)}% 5px` }}>handoffs</span>.</Rise>
      </div>
    </AbsoluteFill>
  );
};

/** L05: the PS, keywords light as spoken */
export const PS: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("ps"); const at = rel("ps"); const dur = S.to - S.from;
  const out = lin(f, dur - 12, dur, 1, 0);
  const card = sp(f, 0, { damping: 22, stiffness: 110 });
  const kw = ["berth", "crane", "truck", "yard", "rail"];
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 1440, padding: "70px 80px", background: C.surface, borderRadius: 6, boxShadow: "0 0 0 1px rgba(9,9,11,0.08)", transform: `translateY(${interpolate(card, [0, 1], [50, 0])}px)`, opacity: card }}>
        <Brackets w={1440} h={520} color={C.blue} size={22} />
        <Label style={{ color: C.blue }}>NavUtkarsh × Leo Hackathon 2026 · Problem statement 02</Label>
        <div style={{ fontFamily: serif, fontSize: 96, color: C.ink, marginTop: 18 }}><Rise f={f} at={at("L05", "portsync")}>PortSync</Rise></div>
        <div style={{ fontFamily: sans, fontSize: 40, lineHeight: 1.35, color: C.mute, marginTop: 18, maxWidth: 1200 }}>
          One live <span style={{ color: f >= at("L05", "digital") ? C.ink : C.mute }}>digital twin</span> of the port that keeps
          {kw.map((k, i) => {
            const on = f >= at("L05", k);
            return <span key={k}> <span style={{ display: "inline-block", padding: "0 12px", borderRadius: 6, color: on ? "#fff" : C.mute, background: on ? C.blue : "transparent", transform: `scale(${on ? interpolate(sp(f, at("L05", k), { damping: 12, stiffness: 180 }), [0, 1], [1.15, 1]) : 1})` }}>{k}</span>{i < kw.length - 1 ? "," : ""}</span>;
          })}{" "}
          <span style={{ color: f >= at("L05", "sync") ? C.ink : C.mute }}>in sync.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
