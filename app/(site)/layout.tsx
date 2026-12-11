import { Suspense } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TourBar } from "@/components/guide/TourBar";
import { PageGuide } from "@/components/guide/PageGuide";
import { SimProvider } from "@/components/sim/SimProvider";

/* Every page shares one header, one footer and ONE running simulation (SimProvider), so moving between pages never resets the port. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SimProvider>
      <Suspense fallback={<div className="h-16" />}><SiteHeader /></Suspense>
      <main id="main">{children}</main>
      <SiteFooter />
      <Suspense fallback={null}><PageGuide /><TourBar /></Suspense>
    </SimProvider>
  );
}
