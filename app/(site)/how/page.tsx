import type { Metadata } from "next";
import { Frame } from "@/components/landing/Frame";
import { Reveal } from "@/components/landing/Reveal";
import { PageHeader, H2, Panel } from "@/components/kit";
import { Check } from "lucide-react";

export const metadata: Metadata = { title: "How it works" };

const BLOCKS = [
  { n: 1, h: "The twin", p: "A discrete-event simulation of the port. Ships arrive, berth, are worked by cranes; each crane move creates a truck job; trucks carry boxes to the yard; boxes leave by rake or gate. A crane with no truck under it waits, and that waiting is where time is lost. The run is seeded, so the same seed always gives the same day.", pts: ["Events run in time order from a priority queue", "Seeded random numbers with a separate stream per subsystem", "Runs in a Web Worker so the page stays smooth"] },
  { n: 2, h: "The Conductor", p: "Rules first, then scores. A berth that is under maintenance or too shallow is out. The rest are scored on waiting time, priority, fit, free cranes and distance to the yard. Cranes are split by remaining moves, trucks and drivers are matched together with the Hungarian algorithm, and trucks are staged before the berth window opens.", pts: ["Hard guardrails: draft, maintenance, duty hours, fuel reserve, hazmat endorsement", "Re-plans on a rolling horizon when something breaks", "Every decision records inputs, rejected options, choice, checks and proof"] },
  { n: 3, h: "The proof", p: "The same simulated day runs twice, once under manual first-come-first-served rules and once under the Conductor. Doing that over many seeds gives a paired difference with a 95% range. The numbers on the landing page are read from this run, never typed.", pts: ["Paired seeds remove day-to-day luck", "Confidence interval shown for every measure", "The baseline is never weakened to make the Conductor win"] },
  { n: 4, h: "Safety", p: "Sangam recommends; the operator decides. It never writes to equipment. A language model, when we add one, only explains decisions from the log and never takes part in them.", pts: ["Approve or override, with a reason, every time", "Read-only by design in production: a one-way gateway to plant systems", "If something fails, the last approved plan stays in force"] },
];

export default function HowPage() {
  return (
    <>
      <PageHeader eyebrow="Method" title="How it works.">Four ideas: a twin, a Conductor, a proof, and a human who decides.</PageHeader>
      <Frame inner="!py-0"><div className="py-14 md:py-20"><div className="grid gap-4 md:grid-cols-2">
        {BLOCKS.map((b) => (
          <Reveal key={b.n}><Panel className="h-full" title={<span><span className="mr-2 font-mono text-muted-foreground">{b.n}</span>{b.h}</span>}>
            <p className="text-[15.5px] leading-7 text-muted-foreground">{b.p}</p>
            <ul className="mt-4 grid gap-2.5 text-[15px]">{b.pts.map((x) => <li key={x} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-good" strokeWidth={2.25} />{x}</li>)}</ul>
          </Panel></Reveal>
        ))}
      </div>
      <div className="mt-14"><H2 sub="The one rule, in one line.">Solvers decide. Models predict. The operator has the last word.</H2></div>
      </div></Frame>
    </>
  );
}
