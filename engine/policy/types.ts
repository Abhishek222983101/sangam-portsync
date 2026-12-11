import type { Policy, WhatIf } from "../types";
import type { SimContainer, SimCrane, SimRake, SimShip, SimTruck, World } from "../world";

export interface PolicyImpl {
  name: Policy;
  /** baseline reacts to events; conductor plans on the 15 s batch tick. */
  reactive: boolean;
  allocateBerths(w: World): void;
  onBerthReady(w: World, ship: SimShip): void;
  splitCranes(w: World): void;
  assignTrucks(w: World): void;
  pickContainer(w: World, ship: SimShip, c: SimCrane, tr: SimTruck): { id: string; swapS: number } | undefined;
  pickYardSlot(w: World, box: SimContainer, c: SimCrane): string;
  planDispatch(w: World, rake: SimRake): string | undefined;
  onDisruption(w: World, wi: WhatIf): void;
}
