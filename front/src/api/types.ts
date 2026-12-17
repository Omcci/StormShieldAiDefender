/**
 * Domain types shared by the API layer, the UI and the mock API. They describe
 * the REST contract the backend is expected to implement, so keep them in sync
 * with it once it exists.
 */

/* ---------- shared ---------- */

/** ISO 8601 date-time string (UTC), e.g. "2026-12-15T14:32:07.412Z". */
export type IsoDateTime = string;

export interface Paginated<T> {
  items: T[];
  total: number;
  /** 1-based page index. */
  page: number;
  pageSize: number;
}

export interface Analyst {
  id: string;
  name: string;
}

export interface User extends Analyst {
  username: string;
  role: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  /**
   * The "Rester connecté" (remember me) checkbox: asks for a persistent session
   * cookie instead of one that ends with the browser session.
   */
  remember: boolean;
}

/* ---------- alerts ---------- */

export type Severity = "critical" | "high" | "medium" | "low";
export type SeverityCounts = Record<Severity, number>;

export type AlertStatus = "new" | "in_progress" | "resolved" | "false_positive";

export interface Alert {
  id: string;
  timestamp: IsoDateTime;
  sourceId: string;
  sourceName: string;
  type: string;
  severity: Severity;
  status: AlertStatus;
  assignee: Analyst | null;
}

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

export interface AlertList extends Paginated<Alert> {
  /**
   * Count per severity for the current filters, ignoring the severity filter
   * itself.
   */
  severityCounts: SeverityCounts;
  /**
   * Count per status for the current filters, ignoring the status filter
   * itself.
   */
  statusCounts: Record<AlertStatus, number>;
}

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

export type TimeRange = "24h" | "7d";

export interface TrendMetric {
  value: number;
  /** Change from the previous period, in percent (12.4 is shown as +12,4 %). */
  deltaPct: number;
  trend: number[];
}

export interface TimelinePoint {
  time: IsoDateTime;
  events: number;
  anomalies: number;
}

export interface Overview {
  range: TimeRange;
  events: TrendMetric;
  anomalies: TrendMetric;
  openAlerts: {
    value: number;
    bySeverity: SeverityCounts;
    trend: number[];
  };
  sources: {
    connected: number;
    total: number;
    error: number;
    disabled: number;
    trend: number[];
  };
  timeline: TimelinePoint[];
}

/* ---------- logs ---------- */

export type LogLevel = "critical" | "error" | "warning" | "info" | "debug";
export type LogPeriod = "15m" | "1h" | "24h" | "7d";

export interface LogEntry {
  id: string;
  timestamp: IsoDateTime;
  sourceId: string;
  level: LogLevel;
  message: string;
}

export interface LogQuery {
  q?: string;
  sourceIds?: string[];
  levels?: LogLevel[];
  period: LogPeriod;
  page: number;
  pageSize: number;
}

export interface LogVolumeBucket {
  time: IsoDateTime;
  count: number;
  /** Bucket flagged as an abnormal spike by the detection pipeline. */
  anomalous: boolean;
}

export interface LogList extends Paginated<LogEntry> {
  /**
   * The period these results cover, echoed from the request so labels always
   * describe the data on screen.
   */
  period: LogPeriod;
  histogram: LogVolumeBucket[];
  /**
   * Matches per source for the current filters, ignoring the source filter
   * itself. Sources with no match may be left out; the UI still lists the
   * selected ones.
   */
  sourceCounts: { sourceId: string; name: string; count: number }[];
}

/* ---------- AI models ---------- */

export type ModelStatus = "production" | "drift" | "training";
export type HistoryRange = "30d" | "90d" | "1y";

export interface ModelMetrics {
  precision: number;
  recall: number;
  f1: number;
}

export interface AiModel {
  id: string;
  name: string;
  version: string;
  algorithm: string;
  status: ModelStatus;
  metrics: ModelMetrics;
  /** Minimum acceptable score; below it the model is flagged as drifting. */
  driftThreshold: number;
  lastTrainedAt: IsoDateTime | null;
  training: { epoch: number; totalEpochs: number } | null;
}

export interface TrainingPoint extends ModelMetrics {
  date: string; // YYYY-MM-DD
}

export interface ModelHistory {
  /**
   * Model and range echoed from the request, so labels always describe the data
   * on screen.
   */
  modelId: string;
  range: HistoryRange;
  points: TrainingPoint[];
  releases: { date: string; version: string }[];
}

/* ---------- sources ---------- */

export type SourceStatus = "connected" | "error" | "disabled";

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

export type SourceTransport = "syslog" | "api" | "agent" | "kafka" | "file";

export interface Source {
  id: string;
  name: string;
  kind: SourceKind;
  transport: SourceTransport;
  status: SourceStatus;
  eventsPerSecond: number;
  /** Recent throughput samples (events/s), oldest first. */
  throughput: number[];
  lastEventAt: IsoDateTime | null;
  /** Human-readable reason when status is "error". */
  statusDetail: string | null;
}

export interface NewSource {
  name: string;
  kind: SourceKind;
  transport: SourceTransport;
}

/* ---------- platform ---------- */

export interface SystemStatus {
  ingestion: "active" | "degraded" | "down";
  eventsPerSecond: number;
  latencyMs: number;
  activeModels: number;
  /** Alerts with status "new". */
  newAlerts: number;
  lastSyncAt: IsoDateTime;
  environment: string;
}
