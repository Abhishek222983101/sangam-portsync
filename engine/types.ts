/**
 * Sangam engine contract. Shared by the engine (engine/**), the worker (worker/**) and the UI.
 * Times are simulated seconds from the start of the scenario. Distances are metres.
 */

export type Policy = "baseline" | "conductor";

export type BerthStatus = "vacant" | "occupied" | "maintenance";
export type ShipState = "approach" | "anchorage" | "berthing" | "working" | "departed";
export type CraneState = "idle" | "working" | "waiting_truck" | "moving" | "fault";
export type TruckState = "idle" | "to_crane" | "at_crane" | "to_yard" | "at_yard" | "to_gate" | "refuel" | "prestaged";
export type ContainerState = "on_ship" | "discharged" | "in_yard" | "on_rake" | "gated_out" | "loaded";

export interface Ship {
  id: string;            // "S07"
  name: string;          // "MSC ANNA"
  eta: number;           // scheduled arrival, sim s
  arrivedAt?: number;
  berthId?: string;
  berthStart?: number;
  departedAt?: number;
  lengthM: number;
  draftM: number;
  priority: 1 | 2 | 3;   // 1 = highest
  movesTotal: number;
  movesDone: number;
  state: ShipState;
  waitMin?: number;      // anchorage wait so far
}

export interface Berth {
  id: string;            // "B1"
  lengthM: number;
  maxDraftM: number;
  status: BerthStatus;
  shipId?: string;
  craneIds: string[];    // home cranes
  x: number;             // layout x of the berth centre
}

export interface Crane {
  id: string;            // "QC-01"
  homeBerth: string;
  berthId: string;       // current
  state: CraneState;
  movesDone: number;
  idleS: number;
  waitTruckS: number;
  workS: number;
  faultUntil?: number;
  x: number;
}

export interface Truck {
  id: string;            // "T-012"
  state: TruckState;
  driverId?: string;
  jobId?: string;
  fuelPct: number;
  health: number;        // 0..1
  hazmatOk: boolean;
  x: number; y: number;  // current position (layout units)
  tx?: number; ty?: number; // target
  km: number;
  fuelL: number;
  idleS: number;
  trips: number;
}

export interface Driver {
  id: string;            // "D-031"
  name: string;
  shift: 0 | 1 | 2;
  onDuty: boolean;
  dutyMin: number;
  trips: number;
  hazmat: boolean;
  truckId?: string;
}

export interface Container {
  id: string;            // ISO 6346, "TCLU4821930"
  bl: string;            // "MAA2612345"
  booking: string;       // "BKG...."
  shipId: string;
  sizeFt: 20 | 40;
  reefer: boolean;
  setpointC?: number;
  tempC?: number;
  imdg?: string;         // class, e.g. "3"
  destination: string;   // inland destination, e.g. "ICD Tughlakabad"
  mode: "rail" | "road";
  state: ContainerState;
  blockId?: string;
  rakeId?: string;
  history: { t: number; event: string }[];
}

export interface YardBlock {
  id: string;            // "Y1"
  kind: "general" | "reefer" | "imdg";
  capacity: number;
  used: number;
  x: number; y: number; w: number; h: number;
}

export interface Rake {
  id: string;            // "R-03"
  destination: string;
  departAt: number;
  cutoffAt: number;
  capacity: number;
  loaded: number;
  state: "scheduled" | "loading" | "departed";
  atRisk: boolean;
}

export interface Decision {
  id: string;            // "D-0142"
  t: number;
  kind: "berth" | "crane" | "truck_batch" | "yard" | "dispatch" | "replan";
  subject: string;
  title: string;         // one line for lists: "Berth MSC ANNA at B3"
  inputs: { label: string; value: string; unit?: string }[];
  options: { label: string; score: number; feasible: boolean; why?: string; chosen?: boolean }[];
  choice: { label: string; reason: string };
  guardrails: { rule: string; passed: boolean; note?: string }[];
  proof: { minutesSaved: number; estimate: true; horizonMin: number; seed: number };
  status: "auto" | "pending" | "approved" | "overridden";
  overrideReason?: string;
  entityIds: string[];   // for the twin's ring pulse
}

export interface Alert {
  id: string;
  t: number;
  level: "info" | "warn" | "risk";
  kind: "yard" | "window" | "rake" | "crane" | "gate" | "fuel" | "docking" | "driver";
  text: string;
  entityId?: string;
}

export interface KpiSummary {
  turnaroundMin: number;       // mean berth start → depart + anchorage wait, departed ships
  anchorageWaitMin: number;    // mean
  berthOccupancyPct: number;
  craneIdlePct: number;        // (idle + waiting for truck) / total
  truckIdlePct: number;
  yardFillPct: number;
  rakeOnTimePct: number;
  rakeFillPct: number;
  fuelL: number;
  co2Kg: number;               // fuelL × 2.68
  movesPerHour: number;
  shipsDone: number;
  shipsWaiting: number;
  health: number;              // 0..100
}

export type WhatIfKind = "crane_fault" | "ship_delay" | "weather_stop" | "rake_delay" | "driver_shortage" | "surge";
export interface WhatIf {
  kind: WhatIfKind;
  target?: string;     // crane id / ship id / rake id
  durationMin?: number;
  count?: number;
}

export interface WhatIfResult {
  whatIf: WhatIf;
  horizonMin: number;
  keep: KpiSummary;
  replan: KpiSummary;
  decision: Decision;  // kind "replan", status "pending"
}

export interface Stat { mean: number; std: number; ci95: [number, number]; }
export interface ProofKpi { key: keyof KpiSummary; label: string; unit: string; better: "lower" | "higher"; baseline: Stat; conductor: Stat; diff: Stat; }
export interface ProofResult { scenarioId: string; seeds: number; kpis: ProofKpi[]; generatedAt?: string; }

/** What the worker sends to the UI ≤ 10 times a second. */
export interface Frame {
  t: number;
  policy: Policy;
  seed: number;
  running: boolean;
  speed: number;
  done: boolean;
  ships: Ship[];
  berths: Berth[];
  cranes: Crane[];
  trucks: { id: string; x: number; y: number; state: TruckState; loaded: boolean }[];
  yard: YardBlock[];
  rakes: Rake[];
  kpi: KpiSummary;
  events: number;
}

/** Snapshot of full entity lists for the ops/decisions/containers pages. Sent by the worker at most once a second and on decision/alert changes. */
export interface Snapshot {
  t: number;
  trucks: Truck[];
  drivers: Driver[];
  cranes: Crane[];
  ships: Ship[];
  berths: Berth[];
  yard: YardBlock[];
  rakes: Rake[];
  decisions: Decision[];   // newest first, cap 200
  alerts: Alert[];         // newest first, cap 100
  containerCounts: Record<ContainerState, number>;
  containerSample: Container[]; // first 40 in_yard / discharged / on_rake
}
