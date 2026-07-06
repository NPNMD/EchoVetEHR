export type BoundaryStatus = {
  title: string;
  status: "pending" | "clean" | "blocked";
  description: string;
  detail: string;
};

export type WhiteboardLane = {
  id: "checked-in" | "roomed" | "with-doctor" | "checkout";
  label: string;
  count: number | null;
  tone: "blue" | "amber" | "violet" | "green";
  summary: string;
};

export type ComplianceItem = {
  label: string;
  status: "ready" | "pending" | "blocked";
  description: string;
  owner: "state-overlay" | "openvpm" | "echovet";
};

export type PhaseItem = {
  phase: string;
  work: string;
  status: "not-started" | "in-progress" | "done";
  percent: number;
};

export type RoleCard = {
  role: string;
  label: string;
  focus: string;
  href: string;
  accent: "teal" | "gold" | "blue" | "rose" | "slate";
};

export const boundaryStatus: BoundaryStatus = {
  title: "OpenVPM stock boundary",
  status: "clean",
  description: "Stock checkout, no OpenVPM core modifications.",
  detail: "EchoVetEHR value lives in separate services: compliance overlays, AI audit, hosting, migration, support, and analytics.",
};

export const whiteboardLanes: WhiteboardLane[] = [
  {
    id: "checked-in",
    label: "Checked In",
    count: null,
    tone: "blue",
    summary: "No public OpenVPM v1 appointment read endpoint mapped yet.",
  },
  {
    id: "roomed",
    label: "Roomed",
    count: null,
    tone: "amber",
    summary: "No public OpenVPM v1 appointment read endpoint mapped yet.",
  },
  {
    id: "with-doctor",
    label: "With Doctor",
    count: null,
    tone: "violet",
    summary: "No public OpenVPM v1 appointment read endpoint mapped yet.",
  },
  {
    id: "checkout",
    label: "Checkout",
    count: null,
    tone: "green",
    summary: "No public OpenVPM v1 appointment read endpoint mapped yet.",
  },
];

export const complianceWatchlist: ComplianceItem[] = [
  {
    label: "VCPR gate",
    status: "blocked",
    description: "Prescribing and refills stay blocked until jurisdiction and VCPR metadata are configured.",
    owner: "state-overlay",
  },
  {
    label: "Controlled-substance log",
    status: "pending",
    description: "Dispense, administer, waste, count, and correction events require append-only audit entries.",
    owner: "echovet",
  },
  {
    label: "Record release overlay",
    status: "pending",
    description: "Client record-copy workflows depend on state retention and release rules.",
    owner: "state-overlay",
  },
  {
    label: "AI write review",
    status: "ready",
    description: "AI drafts require explicit staff acceptance before any medical-record write.",
    owner: "echovet",
  },
];

export const phaseProgress: PhaseItem[] = [
  {
    phase: "0",
    work: "Run stock OpenVPM and prove the EchoVet boundary",
    status: "in-progress",
    percent: 35,
  },
  {
    phase: "1",
    work: "Client and patient command center",
    status: "not-started",
    percent: 0,
  },
  {
    phase: "2",
    work: "Schedule, whiteboard, and clinic flow",
    status: "not-started",
    percent: 0,
  },
  {
    phase: "C",
    work: "State overlays for VCPR, records, and controlled substances",
    status: "not-started",
    percent: 0,
  },
];

export const roleCards: RoleCard[] = [
  {
    role: "front_desk",
    label: "Front Desk",
    focus: "Schedule, client check-in, estimates, checkout",
    href: "/front-desk",
    accent: "teal",
  },
  {
    role: "technician",
    label: "Technician",
    focus: "Rooming, weight, vaccines, lab tasks, inventory pulls",
    href: "/technician",
    accent: "gold",
  },
  {
    role: "veterinarian",
    label: "Veterinarian",
    focus: "SOAP, diagnosis, VCPR, prescriptions, care plan",
    href: "/veterinarian",
    accent: "blue",
  },
  {
    role: "manager",
    label: "Practice Manager",
    focus: "Revenue, inventory, compliance, staff operations",
    href: "/manager",
    accent: "slate",
  },
];
