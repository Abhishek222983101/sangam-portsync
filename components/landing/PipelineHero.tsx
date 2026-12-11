"use client";

import { useMemo } from "react";
import { Anchor, Box, CloudSun, Container, Ship, TrainFront, Truck, UserCheck } from "lucide-react";
import RevopsPipelineHero, { type PartnerLogo, type PipelineNode, type QueryPreset } from "./pipeline-hero";

/* The hero shell, wires and motion are the 21st.dev "RevOps Pipeline Hero" as used on NiryatIQ and Bunker. Node ids are fixed by its path
   layout; every name, icon and line below is Sangam's. The query results are examples; the live numbers are on /twin and /proof. */
const ic = "size-[18px] text-foreground";
const sw = 1.6;

const SOURCES: PipelineNode[] = [
  { id: "salesforce", name: "Ships", role: "source", status: "AIS, schedules", category: "Arrivals", icon: <Ship className={ic} strokeWidth={sw} /> },
  { id: "intercom", name: "Cranes", role: "source", status: "Moves, faults", category: "Quay", icon: <Anchor className={ic} strokeWidth={sw} /> },
  { id: "segment", name: "Trucks and drivers", role: "source", status: "Fuel, duty hours", category: "Fleet", icon: <Truck className={ic} strokeWidth={sw} /> },
  { id: "mailchimp", name: "Containers", role: "source", status: "ISO 6346, reefer, IMDG", category: "Cargo", icon: <Container className={ic} strokeWidth={sw} /> },
  { id: "snowflake", name: "Rail and weather", role: "source", status: "Rakes, wind", category: "Outside", icon: <CloudSun className={ic} strokeWidth={sw} /> },
];

const DESTS: PipelineNode[] = [
  { id: "slack", name: "Berth plan", role: "destination", status: "Scored, rules first", category: "Plan", icon: <Anchor className={ic} strokeWidth={sw} /> },
  { id: "linkedin", name: "Crane split", role: "destination", status: "By remaining moves", category: "Plan", icon: <Box className={ic} strokeWidth={sw} /> },
  { id: "hubspot", name: "Truck and driver", role: "destination", status: "Matched together", category: "Plan", icon: <UserCheck className={ic} strokeWidth={sw} /> },
  { id: "salesforce-dest", name: "Rake plan", role: "destination", status: "Filled by cut-off", category: "Plan", icon: <TrainFront className={ic} strokeWidth={sw} /> },
];

const dot = (tone: "ok" | "warn" | "risk" | "info") => {
  const c = { ok: "bg-[var(--good)]", warn: "bg-[var(--warn)]", risk: "bg-[var(--risk)]", info: "bg-[var(--signal)]" }[tone];
  return <span className="flex size-4 items-center justify-center"><span className={`size-2 rounded-full ${c}`} /></span>;
};
const row = (id: string, name: string, tone: "ok" | "warn" | "risk" | "info", dimmed = false) => ({ id, name, company: "", lastSeen: "", avatar: dot(tone), dimmed });

const PARTNERS: PartnerLogo[] = ["Twin", "Conductor", "Ghost run", "Proof"].map((n) => ({ id: n, name: n, logo: <span className="text-[15px] font-semibold tracking-[-0.01em]">{n}</span> }));

export function PipelineHero() {
  const presets: QueryPreset[] = useMemo(() => [
    {
      id: "berth", label: "Where should MSC ANNA berth?",
      segments: [{ text: "Where should " }, { text: "MSC ANNA", bold: true }, { text: " berth?" }],
      activeSourceIds: ["salesforce", "intercom", "snowflake"], activeDestinationIds: ["slack", "linkedin"],
      contacts: [row("b1", "B3: free now, 3 cranes, nearest to Y2", "ok"), row("b2", "B1: free in 7 min, saves nothing", "info"), row("b3", "B2: draft 14.5 m, too shallow", "risk", true), row("b4", "B6: under maintenance", "risk", true)],
    },
    {
      id: "truck", label: "Which truck takes TCLU 482193 0?",
      segments: [{ text: "Which truck takes " }, { text: "TCLU 482193 0", bold: true }, { text: "?" }],
      activeSourceIds: ["segment", "mailchimp"], activeDestinationIds: ["hubspot", "linkedin"],
      contacts: [row("t1", "T-014 with D-031: 410 m, fuel 62%, 3.1 h on duty", "ok"), row("t2", "T-009: fuel 14%, below reserve", "risk", true), row("t3", "T-022: driver has no hazmat endorsement", "risk", true), row("t4", "Reefer: plug-in slot at Y7 held", "info")],
    },
    {
      id: "rake", label: "Will rake R-03 leave full?",
      segments: [{ text: "Will rake " }, { text: "R-03", bold: true }, { text: " leave full?" }],
      activeSourceIds: ["snowflake", "mailchimp", "intercom"], activeDestinationIds: ["salesforce-dest", "slack"],
      contacts: [row("r1", "R-03 to ICD Tughlakabad: 78 of 90 loaded", "warn"), row("r2", "12 boxes due from B3 before the cut-off", "info"), row("r3", "QC-07 fault would put 9 of them at risk", "risk"), row("r4", "Plan: lend QC-09 from B4, saves the train", "ok")],
    },
  ], []);

  return (
    <RevopsPipelineHero
      showNavbar={false}
      headline="Every berth, crane and truck. One live plan."
      subtitle="Sangam is a live twin of a container port. It plans ships, cranes, trucks, drivers and trains together, and proves each plan against today's manual way before anyone acts on it."
      ctaLabel="Start the judge tour"
      ctaHref="/twin?tour=1&s=1"
      secondaryCtaLabel="Open the live twin"
      secondaryCtaHref="/twin"
      connectLabel="Sense"
      syncLabel="Act"
      sources={SOURCES}
      destinations={DESTS}
      presets={presets}
      defaultPresetId="berth"
      showPartnerStrip={false}
      backedByLabel="Built on"
      partners={PARTNERS}
      animatePulses
    />
  );
}
