export type Status = "runs" | "shown" | "roadmap";
export const MODULES: { id: string; name: string; what: string; status: Status; prototype: string; next: string }[] = [
  { id: "M1", name: "Ingestion and normalisation", what: "Every source becomes one typed event stream.", status: "shown", prototype: "Simulated event stream with the same event shapes.", next: "AIS, terminal EDI, crane and gate feeds through Rust and Go adapters." },
  { id: "M2", name: "Twin core", what: "Live state plus a deterministic simulator.", status: "runs", prototype: "TypeScript event simulation in a Web Worker, seeded and repeatable.", next: "Rust core compiled to WebAssembly, fed by live events." },
  { id: "M3", name: "Conductor", what: "One plan for berth, cranes, trucks, drivers, yard and dispatch.", status: "runs", prototype: "Scored berths, proportional crane split, Hungarian truck-driver matching, rake fill.", next: "OR-Tools CP-SAT on a rolling 2 h and 24 h horizon." },
  { id: "M4", name: "Ghost port", what: "Fork the twin, simulate, compare. What-if and proof.", status: "runs", prototype: "Keep-vs-re-plan forks and paired-seed proof.", next: "Parallel ghost runs on Ray, with calibration against history." },
  { id: "M5", name: "Forecasts", what: "Ship ETA, crane fault risk, dwell, demand.", status: "shown", prototype: "Planned columns in the Ops tables, no numbers.", next: "LightGBM models with ranges, shadow-tested before use." },
  { id: "M6", name: "Recommendation and approval", what: "Cards, thresholds, approve or override, audit.", status: "runs", prototype: "Decision cards in five panels, approve and override with a reason.", next: "Roles, sign-off rules and a signed audit log." },
  { id: "M7", name: "Fleet, driver and equipment", what: "Registry, duty hours, trips, maintenance.", status: "runs", prototype: "Fleet, drivers, cranes and maintenance tabs on simulated data.", next: "Telematics, predictive maintenance, a driver app." },
  { id: "M8", name: "Container logistics", what: "Lifecycle, tracking, yard location, condition.", status: "runs", prototype: "Search by number, B/L or booking; reefer and hazard class.", next: "Live EDI (CODECO, COARRI) and reefer IoT." },
  { id: "M9", name: "Warehouse and dispatch", what: "Capacity warnings, rake fill, road slots.", status: "runs", prototype: "Yard blocks with early warning, rake cards.", next: "FOIS rake data and a gate appointment system." },
  { id: "M10", name: "Alerts and analytics", what: "Rules, notifications, KPIs, CO₂.", status: "runs", prototype: "Alert rules, fuel and CO₂, utilisation.", next: "SMS and WhatsApp routing by role." },
  { id: "M11", name: "Explainer copilot", what: "Plain-language answers grounded in the decision log.", status: "shown", prototype: "Templated reasons on every decision. The copilot panel is shown as planned.", next: "A language model that reads the log with read-only tools. It never decides." },
  { id: "M12", name: "Integration hub", what: "TOS, PCS1x, Sagar Setu, ICEGATE, FOIS, DCSA.", status: "roadmap", prototype: "Mapped on this page.", next: "Adapters on open standards: EDIFACT and DCSA." },
];

export const LAYERS: { name: string; items: string[]; tone: "built" | "planned" }[] = [
  { name: "Experience", items: ["Control room (this app)", "Supervisor tablet", "Driver app, offline", "Shipper tracking"], tone: "planned" },
  { name: "Decision services", items: ["Conductor", "Ghost port", "Approval and audit", "Explainer"], tone: "built" },
  { name: "Twin and domain", items: ["Twin core", "Fleet and drivers", "Containers", "Yard and dispatch"], tone: "built" },
  { name: "Data", items: ["Event log", "Time series", "Spatial", "Cache"], tone: "planned" },
  { name: "Ingestion", items: ["AIS and VTMS", "Terminal EDI", "Crane and gate", "Truck telematics", "Weather"], tone: "planned" },
];

export const INTEGRATIONS: { name: string; what: string; how: string }[] = [
  { name: "AIS / VTMS", what: "Ship positions and ETA", how: "Stream adapter" },
  { name: "Terminal operating system", what: "Yard, vessel and gate plans (for example Navis N4)", how: "EDIFACT: BAPLIE, COPRAR, COARRI, CODECO" },
  { name: "PCS1x", what: "Port community messages", how: "API and file exchange" },
  { name: "Sagar Setu", what: "National port call and track-and-trace", how: "API" },
  { name: "ICEGATE", what: "Customs clearance status", how: "Message exchange" },
  { name: "FOIS", what: "Indian Railways rake data", how: "API and file exchange" },
  { name: "Crane and gate IoT", what: "Moves, faults, gate passes", how: "OPC UA and MQTT through a one-way gateway" },
  { name: "IMD weather", what: "Wind and visibility", how: "API" },
];

export const COMPARE = [
  { system: "Navis N4 (terminal operating system)", does: "Runs one terminal's yard, vessel and gate operations.", limit: "One terminal only. No port-wide plan across rail and road. No ghost-run proof.", ours: "Sits above a terminal system and talks to it through standard messages.", ref: 5 },
  { system: "PCS1x and Sagar Setu", does: "National document and message exchange across 80+ ports.", limit: "Moves documents, not cranes and trucks. No live resource optimisation.", ours: "Takes their data in and turns it into minute-by-minute resource decisions.", ref: 6 },
  { system: "PortXchange (Rotterdam)", does: "Shares port-call times so ships arrive just in time.", limit: "Coordinates arrival times, not what happens on the quay. Departure idle fell from 47 to 32 minutes.", ours: "Goes inside the port: berth, crane, truck, driver, yard and rail in one plan.", ref: 8 },
  { system: "Research twins (Yangshan; Cahyono et al.)", does: "Show a twin plus optimisation lowers waiting cost by 6 to 9% against first-come in simulation, about 6% in the field.", limit: "Research prototypes that need automated terminals or long integration.", ours: "The same method as a product that runs on simulated or live data, with an operator interface.", ref: 10 },
] as const;

export const ROADMAP: { stage: string; when: string; what: string; now?: boolean }[] = [
  { stage: "Prototype", when: "Dec 2026", what: "Simulated port twin, Conductor, ghost proof, what-if, tracking, alerts.", now: true },
  { stage: "Finale build", when: "26 Dec 2026", what: "Whatever the new problem statement asks, on the same engine." },
  { stage: "Shadow pilot", when: "H1 2027", what: "One terminal. Read-only AIS and terminal messages. Plans shown beside the real plan." },
  { stage: "Live pilot", when: "H2 2027", what: "Approvals live for berth and truck decisions. Driver app." },
  { stage: "Platform", when: "2028 to 2030", what: "Several terminals, rail and road, predictive maintenance. Ready for Vadhavan phase 1." },
];
