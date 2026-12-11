"use client";
import { create } from "zustand";
import type { Alert, Decision, Frame, Policy, ProofResult, Snapshot, WhatIfResult } from "@/engine/types";

/** One live simulation for the whole site. SimProvider (components/sim) fills this from the worker. */
export interface SimState {
  status: "idle" | "starting" | "ready" | "error";
  error?: string;
  frame: Frame | null;
  snap: Snapshot | null;
  decisions: Decision[];
  alerts: Alert[];
  whatif: WhatIfResult | null;
  whatifBusy: boolean;
  proof: ProofResult | null;
  proofProgress: number | null;
  query: { ref: string; matches: import("@/engine/types").Container[] } | null;
  pulses: { id: string; at: number }[];
  seed: number;
  policy: Policy;
  speed: number;
  running: boolean;
  set: (p: Partial<SimState>) => void;
}
export const useSim = create<SimState>((set) => ({
  status: "idle", frame: null, snap: null, decisions: [], alerts: [], whatif: null, whatifBusy: false, proof: null, proofProgress: null, query: null, pulses: [],
  seed: 7, policy: "conductor", speed: 300, running: false,
  set: (p) => set(p),
}));
/** Port health 0..100 → band label (a word, never colour alone). */
export const healthBand = (h: number) => (h >= 75 ? { label: "Flowing", tone: "good" as const } : h >= 50 ? { label: "Strained", tone: "warn" as const } : { label: "Congested", tone: "risk" as const });
