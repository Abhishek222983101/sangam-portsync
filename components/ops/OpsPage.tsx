"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader, Section, Tabs, DataTag } from "@/components/kit";
import { opsTabParam } from "@/lib/params";
import { useSim } from "@/lib/store";
import { AlertsList, CraneTable, DriverTable, FleetTable, MaintenanceTable, YardDispatch } from "./OpsTabs";

export function OpsPage() {
  const sp = useSearchParams(); const router = useRouter();
  const tab = opsTabParam.parse(sp.get("tab") ?? undefined);
  const snap = useSim((s) => s.snap);
  const extra = [sp.get("tour") ? "&tour=1" : "", sp.get("s") ? `&s=${sp.get("s")}` : ""].join("");
  const warn = (snap?.alerts ?? []).filter((a) => a.level !== "info").length;
  return (
    <>
      <PageHeader eyebrow="Operations" title="Fleet, drivers, yard and trains.">Everything the operator needs around the berth. All of it is simulated and updates as the twin runs.</PageHeader>
      <Section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Tabs value={tab} onChange={(t) => router.replace(`/ops?tab=${t}${extra}`, { scroll: false })} tabs={[{ id: "fleet", label: "Fleet", count: snap?.trucks.length }, { id: "drivers", label: "Drivers", count: snap?.drivers.length }, { id: "cranes", label: "Cranes", count: snap?.cranes.length }, { id: "maintenance", label: "Maintenance" }, { id: "yard", label: "Yard and dispatch" }, { id: "alerts", label: "Alerts", count: warn || undefined }]} />
          <DataTag kind="sim" />
        </div>
        {tab === "fleet" && <FleetTable rows={snap?.trucks ?? []} />}
        {tab === "drivers" && <DriverTable rows={snap?.drivers ?? []} />}
        {tab === "cranes" && <CraneTable rows={snap?.cranes ?? []} />}
        {tab === "maintenance" && <MaintenanceTable cranes={snap?.cranes ?? []} trucks={snap?.trucks ?? []} />}
        {tab === "yard" && <YardDispatch yard={snap?.yard ?? []} rakes={snap?.rakes ?? []} />}
        {tab === "alerts" && <AlertsList alerts={snap?.alerts ?? []} />}
      </Section>
    </>
  );
}
