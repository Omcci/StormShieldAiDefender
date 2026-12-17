/**
 * In-memory state of the mock API, generated from the seeds in fixtures.ts.
 * Handlers read and mutate `db`; tests call `resetDb()` between cases.
 */
import type {
  AiModel,
  Alert,
  AlertStatus,
  Analyst,
  LogEntry,
  LogLevel,
  ModelHistory,
  Severity,
  Source,
  TrainingPoint,
} from "@/api/types";
import {
  ALERT_TYPES_BY_SOURCE,
  ANALYSTS,
  LOG_TEMPLATES,
  MODEL_SEEDS,
  SOURCE_SEEDS,
  fillTemplate,
  type ModelSeed,
} from "./fixtures";
import { createRandom, type Random } from "./random";

const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const iso = (time: number) => new Date(time).toISOString();
const isoDay = (time: number) => iso(time).slice(0, 10);
const round3 = (value: number) => Math.round(value * 1000) / 1000;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export interface MockDb {
  random: Random;
  analysts: Analyst[];
  sources: Source[];
  /** Nominal throughput per source id (used when a source is re-enabled). */
  nominalEps: Record<string, number>;
  /** Sources whose connection stays broken even when re-enabled. */
  brokenSources: Set<string>;
  alerts: Alert[];
  /** Newest first. */
  logs: LogEntry[];
  lastLogAt: number;
  nextLogId: number;
  models: AiModel[];
  histories: Record<string, StoredHistory>;
}

/* ---------- sources ---------- */

function createSources(r: Random, now: number): Source[] {
  return SOURCE_SEEDS.map((seed) => {
    const status = seed.status ?? "connected";
    const throughput = Array.from({ length: 24 }, (_, index) => {
      if (status === "disabled") return 0;
      if (status === "error" && index >= 20) return 0;
      return Math.round(seed.eventsPerSecond * (0.85 + r.next() * 0.3));
    });
    return {
      id: seed.id,
      name: seed.name,
      kind: seed.kind,
      transport: seed.transport,
      status,
      eventsPerSecond: status === "connected" ? seed.eventsPerSecond : 0,
      throughput,
      lastEventAt:
        status === "disabled"
          ? null
          : iso(
              now - (status === "error" ? 12 * MINUTE : r.int(1, 6) * SECOND),
            ),
      statusDetail: seed.statusDetail ?? null,
    };
  });
}

/* ---------- alerts ---------- */

const OPEN_ALERTS: Record<Severity, number> = {
  critical: 7,
  high: 15,
  medium: 23,
  low: 19,
};
const CLOSED_SEVERITIES: Severity[] = [
  "critical",
  "high",
  "high",
  "medium",
  "medium",
  "medium",
  "low",
  "low",
  "low",
];

function createAlerts(
  r: Random,
  now: number,
  analysts: Analyst[],
  sources: Source[],
): Alert[] {
  const sourceEntries = Object.entries(ALERT_TYPES_BY_SOURCE);
  const alerts: Omit<Alert, "id">[] = [];

  const add = (severity: Severity, status: AlertStatus, maxAge: number) => {
    const [sourceId, types] = r.pick(sourceEntries);
    alerts.push({
      timestamp: iso(now - r.int(20 * SECOND, maxAge)),
      sourceId,
      sourceName:
        sources.find((source) => source.id === sourceId)?.name ?? sourceId,
      type: r.pick(types),
      severity,
      status,
      assignee: status === "new" ? null : r.pick(analysts),
    });
  };

  for (const [severity, count] of Object.entries(OPEN_ALERTS) as [
    Severity,
    number,
  ][]) {
    for (let i = 0; i < count; i += 1) {
      add(severity, r.chance(0.35) ? "new" : "in_progress", DAY);
    }
  }
  for (let i = 0; i < 120; i += 1) {
    add(
      r.pick(CLOSED_SEVERITIES),
      r.chance(0.88) ? "resolved" : "false_positive",
      3 * DAY,
    );
  }

  // Newest first, ids increasing with time.
  return alerts
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .map((alert, index) => ({ ...alert, id: `ALR-${2600 - index}` }));
}

/* ---------- logs ---------- */

function pickLevel(r: Random): LogLevel {
  const roll = r.next();
  if (roll < 0.02) return "critical";
  if (roll < 0.12) return "error";
  if (roll < 0.3) return "warning";
  if (roll < 0.85) return "info";
  return "debug";
}

function createLog(
  db: Pick<MockDb, "random" | "sources" | "nextLogId">,
  time: number,
  sourceId?: string,
  level?: LogLevel,
): LogEntry {
  const r = db.random;
  const source = sourceId
    ? db.sources.find((candidate) => candidate.id === sourceId)
    : r.pick(db.sources.filter((candidate) => candidate.status !== "disabled"));
  const kind = source?.kind ?? "firewall";
  const actualLevel = level ?? pickLevel(r);
  const templates = LOG_TEMPLATES[kind]?.[actualLevel] ?? ["Événement {hex}"];
  return {
    id: `log-${db.nextLogId++}`,
    timestamp: iso(time),
    sourceId: source?.id ?? "fw-perim-01",
    level: actualLevel,
    message: fillTemplate(r.pick(templates), r),
  };
}

