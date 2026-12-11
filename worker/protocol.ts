/** Worker protocol. Every message from the UI is parsed with zod and clamped before the engine sees it. */
import { z } from "zod";
import type { Alert, Container, Frame, ProofResult, Snapshot, WhatIfResult } from "../engine/types";

export const PolicySchema = z.enum(["baseline", "conductor"]);
export const WhatIfSchema = z.object({
  kind: z.enum(["crane_fault", "ship_delay", "weather_stop", "rake_delay", "driver_shortage", "surge"]),
  target: z.string().max(16).regex(/^[A-Za-z0-9-]+$/).optional(),
  durationMin: z.number().min(1).max(240).optional(),
  count: z.number().int().min(1).max(20).optional(),
});

export const WorkerInSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("init"), seed: z.number().int().min(1).max(1_000_000), policy: PolicySchema, scenarioId: z.string().max(40).optional() }),
  z.object({ type: z.literal("control"), action: z.enum(["play", "pause", "step", "reset"]), speed: z.number().min(0.25).max(1200).optional() }),
  z.object({ type: z.literal("speed"), speed: z.number().min(0.25).max(1200) }),
  z.object({ type: z.literal("policy"), policy: PolicySchema }),
  z.object({ type: z.literal("inject"), whatIf: WhatIfSchema }),
  z.object({ type: z.literal("decide"), id: z.string().regex(/^D-\d{1,6}$/), action: z.enum(["approve", "override"]), reason: z.string().max(280).optional() }),
  z.object({ type: z.literal("proof"), seeds: z.union([z.literal(10), z.literal(30), z.literal(100)]) }),
  z.object({ type: z.literal("proof_cancel") }),
  z.object({ type: z.literal("query"), ref: z.string().min(1).max(40) }),
]);
export type WorkerIn = z.infer<typeof WorkerInSchema>;

export type WorkerOut =
  | { type: "frame"; frame: Frame }
  | { type: "snapshot"; snapshot: Snapshot }
  | { type: "whatif"; result: WhatIfResult }
  | { type: "proof"; progress: number }
  | { type: "proof_done"; result: ProofResult }
  | { type: "query_result"; ref: string; matches: Container[] }
  | { type: "alert"; alert: Alert }
  | { type: "done"; t: number }
  | { type: "error"; message: string };

/** Hard limits. */
export const LIMITS = { maxEventsPerRun: 3_000_000, maxFramesPerSecond: 10, maxSnapshotPerSecond: 1, maxSimSecondsPerTick: 900 } as const;
