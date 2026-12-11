import { Anchor, Box, Compass, Eye, FlaskConical, Gauge, ListChecks, Waypoints, type LucideIcon } from "lucide-react";

export const TOP_NAV = [
  { href: "/twin", label: "Twin" },
  { href: "/decisions", label: "Decisions" },
  { href: "/whatif", label: "What-if" },
  { href: "/proof", label: "Proof" },
  { href: "/ops", label: "Ops" },
];
export const MORE_NAV: { href: string; label: string; hint: string; icon: LucideIcon }[] = [
  { href: "/berths", label: "Berths", hint: "Six berths, one plan", icon: Anchor },
  { href: "/containers", label: "Containers", hint: "Where is my box?", icon: Box },
  { href: "/how", label: "How it works", hint: "Twin, Conductor, proof, safety", icon: Waypoints },
  { href: "/vision", label: "Vision", hint: "What runs today, what we build next", icon: Eye },
];
export const TOUR_HREF = "/twin?tour=1&s=1";
export { Compass, FlaskConical, Gauge, ListChecks };
