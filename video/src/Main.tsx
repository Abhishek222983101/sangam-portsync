import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { scene } from "./theme";
import { Captions, Chrome, Ground } from "./parts";
import { Numbers, PS, Story } from "./scenes/Story";
import { Logo, Principle, Slide3, Slide4 } from "./scenes/Middle";
import { Demo } from "./scenes/Demo";
import { Close, Future, Stats } from "./scenes/End";
import CL from "./clips.json";

const At: React.FC<{ k: string; to?: string; children: React.ReactNode }> = ({ k, to, children }) => {
  const s = scene(k), e = scene(to ?? k);
  return <Sequence from={s.from} durationInFrames={e.to - s.from}>{children}</Sequence>;
};

export const Main: React.FC = () => (
  <AbsoluteFill>
    <Ground />
    <At k="story"><Story /></At>
    <At k="numbers"><Numbers /></At>
    <At k="ps"><PS /></At>
    <At k="logo"><Logo /></At>
    <At k="slide3"><Slide3 /></At>
    <At k="slide4"><Slide4 /></At>
    <At k="principle"><Principle /></At>
    <At k="d-landing" to="d-proof"><Demo lens={CL as Record<string, number>} /></At>
    <At k="stats"><Stats /></At>
    <At k="future"><Future /></At>
    <At k="close"><Close /></At>
    <Chrome />
    <Captions hideIn={["logo", "principle", "close"]} />
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>
);
