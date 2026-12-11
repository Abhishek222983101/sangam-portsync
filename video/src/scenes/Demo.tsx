import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, keys, lin, mono, scene, SCENES, sp } from "../theme";
import { Browser } from "../parts";

type Cam = [number, number, number, number][]; // [progress, scale, focusX, focusY] — kept gentle so the whole page stays readable
const CLIPS: { key: string; step: string; title: string; src: string; inn: number; out: number; cam: Cam; maxRate?: number }[] = [
  { key: "d-landing", step: "01", title: "The live prototype", src: "landing", inn: 0.4, out: 12.5, cam: [[0, 1, 0.5, 0.4], [1, 1.04, 0.5, 0.4]] },
  { key: "d-twin", step: "02", title: "Run the day", src: "d-twin", inn: 0.3, out: 28.5, cam: [[0, 1, 0.5, 0.3], [1, 1.05, 0.5, 0.6]] },
  { key: "d-fault", step: "03", title: "Break a crane", src: "d-fault", inn: 0.3, out: 23.2, cam: [[0, 1, 0.5, 0.5], [1, 1.04, 0.5, 0.5]] },
  { key: "d-decision", step: "04", title: "Why every move was made", src: "d-decision", inn: 0.3, out: 99, cam: [[0, 1, 0.5, 0.5], [1, 1.04, 0.5, 0.5]] },
  { key: "d-ops", step: "05", title: "Trucks, yard and trains", src: "d-ops", inn: 0.3, out: 99, cam: [[0, 1, 0.5, 0.5], [1, 1.04, 0.5, 0.5]] },
  { key: "d-containers", step: "06", title: "Where is my box?", src: "d-containers", inn: 0.3, out: 99, cam: [[0, 1, 0.5, 0.5], [1, 1.04, 0.5, 0.5]] },
  { key: "d-proof", step: "07", title: "Don't trust the demo", src: "d-proof", inn: 0.3, out: 99, cam: [[0, 1, 0.5, 0.5], [1, 1.04, 0.5, 0.5]] },
];
const XF = 14; // crossfade frames between clips
export const CLIP_LEN: Record<string, number> = {};

const Clip: React.FC<{ c: (typeof CLIPS)[number]; dur: number; first: boolean; len: number }> = ({ c, dur, first, len }) => {
  const f = useCurrentFrame();
  const avail = Math.min(c.out, len) - c.inn;
  const rate = Math.min(c.maxRate ?? 1.25, Math.max(0.6, avail / ((dur + XF) / 30)));
  const p = f / dur;
  const s = keys(p, c.cam.map((k) => [k[0], k[1]]));
  const x = keys(p, c.cam.map((k) => [k[0], k[2]]));
  const y = keys(p, c.cam.map((k) => [k[0], k[3]]));
  const op = first ? 1 : lin(f, 0, XF);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${x * 100}% ${y * 100}%` }}>
        <OffthreadVideo src={staticFile(`rec/${c.src}.mp4`)} startFrom={Math.round(c.inn * 30)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Demo: React.FC<{ lens: Record<string, number> }> = ({ lens }) => {
  const f = useCurrentFrame();
  const first = scene("d-landing");
  const last = scene("d-proof");
  const dur = last.to - first.from;
  const inn = sp(f, 0, { damping: 24, stiffness: 100 });
  const out = lin(f, dur - 12, dur, 1, 0);
  const segs = CLIPS.map((c) => { const s = SCENES.find((x) => x.key === c.key)!; return { c, from: s.from - first.from, len: s.to - s.from }; });
  const cur = segs.reduce((a, s, i) => (f >= s.from ? i : a), 0);
  const seg = segs[cur];
  const since = f - seg.from;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 250, top: 92, transform: `translateY(${interpolate(inn, [0, 1], [70, 0])}px) scale(${interpolate(inn, [0, 1], [0.96, 1])})`, transformOrigin: "50% 0%", opacity: inn }}>
        <Browser url="sangam-portsync.vercel.app" width={1420}>
          {segs.map(({ c, from, len }, i) => (
            <Sequence key={c.key} from={from} durationInFrames={len + (i < segs.length - 1 ? XF : 0)} layout="none">
              <Clip c={c} dur={len} first={i === 0} len={lens[c.src] ?? 30} />
            </Sequence>
          ))}
        </Browser>
      </div>
      <div style={{ position: "absolute", left: 64, top: 140, width: 150, opacity: inn }}>
        {segs.map(({ c }, i) => {
          const on = i === cur, done = i < cur;
          return (
            <div key={c.key} style={{ display: "flex", alignItems: "center", gap: 12, height: 46, fontFamily: mono, fontSize: 17, letterSpacing: "0.05em", color: on ? C.blue : done ? C.mute : C.faint }}>
              <span style={{ width: on ? 28 : 12, height: 2, background: on ? C.blue : done ? C.mute : C.line2 }} />
              {c.step}
            </div>
          );
        })}
      </div>
      <div key={seg.c.key} style={{ position: "absolute", right: 250, top: 38, fontFamily: mono, fontSize: 18, letterSpacing: "0.06em", color: C.ink, opacity: lin(since, 0, 10), transform: `translateY(${lin(since, 0, 12, -8, 0)}px)`, display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ color: C.blue }}>{seg.c.step}</span>
        <span>{seg.c.title.toUpperCase()}</span>
      </div>
    </AbsoluteFill>
  );
};
