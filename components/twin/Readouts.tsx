"use client";
import { Stat, DataTag } from "@/components/kit";
import { healthBand } from "@/lib/store";
import { clock, num, pct } from "@/lib/format";
import type { Frame } from "@/engine/types";
import { cn } from "@/lib/utils";

export function StatStrip({ frame }: { frame: Frame | null }) {
  const k = frame?.kpi;
  const b = k ? healthBand(k.health) : null;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" aria-live="off">
      <Stat label="Port health" value={k ? Math.round(k.health) : "…"} sub={b ? `${b.label}. Weighted from turnaround, waiting, crane idle and yard fill.` : "Press Run the day."} tag={<DataTag kind="sim" />} />
      <Stat label="Avg turnaround" value={k ? `${num(k.turnaroundMin)} min` : "…"} sub={k ? `${k.shipsDone} ships departed` : undefined} tag={<DataTag kind="sim" />} />
      <Stat label="Ships waiting" value={k ? k.shipsWaiting : "…"} sub={k ? `Mean anchorage wait ${num(k.anchorageWaitMin)} min` : undefined} tag={<DataTag kind="sim" />} />
      <Stat label="Crane idle" value={k ? pct(k.craneIdlePct) : "…"} sub={k ? `${num(k.movesPerHour)} moves per hour` : undefined} tag={<DataTag kind="sim" />} />
    </div>
  );
}

/** A text equivalent of the canvas: the same ships, one line each. */
export function ShipStrip({ frame, onPick, selectedId }: { frame: Frame | null; onPick?: (id: string) => void; selectedId?: string }) {
  const t = frame?.t ?? 0;
  const ships = (frame?.ships ?? []).filter((s) => s.state !== "departed").sort((a, b) => (a.state === b.state ? a.eta - b.eta : a.state === "working" ? -1 : b.state === "working" ? 1 : 0)).slice(0, 14);
  if (!ships.length) return <p className="rounded-lg border border-dashed border-hairline-strong bg-surface-2/50 px-4 py-6 text-center text-[14px] text-muted-foreground">No ships yet. Press Run the day.</p>;
  const label = { approach: "approaching", anchorage: "at anchorage", berthing: "berthing", working: "working", departed: "departed" } as const;
  return (
    <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
      {ships.map((s) => (
        <li key={s.id}>
          <button onClick={() => onPick?.(s.id)} className={cn("flex w-full items-center justify-between gap-3 rounded-lg border bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-hairline-strong", selectedId === s.id ? "border-brand" : "border-hairline")}>
            <span className="min-w-0"><span className="block truncate text-[14px] font-medium">{s.name}</span><span className="block font-mono text-[11.5px] text-muted-foreground">{s.id} · P{s.priority} · {label[s.state]}{s.berthId ? ` · ${s.berthId}` : ""}</span></span>
            <span className="shrink-0 text-right font-mono text-[11.5px] text-muted-foreground">{s.state === "working" ? `${s.movesDone}/${s.movesTotal}` : s.state === "approach" ? `ETA ${clock(s.eta)}` : `${s.movesTotal} moves`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
