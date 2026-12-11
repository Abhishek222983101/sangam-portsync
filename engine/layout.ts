import layoutJson from "../data/layout/port-layout.json";
import type { YardBlock } from "./types";

export interface LayoutBerth { id: string; x: number; y: number; lengthM: number; maxDraftM: number; status: "vacant" | "maintenance" }
export interface LayoutCrane { id: string; homeBerth: string; x: number }
export interface PortLayout {
  width: number; height: number;
  water: { x: number; y: number; w: number; h: number };
  approachLane: { x1: number; y1: number; x2: number; y2: number };
  anchorage: { x: number; y: number; w: number; h: number };
  quay: { y: number; x1: number; x2: number };
  berths: LayoutBerth[];
  cranes: LayoutCrane[];
  yard: (Pick<YardBlock, "id" | "kind" | "capacity" | "x" | "y" | "w" | "h">)[];
  gate: { x: number; y: number };
  rail: { x: number; y: number; w: number; h: number };
  cfs: { x: number; y: number; w: number; h: number };
  lanes: { quayY: number; rows: number[]; depot: { x: number; y: number } };
  travelBerthToBlock: Record<string, Record<string, number>>;
  travelBlockToRail: Record<string, number>;
  travelBlockToGate: Record<string, number>;
}
export const layout = layoutJson as unknown as PortLayout;

export const blockCentre = (id: string) => {
  const b = layout.yard.find((y) => y.id === id)!;
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
};
export const manhattan = (x1: number, y1: number, x2: number, y2: number) => Math.abs(x1 - x2) + Math.abs(y1 - y2);
/** Metres from a quay x (crane position) to the block centre along the lane graph. */
export const quayToBlock = (x: number, blockId: string) => {
  const c = blockCentre(blockId);
  return Math.abs(x - c.x) + Math.abs(c.y - layout.lanes.quayY) + 20;
};