function createLogs(db: MockDb, now: number): LogEntry[] {
  const r = db.random;
  const logs: LogEntry[] = [];
  const windows: [count: number, from: number, span: number][] = [
    [1400, 0, HOUR],
    [1200, HOUR, 23 * HOUR],
    [900, DAY, 6 * DAY],
  ];
  for (const [count, from, span] of windows) {
    for (let i = 0; i < count; i += 1) {
      logs.push(createLog(db, now - from - r.next() * span));
    }
  }
  // Two bursts of firewall denials: the spikes of the volume histogram.
  for (const minutesAgo of [18, 43]) {
    for (let i = 0; i < 90; i += 1) {
      logs.push(
        createLog(
          db,
          now - minutesAgo * MINUTE - r.next() * MINUTE,
          "fw-perim-01",
          "error",
        ),
      );
    }
  }
  // The mail gateway stopped sending 12 minutes ago.
  const mailCutoff = now - 12 * MINUTE;
  return logs
    .filter(
      (log) =>
        log.sourceId !== "mail-gw" || Date.parse(log.timestamp) < mailCutoff,
    )
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/** Simulates live ingestion: adds the lines "received" since the last call. */
export function appendLiveLogs(now: number): void {
  const elapsed = now - db.lastLogAt;
  const count = Math.min(200, Math.floor(elapsed / (2.5 * SECOND)));
  if (count === 0) return;
  const fresh = Array.from({ length: count }, () =>
    createLog(db, db.lastLogAt + db.random.next() * elapsed),
  ).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  db.logs.unshift(...fresh);
  db.lastLogAt = now;
}

/* ---------- models ---------- */

/** A year of history per model; the API serves the requested range of it. */
type StoredHistory = Pick<ModelHistory, "points" | "releases">;

function createHistory(r: Random, seed: ModelSeed, now: number): StoredHistory {
  const points: TrainingPoint[] = [];
  for (let daysAgo = 364; daysAgo >= 0; daysAgo -= 1) {
    // Each later release improved the scores; a drifting model degrades
    // steadily since its last release.
    const laterReleases = seed.releases.filter(
      (release) => release.daysAgo < daysAgo,
    ).length;
    const drift = seed.status === "drift" ? Math.min(daysAgo, 18) * 0.004 : 0;
    const level = (metric: number) =>
      clamp(
        metric - laterReleases * 0.035 + drift + (r.next() - 0.5) * 0.012,
        0.5,
        0.99,
      );
    const precision = level(seed.metrics.precision);
    const recall = level(seed.metrics.recall);
    points.push({
      date: isoDay(now - daysAgo * DAY),
      precision: round3(precision),
      recall: round3(recall),
      f1: round3((2 * precision * recall) / (precision + recall)),
    });
  }
  // Today's point is the model's reported score.
  points[points.length - 1] = { date: isoDay(now), ...seed.metrics };
  return {
    points,
    releases: seed.releases.map((release) => ({
      date: isoDay(now - release.daysAgo * DAY),
      version: release.version,
    })),
  };
}

function createModels(now: number): AiModel[] {
  return MODEL_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    version: seed.version,
    algorithm: seed.algorithm,
    status: seed.status,
    metrics: { ...seed.metrics },
    driftThreshold: 0.8,
    lastTrainedAt: iso(now - seed.lastTrainedDaysAgo * DAY),
    training: seed.training ? { ...seed.training } : null,
  }));
}

/** Advances running trainings by one step (called on each model poll). */
export function advanceTrainings(now: number): void {
  for (const model of db.models) {
    if (!model.training) continue;
    model.training.epoch = Math.min(
      model.training.totalEpochs,
      model.training.epoch + db.random.int(1, 3),
    );
    if (model.training.epoch < model.training.totalEpochs) continue;

    const [major, minor] = model.version
      .replace("v", "")
      .split(".")
      .map(Number);
    model.version = `v${major}.${(minor ?? 0) + 1}`;
    model.metrics = {
      precision: round3(
        Math.min(0.98, Math.max(model.metrics.precision, 0.86) + 0.02),
      ),
      recall: round3(
        Math.min(0.98, Math.max(model.metrics.recall, 0.84) + 0.02),
      ),
      f1: 0,
    };
    model.metrics.f1 = round3(
      (2 * model.metrics.precision * model.metrics.recall) /
        (model.metrics.precision + model.metrics.recall),
    );
    model.status = "production";
    model.training = null;
    model.lastTrainedAt = iso(now);

    const history = db.histories[model.id];
    if (history) {
      history.points[history.points.length - 1] = {
        date: isoDay(now),
        ...model.metrics,
      };
      history.releases.push({ date: isoDay(now), version: model.version });
    }
  }
}

/* ---------- database ---------- */

function createDb(now = Date.now()): MockDb {
  const random = createRandom(20261215);
  const analysts = ANALYSTS.map((analyst) => ({ ...analyst }));
  const sources = createSources(random, now);
  const db: MockDb = {
    random,
    analysts,
    sources,
    nominalEps: Object.fromEntries(
      SOURCE_SEEDS.map((seed) => [seed.id, seed.eventsPerSecond]),
    ),
    brokenSources: new Set(
      SOURCE_SEEDS.filter((seed) => seed.status === "error").map(
        (seed) => seed.id,
      ),
    ),
    alerts: createAlerts(random, now, analysts, sources),
    logs: [],
    lastLogAt: now,
    nextLogId: 1,
    models: createModels(now),
    histories: Object.fromEntries(
      MODEL_SEEDS.map((seed) => [seed.id, createHistory(random, seed, now)]),
    ),
  };
  db.logs = createLogs(db, now);
  return db;
}

export let db: MockDb = createDb();

export function resetDb(): void {
  db = createDb();
}
