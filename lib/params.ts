import { z } from "zod";
/** Every URL param is parsed and clamped here. Bad input falls back to a safe default; nothing throws. */
export const seedParam = z.coerce.number().int().min(1).max(1_000_000).catch(7);
export const proofSeedsParam = z.coerce.number().pipe(z.union([z.literal(10), z.literal(30), z.literal(100)])).catch(30);
export const kindParam = z.enum(["berth", "crane", "truck_batch", "yard", "dispatch", "replan"]).optional().catch(undefined);
export const opsTabParam = z.enum(["fleet", "drivers", "cranes", "maintenance", "yard", "alerts"]).catch("fleet");
export const idParam = z.string().max(16).regex(/^[A-Za-z0-9-]+$/).optional().catch(undefined);
export const queryParam = z.string().trim().max(64).catch("");
export function parse<T>(schema: z.ZodType<T>, v: unknown): T { return schema.parse(v); }
