from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

IsoDateTime = str
Severity = Literal["critical", "high", "medium", "low"]
AlertStatus = Literal["new", "in_progress", "resolved", "false_positive"]
TimeRange = Literal["24h", "7d"]
LogLevel = Literal["critical", "error", "warning", "info", "debug"]
LogPeriod = Literal["15m", "1h", "24h", "7d"]
ModelStatus = Literal["production", "drift", "training"]
HistoryRange = Literal["30d", "90d", "1y"]
SourceStatus = Literal["connected", "error", "disabled"]
SourceKind = Literal["firewall", "proxy", "directory", "edr", "linux", "mail", "vpn", "dns", "cloud", "database", "waf"]
SourceTransport = Literal["syslog", "api", "agent", "kafka", "file"]


class Analyst(BaseModel):
    id: str
    name: str


class User(BaseModel):
    id: str
    username: str
    role: str
    name: str | None = None


class Alert(BaseModel):
    id: str
    timestamp: IsoDateTime
    sourceId: str
    sourceName: str
    type: str
    severity: Severity
    status: AlertStatus
    assignee: Analyst | None = None


class Paginated(BaseModel):
    items: list
    total: int
    page: int = 1
    pageSize: int = 20


class AlertList(Paginated):
    items: list[Alert]
    severityCounts: dict[Severity, int]
    statusCounts: dict[AlertStatus, int]


class OverviewTrend(BaseModel):
    value: int
    deltaPct: float
    trend: list[int]


class OverviewSourceStatus(BaseModel):
    connected: int
    total: int
    error: int
    disabled: int
    trend: list[int]


class TimelinePoint(BaseModel):
    time: IsoDateTime
    events: int
    anomalies: int


class Overview(BaseModel):
    range: TimeRange
    events: OverviewTrend
    anomalies: OverviewTrend
    openAlerts: dict
    sources: OverviewSourceStatus
    timeline: list[TimelinePoint]


class LogEntry(BaseModel):
    id: str
    timestamp: IsoDateTime
    sourceId: str
    level: LogLevel
    message: str


class LogVolumeBucket(BaseModel):
    time: IsoDateTime
    count: int
    anomalous: bool


class LogList(Paginated):
    items: list[LogEntry]
    period: LogPeriod
    histogram: list[LogVolumeBucket]
    sourceCounts: list[dict]


class ModelMetrics(BaseModel):
    precision: float
    recall: float
    f1: float


class AiModel(BaseModel):
    id: str
    name: str
    version: str
    algorithm: str
    status: ModelStatus
    metrics: ModelMetrics
    driftThreshold: float
    lastTrainedAt: IsoDateTime | None = None
    training: dict | None = None


class TrainingPoint(ModelMetrics):
    date: str


class ModelHistory(BaseModel):
    modelId: str
    range: HistoryRange
    points: list[TrainingPoint]
    releases: list[dict]


class Source(BaseModel):
    id: str
    name: str
    kind: SourceKind
    transport: SourceTransport
    status: SourceStatus
    eventsPerSecond: int
    throughput: list[int]
    lastEventAt: IsoDateTime | None = None
    statusDetail: str | None = None


class SystemStatus(BaseModel):
    ingestion: Literal["active", "degraded", "down"]
    eventsPerSecond: int
    latencyMs: int
    activeModels: int
    newAlerts: int
    lastSyncAt: IsoDateTime
    environment: str


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=8)
    remember: bool = False
