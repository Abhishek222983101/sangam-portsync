import type { Metadata } from "next";
import { BerthsPage } from "@/components/berths/BerthsPage";
export const metadata: Metadata = { title: "Berths" };
export default function Page() { return <BerthsPage />; }
