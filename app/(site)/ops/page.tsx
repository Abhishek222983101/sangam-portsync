import type { Metadata } from "next";
import { Suspense } from "react";
import { OpsPage } from "@/components/ops/OpsPage";
export const metadata: Metadata = { title: "Operations" };
export default function Page() { return <Suspense fallback={null}><OpsPage /></Suspense>; }
