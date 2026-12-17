import { alertsUrl, logsUrl } from "./urlFilters";

describe("links to filtered screens", () => {
  it("builds links to the alerts screen", () => {
    expect(alertsUrl()).toBe("/alertes");
    expect(alertsUrl({ statuses: ["new"] })).toBe("/alertes?status=new");
    expect(alertsUrl({ severity: "critical" })).toBe(
      "/alertes?severity=critical",
    );
  });

  it("builds links to the logs screen", () => {
    expect(logsUrl()).toBe("/logs");
    expect(logsUrl({ q: "source:mail-gw", period: "24h" })).toBe(
      "/logs?q=source%3Amail-gw&period=24h",
    );
  });
});
