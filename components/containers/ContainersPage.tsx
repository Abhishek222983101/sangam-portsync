"use client";
import { EmptyState, PageHeader, Section } from "@/components/kit";
import { sim } from "@/lib/sim";
import { useSim } from "@/lib/store";
import { ContainerCard, Lifecycle, SearchBox } from "./Containers";

export function ContainersPage() {
  const { snap, query } = useSim();
  const sample = snap?.containerSample?.[0]?.id;
  return (
    <>
      <PageHeader eyebrow="Containers" title="Where is my box?">Paste a container number, a bill of lading or a booking. Sangam works out which it is, checks the number, and shows the box’s life so far.</PageHeader>
      <Section>
        <SearchBox sample={sample} onSearch={(r) => sim.query(r)} />
        <div className="mt-10"><h2 className="mb-3 text-[16px] font-medium">Lifecycle board <span className="ml-2 font-mono text-[12px] font-normal text-muted-foreground">all containers in the simulated day</span></h2><Lifecycle counts={snap?.containerCounts ?? {}} /></div>
        <div className="mt-10" aria-live="polite">
          {query && !query.matches.length && <EmptyState title={`Nothing found for “${query.ref}”`}>This is a simulated day, so only its containers exist. Run the day on the twin, then try a number from the sample link above.</EmptyState>}
          {query?.matches.length ? <div className="grid gap-4 lg:grid-cols-2">{query.matches.map((c) => <ContainerCard key={c.id} c={c} />)}</div> : null}
        </div>
      </Section>
    </>
  );
}
