/** Log search (free text, source:…, niveau:…), histogram and source counts. */
import { delay, http, HttpResponse } from "msw";
import type {
  LogEntry,
  LogList,
  LogPeriod,
  LogVolumeBucket,
} from "@/api/types";
import { isLogLevel, isLogPeriod } from "@/domain/logs";
import { appendLiveLogs, DAY, db, HOUR, MINUTE } from "../db";
import { normalize } from "@/utils/text";
import { intParam, paginate, route } from "./utils";

const LEVEL_ALIASES: Record<string, string> = {
  critique: "critical",
  erreur: "error",
  avert: "warning",
  avertissement: "warning",
};

function compileLogQuery(q: string | null): (log: LogEntry) => boolean {
  if (!q?.trim()) return () => true;
  const tests: ((log: LogEntry) => boolean)[] = [];
  for (const match of q.matchAll(
    /(\w+):"([^"]*)"|(\w+):(\S+)|"([^"]*)"|(\S+)/g,
  )) {
    const field = (match[1] ?? match[3])?.toLowerCase();
    const value = normalize(match[2] ?? match[4] ?? match[5] ?? match[6] ?? "");
    if (!value || (!field && ["and", "et"].includes(value))) continue;
    if (field === "source") {
      tests.push((log) => normalize(log.sourceId).includes(value));
    } else if (field === "niveau" || field === "level") {
      const level = LEVEL_ALIASES[value] ?? value;
      tests.push((log) => log.level === level);
    } else {
      const term = field ? `${field}:${value}` : value;
      tests.push((log) =>
        normalize(`${log.sourceId} ${log.message}`).includes(term),
      );
    }
  }
  return (log) => tests.every((test) => test(log));
}

const PERIOD_MS: Record<LogPeriod, number> = {
  "15m": 15 * MINUTE,
  "1h": HOUR,
  "24h": DAY,
  "7d": 7 * DAY,
};

function buildHistogram(
  logs: LogEntry[],
  from: number,
  to: number,
): LogVolumeBucket[] {
  const bucketCount = 40;
  const size = (to - from) / bucketCount;
  const counts = new Array<number>(bucketCount).fill(0);
  for (const log of logs) {
    const index = Math.floor((Date.parse(log.timestamp) - from) / size);
    if (index >= 0 && index < bucketCount)
      counts[index] = (counts[index] ?? 0) + 1;
  }
  const mean = counts.reduce((sum, count) => sum + count, 0) / bucketCount;
  const std = Math.sqrt(
    counts.reduce((sum, count) => sum + (count - mean) ** 2, 0) / bucketCount,
  );
  return counts.map((count, index) => ({
    time: new Date(from + index * size).toISOString(),
    count,
    anomalous: count > 5 && count > mean + 2 * std,
  }));
}

export const logsHandlers = [
  http.get(route("/logs"), async ({ request }) => {
    await delay();
    const now = Date.now();
    appendLiveLogs(now);

    const params = new URL(request.url).searchParams;
    const periodParam = params.get("period");
    const period: LogPeriod = isLogPeriod(periodParam) ? periodParam : "1h";
    const levels = params.getAll("level").filter(isLogLevel);
    const sourceIds = params.getAll("sourceId");
    const page = intParam(params.get("page"), 1, 1, 100_000);
    const pageSize = intParam(params.get("pageSize"), 50, 1, 5000);
    const matchesQuery = compileLogQuery(params.get("q"));
    const from = now - PERIOD_MS[period];

    const matching = db.logs.filter(
      (log) =>
        Date.parse(log.timestamp) >= from &&
        (!levels.length || levels.includes(log.level)) &&
        matchesQuery(log),
    );
    const filtered = sourceIds.length
      ? matching.filter((log) => sourceIds.includes(log.sourceId))
      : matching;

    const perSource = new Map<string, number>();
    for (const log of matching)
      perSource.set(log.sourceId, (perSource.get(log.sourceId) ?? 0) + 1);

    const body: LogList = {
      ...paginate(filtered, page, pageSize),
      period,
      histogram: buildHistogram(filtered, from, now),
      sourceCounts: db.sources
        .map((source) => ({
          sourceId: source.id,
          name: source.name,
          count: perSource.get(source.id) ?? 0,
        }))
        .filter((entry) => entry.count > 0)
        .sort((a, b) => b.count - a.count),
    };
    return HttpResponse.json(body);
  }),
];
