import { clock } from "@/lib/format";
import type { Berth, Ship } from "@/engine/types";

const DAY = 4 * 3600;
/** Timeline of who was alongside each berth, from the simulation so far. A bar runs from first line ashore to departure (or now). */
export function BerthTimeline({ berths, ships, t }: { berths: Berth[]; ships: Ship[]; t: number }) {
  const W = 1000, L = 56, rowH = 38, H = berths.length * rowH + 30;
  const x = (s: number) => L + (Math.min(s, DAY) / DAY) * (W - L - 8);
  const bars = ships.filter((s) => s.berthId && s.berthStart != null);
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline bg-surface p-3 md:p-5">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[760px]" role="img" aria-label="Berth timeline for the simulated day">
        {[0, 1, 2, 3, 4].map((h) => <g key={h}><line x1={x(h * 3600)} x2={x(h * 3600)} y1={0} y2={H - 24} stroke="var(--hairline-strong)" /><text x={x(h * 3600)} y={H - 8} fontSize="11" textAnchor={h === 4 ? "end" : "middle"} fill="var(--ink-muted)" fontFamily="var(--font-mono)">{clock(h * 3600)}</text></g>)}
        {berths.map((b, i) => (
          <g key={b.id}>
            <text x={0} y={i * rowH + 24} fontSize="12" fontFamily="var(--font-mono)" fill={b.status === "maintenance" ? "var(--risk)" : "var(--ink)"}>{b.id}</text>
            <rect x={L} y={i * rowH + 6} width={W - L - 8} height={rowH - 12} rx="4" fill={b.status === "maintenance" ? "var(--risk-soft)" : "var(--surface-2)"} />
            {bars.filter((s) => s.berthId === b.id).map((s) => {
              const a = s.berthStart!, e = s.departedAt ?? t; const w = Math.max(3, x(e) - x(a));
              return (
                <g key={s.id}><title>{`${s.name} · ${clock(a)} to ${s.departedAt != null ? clock(e) : "now"} · P${s.priority}`}</title>
                  <rect x={x(a)} y={i * rowH + 8} width={w} height={rowH - 16} rx="3" fill={s.priority === 1 ? "var(--warn)" : "var(--brand)"} opacity={s.departedAt != null ? 0.55 : 0.95} />
                  {w > 60 && <text x={x(a) + 6} y={i * rowH + 24} fontSize="10.5" fill="#fff" fontFamily="var(--font-mono)">{s.name.slice(0, Math.floor(w / 7))}</text>}
                </g>
              );
            })}
          </g>
        ))}
        <line x1={x(t)} x2={x(t)} y1={0} y2={H - 24} stroke="var(--ink)" strokeDasharray="3 4" />
      </svg>
      <p className="mt-2 font-mono text-[11.5px] text-muted-foreground">Bars: first line ashore to departure. Amber is a priority-1 ship. Dashed line is now ({clock(t)}). Simulated.</p>
    </div>
  );
}
