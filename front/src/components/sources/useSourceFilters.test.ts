import type { Source } from "@/api/types";
import { countSourcesByStatus, filterSources } from "./useSourceFilters";

const source = (overrides: Partial<Source>): Source => ({
  id: "fw-edge",
  name: "Pare-feu périmétrique",
  kind: "firewall",
  transport: "syslog",
  status: "connected",
  eventsPerSecond: 0,
  throughput: [],
  lastEventAt: null,
  statusDetail: null,
  ...overrides,
});

const sources = [
  source({}),
  source({
    id: "ad-dc01",
    name: "Active Directory",
    kind: "directory",
    transport: "agent",
    status: "error",
  }),
  source({
    id: "db-main",
    name: "Bases de données",
    kind: "database",
    transport: "api",
    status: "disabled",
  }),
];

const all = { status: "all", kind: undefined, search: "" } as const;
const names = (list: Source[]) => list.map((item) => item.name);

describe("filterSources", () => {
  it("searches name, id and transport label, ignoring case and accents", () => {
    expect(
      names(filterSources(sources, { ...all, search: "PERIMETRIQUE" })),
    ).toEqual(["Pare-feu périmétrique"]);
    expect(
      names(filterSources(sources, { ...all, search: " ad-dc " })),
    ).toEqual(["Active Directory"]);
    expect(names(filterSources(sources, { ...all, search: "syslog" }))).toEqual(
      ["Pare-feu périmétrique"],
    );
  });

  it("combines state, type and search", () => {
    expect(names(filterSources(sources, { ...all, status: "error" }))).toEqual([
      "Active Directory",
    ]);
    expect(
      names(
        filterSources(sources, { ...all, kind: "database", search: "bases" }),
      ),
    ).toEqual(["Bases de données"]);
    expect(
      filterSources(sources, { ...all, status: "connected", search: "bases" }),
    ).toEqual([]);
  });
});

describe("countSourcesByStatus", () => {
  it("counts each state and the total", () => {
    expect(countSourcesByStatus(sources)).toEqual({
      all: 3,
      connected: 1,
      error: 1,
      disabled: 1,
    });
  });
});
