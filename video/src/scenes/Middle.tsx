import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, lin, mono, sans, scene, serif, sp, wf } from "../theme";
import { Label, Rise, Slide } from "../parts";

const rel = (k: string) => (id: string, w: number | string) => wf(id, w) - scene(k).from;

export const Mark: React.FC<{ size: number; p?: number }> = ({ size, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `scale(${p})` }}>
    <rect x={1.5} y={1.5} width={37} height={37} rx={8} fill="none" stroke={C.blue} strokeWidth={3} />
    <path d="M10 12 C 16 12, 18 20, 24 20 M10 28 C 16 28, 18 20, 24 20 L 31 20" stroke={C.blue} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeDasharray={60} strokeDashoffset={60 * (1 - p)} />
  </svg>
);

/** L06: the name */
export const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("logo"); const dur = S.to - S.from; const at = rel("logo");
  const word = "Sangam".split("");
  const t0 = at("L06", "sangam");
  const out = lin(f, dur - 10, dur, 1, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <Mark size={150} p={sp(f, t0 - 6, { damping: 14, stiffness: 120 })} />
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 210, letterSpacing: "-0.045em", color: C.ink, display: "flex" }}>
          {word.map((ch, i) => {
            const p = sp(f, t0 + i * 2, { damping: 14, stiffness: 170 });
            return <span key={i} style={{ display: "inline-block", transform: `translateY(${interpolate(p, [0, 1], [70, 0])}px)`, opacity: p }}>{ch}</span>;
          })}
        </div>
      </div>
      <div style={{ height: 2, width: 720 * lin(f, t0 + 10, t0 + 34), background: `linear-gradient(90deg, transparent, ${C.blue}, transparent)`, marginTop: 28 }} />
      <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 54, color: C.mute, marginTop: 26, opacity: lin(f, t0 + 18, t0 + 32), transform: `translateY(${lin(f, t0 + 18, t0 + 32, 14, 0)}px)` }}>
        Every berth, crane and truck. One live plan.
      </div>
    </AbsoluteFill>
  );
};

/** L07: deck slide 3, the loop lit word by word */
export const Slide3: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("slide3"); const dur = S.to - S.from; const at = rel("slide3");
  const inn = sp(f, 0, { damping: 24, stiffness: 100 });
  const out = lin(f, dur - 12, dur, 1, 0);
  const steps = [["Sense", "senses"], ["Simulate", "simulates"], ["Decide", "decides"], ["Prove", "proves"], ["Act", "act"]];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 270, top: 96, opacity: inn, transform: `translateY(${interpolate(inn, [0, 1], [50, 0])}px)` }}>
        <Slide n={3} width={1380} local={f} shots={[{ at: 0, s: 1, x: 0.5, y: 0.5 }, { at: 40, s: 1, x: 0.5, y: 0.5 }, { at: 110, s: 1.18, x: 0.5, y: 0.62 }, { at: dur, s: 1.2, x: 0.5, y: 0.62 }]} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 898, display: "flex", justifyContent: "center", gap: 14 }}>
        {steps.map(([t, w], i) => {
          const k = at("L07", w);
          const on = f >= k;
          const p = sp(f, k, { damping: 13, stiffness: 170 });
          return (
            <React.Fragment key={t}>
              <div style={{ padding: "12px 26px", borderRadius: 999, fontFamily: mono, fontSize: 24, background: on ? C.blue : C.surface, color: on ? "#fff" : C.faint, boxShadow: "0 0 0 1px rgba(9,9,11,0.12)", transform: `scale(${on ? interpolate(p, [0, 1], [1.12, 1]) : 1})` }}>{t}</div>
              {i < steps.length - 1 && <div style={{ alignSelf: "center", fontFamily: mono, fontSize: 24, color: on ? C.blue : C.faint }}>→</div>}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** L08: deck slide 4, the comparison and the one-line difference */
export const Slide4: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("slide4"); const dur = S.to - S.from; const at = rel("slide4");
  const inn = sp(f, 0, { damping: 24, stiffness: 100 });
  const out = lin(f, dur - 12, dur, 1, 0);
  const tH = at("L08", "we");
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 180, top: 110, opacity: inn, transform: `translateY(${interpolate(inn, [0, 1], [50, 0])}px)` }}>
        <Slide n={4} width={1560} local={f}
          shots={[{ at: 0, s: 1, x: 0.5, y: 0.5 }, { at: 24, s: 1, x: 0.5, y: 0.5 }, { at: 70, s: 1.22, x: 0.1, y: 0.55 }, { at: tH - 10, s: 1.22, x: 0.1, y: 0.6 }, { at: tH + 14, s: 1.12, x: 0.5, y: 0.98 }, { at: dur, s: 1.12, x: 0.5, y: 0.98 }]}
          boxes={[{ at: at("L08", "terminal"), until: at("L08", "port"), x: 0.015, y: 0.39, w: 0.72, h: 0.075 }, { at: at("L08", "port"), until: tH - 6, x: 0.015, y: 0.47, w: 0.72, h: 0.085 }, { at: tH, x: 0.012, y: 0.905, w: 0.315, h: 0.06 }]} />
      </div>
    </AbsoluteFill>
  );
};

/** L09: the one rule */
export const Principle: React.FC = () => {
  const f = useCurrentFrame();
  const S = scene("principle"); const dur = S.to - S.from; const at = rel("principle");
  const out = lin(f, dur - 10, dur, 1, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <Label style={{ opacity: lin(f, 0, 14), color: C.blue }}>The one rule</Label>
      <div style={{ fontFamily: serif, fontSize: 150, lineHeight: 1.04, color: C.ink, textAlign: "center", marginTop: 24 }}>
        <Rise f={f} at={at("L09", "solvers")}>Solvers decide.</Rise><br />
        <Rise f={f} at={at("L09", "operator")}>The operator has</Rise><br />
        <Rise f={f} at={at("L09", "last")} style={{ color: C.blue }}>the last word.</Rise>
      </div>
    </AbsoluteFill>
  );
};
