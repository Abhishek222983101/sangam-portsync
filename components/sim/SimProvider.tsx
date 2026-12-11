"use client";
import { useEffect } from "react";
import { startSim } from "@/lib/sim";

/** Starts the one simulation worker for the whole site (mounted in the (site) layout, so page changes never reset the port). */
export function SimProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => { startSim(); }, []);
  return <>{children}</>;
}
