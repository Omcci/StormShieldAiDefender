import { DEFAULT_LOG_PAGE_SIZE, DEFAULT_LOG_PERIOD } from "@/domain/logs";
import { logsUrl, parseLogFilters, serializeLogFilters } from "./useLogFilters";

const parse = (search: string) => parseLogFilters(new URLSearchParams(search));

describe("log filters in the URL", () => {
  it("defaults to the last hour, every source and level", () => {
    expect(parse("")).toEqual({
      q: "",
      sourceIds: [],
      levels: [],
      period: DEFAULT_LOG_PERIOD,
      page: 1,
      pageSize: DEFAULT_LOG_PAGE_SIZE,
    });
  });

  it("ignores invalid values", () => {
    const filters = parse("level=loud&period=1y&page=-3&size=7");
    expect(filters.levels).toEqual([]);
    expect(filters.period).toBe(DEFAULT_LOG_PERIOD);
    expect(filters.page).toBe(1);
    expect(filters.pageSize).toBe(DEFAULT_LOG_PAGE_SIZE);
  });

  it("round-trips, leaving defaults out of the URL", () => {
    const search =
      "q=vpn&source=a&source=b&level=error&period=24h&page=3&size=25";
    expect(serializeLogFilters(parse(search)).toString()).toBe(search);
    expect(serializeLogFilters(parse("")).toString()).toBe("");
  });

  it("builds links to a filtered logs screen", () => {
    expect(logsUrl()).toBe("/logs");
    expect(logsUrl({ q: "source:mail-gw", period: "24h" })).toBe(
      "/logs?q=source%3Amail-gw&period=24h",
    );
  });
});
