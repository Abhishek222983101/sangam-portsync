import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

/* Allo (Josh Puckett, 2026, SIL OFL 1.1): variable weight, roundness and optical size. */
const allo = localFont({ src: "./fonts/AlloVariable.woff2", variable: "--font-allo", weight: "100 900", display: "swap" });
const display = Instrument_Serif({ subsets: ["latin"], variable: "--font-display-face", display: "swap", weight: "400", style: ["normal", "italic"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "https://sangam-portsync.vercel.app"),
  title: { default: "Sangam: every berth, crane and truck. One live plan.", template: "%s · Sangam" },
  description: "Sangam is a live digital twin of a container port with a decision engine that plans berths, cranes, trucks, drivers and trains together, and proves each plan on a copy of the port first. NavUtkarsh 2026, PS-02 PortSync.",
  openGraph: { title: "Sangam", description: "Every berth, crane and truck. One live plan.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#fafafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${allo.variable} ${display.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
