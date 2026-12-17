/**
 * The REST contract the backend is expected to implement, shared by the API
 * layer, the UI and the mock API. Keep it in sync with the backend once it
 * exists.
 *
 * What the backend sends is described by schemas, and the TypeScript types are
 * derived from them, so the two cannot drift apart. The API client checks
 * every response against its schema (see client.ts): a response in the wrong
 * shape becomes an error in the card that asked for it, instead of a crash of
 * the whole page further down. What the frontend sends (queries, updates) only
 * needs types.
 *
 * zod/mini rather than full Zod: the same schemas, written with functions
 * instead of methods, so the bundle only gets the validators it uses.
 * Unknown fields are accepted and dropped, so the backend can add fields
 * without breaking the UI.
 */
import { z } from "zod/mini";

/* ---------- shared ---------- */

/**
 * ISO 8601 date-time string, e.g. "2026-12-15T14:32:07.412Z". UTC is expected,
 * but an explicit offset is accepted.
 */
const isoDateTime = z.iso.datetime({ offset: true });
export type IsoDateTime = z.infer<typeof isoDateTime>;

/**
 * A page of results; `page` is 1-based. The list types below have these
 * fields (usePageInRange relies on them, so the compiler checks it).
 */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * A value from a list the backend may extend (a new severity, a new kind of
 * source…). The known values make up the type, but any string passes: the UI
 * shows an unknown one as it is (see the get…Meta helpers in src/domain), so
 * a backend deployed ahead of the frontend never breaks a whole response.
 */
const openEnum = <T extends string>() =>
  z.custom<T>((value) => typeof value === "string");

/** Schema of a page of `item`, to extend with the list's own fields. */
const paginated = <T extends z.ZodMiniType>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
  });

export const analystSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type Analyst = z.infer<typeof analystSchema>;

export const userSchema = z.extend(analystSchema, {
  username: z.string(),
  role: z.string(),
});
export type User = z.infer<typeof userSchema>;

export interface LoginCredentials {
  username: string;
  password: string;
  /**
   * The "Rester connecté" (remember me) checkbox: asks for a persistent session
   * cookie instead of one that ends with the browser session.
   */
  remember: boolean;
}

/** POST /auth/login: the backend also sets an httpOnly session cookie. */
export const loginResponseSchema = z.object({ user: userSchema });

/* ---------- alerts ---------- */

export type Severity = "critical" | "high" | "medium" | "low";
const severity = openEnum<Severity>();
/** Counts of the known severities; any other is ignored. */
const severityCounts = z.object({
  critical: z.number(),
  high: z.number(),
  medium: z.number(),
  low: z.number(),
});
export type SeverityCounts = z.infer<typeof severityCounts>;

export type AlertStatus = "new" | "in_progress" | "resolved" | "false_positive";
const alertStatus = openEnum<AlertStatus>();

export const alertSchema = z.object({
  id: z.string(),
  timestamp: isoDateTime,
  sourceId: z.string(),
  sourceName: z.string(),
  type: z.string(),
  severity,
  status: alertStatus,
  assignee: z.nullable(analystSchema),
});
export type Alert = z.infer<typeof alertSchema>;

export type AlertSort = "-timestamp" | "timestamp" | "-severity" | "severity";

export interface AlertQuery {
  severity?: Severity;
  /** An empty array means every status. */
  statuses?: AlertStatus[];
  sourceId?: string;
  type?: string;
  /**
   * An analyst id, "unassigned" or "me". The backend resolves "me" from the
   * session, so the frontend never claims who the current user is.
   */
  assigneeId?: string;
  sort?: AlertSort;
  page: number;
  pageSize: number;
}

export const alertListSchema = z.extend(paginated(alertSchema), {
  /**
   * Count per severity for the current filters, ignoring the severity filter
   * itself.
   */
  severityCounts,
  /**
   * Count per status for the current filters, ignoring the status filter
   * itself.
   */
  statusCounts: z.object({
    new: z.number(),
    in_progress: z.number(),
    resolved: z.number(),
    false_positive: z.number(),
  }),
});
export type AlertList = z.infer<typeof alertListSchema>;

export interface AlertUpdate {
  ids: string[];
  status?: AlertStatus;
  /**
   * An analyst id, "me" (the session's user, resolved by the backend), or null
   * to unassign.
   */
  assigneeId?: string | null;
}

/* ---------- overview ---------- */

const timeRange = z.enum(["24h", "7d"]);
export type TimeRange = z.infer<typeof timeRange>;

const trendMetric = z.object({
  value: z.number(),
  /** Change from the previous period, in percent (12.4 is shown as +12,4 %). */
  deltaPct: z.number(),
  trend: z.array(z.number()),
});
export type TrendMetric = z.infer<typeof trendMetric>;

const timelinePoint = z.object({
  time: isoDateTime,
  events: z.number(),
  anomalies: z.number(),
});
export type TimelinePoint = z.infer<typeof timelinePoint>;

