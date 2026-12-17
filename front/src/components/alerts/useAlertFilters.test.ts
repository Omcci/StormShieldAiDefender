import { OPEN_STATUSES } from "@/domain/alerts";
import {
  alertsUrl,
  parseAlertFilters,
  serializeAlertFilters,
} from "./useAlertFilters";

const parse = (search: string) =>
  parseAlertFilters(new URLSearchParams(search));

describe("alert filters in the URL", () => {
  it("defaults to open alerts, newest first", () => {
    expect(parse("")).toEqual({
      severity: undefined,
      statuses: [...OPEN_STATUSES],
      sourceId: undefined,
      type: undefined,
      assignee: undefined,
      sort: "-timestamp",
      page: 1,
    });
    expect(serializeAlertFilters(parse("")).toString()).toBe("");
  });

  it("distinguishes 'every status' from the default", () => {
    const all = parse("status=");
    expect(all.statuses).toEqual([]);
    expect(serializeAlertFilters(all).toString()).toBe("status=");
  });

  it("ignores invalid values", () => {
    const filters = parse("severity=urgent&status=done&sort=name&page=-3");
    expect(filters.severity).toBeUndefined();
    expect(filters.statuses).toEqual([]);
    expect(filters.sort).toBe("-timestamp");
    expect(filters.page).toBe(1);
  });

  it("round-trips", () => {
    const search =
      "severity=critical&status=resolved&source=vpn-gw&assignee=me&sort=severity&page=3";
    expect(serializeAlertFilters(parse(search)).toString()).toBe(search);
  });

  it("builds links to a filtered alerts screen", () => {
    expect(alertsUrl()).toBe("/alertes");
    expect(alertsUrl({ statuses: ["new"] })).toBe("/alertes?status=new");
    expect(alertsUrl({ severity: "critical" })).toBe(
      "/alertes?severity=critical",
    );
  });
});
