import { describe, expect, it } from "vitest";
import {
  boundaryStatus,
  complianceWatchlist,
  phaseProgress,
  whiteboardLanes,
} from "./dashboardData";

describe("EchoVet dashboard data", () => {
  it("reports stock OpenVPM as the integration boundary", () => {
    expect(boundaryStatus.title).toBe("OpenVPM stock boundary");
    expect(boundaryStatus.status).toBe("clean");
    expect(boundaryStatus.description).toContain("no OpenVPM core modifications");
  });

  it("models the core veterinary whiteboard lanes without fake counts", () => {
    expect(whiteboardLanes.map((lane) => lane.id)).toEqual([
      "checked-in",
      "roomed",
      "with-doctor",
      "checkout",
    ]);
    expect(whiteboardLanes.every((lane) => lane.count === null)).toBe(true);
  });

  it("surfaces VCPR and controlled-substance risk before prescribing work", () => {
    const labels = complianceWatchlist.map((item) => item.label);

    expect(labels).toContain("VCPR gate");
    expect(labels).toContain("Controlled-substance log");
  });

  it("keeps OpenVPM modification work out of the phase plan", () => {
    expect(phaseProgress.every((phase) => !phase.work.toLowerCase().includes("modify openvpm"))).toBe(true);
  });
});
