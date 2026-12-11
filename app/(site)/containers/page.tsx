import type { Metadata } from "next";
import { ContainersPage } from "@/components/containers/ContainersPage";
export const metadata: Metadata = { title: "Containers" };
export default function Page() { return <ContainersPage />; }
