import type { Metadata } from "next";
import { Frame } from "@/components/landing/Frame";
import { Reveal } from "@/components/landing/Reveal";
import { PageHeader, H2, LinkButton } from "@/components/kit";
import { ArchDiagram, CompareTable, DriverPhone, IntegrationMap, ModuleGrid, Roadmap, VisionCta } from "@/components/vision/Vision";

export const metadata: Metadata = { title: "Vision" };

const S = ({ id, tone, children }: { id: string; tone?: "muted"; children: React.ReactNode }) => (
  <Frame id={id} tone={tone} inner="!py-0"><div className="py-14 md:py-20"><Reveal>{children}</Reveal></div></Frame>
);

export default function VisionPage() {
  return (
    <>
      <PageHeader eyebrow="Future scope" title="What we build next." actions={<><LinkButton href="/twin">Open the live twin</LinkButton><LinkButton href="/proof" variant="secondary">See the proof</LinkButton></>}>
        The prototype runs the core loop on simulated data. This page is the whole product: twelve modules, the systems we connect to, and the order we build them. Every module says whether it runs today.
      </PageHeader>
      <S id="architecture"><H2 sub="Five layers. The prototype builds the decision and twin layers; the rest is designed and labelled.">Production architecture</H2><ArchDiagram /></S>
      <S id="modules" tone="muted"><H2 sub="Each module says what it does in this prototype and what we build next.">Twelve modules</H2><ModuleGrid /></S>
      <S id="integrations"><H2 sub="The real systems around an Indian port. All planned: nothing here is connected in the prototype.">Integrations</H2><IntegrationMap /></S>
      <S id="driver" tone="muted">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_320px]">
          <div><H2 sub="Drivers get one job at a time, with the reason, and it works without signal. Planned, shown here as a design.">Driver app</H2><p className="max-w-[52ch] text-[16px] leading-7 text-muted-foreground">Fuel and duty hours are guardrails in the Conductor today. The app makes them visible to the driver and returns the job state to the twin.</p></div>
          <DriverPhone />
        </div>
      </S>
      <S id="compare"><H2 sub="Others move documents or run one terminal. Sangam plans the whole port in one twin and proves each plan first.">How we differ</H2><CompareTable /></S>
      <S id="roadmap" tone="muted"><H2>Roadmap</H2><Roadmap /><div className="mt-8"><VisionCta /></div></S>
    </>
  );
}
