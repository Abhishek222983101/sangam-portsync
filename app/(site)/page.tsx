import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ProofResult } from "@/engine/types";
import { PipelineHero } from "@/components/landing/PipelineHero";
import { Frame } from "@/components/landing/Frame";
import { Reveal } from "@/components/landing/Reveal";
import { JudgePath } from "@/components/landing/JudgePath";
import { LoopScroll } from "@/components/landing/LoopScroll";
import { Faq, FinalCta, OneRule, ProofStrip, ScopeSplit, SectionHead, UsedMarquee, WhyNow } from "@/components/landing/LandingSections";
import { SOURCES } from "@/content/sources";
import { ProofChip } from "@/components/kit";

/** Impact numbers are read from the proof run (pnpm proof). Nothing on this page is typed by hand. */
async function loadProof(): Promise<ProofResult | null> {
  try { return JSON.parse(await readFile(path.join(process.cwd(), "data/proof/latest.json"), "utf8")) as ProofResult; } catch { return null; }
}

export default async function Home() {
  const proof = await loadProof();
  return (
    <>
      <PipelineHero />
      <UsedMarquee />
      <Frame id="how" inner="!py-0"><div className="sec-pad"><LoopScroll /></div></Frame>
      <Frame id="judge" tone="muted" inner="!py-0">
        <div className="sec-pad"><Reveal>
          <SectionHead eyebrow="Try it in 2 minutes" title="Seven stops, one shipment." sub="The booklet's flow, from a ship arriving to a train leaving. Each stop opens a working page." />
          <div className="mt-12"><JudgePath /></div>
        </Reveal></div>
      </Frame>
      <Frame id="why" inner="!py-0"><div className="sec-pad"><Reveal><WhyNow /></Reveal></div></Frame>
      <Frame id="rule" tone="muted" inner="!py-0"><div className="sec-pad"><Reveal><OneRule /></Reveal></div></Frame>
      <Frame id="proof" inner="!py-0">
        <div className="sec-pad"><Reveal>
          <SectionHead eyebrow="Proof" title="The same day, two plans." sub="Conductor against manual first-come-first-served on identical simulated days. Positive numbers are the manual plan's extra." />
          <div className="mt-10"><ProofStrip proof={proof} /></div>
        </Reveal></div>
      </Frame>
      <Frame id="scope" tone="muted" inner="!py-0"><div className="sec-pad"><Reveal><ScopeSplit /></Reveal></div></Frame>
      <Frame id="faq" inner="!py-0">
        <div className="sec-pad"><Reveal>
          <SectionHead eyebrow="Questions" title="Straight answers." />
          <div className="mt-10 max-w-[900px]"><Faq /></div>
        </Reveal></div>
      </Frame>
      <Frame id="sources" tone="muted" inner="!py-0">
        <div className="sec-pad"><Reveal>
          <SectionHead eyebrow="Sources" title="Every fact, with its page." />
          <ul className="mt-8 grid gap-2.5 md:grid-cols-2">{SOURCES.map((s) => <li key={s.id} className="flex items-start gap-3 text-[14px] leading-6 text-muted-foreground"><span className="font-mono text-[12px] text-ink">{s.id}</span><span className="min-w-0"><ProofChip href={s.href} label={s.title.slice(0, 70) + (s.title.length > 70 ? "…" : "")} /></span></li>)}</ul>
        </Reveal></div>
      </Frame>
      <Frame inner="!py-0"><div className="sec-pad"><Reveal><FinalCta /></Reveal></div></Frame>
    </>
  );
}
