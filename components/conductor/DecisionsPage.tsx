"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader, Section, Tabs, EmptyState, LinkButton } from "@/components/kit";
import { sim } from "@/lib/sim";
import { idParam, kindParam } from "@/lib/params";
import { useSim } from "@/lib/store";
import { DecisionAnatomy, kindLabel } from "./DecisionAnatomy";
import { DecisionList } from "./DecisionList";

export function DecisionsPage() {
  const sp = useSearchParams(); const router = useRouter();
  const decisions = useSim((s) => s.decisions);
  const kind = kindParam.parse(sp.get("kind") ?? undefined);
  const wantId = idParam.parse(sp.get("id") ?? undefined);
  const [tab, setTab] = useState("all");
  const filtered = useMemo(() => decisions.filter((d) => (!kind || d.kind === kind) && (tab === "all" || (tab === "pending" ? d.status === "pending" : tab === "auto" ? d.status === "auto" || d.status === "approved" : d.status === "overridden"))), [decisions, kind, tab]);
  const [sel, setSel] = useState<string | undefined>(wantId);
  const current = decisions.find((d) => d.id === (sel ?? wantId)) ?? filtered[0];
  const count = (f: (d: (typeof decisions)[number]) => boolean) => decisions.filter((d) => (!kind || d.kind === kind) && f(d)).length;
  const select = (id: string) => { setSel(id); router.replace(`/decisions?${kind ? `kind=${kind}&` : ""}id=${id}${sp.get("tour") ? "&tour=1" : ""}${sp.get("s") ? `&s=${sp.get("s")}` : ""}`, { scroll: false }); };
  return (
    <>
      <PageHeader eyebrow="Conductor decisions" title="Why every move was made.">
        Every allocation comes with five panels: what it saw, what it considered, what it chose, which safety checks it passed, and what it is worth.
      </PageHeader>
      <Section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: "All", count: count(() => true) }, { id: "pending", label: "Needs approval", count: count((d) => d.status === "pending") }, { id: "auto", label: "Auto", count: count((d) => d.status === "auto" || d.status === "approved") }, { id: "over", label: "Overridden", count: count((d) => d.status === "overridden") }]} />
          {kind && <p className="font-mono text-[12.5px] text-muted-foreground">Showing {kindLabel(kind)} only · <button className="text-signal underline underline-offset-4" onClick={() => router.replace("/decisions")}>show all</button></p>}
        </div>
        {!decisions.length ? (
          <EmptyState title="No decisions yet" action={<LinkButton href="/twin">Run the day on the twin</LinkButton>}>The Conductor makes decisions as the day runs. Start the simulation and come back, or leave the twin running while you browse.</EmptyState>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[360px_1fr]">
            <div className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1"><DecisionList items={filtered} selectedId={current?.id} onSelect={select} /></div>
            <div>{current ? <DecisionAnatomy d={current} onApprove={() => sim.decide(current.id, "approve")} onOverride={(r) => sim.decide(current.id, "override", r)} /> : <EmptyState title="Nothing matches this filter" />}</div>
          </div>
        )}
      </Section>
    </>
  );
}
