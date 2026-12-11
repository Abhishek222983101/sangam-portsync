export const USED_BUILT = ["Discrete-event simulation", "Hungarian assignment", "Rolling-horizon re-planning", "Paired-seed proof", "Web Worker", "ISO 6346", "Next.js 16", "Canvas twin"];
export const USED_PLANNED = ["OR-Tools CP-SAT", "Rust twin core", "Redpanda", "TimescaleDB", "AIS", "PCS1x", "Sagar Setu", "FOIS rail", "ICEGATE", "DCSA eBL"];

export const FLOW = [
  { n: 1, t: "Ship arrives", sub: "Priority, draft, moves, ETA", href: "/twin?tour=1&s=1" },
  { n: 2, t: "Dock allocation", sub: "Scored berths, rules first", href: "/decisions?kind=berth&tour=1&s=2" },
  { n: 3, t: "Crane assignment", sub: "Split by remaining moves", href: "/decisions?kind=crane&tour=1&s=3" },
  { n: 4, t: "Vehicle allocation", sub: "Trucks matched together", href: "/decisions?kind=truck_batch&tour=1&s=4" },
  { n: 5, t: "Driver assignment", sub: "Duty, fuel, hazmat guards", href: "/decisions?kind=truck_batch&tour=1&s=5" },
  { n: 6, t: "Warehouse and yard", sub: "Zones, fill, early warning", href: "/ops?tab=yard&tour=1&s=6" },
  { n: 7, t: "Rail and road dispatch", sub: "Fill rakes by cut-off", href: "/ops?tab=yard&tour=1&s=7#rakes" },
] as const;

export const SCOPE = {
  runs: ["Live twin of a six-berth port", "Automatic berth, crane, truck and driver allocation", "What-if: break a crane, delay a ship or a train", "Proof: manual vs Conductor, many seeded days", "Fleet, drivers, cranes, maintenance, yard, rail, alerts", "Container tracking by number, B/L or booking"],
  planned: ["Live AIS, terminal and IoT feeds", "ML ETA and predictive maintenance", "Optimiser on OR-Tools CP-SAT", "Offline driver app", "PCS1x, Sagar Setu, ICEGATE, FOIS", "Language-model explanations"],
} as const;
