"use client";
import { DataTag } from "@/components/kit";
import { clock, num } from "@/lib/format";
import type { Alert, Crane, Driver, Rake, Truck, YardBlock } from "@/engine/types";
import { cn } from "@/lib/utils";
import { Bar, DataTable } from "./DataTable";
import { AlertTriangle, Info, OctagonAlert } from "lucide-react";

const St = ({ s }: { s: string }) => <span className="inline-flex items-center gap-1.5 font-mono text-[12px]"><span className={cn("size-1.5 rounded-full", ["fault", "refuel"].includes(s) ? "bg-risk" : ["waiting_truck"].includes(s) ? "bg-warn" : ["idle", "prestaged"].includes(s) ? "bg-ink/30" : "bg-good")} aria-hidden />{s.replace("_", " ")}</span>;

export const FleetTable = ({ rows }: { rows: Truck[] }) => (
  <DataTable rows={rows} rowKey={(r) => r.id} empty="Run the day to see the fleet." cols={[
    { key: "id", head: "Truck", cell: (r) => r.id, mono: true },
    { key: "st", head: "State", cell: (r) => <St s={r.state} /> },
    { key: "dr", head: "Driver", cell: (r) => r.driverId ?? "—", mono: true },
    { key: "fuel", head: "Fuel", cell: (r) => <Bar value={r.fuelPct / 100} tone={r.fuelPct < 20 ? "risk" : r.fuelPct < 40 ? "warn" : "good"} /> },
    { key: "h", head: "Health", cell: (r) => `${Math.round(r.health * 100)}%`, align: "right" },
    { key: "trips", head: "Trips", cell: (r) => r.trips, align: "right" },
    { key: "km", head: "km", cell: (r) => num(r.km, 1), align: "right" },
    { key: "fault", head: "Fault risk 24 h", cell: () => "—", planned: true },
  ]} />
);
export const DriverTable = ({ rows }: { rows: Driver[] }) => (
  <DataTable rows={rows} rowKey={(r) => r.id} empty="Run the day to see drivers." cols={[
    { key: "id", head: "Driver", cell: (r) => `${r.id} · ${r.name}` },
    { key: "shift", head: "Shift", cell: (r) => ["06–14", "14–22", "22–06"][r.shift], mono: true },
    { key: "on", head: "Status", cell: (r) => <St s={r.onDuty ? (r.truckId ? "working" : "idle") : "off duty"} /> },
    { key: "duty", head: "Duty hours", cell: (r) => <Bar value={r.dutyMin / 480} /> },
    { key: "hz", head: "Hazmat", cell: (r) => (r.hazmat ? "yes" : "no") },
    { key: "trips", head: "Trips", cell: (r) => r.trips, align: "right" },
  ]} />
);
export const CraneTable = ({ rows }: { rows: Crane[] }) => (
  <DataTable rows={rows} rowKey={(r) => r.id} empty="Run the day to see cranes." cols={[
    { key: "id", head: "Crane", cell: (r) => r.id, mono: true },
    { key: "b", head: "Berth", cell: (r) => r.berthId + (r.berthId !== r.homeBerth ? ` (lent from ${r.homeBerth})` : "") },
    { key: "st", head: "State", cell: (r) => <St s={r.state} /> },
    { key: "mv", head: "Moves", cell: (r) => r.movesDone, align: "right" },
    { key: "idle", head: "Idle share", cell: (r) => { const t = r.idleS + r.waitTruckS + r.workS || 1; return <Bar value={(r.idleS + r.waitTruckS) / t} tone="warn" />; } },
    { key: "wt", head: "Waiting for truck", cell: (r) => `${num(r.waitTruckS / 60, 1)} min`, align: "right" },
  ]} />
);
/** Maintenance schedule: derived from the cranes and trucks in the simulation (moves and health), not from real equipment. */
export function MaintenanceTable({ cranes, trucks }: { cranes: Crane[]; trucks: Truck[] }) {
  const rows = [
    ...cranes.map((c) => ({ id: c.id, kind: "Quay crane", due: c.state === "fault" ? "Now (fault)" : c.movesDone > 120 ? "Inspect after shift" : "In service", load: c.movesDone, hint: `${c.movesDone} moves this day` })),
    ...trucks.filter((t) => t.health < 0.7).map((t) => ({ id: t.id, kind: "Terminal truck", due: t.health < 0.62 ? "Service today" : "Service this week", load: t.km, hint: `health ${Math.round(t.health * 100)}%` })),
  ];
  return <DataTable rows={rows} rowKey={(r) => r.id} empty="Run the day to see the schedule." cols={[
    { key: "id", head: "Asset", cell: (r) => r.id, mono: true }, { key: "k", head: "Type", cell: (r) => r.kind }, { key: "d", head: "Next service", cell: (r) => r.due }, { key: "h", head: "Basis", cell: (r) => r.hint, mono: true },
    { key: "p", head: "Predicted failure", cell: () => "—", planned: true },
  ]} />;
}
export function YardDispatch({ yard, rakes }: { yard: YardBlock[]; rakes: Rake[] }) {
  return (
    <div className="grid gap-6">
      <div>
        <h3 className="mb-3 text-[16px] font-medium">Yard blocks <span className="ml-2 font-mono text-[12px] font-normal text-muted-foreground">marks at 80, 85 and 90%</span></h3>
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {yard.map((b) => { const f = b.used / b.capacity; return (
            <li key={b.id} className="rounded-lg border border-hairline bg-surface p-4">
              <div className="flex items-center justify-between"><span className="font-mono text-[13px] font-medium">{b.id}</span><span className="font-mono text-[11.5px] text-muted-foreground">{b.kind}</span></div>
              <div className="relative mt-3 h-2 rounded-full bg-surface-2" role="img" aria-label={`${b.id} ${Math.round(f * 100)} percent full`}>
                <div className={cn("h-full rounded-full", f >= 0.9 ? "bg-risk" : f >= 0.8 ? "bg-warn" : "bg-good")} style={{ width: `${Math.min(100, f * 100)}%` }} />
                {[80, 85, 90].map((m) => <span key={m} className="absolute top-[-3px] h-[14px] w-px bg-ink/30" style={{ left: `${m}%` }} aria-hidden />)}
              </div>
              <p className="mt-2 font-mono text-[12px] text-muted-foreground">{b.used} of {b.capacity} TEU · {Math.round(f * 100)}%{f >= 0.8 ? (f >= 0.9 ? " · full" : " · warning") : ""}</p>
            </li>); })}
        </ul>
      </div>
      <div id="rakes" className="scroll-mt-24">
        <h3 className="mb-3 text-[16px] font-medium">Rail dispatch</h3>
        <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {rakes.slice(0, 9).map((k) => (
            <li key={k.id} className={cn("rounded-lg border bg-surface p-4", k.atRisk ? "border-risk/50" : "border-hairline")}>
              <div className="flex items-center justify-between"><span className="font-mono text-[13px] font-medium">{k.id}</span><span className={cn("font-mono text-[11.5px]", k.atRisk ? "text-risk" : "text-muted-foreground")}>{k.atRisk ? "at risk" : k.state}</span></div>
              <p className="mt-1 text-[13.5px] text-muted-foreground">to {k.destination}</p>
              <div className="mt-3"><Bar value={k.loaded / k.capacity} tone={k.atRisk ? "risk" : "good"} /></div>
              <p className="mt-2 font-mono text-[12px] text-muted-foreground">{k.loaded} of {k.capacity} TEU · cut-off {clock(k.cutoffAt)} · departs {clock(k.departAt)}</p>
            </li>
          ))}
        </ul>
      </div>
      <p className="font-mono text-[11.5px] text-muted-foreground">Road dispatch slots and gate appointments are planned. <DataTag kind="planned" /></p>
    </div>
  );
}
export function AlertsList({ alerts }: { alerts: Alert[] }) {
  if (!alerts.length) return <p className="rounded-lg border border-dashed border-hairline-strong bg-surface-2/50 px-4 py-8 text-center text-[14px] text-muted-foreground">No alerts. Yard, berth windows, rakes, cranes and fuel are within limits.</p>;
  const I = { info: Info, warn: AlertTriangle, risk: OctagonAlert } as const;
  return (
    <ul className="grid gap-2" aria-live="polite">
      {alerts.slice(0, 60).map((a) => { const Icon = I[a.level]; return (
        <li key={a.id} role={a.level === "risk" ? "alert" : undefined} className={cn("flex items-start gap-3 rounded-lg border bg-surface p-3.5", a.level === "risk" ? "border-risk/40" : a.level === "warn" ? "border-warn/40" : "border-hairline")}>
          <Icon className={cn("mt-0.5 size-4 shrink-0", a.level === "risk" ? "text-risk" : a.level === "warn" ? "text-warn" : "text-muted-foreground")} aria-hidden />
          <div className="min-w-0 text-[14px]"><p>{a.text}</p><p className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{clock(a.t)} · {a.kind}{a.entityId ? ` · ${a.entityId}` : ""}</p></div>
        </li>); })}
    </ul>
  );
}
