import { Bar } from "@/components/ops/DataTable";
import { clock } from "@/lib/format";
import type { Berth, Crane, Ship } from "@/engine/types";
import { cn } from "@/lib/utils";

export function BerthBoard({ berths, ships, cranes, t }: { berths: Berth[]; ships: Ship[]; cranes: Crane[]; t: number }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {berths.map((b) => {
        const s = ships.find((x) => x.id === b.shipId); const cs = cranes.filter((c) => c.berthId === b.id);
        const st = b.status;
        return (
          <article key={b.id} className={cn("rounded-lg border bg-surface p-5", st === "maintenance" ? "border-risk/40" : st === "occupied" ? "border-signal/40" : "border-hairline")}>
            <header className="flex items-center justify-between"><h3 className="font-mono text-[18px] font-medium">{b.id}</h3><span className={cn("rounded-sm border px-2 font-mono text-[11.5px] leading-6", st === "maintenance" ? "border-risk text-risk" : st === "occupied" ? "border-signal text-signal" : "border-hairline-strong text-muted-foreground")}>{st}</span></header>
            <p className="mt-1 font-mono text-[12px] text-muted-foreground">{b.lengthM} m · max draft {b.maxDraftM} m</p>
            {s ? (
              <div className="mt-4"><p className="text-[16px] font-medium">{s.name}</p><p className="font-mono text-[12px] text-muted-foreground">{s.id} · P{s.priority} · {s.berthStart != null ? `since ${clock(s.berthStart)} · ${Math.max(0, Math.round((t - s.berthStart) / 60))} min` : "mooring, cranes not started"}</p><div className="mt-3"><Bar value={s.movesDone / Math.max(1, s.movesTotal)} tone="good" /></div><p className="mt-1 font-mono text-[12px] text-muted-foreground">{s.movesDone} of {s.movesTotal} moves</p></div>
            ) : <p className="mt-4 text-[14px] text-muted-foreground">{st === "maintenance" ? "Out of service. The Conductor will not allocate it." : "Vacant."}</p>}
            <p className="mt-4 border-t border-hairline pt-3 font-mono text-[12px] text-muted-foreground">cranes: {cs.length ? cs.map((c) => `${c.id}${c.state === "fault" ? "!" : ""}`).join(", ") : "none"}</p>
          </article>
        );
      })}
    </div>
  );
}