export const overviewSchema = z.object({
  range: timeRange,
  events: trendMetric,
  anomalies: trendMetric,
  openAlerts: z.object({
    value: z.number(),
    bySeverity: severityCounts,
    trend: z.array(z.number()),
  }),
  sources: z.object({
    connected: z.number(),
    total: z.number(),
    error: z.number(),
    disabled: z.number(),
    trend: z.array(z.number()),
  }),
  timeline: z.array(timelinePoint),
});
export type Overview = z.infer<typeof overviewSchema>;

/* ---------- logs ---------- */

export type LogLevel = "critical" | "error" | "warning" | "info" | "debug";
const logLevel = openEnum<LogLevel>();
const logPeriod = z.enum(["15m", "1h", "24h", "7d"]);
export type LogPeriod = z.infer<typeof logPeriod>;

const logEntry = z.object({
  id: z.string(),
  timestamp: isoDateTime,
  sourceId: z.string(),
  level: logLevel,
  message: z.string(),
});
export type LogEntry = z.infer<typeof logEntry>;

export interface LogQuery {
  q?: string;
  sourceIds?: string[];
  levels?: LogLevel[];
  period: LogPeriod;
  page: number;
  pageSize: number;
}

const logVolumeBucket = z.object({
  time: isoDateTime,
  count: z.number(),
  /** Bucket flagged as an abnormal spike by the detection pipeline. */
  anomalous: z.boolean(),
});
export type LogVolumeBucket = z.infer<typeof logVolumeBucket>;

export const logListSchema = z.extend(paginated(logEntry), {
  /**
   * The period these results cover, echoed from the request so labels always
   * describe the data on screen.
   */
  period: logPeriod,
  histogram: z.array(logVolumeBucket),
  /**
   * Matches per source for the current filters, ignoring the source filter
   * itself. Sources with no match may be left out; the UI still lists the
   * selected ones.
   */
  sourceCounts: z.array(
    z.object({ sourceId: z.string(), name: z.string(), count: z.number() }),
  ),
});
export type LogList = z.infer<typeof logListSchema>;

/* ---------- AI models ---------- */

export type ModelStatus = "production" | "drift" | "training";
const modelStatus = openEnum<ModelStatus>();
const historyRange = z.enum(["30d", "90d", "1y"]);
export type HistoryRange = z.infer<typeof historyRange>;

const modelMetrics = z.object({
  precision: z.number(),
  recall: z.number(),
  f1: z.number(),
});
export type ModelMetrics = z.infer<typeof modelMetrics>;

export const aiModelSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  algorithm: z.string(),
  status: modelStatus,
  metrics: modelMetrics,
  /** Minimum acceptable score; below it the model is flagged as drifting. */
  driftThreshold: z.number(),
  lastTrainedAt: z.nullable(isoDateTime),
  training: z.nullable(
    z.object({ epoch: z.number(), totalEpochs: z.number() }),
  ),
});
export type AiModel = z.infer<typeof aiModelSchema>;

const trainingPoint = z.extend(modelMetrics, {
  /** Day of the measure, YYYY-MM-DD. */
  date: z.iso.date(),
});
export type TrainingPoint = z.infer<typeof trainingPoint>;

export const modelHistorySchema = z.object({
  /**
   * Model and range echoed from the request, so labels always describe the data
   * on screen.
   */
  modelId: z.string(),
  range: historyRange,
  points: z.array(trainingPoint),
  releases: z.array(z.object({ date: z.iso.date(), version: z.string() })),
});
export type ModelHistory = z.infer<typeof modelHistorySchema>;

/* ---------- sources ---------- */

export type SourceStatus = "connected" | "error" | "disabled";
const sourceStatus = openEnum<SourceStatus>();

export type SourceKind =
  | "firewall"
  | "proxy"
  | "directory"
  | "edr"
  | "linux"
  | "mail"
  | "vpn"
  | "dns"
  | "cloud"
  | "database"
  | "waf";
const sourceKind = openEnum<SourceKind>();

export type SourceTransport = "syslog" | "api" | "agent" | "kafka" | "file";
const sourceTransport = openEnum<SourceTransport>();

export const sourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: sourceKind,
  transport: sourceTransport,
  status: sourceStatus,
  eventsPerSecond: z.number(),
  /** Recent throughput samples (events/s), oldest first. */
  throughput: z.array(z.number()),
  lastEventAt: z.nullable(isoDateTime),
  /** Human-readable reason when status is "error". */
  statusDetail: z.nullable(z.string()),
});
export type Source = z.infer<typeof sourceSchema>;

export interface NewSource {
  name: string;
  kind: SourceKind;
  transport: SourceTransport;
}

/* ---------- platform ---------- */

export const systemStatusSchema = z.object({
  ingestion: openEnum<"active" | "degraded" | "down">(),
  eventsPerSecond: z.number(),
  latencyMs: z.number(),
  activeModels: z.number(),
  /** Alerts with status "new". */
  newAlerts: z.number(),
  lastSyncAt: isoDateTime,
  environment: z.string(),
});
export type SystemStatus = z.infer<typeof systemStatusSchema>;
