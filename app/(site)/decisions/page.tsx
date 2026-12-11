import type { Metadata } from "next";
import { Suspense } from "react";
import { DecisionsPage } from "@/components/conductor/DecisionsPage";
export const metadata: Metadata = { title: "Decisions" };
export default function Page() { return <Suspense fallback={null}><DecisionsPage /></Suspense>; }
