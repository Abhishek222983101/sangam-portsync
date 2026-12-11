/** The judge tour = the booklet's flow. Each stop names one page state and one sentence of what to look at. `s` is the stop number in the URL. */
export const TOUR = [
  { href: "/twin?s=1", label: "Ship arrives", look: "Press Run the day. Ships appear on approach; the strip below shows priority, moves and ETA." },
  { href: "/decisions?kind=berth&s=2", label: "Dock allocation", look: "The latest berth decision in five panels. See which berths were rejected, and why." },
  { href: "/decisions?kind=crane&s=3", label: "Crane assignment", look: "Cranes are split by remaining moves. One is lent across; none may cross another." },
  { href: "/decisions?kind=truck_batch&s=4", label: "Vehicle allocation", look: "Trucks are matched to jobs together, not one at a time. Open the options panel." },
  { href: "/decisions?kind=truck_batch&s=5", label: "Driver assignment", look: "Duty hours, fuel reserve and hazmat endorsement are hard guardrails. Read panel 4." },
  { href: "/ops?tab=yard&s=6", label: "Warehouse and yard", look: "Yard blocks with the 80, 85 and 90 percent marks. Reefer and hazardous zones are separate." },
  { href: "/ops?tab=yard&s=7#rakes", label: "Rail and road dispatch", look: "Rake cards show fill, cut-off and risk. This is where a late crane becomes a missed train." },
] as const;
export const TOUR_KEY = "sangam.tour";
export const STEP_DONE = "sangam:step-done";
