import type { Metadata } from "next";
import { Suspense } from "react";
import { TwinPage } from "@/components/twin/TwinPage";
export const metadata: Metadata = { title: "Live twin" };
export default function Page() { return <Suspense fallback={null}><TwinPage /></Suspense>; }
