import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, LINES, SCENES, keys, lin, mono, sans, sp } from "./theme";
import T from "./timeline.json";

/** light dotted canvas, the same under every scene (the site's own ground) */
export const Ground: React.FC = () => {
  const f = useCurrentFrame();
  const y = (f * 0.1) % 26;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(9,9,11,0.11) 1px, transparent 1.15px)`, backgroundSize: "26px 26px", backgroundPosition: `0px ${y}px`, maskImage: "radial-gradient(ellipse 80% 75% at 50% 45%, black 30%, transparent 100%)" }} />
    </AbsoluteFill>
  );
};

/** corner brackets like the site's frames */
export const Brackets: React.FC<{ w: number; h: number; color?: string; size?: number }> = ({ w, h, color = C.line2, size = 16 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    {[[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].map(([x, y, dx, dy], i) => (
      <path key={i} d={`M ${x} ${y + dy * size} L ${x} ${y} L ${x + dx * size} ${y}`} stroke={color} strokeWidth={1.5} fill="none" />
    ))}
  </svg>
);

const CHAPTERS: { from: string; label: string }[] = [
  { from: "story", label: "01  The problem" },
  { from: "logo", label: "02  Our answer" },
  { from: "slide3", label: "03  How it works" },
  { from: "d-landing", label: "04  Live prototype" },
  { from: "stats", label: "05  Proof" },
  { from: "future", label: "06  What's next" },
];

export const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const sc = (k: string) => SCENES.find((s) => s.key === k)!.from;
  const idx = CHAPTERS.reduce((a, c, i) => (f >= sc(c.from) ? i : a), 0);
  const ch = CHAPTERS[idx];
  const since = f - sc(ch.from);
  const close = sc("close");
  const vis = f >= close ? lin(f, close, close + 14, 1, 0) : lin(f, 8, 30);
  const logo = SCENES.find((s) => s.key === "logo")!;
  const hideLogo = f >= logo.from && f < logo.to ? 0 : 1;
  const demo = f >= sc("d-landing") - 4 && f < sc("stats");
  return (
    <AbsoluteFill style={{ opacity: vis * hideLogo, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 64, top: 38, fontFamily: mono, fontSize: 17, letterSpacing: "0.06em", color: C.mute, display: "flex", gap: 14, alignItems: "center" }}>
        <span style={{ width: 8, height: 8, background: C.blue, borderRadius: 1, display: "inline-block", transform: `scale(${sp(f, sc(ch.from), { damping: 12 })})` }} />
        <span style={{ opacity: lin(since, 0, 12), transform: `translateY(${lin(since, 0, 14, 8, 0)}px)` }}>{ch.label.toUpperCase()}</span>
      </div>
      <div style={{ position: "absolute", right: 64, top: 38, fontFamily: mono, fontSize: 17, letterSpacing: "0.06em", color: C.faint, opacity: demo ? 0 : 1 }}>
        SANGAM · NAVUTKARSH × LEO · PS-02 PORTSYNC
      </div>
      <div style={{ position: "absolute", left: 64, right: 64, bottom: 28, height: 2, background: C.line }}>
        <div style={{ height: 2, width: `${(f / T.frames) * 100}%`, background: C.blue, opacity: 0.6 }} />
      </div>
    </AbsoluteFill>
  );
};

/** captions: short phrases, the spoken word turns solid ink */
const CHUNKS = (() => {
  const out: { words: { w: string; s: number; e: number }[]; from: number; to: number }[] = [];
  for (const l of LINES) {
    let cur: typeof l.words = [];
    const flush = () => { if (cur.length) out.push({ words: cur, from: cur[0].s - 0.12, to: cur[cur.length - 1].e + 0.45 }); cur = []; };
    l.words.forEach((w, i) => {
      cur.push(w);
      const len = cur.map((x) => x.w).join(" ").length;
      const punct = /[.,:?!;]$/.test(w.w);
      const next = l.words[i + 1];
      if ((punct && len > 18) || len > 46 || (next && next.s - w.e > 0.32 && len > 10)) flush();
    });
    flush();
  }
  for (let i = 0; i < out.length - 1; i++) out[i].to = Math.min(out[i].to, out[i + 1].from);
  return out;
})();

export const Captions: React.FC<{ hideIn?: string[] }> = ({ hideIn = [] }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = CHUNKS.find((x) => t >= x.from && t < x.to);
  const inHidden = hideIn.some((k) => { const s = SCENES.find((x) => x.key === k)!; return f >= s.from && f < s.to; });
  if (!c || inHidden) return null;
  const local = (t - c.from) * 30;
  const out = (c.to - t) * 30;
  const op = Math.min(lin(local, 0, 5), lin(out, 0, 5));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 50, pointerEvents: "none" }}>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 32, lineHeight: 1.25, color: C.ink, opacity: op, transform: `translateY(${lin(local, 0, 7, 6, 0)}px)`, textAlign: "center", maxWidth: 1400, padding: "8px 22px", borderRadius: 10, background: "rgba(250,250,250,0.86)" }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: t >= w.s - 0.02 ? C.ink : C.faint }}>{w.w}{i < c.words.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** browser window; real recorded product footage goes inside */
export const Browser: React.FC<{ url: string; width: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ url, width, children, style }) => {
  const h = Math.round((width * 9) / 16);
  return (
    <div style={{ width, borderRadius: 12, overflow: "hidden", background: "#fff", boxShadow: "0 30px 80px -30px rgba(9,9,11,0.35), 0 0 0 1px rgba(9,9,11,0.1)", ...style }}>
      <div style={{ height: 40, background: "#F4F4F5", display: "flex", alignItems: "center", gap: 8, padding: "0 16px", borderBottom: "1px solid #E4E4E7" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.85 }} />)}
        <div style={{ marginLeft: 18, flex: 1, maxWidth: 560, height: 26, borderRadius: 7, background: "#fff", border: "1px solid #E4E4E7", display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontFamily: mono, fontSize: 14, color: C.mute }}>
          <svg width="11" height="12" viewBox="0 0 11 12"><rect x="1" y="5" width="9" height="6.5" rx="1.5" fill="#8a8a93" /><path d="M3 5V3.6a2.5 2.5 0 015 0V5" stroke="#8a8a93" strokeWidth="1.4" fill="none" /></svg>
          {url}
        </div>
      </div>
      <div style={{ width, height: h, position: "relative", overflow: "hidden", background: C.bg }}>{children}</div>
    </div>
  );
};

/** a deck slide with a gentle camera and an optional highlight box */
export type Shot = { at: number; s: number; x: number; y: number };
export const Slide: React.FC<{ n: number; width: number; shots: Shot[]; boxes?: { at: number; until?: number; x: number; y: number; w: number; h: number }[]; local: number }> = ({ n, width, shots, boxes = [], local }) => {
  const h = Math.round((width * 1650) / 2934);
  const s = keys(local, shots.map((k) => [k.at, k.s]));
  const x = keys(local, shots.map((k) => [k.at, k.x]));
  const y = keys(local, shots.map((k) => [k.at, k.y]));
  return (
    <div style={{ width, height: h, borderRadius: 10, overflow: "hidden", position: "relative", boxShadow: "0 30px 80px -30px rgba(9,9,11,0.35), 0 0 0 1px rgba(9,9,11,0.1)", background: "#fff" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${x * 100}% ${y * 100}%` }}>
        <Img src={staticFile(`deck/s-${n}.jpg`)} style={{ width: "100%", height: "100%", display: "block" }} />
        {boxes.map((b, i) => {
          const on = sp(local, b.at, { damping: 18, stiffness: 160 });
          const off = b.until ? lin(local, b.until, b.until + 8, 1, 0) : 1;
          return <div key={i} style={{ position: "absolute", left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`, borderRadius: 8, border: `${3 / s}px solid ${C.blue}`, boxShadow: `0 0 0 ${6 / s}px rgba(29,60,255,${0.18 * on * off})`, opacity: on * off, transform: `scale(${interpolate(on, [0, 1], [1.05, 1])})` }} />;
        })}
      </div>
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: mono, fontSize: 17, letterSpacing: "0.08em", color: C.mute, textTransform: "uppercase", ...style }}>{children}</div>
);

/** text that rises out of a mask on a spring */
export const Rise: React.FC<{ at: number; f: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, f, children, style }) => {
  const p = sp(f, at, { damping: 20, stiffness: 120 });
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.1em", ...style }}>
      <span style={{ display: "inline-block", transform: `translateY(${interpolate(p, [0, 1], [110, 0])}%)` }}>{children}</span>
    </span>
  );
};

/** wraps a scene: springs in, fades out over its last frames */
export const SceneFade: React.FC<{ dur: number; children: React.ReactNode; out?: number }> = ({ dur, children, out = 12 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: Math.min(lin(f, 0, 10), lin(f, dur - out, dur, 1, 0)) }}>{children}</AbsoluteFill>;
};
