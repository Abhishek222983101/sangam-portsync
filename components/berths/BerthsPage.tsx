"use client";
import { EmptyState, LinkButton, PageHeader, Section } from "@/components/kit";
import { useSim } from "@/lib/store";
import { BerthBoard } from "./BerthBoard";

export function BerthsPage() {
  const snap = useSim((s) => s.snap);
  return (
    <>
      <PageHeader eyebrow="Berths" title="Six berths, one plan.">Status and allocation for every berth: who is alongside, how far along, which cranes are on it. B6 is under maintenance and the Conductor will not allocate it.</PageHeader>
      <Section>
        {snap ? <BerthBoard berths={snap.berths} ships={snap.ships} cranes={snap.cranes} t={snap.t} /> : <EmptyState title="Waiting for the simulation" action={<LinkButton href="/twin">Open the live twin</LinkButton>}>Start the day on the twin and berths fill here.</EmptyState>}
      </Section>
    </>
  );
}
