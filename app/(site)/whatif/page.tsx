import type { Metadata } from "next";
import { WhatIfPage } from "@/components/whatif/WhatIfPage";
export const metadata: Metadata = { title: "What-if lab" };
export default function Page() { return <WhatIfPage />; }
