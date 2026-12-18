/** Overview KPIs, timeline and severity breakdown. */
import { delay, http, HttpResponse } from "msw";
import type { Overview, TimeRange } from "@/api/types";
import { isOpenAlert } from "@/domain/alerts";
import { SEVERITIES } from "@/domain/severity";
import { db, HOUR, MINUTE } from "../db";
import { createRandom } from "../random";
import { countBy, route } from "./utils";

function buildOverview(range: TimeRange): Overview {
  const now = Date.now();
  const r = createRandom(range === "24h" ? 11 : 17); // same data on every refresh
  const step = range === "24h" ? 30 * MINUTE : 6 * HOUR;
  const bucketCount = range === "24h" ? 48 : 28;
  const end = Math.floor(now / step) * step;
  const spikes =
    range === "24h" ? [bucketCount - 14, bucketCount - 31] : [bucketCount - 5];

  const timeline = Array.from({ length: bucketCount }, (_, index) => {
    const time = end - (bucketCount - 1 - index) * step;
    const hour = new Date(time).getHours();
    const daily = 0.8 + 0.3 * Math.sin(((hour - 8) / 24) * 2 * Math.PI);
    const events = Math.round(
      (range === "24h" ? 51_700 : 620_000) * daily * (0.92 + r.next() * 0.16),
    );
    const baseAnomalies = (range === "24h" ? 24 : 290) * (0.7 + r.next() * 0.6);
    const anomalies = Math.round(
      spikes.includes(index) ? baseAnomalies * 4.5 : baseAnomalies,
    );
    return { time: new Date(time).toISOString(), events, anomalies };
  });

  const sum = (key: "events" | "anomalies") =>
    timeline.reduce((total, point) => total + point[key], 0);
  const tail = (key: "events" | "anomalies") =>
    timeline.slice(-12).map((point) => point[key]);

  const open = db.alerts.filter(isOpenAlert);
  const bySeverity = countBy(open, SEVERITIES, (alert) => alert.severity);
  const openTrend = Array.from({ length: 11 }, (_, index) =>
    Math.max(0, open.length - 11 + index + r.int(-3, 3)),
  );

  const enabled = db.sources.filter((source) => source.status !== "disabled");
  return {
    range,
    events: {
      value: sum("events"),
      deltaPct: range === "24h" ? 12.4 : 4.2,
      trend: tail("events"),
    },
    anomalies: {
      value: sum("anomalies"),
      deltaPct: range === "24h" ? 8.1 : -3.5,
      trend: tail("anomalies"),
    },
    openAlerts: {
      value: open.length,
      bySeverity,
      trend: [...openTrend, open.length],
    },
    sources: {
      connected: db.sources.filter((source) => source.status === "connected")
        .length,
      total: db.sources.length,
      error: db.sources.filter((source) => source.status === "error").length,
      disabled: db.sources.length - enabled.length,
      trend: Array.from({ length: 24 }, (_, index) =>
        db.sources.reduce(
          (total, source) => total + (source.throughput[index] ?? 0),
          0,
        ),
      ),
    },
    timeline,
  };
}

export const overviewHandlers = [
  http.get(route("/overview"), async ({ request }) => {
    await delay();
    const range =
      new URL(request.url).searchParams.get("range") === "7d" ? "7d" : "24h";
    return HttpResponse.json(buildOverview(range));
  }),
];
