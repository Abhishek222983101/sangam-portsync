"use client";

/* eslint-disable react-hooks/set-state-in-effect -- reads viewport width and the resolved font once after mount */
import { useEffect, useState } from "react";
import HalftoneWordmarkFooter from "./HalftoneWordmark";
import { Mark } from "./Mark";

const REPO = "https://github.com/Abhishek222983101/sangam-portsync";
const COLS = [
  { title: "Product", links: [{ href: "/twin", label: "Live twin" }, { href: "/decisions", label: "Decisions" }, { href: "/whatif", label: "What-if lab" }, { href: "/ops", label: "Operations" }, { href: "/containers", label: "Track a box" }] },
  { title: "Prove it", links: [{ href: "/proof", label: "Proof" }, { href: "/how", label: "How it works" }, { href: "/berths", label: "Berths" }, { href: "/twin?tour=1&s=1", label: "Judge tour" }] },
  { title: "Future scope", links: [{ href: "/vision", label: "Vision" }, { href: "/vision#modules", label: "Twelve modules" }, { href: "/vision#integrations", label: "Integrations" }, { href: "/vision#roadmap", label: "Roadmap" }] },
  { title: "Elsewhere", links: [{ href: REPO, label: "GitHub repo" }, { href: "https://pib.gov.in/PressReleasePage.aspx?PRID=2294245", label: "PIB: Vadhavan" }, { href: "https://sansad.in", label: "Lok Sabha" }] },
];

/** Canvas cannot resolve CSS variables, so the real font family is read once after mount. */
export function SiteFooter() {
  const [ff, setFf] = useState<string | null>(null);
  const [h, setH] = useState(700);
  useEffect(() => {
    const size = () => setH(window.innerWidth < 768 ? 900 : Math.round(360 + 0.26 * window.innerWidth));
    size();
    setFf(getComputedStyle(document.body).fontFamily);
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);
  if (!ff) return <div className="mt-auto" style={{ height: h }} aria-hidden />;
  return (
    <div className="mt-auto" style={{ ["--foreground" as string]: "#09090b" }}>
      <HalftoneWordmarkFooter
        wordmark="sangam"
        label="Sangam"
        meta="Every berth, crane and truck. One live plan."
        status={
          <span className="inline-flex items-center gap-2">
            <Mark className="size-4 text-[#1d3cff]" />
            Simulated port data. Decisions are recommendations; operators approve. NavUtkarsh × Leo Hackathon 2026, PS-02 PortSync.
          </span>
        }
        fontFamily={ff}
        monoFamily={ff}
        height={`${h}px`}
        crop={0}
        palette={{ background: "#f4f4f5", ink: "#1d3cff", warm: "#0b1a8f" }}
        columns={COLS.map((c) => ({ title: c.title, links: c.links.map((l) => ({ label: l.label, href: l.href })) }))}
      />
    </div>
  );
}
