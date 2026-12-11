"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EmptyState, H2, LinkButton, PageHeader, Section, Panel } from "@/components/kit";
import { sim } from "@/lib/sim";
import { useSim } from "@/lib/store";
import { CompareView, InjectionCards } from "./WhatIf";

export function WhatIfPage() {
  const router = useRouter();
  const { whatif, whatifBusy, frame } = useSim();
  const ready = !!frame && frame.t >= 300;
  return (
    <>
      <PageHeader eyebrow="What-if lab" title="Break something.">Pick a disruption. Sangam copies the port, runs the next hour twice, once keeping the plan and once re-planning, and shows you the difference before anything changes.</PageHeader>
      <Section>
        {!ready && <div className="mb-6"><EmptyState title="The port needs a few minutes of history first" action={<LinkButton href="/twin">Run the day</LinkButton>}>Open the live twin, press Run the day, and let it run for about five simulated minutes. The twin keeps running while you come back here.</EmptyState></div>}
        <H2 sub="Six disruptions a port operator has to handle.">Choose a disruption</H2>
        <InjectionCards onRun={(w) => { if (!ready) { toast.message("Run the day on the twin for a few minutes first."); return; } sim.inject(w); }} busy={whatifBusy} active={whatif?.whatIf.kind} />
        {whatifBusy && <p className="mt-6 font-mono text-[13px] text-muted-foreground" role="status">Running both futures…</p>}
        {whatif && (
          <div className="mt-10" aria-live="polite">
            <H2 sub={whatif.decision.choice.reason}>{whatif.decision.title}</H2>
            <CompareView r={whatif} applied={whatif.decision.status !== "pending"} onApply={() => { sim.decide(whatif.decision.id, "approve"); toast.success("Re-plan applied to the live twin"); }} />
            <div className="mt-4"><Panel pad><p className="text-[14.5px] text-muted-foreground">Read the full reasoning, the options that were rejected and the safety checks on the <button className="text-signal underline underline-offset-4" onClick={() => router.push(`/decisions?id=${whatif.decision.id}`)}>decision page</button>.</p></Panel></div>
          </div>
        )}
      </Section>
    </>
  );
}
