import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { btn } from "@/components/kit";
import { FLOW } from "@/content/landing";
import { cn } from "@/lib/utils";

export function JudgePath() {
  return (
    <div>
      <ol className="relative grid gap-3 md:grid-cols-7 md:gap-0">
        {FLOW.map((s) => (
          <li key={s.n} className="relative">
            <Link href={s.href} className="group flex items-center gap-4 rounded-xl border border-hairline bg-surface p-4 transition-colors duration-150 hover:border-ink/40 md:mr-2 md:h-full md:flex-col md:items-start md:gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-hairline-strong font-mono text-[15px] group-hover:border-brand group-hover:text-brand">{s.n}</span>
              <span>
                <span className="block text-[17px] font-medium leading-tight">{s.t}</span>
                <span className="mt-1 block text-[15px] leading-snug text-muted-ink">{s.sub}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Link href="/twin?tour=1&s=1" className={cn(btn.primaryLg, "shrink-0 whitespace-nowrap")}>Start the judge tour <ArrowRight className="size-5" /></Link>
        <p className="text-[16px] text-muted-ink">About two minutes. Every stop opens a working page.</p>
      </div>
    </div>
  );
}
